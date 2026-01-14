/**
 * 傳票服務層
 * 處理與 SQL Server 的資料互動
 */

import { executeQuery, executeQueryOne, executeCommand, executeTransaction } from '../utils/db';
import crypto from 'crypto';
import { SQLVoucher, SQLVoucherEntry } from '../models/SQLVoucher';

export const voucherSQLService = {
    /**
     * 取得所有傳票（含明細）
     */
    async getAllVouchers() {
        try {
            const vouchers = await executeQuery<SQLVoucher>(`
                SELECT 
                    v.id, v.serialNumber, v.voucherNumber, v.date,
                    v.projectId, v.remarks, v.amount, v.status, v.source,
                    v.accountant, v.supervisor, v.accountantReviewTime, v.supervisorReviewTime,
                    v.createdBy, v.createdAt, v.updatedAt,
                    p.name as projectName
                FROM Vouchers v
                LEFT JOIN Projects p ON v.projectId = p.id
                ORDER BY v.date DESC, v.serialNumber DESC
            `);

            // 為每個傳票取得明細
            for (const voucher of vouchers) {
                voucher.entries = await this.getVoucherEntries(voucher.id);
            }

            return vouchers;
        } catch (error: any) {
            console.error('取得傳票列表失敗:', error);
            throw new Error(`取得傳票列表失敗: ${error.message}`);
        }
    },

    /**
     * 取得單一傳票（含明細）
     */
    async getVoucherById(id: string) {
        const voucher = await executeQueryOne<SQLVoucher>(`
            SELECT 
                v.id, v.serialNumber, v.voucherNumber, v.date,
                v.projectId, v.remarks, v.amount, v.status, v.source,
                v.accountant, v.supervisor, v.accountantReviewTime, v.supervisorReviewTime,
                v.createdBy, v.createdAt, v.updatedAt,
                p.name as projectName
            FROM Vouchers v
            LEFT JOIN Projects p ON v.projectId = p.id
            WHERE v.id = @id
        `, { id });

        if (!voucher) {
            return null;
        }

        voucher.entries = await this.getVoucherEntries(id);
        return voucher;
    },

    /**
     * 取得傳票明細
     */
    async getVoucherEntries(voucherId: string, transaction?: any): Promise<SQLVoucherEntry[]> {
        try {
            return await executeQuery<SQLVoucherEntry>(`
                SELECT 
                    ve.id, ve.voucherId, ve.accountId, ve.description,
                    ve.debit, ve.credit, ve.projectId, ve.sequence,
                    ve.createdAt, ve.updatedAt,
                    a.fullcode as accountCode, a.name as accountName,
                    p.name as projectName
                FROM VoucherEntries ve
                LEFT JOIN AccountSubjects a ON ve.accountId = a.id
                LEFT JOIN Projects p ON ve.projectId = p.id
                WHERE ve.voucherId = @voucherId
                ORDER BY ve.sequence
            `, { voucherId }, transaction);
        } catch (error: any) {
            console.error('取得傳票明細失敗:', error);
            return [];
        }
    },

    /**
     * 根據專案名稱取得專案ID
     */
    async getProjectIdByName(projectName: string, transaction?: any): Promise<string | null> {
        try {
            console.log('查詢專案ID，專案名稱:', projectName);
            const project = await executeQueryOne<{ id: string }>(`
                SELECT id FROM Projects WHERE name = @name
            `, { name: projectName }, transaction);
            console.log('查詢專案ID結果:', project?.id || 'null');
            return project?.id || null;
        } catch (error: any) {
            console.error('取得專案ID失敗:', error);
            throw error; // 重新拋出錯誤，讓上層處理
        }
    },

    /**
     * 根據科目代號取得科目ID
     */
    async getAccountIdByCode(accountCode: string, transaction?: any): Promise<string | null> {
        try {
            const account = await executeQueryOne<{ id: string }>(`
                SELECT id FROM AccountSubjects WHERE fullcode = @code
            `, { code: accountCode }, transaction);
            return account?.id || null;
        } catch (error: any) {
            console.error('取得科目ID失敗:', error);
            return null;
        }
    },

    /**
     * 產生流水編號
     */
    async generateSerialNumber(date: Date): Promise<string> {
        try {
            const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
            const today = dateStr.substring(0, 8); // YYYYMMDD
            
            // 查詢當日最後一筆流水編號
            const lastVoucher = await executeQueryOne<{ serialNumber: string }>(`
                SELECT TOP 1 serialNumber
                FROM Vouchers
                WHERE serialNumber LIKE @pattern
                ORDER BY serialNumber DESC
            `, { pattern: `${today}%` });

            let sequence = 1;
            if (lastVoucher) {
                const lastSeq = parseInt(lastVoucher.serialNumber.substring(8)) || 0;
                sequence = lastSeq + 1;
            }

            return `${today}${String(sequence).padStart(3, '0')}`;
        } catch (error: any) {
            console.error('產生流水編號失敗:', error);
            // 如果失敗，使用時間戳作為備用
            const dateStr = new Date().toISOString().split('T')[0].replace(/-/g, '');
            return `${dateStr}${String(Date.now()).slice(-3)}`;
        }
    },

    /**
     * 建立新傳票
     */
    async createVoucher(data: any) {
        try {
            console.log('=== 建立傳票開始 ===');
            console.log('接收到的資料:', JSON.stringify(data, null, 2));
            
            return await executeTransaction(async (transaction) => {
                console.log('事務開始');
                const voucherId = crypto.randomUUID();
                const voucherDate = new Date(data.date || new Date());
                console.log('voucherId:', voucherId, 'date:', voucherDate);

                // 產生流水編號
                console.log('開始產生流水編號...');
                const serialNumber = await this.generateSerialNumber(voucherDate);
                console.log('流水編號:', serialNumber);

                // 轉換專案名稱為專案ID
                console.log('開始處理專案ID...');
                let projectId: string | null = null;
                if (data.projectId) {
                    projectId = data.projectId;
                    console.log('使用提供的 projectId:', projectId);
                } else if (data.project && data.project.trim()) {
                    // 只有當專案名稱不為空時才進行轉換
                    try {
                        console.log('開始查詢專案ID，專案名稱:', data.project);
                        projectId = await this.getProjectIdByName(data.project.trim(), transaction);
                        if (!projectId) {
                            console.warn(`找不到專案：${data.project}，將設為 null`);
                            // 暫時允許找不到專案，設為 null（不拋出錯誤）
                            projectId = null;
                        } else {
                            console.log('找到專案ID:', projectId);
                        }
                    } catch (error: any) {
                        console.error('取得專案ID時發生錯誤:', error);
                        // 如果查詢失敗，設為 null（不拋出錯誤）
                        projectId = null;
                    }
                } else {
                    console.log('沒有提供專案資訊，projectId 設為 null');
                }
                console.log('最終 projectId:', projectId);

                // 計算總金額（從分錄計算）
                let amount: number | null = null;
                if (data.entries && Array.isArray(data.entries) && data.entries.length > 0) {
                    const totalDebit = data.entries.reduce((sum: number, entry: any) => 
                        sum + (parseFloat(entry.debitAmount || entry.debit || '0') || 0), 0);
                    amount = totalDebit;
                }

                // 建立主表
                const insertParams = {
                    id: voucherId,
                    serialNumber: serialNumber,
                    voucherNumber: null, // 已過帳才產生
                    date: voucherDate,
                    projectId: projectId,
                    remarks: data.remarks || data.description || null,
                    amount: amount,
                    status: data.status || '草稿',
                    source: data.source || null,
                    accountant: data.accountant || null,
                    supervisor: data.supervisor || null,
                    createdBy: data.createdBy || null
                };
                
                console.log('準備插入的參數:', JSON.stringify(insertParams, null, 2));
                
                await executeCommand(`
                    INSERT INTO Vouchers (
                        id, serialNumber, voucherNumber, date,
                        projectId, remarks, amount, status, source,
                        accountant, supervisor, createdBy
                    ) VALUES (
                        @id, @serialNumber, @voucherNumber, @date,
                        @projectId, @remarks, @amount, @status, @source,
                        @accountant, @supervisor, @createdBy
                    )
                `, insertParams, transaction);
                
                console.log('主表插入成功，voucherId:', voucherId);

                // 建立明細
                if (data.entries && Array.isArray(data.entries) && data.entries.length > 0) {
                    console.log('準備插入明細，數量:', data.entries.length);
                    
                    // 驗證借貸平衡
                    const totalDebit = data.entries.reduce((sum: number, entry: any) => 
                        sum + (parseFloat(entry.debitAmount || entry.debit || '0') || 0), 0);
                    const totalCredit = data.entries.reduce((sum: number, entry: any) => 
                        sum + (parseFloat(entry.creditAmount || entry.credit || '0') || 0), 0);

                    if (totalDebit !== totalCredit) {
                        throw new Error(`借貸不平衡：借方 ${totalDebit}，貸方 ${totalCredit}`);
                    }

                    if (totalDebit === 0 && totalCredit === 0) {
                        throw new Error('分錄金額不可全為零');
                    }

                    // 批量插入明細
                    const values: string[] = [];
                    const params: any = { voucherId: voucherId };
                    
                    for (let i = 0; i < data.entries.length; i++) {
                        const entry = data.entries[i];
                        const entryId = crypto.randomUUID();
                        const prefix = `entry${i}`;
                        
                        // 轉換科目代號為科目ID
                        let accountId: string | null = null;
                        if (entry.accountId) {
                            accountId = entry.accountId;
                        } else if (entry.accountCode) {
                            accountId = await this.getAccountIdByCode(entry.accountCode, transaction);
                            if (!accountId) {
                                throw new Error(`找不到會計科目：${entry.accountCode}`);
                            }
                        } else {
                            throw new Error('分錄必須指定會計科目');
                        }

                        // 轉換專案名稱為專案ID
                        let entryProjectId: string | null = null;
                        if (entry.projectId) {
                            entryProjectId = entry.projectId;
                        } else if (entry.project) {
                            entryProjectId = await this.getProjectIdByName(entry.project, transaction);
                            // 如果找不到專案，允許為 null
                        }

                        const debit = parseFloat(entry.debitAmount || entry.debit || '0') || 0;
                        const credit = parseFloat(entry.creditAmount || entry.credit || '0') || 0;
                        
                        values.push(`(
                            @${prefix}Id, @voucherId, @${prefix}AccountId,
                            @${prefix}Description, @${prefix}Debit, @${prefix}Credit,
                            @${prefix}ProjectId, @${prefix}Sequence
                        )`);
                        
                        params[`${prefix}Id`] = entryId;
                        params[`${prefix}AccountId`] = accountId;
                        params[`${prefix}Description`] = entry.description || null;
                        params[`${prefix}Debit`] = debit;
                        params[`${prefix}Credit`] = credit;
                        params[`${prefix}ProjectId`] = entryProjectId;
                        params[`${prefix}Sequence`] = i + 1;
                    }
                    
                    await executeCommand(`
                        INSERT INTO VoucherEntries (
                            id, voucherId, accountId, description,
                            debit, credit, projectId, sequence
                        ) VALUES ${values.join(', ')}
                    `, params, transaction);
                    console.log('明細插入成功');
                } else {
                    console.log('沒有分錄資料，只儲存表頭');
                }

                console.log('=== 建立傳票完成 ===');
                
                // 暫時不查詢完整傳票資料，直接返回基本資訊以加快速度
                // TODO: 之後再恢復查詢完整資料
                console.log('跳過查詢完整傳票資料，直接返回基本資訊');
                const result: SQLVoucher = {
                    id: voucherId,
                    serialNumber: serialNumber,
                    voucherNumber: null,
                    date: voucherDate,
                    projectId: projectId,
                    remarks: data.remarks || data.description || null,
                    amount: amount,
                    status: data.status || '草稿',
                    source: data.source || null,
                    accountant: data.accountant || null,
                    supervisor: data.supervisor || null,
                    createdBy: data.createdBy || null,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    entries: []
                };
                return result;
                
                /*
                // 查詢並返回完整的傳票資料
                console.log('開始查詢完整的傳票資料...');
                const voucher = await this.getVoucherById(voucherId);
                console.log('查詢完成，返回傳票資料');
                return voucher;
                */
            });
        } catch (error: any) {
            console.error('建立傳票失敗:', error);
            throw new Error(`建立傳票失敗: ${error.message}`);
        }
    },

    /**
     * 更新傳票
     */
    async updateVoucher(id: string, data: any) {
        try {
            console.log('=== 更新傳票開始 ===');
            console.log('傳票ID:', id);
            console.log('接收到的資料:', JSON.stringify(data, null, 2));
            
            return await executeTransaction(async (transaction) => {
                // 檢查傳票是否存在（使用簡單查詢，避免在事務中執行複雜 JOIN）
                const existingVoucher = await executeQueryOne<SQLVoucher>(`
                    SELECT 
                        id, serialNumber, voucherNumber, date,
                        projectId, remarks, amount, status, source,
                        accountant, supervisor, accountantReviewTime, supervisorReviewTime,
                        createdBy, createdAt, updatedAt
                    FROM Vouchers
                    WHERE id = @id
                `, { id }, transaction);
                
                if (!existingVoucher) {
                    throw new Error('找不到傳票');
                }

                // 檢查狀態，已過帳的傳票不可修改
                // 審核中的傳票只有在更新狀態時才允許修改（例如：審核通過、已退回）
                if (existingVoucher.status === '已過帳') {
                    throw new Error(`傳票狀態為「已過帳」，無法修改`);
                }
                
                // 如果傳票狀態為「審核中」，允許更新狀態和審核人員資訊
                if (existingVoucher.status === '審核中') {
                    // 如果提供了新狀態
                    if (data.status) {
                        // 如果新狀態是「審核通過」或「已退回」，允許更新
                        if (data.status === '審核通過' || data.status === '已退回') {
                            // 當狀態更新為「已退回」時，允許同時更新 remarks（退回原因）
                            // 當狀態更新為「審核通過」時，不允許修改 remarks
                            const isRejecting = data.status === '已退回';
                            
                            // 檢查是否嘗試修改其他不允許的內容
                            // 允許更新 accountant 和 supervisor（用於記錄審核進度）
                            const hasOtherChanges = data.date !== undefined || 
                                                  data.project !== undefined || 
                                                  data.projectId !== undefined ||
                                                  (!isRejecting && data.remarks !== undefined) || // 只有退回時才允許更新 remarks
                                                  data.description !== undefined ||
                                                  data.amount !== undefined ||
                                                  data.source !== undefined ||
                                                  (data.entries && Array.isArray(data.entries) && data.entries.length > 0);
                            
                            if (hasOtherChanges) {
                                throw new Error('傳票狀態為「審核中」，只能更新狀態和審核人員資訊，無法修改其他內容');
                            }
                        } else if (data.status === '審核中') {
                            // 如果狀態保持「審核中」，只允許更新審核人員資訊（accountant、supervisor）
                            // 這用於記錄部分審核進度（例如：只有會計人員審核，等待主管審核）
                            const hasOtherChanges = data.date !== undefined || 
                                                  data.project !== undefined || 
                                                  data.projectId !== undefined ||
                                                  data.remarks !== undefined ||
                                                  data.description !== undefined ||
                                                  data.amount !== undefined ||
                                                  data.source !== undefined ||
                                                  (data.entries && Array.isArray(data.entries) && data.entries.length > 0);
                            
                            if (hasOtherChanges) {
                                throw new Error('傳票狀態為「審核中」，只能更新審核人員資訊，無法修改其他內容');
                            }
                        } else {
                            // 如果新狀態不是「審核中」、「審核通過」或「已退回」，則不允許修改
                            throw new Error(`傳票狀態為「審核中」，無法更新為「${data.status}」。如需更新狀態，請使用審核功能`);
                        }
                    } else {
                        // 如果沒有提供新狀態，只允許更新審核人員資訊（accountant、supervisor）
                        const hasOtherChanges = data.date !== undefined || 
                                              data.project !== undefined || 
                                              data.projectId !== undefined ||
                                              data.remarks !== undefined ||
                                              data.description !== undefined ||
                                              data.amount !== undefined ||
                                              data.source !== undefined ||
                                              (data.entries && Array.isArray(data.entries) && data.entries.length > 0);
                        
                        if (hasOtherChanges) {
                            throw new Error('傳票狀態為「審核中」，只能更新審核人員資訊，無法修改其他內容');
                        }
                    }
                }

                // 轉換專案名稱為專案ID
                let projectId: string | null = existingVoucher.projectId || null;
                if (data.projectId !== undefined) {
                    projectId = data.projectId;
                } else if (data.project) {
                    projectId = await this.getProjectIdByName(data.project, transaction);
                    if (!projectId) {
                        throw new Error(`找不到專案：${data.project}`);
                    }
                }

                // 計算總金額
                let amount: number | null = existingVoucher.amount || null;
                if (data.entries && Array.isArray(data.entries) && data.entries.length > 0) {
                    const totalDebit = data.entries.reduce((sum: number, entry: any) => 
                        sum + (parseFloat(entry.debitAmount || entry.debit || '0') || 0), 0);
                    amount = totalDebit;
                }

                // 更新主表
                // 確保在只更新狀態時，保留現有的會計人員和主管人員資料
                const updateParams: any = {
                    id: id,
                    date: data.date ? new Date(data.date) : existingVoucher.date,
                    projectId: projectId,
                    remarks: data.remarks !== undefined ? data.remarks : (data.description !== undefined ? data.description : existingVoucher.remarks),
                    amount: amount,
                    status: data.status !== undefined ? data.status : existingVoucher.status,
                    source: data.source !== undefined ? data.source : existingVoucher.source,
                    // 重要：只有在明確提供時才更新，否則保留現有值（包括 null）
                    accountant: data.accountant !== undefined ? data.accountant : existingVoucher.accountant,
                    supervisor: data.supervisor !== undefined ? data.supervisor : existingVoucher.supervisor,
                    // 審核時間：只有在明確提供時才更新，否則保留現有值
                    accountantReviewTime: data.accountantReviewTime !== undefined ? data.accountantReviewTime : existingVoucher.accountantReviewTime,
                    supervisorReviewTime: data.supervisorReviewTime !== undefined ? data.supervisorReviewTime : existingVoucher.supervisorReviewTime
                };
                
                await executeCommand(`
                    UPDATE Vouchers SET
                        date = @date,
                        projectId = @projectId,
                        remarks = @remarks,
                        amount = @amount,
                        status = @status,
                        source = @source,
                        accountant = @accountant,
                        supervisor = @supervisor,
                        accountantReviewTime = @accountantReviewTime,
                        supervisorReviewTime = @supervisorReviewTime,
                        updatedAt = GETDATE()
                    WHERE id = @id
                `, updateParams, transaction);

                // 只有在提供新的明細資料時，才刪除舊的明細並插入新的明細
                // 如果沒有提供 entries，則保留現有的明細不變（例如：只更新狀態時）
                if (data.entries !== undefined) {
                    // 刪除舊的明細
                    await executeCommand(`
                        DELETE FROM VoucherEntries WHERE voucherId = @voucherId
                    `, { voucherId: id }, transaction);

                    // 插入新的明細（如果提供了 entries 陣列）
                    if (Array.isArray(data.entries) && data.entries.length > 0) {
                        // 驗證借貸平衡
                        const totalDebit = data.entries.reduce((sum: number, entry: any) => 
                            sum + (parseFloat(entry.debitAmount || entry.debit || '0') || 0), 0);
                        const totalCredit = data.entries.reduce((sum: number, entry: any) => 
                            sum + (parseFloat(entry.creditAmount || entry.credit || '0') || 0), 0);

                        if (totalDebit !== totalCredit) {
                            throw new Error(`借貸不平衡：借方 ${totalDebit}，貸方 ${totalCredit}`);
                        }

                        if (totalDebit === 0 && totalCredit === 0) {
                            throw new Error('分錄金額不可全為零');
                        }

                        // 批量插入明細
                        const values: string[] = [];
                        const params: any = { voucherId: id };
                        
                        for (let i = 0; i < data.entries.length; i++) {
                            const entry = data.entries[i];
                            const entryId = crypto.randomUUID();
                            const prefix = `entry${i}`;
                            
                            // 轉換科目代號為科目ID
                            let accountId: string | null = null;
                            if (entry.accountId) {
                                accountId = entry.accountId;
                            } else if (entry.accountCode) {
                                accountId = await this.getAccountIdByCode(entry.accountCode, transaction);
                                if (!accountId) {
                                    throw new Error(`找不到會計科目：${entry.accountCode}`);
                                }
                            } else {
                                throw new Error('分錄必須指定會計科目');
                            }

                            // 轉換專案名稱為專案ID
                            let entryProjectId: string | null = null;
                            if (entry.projectId) {
                                entryProjectId = entry.projectId;
                            } else if (entry.project) {
                                entryProjectId = await this.getProjectIdByName(entry.project, transaction);
                            }

                            const debit = parseFloat(entry.debitAmount || entry.debit || '0') || 0;
                            const credit = parseFloat(entry.creditAmount || entry.credit || '0') || 0;
                            
                            values.push(`(
                                @${prefix}Id, @voucherId, @${prefix}AccountId,
                                @${prefix}Description, @${prefix}Debit, @${prefix}Credit,
                                @${prefix}ProjectId, @${prefix}Sequence
                            )`);
                            
                            params[`${prefix}Id`] = entryId;
                            params[`${prefix}AccountId`] = accountId;
                            params[`${prefix}Description`] = entry.description || null;
                            params[`${prefix}Debit`] = debit;
                            params[`${prefix}Credit`] = credit;
                            params[`${prefix}ProjectId`] = entryProjectId;
                            params[`${prefix}Sequence`] = i + 1;
                        }
                        
                        await executeCommand(`
                            INSERT INTO VoucherEntries (
                                id, voucherId, accountId, description,
                                debit, credit, projectId, sequence
                            ) VALUES ${values.join(', ')}
                        `, params, transaction);
                    }
                }

                console.log('=== 更新傳票完成 ===');
                
                // 暫時不查詢完整傳票資料，直接返回基本資訊以加快速度（類似 createVoucher）
                // TODO: 之後可以選擇性地查詢完整資料
                console.log('跳過查詢完整傳票資料，直接返回基本資訊');
                const result: SQLVoucher = {
                    id: id,
                    serialNumber: existingVoucher.serialNumber,
                    voucherNumber: existingVoucher.voucherNumber,
                    date: updateParams.date,
                    projectId: projectId,
                    remarks: updateParams.remarks,
                    amount: amount,
                    status: updateParams.status,
                    source: updateParams.source,
                    accountant: updateParams.accountant,
                    supervisor: updateParams.supervisor,
                    createdBy: existingVoucher.createdBy,
                    createdAt: existingVoucher.createdAt,
                    updatedAt: new Date(),
                    entries: [] // 明細資料可以之後再查詢
                };
                return result;
                
                /*
                // 如果需要返回完整資料，可以在事務外查詢
                // 查詢並返回完整的傳票資料
                const voucher = await this.getVoucherById(id);
                return voucher;
                */
            });
        } catch (error: any) {
            console.error('更新傳票失敗:', error);
            throw new Error(`更新傳票失敗: ${error.message}`);
        }
    },

    /**
     * 刪除傳票
     */
    async deleteVoucher(id: string) {
        try {
            // 檢查傳票是否存在
            const existingVoucher = await this.getVoucherById(id);
            if (!existingVoucher) {
                throw new Error('找不到傳票');
            }

            // 檢查狀態，已過帳或審核中的傳票不可刪除
            if (existingVoucher.status === '已過帳' || existingVoucher.status === '審核中') {
                throw new Error(`傳票狀態為「${existingVoucher.status}」，無法刪除`);
            }

            // 刪除傳票（CASCADE 會自動刪除明細）
            await executeCommand(`
                DELETE FROM Vouchers WHERE id = @id
            `, { id });

            return true;
        } catch (error: any) {
            console.error('刪除傳票失敗:', error);
            throw new Error(`刪除傳票失敗: ${error.message}`);
        }
    }
};

