/**
 * 常用傳票服務層
 * 處理與 SQL Server 的資料互動
 */

import { executeQuery, executeQueryOne, executeCommand, executeTransaction } from '../utils/db';
import crypto from 'crypto';
import { SQLCommonVoucher, SQLCommonVoucherEntry } from '../models/SQLCommonVoucher';

export const commonVoucherSQLService = {
    /**
     * 取得所有常用傳票（含明細）
     */
    async getAllCommonVouchers() {
        try {
            const vouchers = await executeQuery<SQLCommonVoucher>(`
                SELECT 
                    id, code, name, remark, autoTransfer, transferDay,
                    createdAt, updatedAt
                FROM CommonVouchers
                ORDER BY name
            `);

            // 為每個傳票取得明細
            for (const voucher of vouchers) {
                voucher.entries = await this.getVoucherEntries(voucher.id);
            }

            return vouchers;
        } catch (error: any) {
            console.error('取得常用傳票列表失敗:', error);
            throw new Error(`取得常用傳票列表失敗: ${error.message}`);
        }
    },

    /**
     * 取得單一常用傳票（含明細）
     */
    async getCommonVoucherById(id: string) {
        const voucher = await executeQueryOne<SQLCommonVoucher>(`
            SELECT 
                id, code, name, remark, autoTransfer, transferDay,
                createdAt, updatedAt
            FROM CommonVouchers
            WHERE id = @id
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
    async getVoucherEntries(commonVoucherId: string, transaction?: any): Promise<SQLCommonVoucherEntry[]> {
        try {
            return await executeQuery<SQLCommonVoucherEntry>(`
                SELECT 
                    id, commonVoucherId, accountCode, accountName,
                    description, debit, credit, projectId, sequence
                FROM CommonVoucherEntries
                WHERE commonVoucherId = @commonVoucherId
                ORDER BY sequence
            `, { commonVoucherId }, transaction);
        } catch (error: any) {
            console.error('取得傳票明細失敗:', error);
            // 如果明細表不存在或查詢失敗，返回空陣列
            return [];
        }
    },

    /**
     * 建立新常用傳票
     */
    async createCommonVoucher(data: any) {
        try {
            console.log('=== 建立常用傳票開始 ===');
            console.log('接收到的資料:', JSON.stringify(data, null, 2));
            
            return await executeTransaction(async (transaction) => {
                const voucherId = crypto.randomUUID();

                // 驗證必填欄位
                if (!data.code || !data.name) {
                    throw new Error('缺少必填欄位：code, name');
                }

                // 驗證分錄數量
                if (!data.entries || !Array.isArray(data.entries) || data.entries.length === 0) {
                    throw new Error('請至少新增一筆分錄');
                }

                // 驗證所有分錄都有科目
                const hasEmptyAccount = data.entries.some((entry: any) => !entry.accountCode || !entry.accountCode.trim());
                if (hasEmptyAccount) {
                    throw new Error('所有分錄都必須選擇會計科目');
                }

                // 檢查 code 是否已存在
                const existing = await executeQuery<SQLCommonVoucher>(`
                    SELECT id FROM CommonVouchers WHERE code = @code
                `, { code: data.code }, transaction);

                if (existing.length > 0) {
                    throw new Error('常用傳票代號已存在');
                }

                // 建立主表
                // 確保 autoTransfer 是布林值（SQL Server bit 類型需要）
                const autoTransferValue = Boolean(data.autoTransfer === true || data.autoTransfer === 1 || data.autoTransfer === 'true');
                console.log('autoTransfer 原始值:', data.autoTransfer, '轉換後:', autoTransferValue);
                
                const insertParams = {
                    id: voucherId,
                    code: data.code,
                    name: data.name,
                    remark: data.remark || null,
                    autoTransfer: autoTransferValue,
                    transferDay: autoTransferValue && data.transferDay ? data.transferDay : null
                };
                
                console.log('準備插入的參數:', JSON.stringify(insertParams, null, 2));
                
                await executeCommand(`
                    INSERT INTO CommonVouchers (
                        id, code, name, remark, autoTransfer, transferDay
                    ) VALUES (
                        @id, @code, @name, @remark, @autoTransfer, @transferDay
                    )
                `, insertParams, transaction);
                
                console.log('主表插入成功，voucherId:', voucherId);

            // 建立明細
            if (data.entries && Array.isArray(data.entries) && data.entries.length > 0) {
                console.log('準備插入明細，數量:', data.entries.length);
                
                // 驗證借貸平衡
                const totalDebit = data.entries.reduce((sum: number, entry: any) => 
                    sum + (parseFloat(entry.debit) || 0), 0);
                const totalCredit = data.entries.reduce((sum: number, entry: any) => 
                    sum + (parseFloat(entry.credit) || 0), 0);

                if (totalDebit !== totalCredit) {
                    throw new Error(`借貸不平衡：借方 ${totalDebit}，貸方 ${totalCredit}`);
                }

                if (totalDebit === 0 && totalCredit === 0) {
                    throw new Error('分錄金額不可全為零');
                }

                // 批量插入明細（使用單一 SQL 語句提高效能）
                if (data.entries.length > 0) {
                    const values: string[] = [];
                    const params: any = { commonVoucherId: voucherId };
                    
                    for (let i = 0; i < data.entries.length; i++) {
                        const entry = data.entries[i];
                        const entryId = crypto.randomUUID();
                        const prefix = `entry${i}`;
                        
                        values.push(`(
                            @${prefix}Id, @commonVoucherId, @${prefix}AccountCode, @${prefix}AccountName,
                            @${prefix}Description, @${prefix}Debit, @${prefix}Credit, @${prefix}ProjectId, @${prefix}Sequence
                        )`);
                        
                        params[`${prefix}Id`] = entryId;
                        params[`${prefix}AccountCode`] = entry.accountCode;
                        params[`${prefix}AccountName`] = entry.accountName;
                        params[`${prefix}Description`] = entry.description || null;
                        params[`${prefix}Debit`] = parseFloat(entry.debit) || 0;
                        params[`${prefix}Credit`] = parseFloat(entry.credit) || 0;
                        params[`${prefix}ProjectId`] = entry.projectId || null;
                        params[`${prefix}Sequence`] = i + 1;
                    }
                    
                    await executeCommand(`
                        INSERT INTO CommonVoucherEntries (
                            id, commonVoucherId, accountCode, accountName,
                            description, debit, credit, projectId, sequence
                        ) VALUES ${values.join(', ')}
                    `, params, transaction);
                    console.log('明細插入成功');
                }
                } else {
                console.log('沒有明細資料，跳過明細插入');
            }

            console.log('=== 建立常用傳票完成 ===');
            
            // 直接在事務內查詢，避免事務外查詢可能的超時問題
            const voucher = await executeQueryOne<SQLCommonVoucher>(`
                SELECT 
                    id, code, name, remark, autoTransfer, transferDay,
                    createdAt, updatedAt
                FROM CommonVouchers
                WHERE id = @id
            `, { id: voucherId }, transaction);

            if (!voucher) {
                throw new Error('無法取得剛建立的常用傳票');
            }

            // 取得明細（如果有的話，在事務內查詢）
            voucher.entries = await this.getVoucherEntries(voucherId, transaction);
            
            console.log('成功取得建立的常用傳票:', voucher.id);
            return voucher;
            });
        } catch (error: any) {
            console.error('=== 建立常用傳票發生錯誤 ===');
            console.error('錯誤訊息:', error.message);
            console.error('錯誤堆疊:', error.stack);
            console.error('錯誤物件:', error);
            throw error;
        }
    },

    /**
     * 更新常用傳票
     */
    async updateCommonVoucher(id: string, data: any) {
        try {
            console.log('=== 更新常用傳票開始 ===');
            console.log('傳票 ID:', id);
            console.log('接收到的資料:', JSON.stringify(data, null, 2));
            
            return await executeTransaction(async (transaction) => {
                // 檢查傳票是否存在
                const existing = await executeQueryOne<SQLCommonVoucher>(`
                    SELECT id FROM CommonVouchers WHERE id = @id
                `, { id }, transaction);

                if (!existing) {
                    throw new Error('找不到指定的常用傳票');
                }

            // 如果更新 code，檢查是否重複
            if (data.code && data.code !== existing.code) {
                const duplicate = await executeQuery<SQLCommonVoucher>(`
                    SELECT id FROM CommonVouchers WHERE code = @code AND id != @id
                `, { code: data.code, id }, transaction);

                if (duplicate.length > 0) {
                    throw new Error('常用傳票代號已存在');
                }
            }

            // 更新主表
            const updateFields: string[] = [];
            const params: any = { id };

            if (data.code !== undefined) {
                // code 是 NOT NULL，必須有值
                if (!data.code || !data.code.trim()) {
                    throw new Error('常用傳票代號不能為空');
                }
                updateFields.push('code = @code');
                params.code = data.code.trim();
            }
            if (data.name !== undefined) {
                // name 可以是 NULL，空字串轉為 null
                updateFields.push('name = @name');
                params.name = (data.name && data.name.trim()) ? data.name.trim() : null;
            }
            if (data.remark !== undefined) {
                // remark 可以是 NULL，空字串轉為 null
                updateFields.push('remark = @remark');
                params.remark = (data.remark && data.remark.trim()) ? data.remark.trim() : null;
            }
            if (data.autoTransfer !== undefined) {
                updateFields.push('autoTransfer = @autoTransfer');
                // 確保 autoTransfer 是布林值（SQL Server bit 類型需要）
                const autoTransferValue = Boolean(data.autoTransfer === true || data.autoTransfer === 1 || data.autoTransfer === 'true');
                params.autoTransfer = autoTransferValue;
                console.log('autoTransfer 原始值:', data.autoTransfer, '轉換後:', autoTransferValue);
            }
            if (data.transferDay !== undefined) {
                updateFields.push('transferDay = @transferDay');
                // transferDay 是 INT NULL
                // 如果 autoTransfer 是 false 或 transferDay 是 null/undefined，則設置為 null
                // 如果 autoTransfer 是 true 且 transferDay 有值，則轉換為整數
                const autoTransferValue = params.autoTransfer !== undefined 
                    ? params.autoTransfer 
                    : (data.autoTransfer !== undefined 
                        ? Boolean(data.autoTransfer === true || data.autoTransfer === 1 || data.autoTransfer === 'true')
                        : false);
                
                if (autoTransferValue && data.transferDay !== null && data.transferDay !== undefined) {
                    const transferDayValue = parseInt(String(data.transferDay), 10);
                    params.transferDay = isNaN(transferDayValue) ? null : transferDayValue;
                } else {
                    params.transferDay = null;
                }
                console.log('transferDay 原始值:', data.transferDay, 'autoTransfer:', autoTransferValue, '轉換後:', params.transferDay);
            }

            if (updateFields.length > 0) {
                updateFields.push('updatedAt = GETDATE()');
                console.log('準備更新主表，欄位:', updateFields);
                console.log('更新參數:', JSON.stringify(params, null, 2));
                await executeCommand(`
                    UPDATE CommonVouchers SET 
                        ${updateFields.join(', ')}
                    WHERE id = @id
                `, params, transaction);
                console.log('主表更新成功');
            } else {
                console.log('沒有需要更新的主表欄位');
            }

            // 更新明細（如果提供且不為空）
            // 注意：如果 entries 為空陣列或未提供，表示只更新表頭，不更新明細
            if (data.entries && Array.isArray(data.entries) && data.entries.length > 0) {
                // 驗證分錄數量（只有在提供 entries 且不為空時才驗證）

                // 驗證所有分錄都有科目
                const hasEmptyAccount = data.entries.some((entry: any) => !entry.accountCode || !entry.accountCode.trim());
                if (hasEmptyAccount) {
                    throw new Error('所有分錄都必須選擇會計科目');
                }

                // 驗證所有分錄都有科目名稱
                const hasEmptyAccountName = data.entries.some((entry: any) => !entry.accountName || !entry.accountName.trim());
                if (hasEmptyAccountName) {
                    throw new Error('所有分錄都必須有科目名稱');
                }

                // 驗證借貸平衡
                const totalDebit = data.entries.reduce((sum: number, entry: any) => 
                    sum + (parseFloat(entry.debit) || 0), 0);
                const totalCredit = data.entries.reduce((sum: number, entry: any) => 
                    sum + (parseFloat(entry.credit) || 0), 0);

                if (totalDebit !== totalCredit) {
                    throw new Error(`借貸不平衡：借方 ${totalDebit}，貸方 ${totalCredit}`);
                }

                if (totalDebit === 0 && totalCredit === 0) {
                    throw new Error('分錄金額不可全為零');
                }

                // 刪除舊明細
                await executeCommand(`
                    DELETE FROM CommonVoucherEntries WHERE commonVoucherId = @commonVoucherId
                `, { commonVoucherId: id }, transaction);

                // 批量插入新明細（使用單一 SQL 語句提高效能）
                if (data.entries.length > 0) {
                    const values: string[] = [];
                    const insertParams: any = { commonVoucherId: id };
                    
                    for (let i = 0; i < data.entries.length; i++) {
                        const entry = data.entries[i];
                        
                        // 驗證單一分錄的必填欄位
                        if (!entry.accountCode || !entry.accountCode.trim()) {
                            throw new Error(`第 ${i + 1} 筆分錄缺少科目編號`);
                        }
                        if (!entry.accountName || !entry.accountName.trim()) {
                            throw new Error(`第 ${i + 1} 筆分錄缺少科目名稱`);
                        }
                        
                        const entryId = crypto.randomUUID();
                        const prefix = `entry${i}`;
                        
                        values.push(`(
                            @${prefix}Id, @commonVoucherId, @${prefix}AccountCode, @${prefix}AccountName,
                            @${prefix}Description, @${prefix}Debit, @${prefix}Credit, @${prefix}ProjectId, @${prefix}Sequence
                        )`);
                        
                        insertParams[`${prefix}Id`] = entryId;
                        insertParams[`${prefix}AccountCode`] = entry.accountCode.trim();
                        insertParams[`${prefix}AccountName`] = entry.accountName.trim();
                        insertParams[`${prefix}Description`] = entry.description ? entry.description.trim() : null;
                        insertParams[`${prefix}Debit`] = parseFloat(entry.debit) || 0;
                        insertParams[`${prefix}Credit`] = parseFloat(entry.credit) || 0;
                        insertParams[`${prefix}ProjectId`] = (entry.projectId && entry.projectId.trim()) ? entry.projectId.trim() : null;
                        insertParams[`${prefix}Sequence`] = i + 1;
                    }
                    
                    console.log('準備插入明細，數量:', data.entries.length);
                    console.log('插入參數:', JSON.stringify(insertParams, null, 2));
                    
                    await executeCommand(`
                        INSERT INTO CommonVoucherEntries (
                            id, commonVoucherId, accountCode, accountName,
                            description, debit, credit, projectId, sequence
                        ) VALUES ${values.join(', ')}
                    `, insertParams, transaction);
                    console.log('明細插入成功');
                }
            } else {
                console.log('沒有提供明細資料，跳過明細更新');
            }

            console.log('=== 更新常用傳票完成 ===');
            
            // 在事務內直接查詢更新後的主表資料
            const updatedVoucher = await executeQueryOne<SQLCommonVoucher>(`
                SELECT 
                    id, code, name, remark, autoTransfer, transferDay,
                    createdAt, updatedAt
                FROM CommonVouchers
                WHERE id = @id
            `, { id }, transaction);
            
            if (!updatedVoucher) {
                throw new Error('無法取得更新後的常用傳票');
            }
            
            // 在事務內查詢明細（如果有的話）
            updatedVoucher.entries = await this.getVoucherEntries(id, transaction);
            
            console.log('成功取得更新後的常用傳票:', updatedVoucher.id);
            console.log('明細數量:', updatedVoucher.entries?.length || 0);
            return updatedVoucher;
        });
        } catch (error: any) {
            console.error('更新常用傳票失敗:', error);
            console.error('錯誤詳情:', {
                message: error.message,
                stack: error.stack,
                id: id,
                data: data
            });
            throw error;
        }
    },

    /**
     * 刪除常用傳票
     */
    async deleteCommonVoucher(id: string) {
        // 由於有外鍵約束 ON DELETE CASCADE，刪除主表會自動刪除明細
        const affectedRows = await executeCommand(`
            DELETE FROM CommonVouchers WHERE id = @id
        `, { id });
        return affectedRows > 0;
    }
};

