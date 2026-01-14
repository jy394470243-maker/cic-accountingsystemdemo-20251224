/**
 * 支票服務層
 * 處理與 SQL Server 的資料互動
 */

import { executeQuery, executeQueryOne, executeCommand, executeTransaction } from '../utils/db';
import crypto from 'crypto';

export const checkSQLService = {
    /**
     * 取得所有支票（含關聯資訊和分錄）
     */
    async getAllChecks() {
        // 取得支票主表資料
        const checks = await executeQuery<any>(`
            SELECT 
                c.id, c.checkNumber, c.amount, c.bankAccountId, 
                c.payee, c.issueDate, c.dueDate, c.status, 
                c.checkType, c.isConsignment, c.projectId, c.notes,
                c.createdAt, c.updatedAt,
                ba.accountNumber as bankAccountNumber,
                ba.accountName as bankAccountName,
                ba.delayDays as bankDelayDays,
                bk.name as bankName,
                br.name as branchName,
                p.code as projectCode,
                p.name as projectName
            FROM Checks c
            INNER JOIN BankAccounts ba ON c.bankAccountId = ba.id
            INNER JOIN Banks bk ON ba.bankId = bk.id
            LEFT JOIN Branches br ON ba.branchId = br.id
            LEFT JOIN Projects p ON c.projectId = p.id
            ORDER BY c.createdAt DESC
        `);

        // 取得所有分錄
        const entries = await executeQuery<any>(`
            SELECT 
                ce.id, ce.checkId, ce.entryType, ce.accountId,
                ce.description, ce.debit, ce.credit, ce.projectId, ce.sequence,
                ac.code as accountCode,
                ac.name as accountName
            FROM CheckEntries ce
            INNER JOIN AccountSubjects ac ON ce.accountId = ac.id
            ORDER BY ce.checkId, ce.entryType, ce.sequence
        `);

        // 組合資料
        return checks.map((check: any) => {
            const checkEntries = entries.filter(e => e.checkId === check.id);
            const issueEntries = checkEntries
                .filter(e => e.entryType === 'Issue')
                .map(e => ({
                    id: e.id,
                    accountCode: e.accountCode,
                    accountName: e.accountName,
                    description: e.description,
                    debit: parseFloat(e.debit) || 0,
                    credit: parseFloat(e.credit) || 0,
                    projectId: e.projectId,
                    sequence: e.sequence
                }));
            const cashEntries = checkEntries
                .filter(e => e.entryType === 'Cash')
                .map(e => ({
                    id: e.id,
                    accountCode: e.accountCode,
                    accountName: e.accountName,
                    description: e.description,
                    debit: parseFloat(e.debit) || 0,
                    credit: parseFloat(e.credit) || 0,
                    projectId: e.projectId,
                    sequence: e.sequence
                }));

            return {
                ...check,
                type: check.checkType, // 對應前台 type 欄位
                bankAccount: `${check.bankName}${check.branchName ? ' - ' + check.branchName : ''} - ${check.bankAccountNumber}`, // 組合顯示
                bankDelayDays: check.bankDelayDays,
                project: check.projectName || check.projectCode || '', // 對應前台 project 欄位
                issueEntries: issueEntries,
                cashEntries: cashEntries
            };
        });
    },

    /**
     * 取得單一支票（含分錄）
     */
    async getCheckById(id: string) {
        const check = await executeQueryOne<any>(`
            SELECT 
                c.id, c.checkNumber, c.amount, c.bankAccountId, 
                c.payee, c.issueDate, c.dueDate, c.status, 
                c.checkType, c.isConsignment, c.projectId, c.notes,
                c.createdAt, c.updatedAt,
                ba.accountNumber as bankAccountNumber,
                ba.accountName as bankAccountName,
                ba.delayDays as bankDelayDays,
                bk.name as bankName,
                br.name as branchName,
                p.code as projectCode,
                p.name as projectName
            FROM Checks c
            INNER JOIN BankAccounts ba ON c.bankAccountId = ba.id
            INNER JOIN Banks bk ON ba.bankId = bk.id
            LEFT JOIN Branches br ON ba.branchId = br.id
            LEFT JOIN Projects p ON c.projectId = p.id
            WHERE c.id = @id
        `, { id });

        if (!check) {
            return null;
        }

        // 取得分錄
        const entries = await executeQuery<any>(`
            SELECT 
                ce.id, ce.checkId, ce.entryType, ce.accountId,
                ce.description, ce.debit, ce.credit, ce.projectId, ce.sequence,
                ac.code as accountCode,
                ac.name as accountName
            FROM CheckEntries ce
            INNER JOIN AccountSubjects ac ON ce.accountId = ac.id
            WHERE ce.checkId = @checkId
            ORDER BY ce.entryType, ce.sequence
        `, { checkId: id });

        const issueEntries = entries
            .filter((e: any) => e.entryType === 'Issue')
            .map((e: any) => ({
                id: e.id,
                accountCode: e.accountCode,
                accountName: e.accountName,
                description: e.description,
                debit: parseFloat(e.debit) || 0,
                credit: parseFloat(e.credit) || 0,
                projectId: e.projectId,
                sequence: e.sequence
            }));
        const cashEntries = entries
            .filter((e: any) => e.entryType === 'Cash')
            .map((e: any) => ({
                id: e.id,
                accountCode: e.accountCode,
                accountName: e.accountName,
                description: e.description,
                debit: parseFloat(e.debit) || 0,
                credit: parseFloat(e.credit) || 0,
                projectId: e.projectId,
                sequence: e.sequence
            }));

        return {
            ...check,
            type: check.checkType,
            bankAccount: `${check.bankName}${check.branchName ? ' - ' + check.branchName : ''} - ${check.bankAccountNumber}`,
            bankDelayDays: check.bankDelayDays,
            project: check.projectName || check.projectCode || '',
            issueEntries: issueEntries,
            cashEntries: cashEntries
        };
    },

    /**
     * 建立新支票（含分錄）
     */
    async createCheck(data: any) {
        return await executeTransaction(async (transaction) => {
            const checkId = crypto.randomUUID();

            // 驗證必填欄位
            if (!data.checkNumber || !data.amount || !data.payee || 
                !data.issueDate || !data.dueDate || !data.checkType) {
                throw new Error('缺少必填欄位：checkNumber, amount, payee, issueDate, dueDate, checkType');
            }

            // 驗證 bankAccountId
            // 開立支票必須有 bankAccountId
            // 收受支票：如果託收則必須有 bankAccountId，如果不託收則可以不提供（但數據庫可能要求，需要處理）
            if (data.checkType === '開立') {
                if (!data.bankAccountId) {
                    throw new Error('開立支票必須指定銀行帳戶');
                }
            } else if (data.checkType === '收受') {
                // 收受支票如果託收，必須有銀行帳戶
                if (data.isConsignment && !data.bankAccountId) {
                    throw new Error('託收支票必須指定銀行帳戶');
                }
                // 如果不託收且沒有 bankAccountId，數據庫可能不允許 NULL
                // 這裡我們仍然嘗試插入，如果失敗會由數據庫錯誤處理
            }

            // 驗證 bankAccountId 是否存在（如果提供）
            if (data.bankAccountId) {
                const bankAccount = await executeQuery<any>(`
                    SELECT id FROM BankAccounts WHERE id = @bankAccountId
                `, { bankAccountId: data.bankAccountId }, transaction);
                
                if (bankAccount.length === 0) {
                    throw new Error('找不到指定的銀行帳戶');
                }
            }

            // 驗證 projectId 是否存在（如果提供）
            if (data.projectId) {
                const project = await executeQuery<any>(`
                    SELECT id FROM Projects WHERE id = @projectId
                `, { projectId: data.projectId }, transaction);
                
                if (project.length === 0) {
                    throw new Error('找不到指定的專案');
                }
            }

            // 建立支票主表
            // 注意：如果數據庫 schema 中 bankAccountId 是 NOT NULL，則必須提供值
            // 對於收受支票不託收的情況，如果數據庫不允許 NULL，需要提供一個默認值或要求用戶選擇
            try {
                await executeCommand(`
                    INSERT INTO Checks (
                        id, checkNumber, amount, bankAccountId, payee, 
                        issueDate, dueDate, status, checkType, isConsignment, 
                        projectId, notes
                    ) VALUES (
                        @id, @checkNumber, @amount, @bankAccountId, @payee,
                        @issueDate, @dueDate, @status, @checkType, @isConsignment,
                        @projectId, @notes
                    )
                `, {
                    id: checkId,
                    checkNumber: data.checkNumber,
                    amount: parseFloat(data.amount),
                    bankAccountId: data.bankAccountId || null,
                    payee: data.payee,
                    issueDate: data.issueDate,
                    dueDate: data.dueDate,
                    status: data.status || '草稿',
                    checkType: data.checkType,
                    isConsignment: data.isConsignment ? 1 : 0,
                    projectId: data.projectId || null,
                    notes: data.notes || null
                }, transaction);
            } catch (dbError: any) {
                // 如果是數據庫約束錯誤（bankAccountId 不能為 NULL）
                const errorMessage = dbError.message || '';
                if (errorMessage.includes('bankAccountId') && 
                    (errorMessage.includes('NULL') || errorMessage.includes('NOT NULL') || 
                     errorMessage.includes('cannot insert') || errorMessage.includes('違反'))) {
                    throw new Error('收受支票必須指定銀行帳戶（即使不託收也需要選擇一個銀行帳戶）。數據庫不允許銀行帳戶為空。');
                }
                // 其他數據庫錯誤直接拋出
                throw dbError;
            }

            // 建立開立分錄（Issue）
            if (data.issueEntries && Array.isArray(data.issueEntries) && data.issueEntries.length > 0) {
                for (let i = 0; i < data.issueEntries.length; i++) {
                    const entry = data.issueEntries[i];
                    // 驗證 accountId 是否存在
                    const account = await executeQuery<any>(`
                        SELECT id FROM AccountSubjects WHERE id = @accountId
                    `, { accountId: entry.accountId }, transaction);
                    
                    if (account.length === 0) {
                        throw new Error(`找不到指定的會計科目: ${entry.accountId}`);
                    }

                    await executeCommand(`
                        INSERT INTO CheckEntries (
                            id, checkId, entryType, accountId, description,
                            debit, credit, projectId, sequence
                        ) VALUES (
                            @id, @checkId, @entryType, @accountId, @description,
                            @debit, @credit, @projectId, @sequence
                        )
                    `, {
                        id: crypto.randomUUID(),
                        checkId: checkId,
                        entryType: 'Issue',
                        accountId: entry.accountId,
                        description: entry.description || null,
                        debit: parseFloat(entry.debit) || 0,
                        credit: parseFloat(entry.credit) || 0,
                        projectId: entry.projectId || null,
                        sequence: i + 1
                    }, transaction);
                }
            }

            // 建立兌現分錄（Cash）
            if (data.cashEntries && Array.isArray(data.cashEntries) && data.cashEntries.length > 0) {
                for (let i = 0; i < data.cashEntries.length; i++) {
                    const entry = data.cashEntries[i];
                    // 驗證 accountId 是否存在
                    const account = await executeQuery<any>(`
                        SELECT id FROM AccountSubjects WHERE id = @accountId
                    `, { accountId: entry.accountId }, transaction);
                    
                    if (account.length === 0) {
                        throw new Error(`找不到指定的會計科目: ${entry.accountId}`);
                    }

                    await executeCommand(`
                        INSERT INTO CheckEntries (
                            id, checkId, entryType, accountId, description,
                            debit, credit, projectId, sequence
                        ) VALUES (
                            @id, @checkId, @entryType, @accountId, @description,
                            @debit, @credit, @projectId, @sequence
                        )
                    `, {
                        id: crypto.randomUUID(),
                        checkId: checkId,
                        entryType: 'Cash',
                        accountId: entry.accountId,
                        description: entry.description || null,
                        debit: parseFloat(entry.debit) || 0,
                        credit: parseFloat(entry.credit) || 0,
                        projectId: entry.projectId || null,
                        sequence: i + 1
                    }, transaction);
                }
            }

            // 返回 checkId，在事務提交後再獲取完整資料
            return checkId;
        }).then(async (checkId) => {
            // 事務提交後再獲取完整資料
            return await this.getCheckById(checkId);
        });
    },

    /**
     * 更新支票（含分錄）
     */
    async updateCheck(id: string, data: any) {
        return await executeTransaction(async (transaction) => {
            // 驗證支票是否存在
            const existingCheck = await executeQueryOne<any>(`
                SELECT id FROM Checks WHERE id = @id
            `, { id }, transaction);
            
            if (!existingCheck) {
                throw new Error('找不到指定的支票');
            }

            // 更新支票主表
            const updateFields: string[] = [];
            const params: any = { id };

            if (data.checkNumber !== undefined) {
                updateFields.push('checkNumber = @checkNumber');
                params.checkNumber = data.checkNumber;
            }
            if (data.amount !== undefined) {
                updateFields.push('amount = @amount');
                params.amount = parseFloat(data.amount);
            }
            if (data.bankAccountId !== undefined) {
                // 驗證 bankAccountId 是否存在
                const bankAccount = await executeQuery<any>(`
                    SELECT id FROM BankAccounts WHERE id = @bankAccountId
                `, { bankAccountId: data.bankAccountId }, transaction);
                
                if (bankAccount.length === 0) {
                    throw new Error('找不到指定的銀行帳戶');
                }
                updateFields.push('bankAccountId = @bankAccountId');
                params.bankAccountId = data.bankAccountId;
            }
            if (data.payee !== undefined) {
                updateFields.push('payee = @payee');
                params.payee = data.payee;
            }
            if (data.issueDate !== undefined) {
                updateFields.push('issueDate = @issueDate');
                params.issueDate = data.issueDate;
            }
            if (data.dueDate !== undefined) {
                updateFields.push('dueDate = @dueDate');
                params.dueDate = data.dueDate;
            }
            if (data.status !== undefined) {
                updateFields.push('status = @status');
                params.status = data.status;
            }
            if (data.checkType !== undefined) {
                updateFields.push('checkType = @checkType');
                params.checkType = data.checkType;
            }
            if (data.isConsignment !== undefined) {
                updateFields.push('isConsignment = @isConsignment');
                params.isConsignment = data.isConsignment ? 1 : 0;
            }
            if (data.projectId !== undefined) {
                if (data.projectId) {
                    // 驗證 projectId 是否存在
                    const project = await executeQuery<any>(`
                        SELECT id FROM Projects WHERE id = @projectId
                    `, { projectId: data.projectId }, transaction);
                    
                    if (project.length === 0) {
                        throw new Error('找不到指定的專案');
                    }
                }
                updateFields.push('projectId = @projectId');
                params.projectId = data.projectId || null;
            }
            if (data.notes !== undefined) {
                updateFields.push('notes = @notes');
                params.notes = data.notes || null;
            }

            if (updateFields.length > 0) {
                updateFields.push('updatedAt = GETDATE()');
                await executeCommand(`
                    UPDATE Checks SET 
                        ${updateFields.join(', ')}
                    WHERE id = @id
                `, params, transaction);
            }

            // 更新分錄：先刪除舊分錄，再新增新分錄
            if (data.issueEntries !== undefined || data.cashEntries !== undefined) {
                // 刪除舊分錄
                await executeCommand(`
                    DELETE FROM CheckEntries WHERE checkId = @checkId
                `, { checkId: id }, transaction);

                // 新增開立分錄
                if (data.issueEntries && Array.isArray(data.issueEntries) && data.issueEntries.length > 0) {
                    for (let i = 0; i < data.issueEntries.length; i++) {
                        const entry = data.issueEntries[i];
                        
                        // 驗證 accountId 是否存在且不為空
                        if (!entry.accountId || entry.accountId.trim() === '') {
                            throw new Error(`第 ${i + 1} 筆開立分錄缺少會計科目 ID`);
                        }
                        
                        const account = await executeQuery<any>(`
                            SELECT id FROM AccountSubjects WHERE id = @accountId
                        `, { accountId: entry.accountId }, transaction);
                        
                        if (account.length === 0) {
                            throw new Error(`找不到指定的會計科目 ID: ${entry.accountId}（第 ${i + 1} 筆開立分錄）`);
                        }

                        await executeCommand(`
                            INSERT INTO CheckEntries (
                                id, checkId, entryType, accountId, description,
                                debit, credit, projectId, sequence
                            ) VALUES (
                                @id, @checkId, @entryType, @accountId, @description,
                                @debit, @credit, @projectId, @sequence
                            )
                        `, {
                            id: crypto.randomUUID(),
                            checkId: id,
                            entryType: 'Issue',
                            accountId: entry.accountId,
                            description: entry.description || null,
                            debit: parseFloat(entry.debit) || 0,
                            credit: parseFloat(entry.credit) || 0,
                            projectId: entry.projectId || null,
                            sequence: i + 1
                        }, transaction);
                    }
                }

                // 新增兌現分錄
                if (data.cashEntries && Array.isArray(data.cashEntries) && data.cashEntries.length > 0) {
                    for (let i = 0; i < data.cashEntries.length; i++) {
                        const entry = data.cashEntries[i];
                        
                        // 驗證 accountId 是否存在且不為空
                        if (!entry.accountId || entry.accountId.trim() === '') {
                            throw new Error(`第 ${i + 1} 筆兌現分錄缺少會計科目 ID`);
                        }
                        
                        const account = await executeQuery<any>(`
                            SELECT id FROM AccountSubjects WHERE id = @accountId
                        `, { accountId: entry.accountId }, transaction);
                        
                        if (account.length === 0) {
                            throw new Error(`找不到指定的會計科目 ID: ${entry.accountId}（第 ${i + 1} 筆兌現分錄）`);
                        }

                        await executeCommand(`
                            INSERT INTO CheckEntries (
                                id, checkId, entryType, accountId, description,
                                debit, credit, projectId, sequence
                            ) VALUES (
                                @id, @checkId, @entryType, @accountId, @description,
                                @debit, @credit, @projectId, @sequence
                            )
                        `, {
                            id: crypto.randomUUID(),
                            checkId: id,
                            entryType: 'Cash',
                            accountId: entry.accountId,
                            description: entry.description || null,
                            debit: parseFloat(entry.debit) || 0,
                            credit: parseFloat(entry.credit) || 0,
                            projectId: entry.projectId || null,
                            sequence: i + 1
                        }, transaction);
                    }
                }
            }

            // 返回 id，在事務提交後再獲取完整資料
            return id;
        }).then(async (id) => {
            // 事務提交後再獲取完整資料
            return await this.getCheckById(id);
        });
    },

    /**
     * 刪除支票（會自動刪除相關分錄，因為有 CASCADE）
     */
    async deleteCheck(id: string) {
        const affectedRows = await executeCommand(`
            DELETE FROM Checks WHERE id = @id
        `, { id });
        return affectedRows > 0;
    },

    /**
     * 取得到期支票
     */
    async getMaturityChecks() {
        const checks = await executeQuery<any>(`
            SELECT 
                c.id, c.checkNumber, c.amount, c.bankAccountId, 
                c.payee, c.issueDate, c.dueDate, c.status, 
                c.checkType, c.isConsignment, c.projectId, c.notes,
                ba.accountNumber as bankAccountNumber,
                ba.accountName as bankAccountName,
                bk.name as bankName,
                br.name as branchName,
                p.code as projectCode,
                p.name as projectName
            FROM Checks c
            INNER JOIN BankAccounts ba ON c.bankAccountId = ba.id
            INNER JOIN Banks bk ON ba.bankId = bk.id
            LEFT JOIN Branches br ON ba.branchId = br.id
            LEFT JOIN Projects p ON c.projectId = p.id
            WHERE c.dueDate <= GETDATE() AND c.status != '已兌現'
            ORDER BY c.dueDate ASC
        `);
        return checks;
    }
};

