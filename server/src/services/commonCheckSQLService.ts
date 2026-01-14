/**
 * 常用支票服務層
 * 處理與 SQL Server 的資料互動
 */

import { executeQuery, executeCommand } from '../utils/db';
import crypto from 'crypto';
import { SQLCommonCheck } from '../models/SQLCommonCheck';

export const commonCheckSQLService = {
    /**
     * 取得所有常用支票（含關聯資訊）
     */
    async getAllCommonChecks() {
        return await executeQuery<SQLCommonCheck>(`
            SELECT 
                cc.id, cc.name, cc.checkType, cc.bankAccountId, 
                cc.amount, cc.payee, cc.project, cc.description, 
                cc.createdAt, cc.updatedAt,
                ba.accountNumber as bankAccountNumber,
                ba.accountName as bankAccountName,
                bk.name as bankName,
                br.name as branchName,
                p.id as projectId,
                p.code as projectCode,
                p.name as projectName,
                p.company as projectCompany
            FROM CommonChecks cc
            INNER JOIN BankAccounts ba ON cc.bankAccountId = ba.id
            INNER JOIN Banks bk ON ba.bankId = bk.id
            LEFT JOIN Branches br ON ba.branchId = br.id
            LEFT JOIN Projects p ON cc.project = p.code
            ORDER BY cc.name
        `);
    },

    /**
     * 取得單一常用支票
     */
    async getCommonCheckById(id: string) {
        const result = await executeQuery<SQLCommonCheck>(`
            SELECT 
                cc.id, cc.name, cc.checkType, cc.bankAccountId, 
                cc.amount, cc.payee, cc.project, cc.description, 
                cc.createdAt, cc.updatedAt,
                ba.accountNumber as bankAccountNumber,
                ba.accountName as bankAccountName,
                bk.name as bankName,
                br.name as branchName,
                p.id as projectId,
                p.code as projectCode,
                p.name as projectName,
                p.company as projectCompany
            FROM CommonChecks cc
            INNER JOIN BankAccounts ba ON cc.bankAccountId = ba.id
            INNER JOIN Banks bk ON ba.bankId = bk.id
            LEFT JOIN Branches br ON ba.branchId = br.id
            LEFT JOIN Projects p ON cc.project = p.code
            WHERE cc.id = @id
        `, { id });
        return result[0];
    },

    /**
     * 建立新常用支票
     */
    async createCommonCheck(data: any) {
        const id = crypto.randomUUID();
        
        // 驗證必填欄位
        if (!data.name || !data.checkType || !data.bankAccountId || !data.payee) {
            throw new Error('缺少必填欄位：name, checkType, bankAccountId, payee');
        }

        // 驗證 bankAccountId 是否存在
        const bankAccount = await executeQuery<any>(`
            SELECT id FROM BankAccounts WHERE id = @bankAccountId
        `, { bankAccountId: data.bankAccountId });
        
        if (bankAccount.length === 0) {
            throw new Error('找不到指定的銀行帳戶');
        }

        // 驗證 projectId 是否存在（如果提供）
        let projectCode = null;
        if (data.projectId) {
            const project = await executeQuery<any>(`
                SELECT code FROM Projects WHERE id = @projectId
            `, { projectId: data.projectId });
            
            if (project.length === 0) {
                throw new Error('找不到指定的專案');
            }
            projectCode = project[0].code;
        } else if (data.projectCode) {
            // 如果提供 projectCode，驗證是否存在
            const project = await executeQuery<any>(`
                SELECT code FROM Projects WHERE code = @projectCode
            `, { projectCode: data.projectCode });
            
            if (project.length === 0) {
                throw new Error('找不到指定的專案代碼');
            }
            projectCode = data.projectCode;
        }

        const query = `
            INSERT INTO CommonChecks (
                id, name, checkType, bankAccountId, 
                amount, payee, project, description
            ) VALUES (
                @id, @name, @checkType, @bankAccountId, 
                @amount, @payee, @project, @description
            )
        `;
        await executeCommand(query, {
            id,
            name: data.name,
            checkType: data.checkType,
            bankAccountId: data.bankAccountId,
            amount: data.amount ? parseFloat(data.amount) : null,
            payee: data.payee,
            project: projectCode,
            description: data.description || null
        });
        return await this.getCommonCheckById(id);
    },

    /**
     * 更新常用支票
     */
    async updateCommonCheck(id: string, data: any) {
        // 驗證 bankAccountId 是否存在（如果提供）
        if (data.bankAccountId) {
            const bankAccount = await executeQuery<any>(`
                SELECT id FROM BankAccounts WHERE id = @bankAccountId
            `, { bankAccountId: data.bankAccountId });
            
            if (bankAccount.length === 0) {
                throw new Error('找不到指定的銀行帳戶');
            }
        }

        const updateFields: string[] = [];
        const params: any = { id };

        if (data.name !== undefined) {
            updateFields.push('name = @name');
            params.name = data.name;
        }
        if (data.checkType !== undefined) {
            updateFields.push('checkType = @checkType');
            params.checkType = data.checkType;
        }
        if (data.bankAccountId !== undefined) {
            updateFields.push('bankAccountId = @bankAccountId');
            params.bankAccountId = data.bankAccountId;
        }
        if (data.amount !== undefined) {
            updateFields.push('amount = @amount');
            params.amount = data.amount ? parseFloat(data.amount) : null;
        }
        if (data.payee !== undefined) {
            updateFields.push('payee = @payee');
            params.payee = data.payee;
        }
        if (data.description !== undefined) {
            updateFields.push('description = @description');
            params.description = data.description || null;
        }
        if (data.projectId !== undefined || data.projectCode !== undefined) {
            let projectCode = null;
            if (data.projectId) {
                const project = await executeQuery<any>(`
                    SELECT code FROM Projects WHERE id = @projectId
                `, { projectId: data.projectId });
                
                if (project.length === 0) {
                    throw new Error('找不到指定的專案');
                }
                projectCode = project[0].code;
            } else if (data.projectCode) {
                const project = await executeQuery<any>(`
                    SELECT code FROM Projects WHERE code = @projectCode
                `, { projectCode: data.projectCode });
                
                if (project.length === 0) {
                    throw new Error('找不到指定的專案代碼');
                }
                projectCode = data.projectCode;
            }
            updateFields.push('project = @project');
            params.project = projectCode;
        }

        if (updateFields.length === 0) {
            throw new Error('沒有要更新的欄位');
        }

        updateFields.push('updatedAt = GETDATE()');

        const query = `
            UPDATE CommonChecks SET 
                ${updateFields.join(', ')}
            WHERE id = @id
        `;
        await executeCommand(query, params);
        return await this.getCommonCheckById(id);
    },

    /**
     * 刪除常用支票
     */
    async deleteCommonCheck(id: string) {
        const affectedRows = await executeCommand(`DELETE FROM CommonChecks WHERE id = @id`, { id });
        return affectedRows > 0;
    }
};

