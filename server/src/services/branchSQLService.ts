/**
 * 分行服務層
 * 處理與 SQL Server 的資料互動
 */

import { executeQuery, executeCommand } from '../utils/db';
import crypto from 'crypto';
import { SQLBranch } from '../models/SQLBranch';

export const branchSQLService = {
    /**
     * 取得所有分行（含銀行資訊）
     */
    async getAllBranches() {
        return await executeQuery<SQLBranch>(`
            SELECT 
                b.id, b.bankId, b.code, b.name, b.phone,
                b.establishmentDate, b.address, b.notes, b.isActive,
                b.createdAt, b.updatedAt,
                bk.code as bankCode, bk.name as bankName
            FROM Branches b
            INNER JOIN Banks bk ON b.bankId = bk.id
            ORDER BY bk.code, b.code
        `);
    },

    /**
     * 根據銀行ID取得分行列表
     */
    async getBranchesByBankId(bankId: string) {
        return await executeQuery<SQLBranch>(`
            SELECT 
                b.id, b.bankId, b.code, b.name, b.phone,
                b.establishmentDate, b.address, b.notes, b.isActive,
                b.createdAt, b.updatedAt,
                bk.code as bankCode, bk.name as bankName
            FROM Branches b
            INNER JOIN Banks bk ON b.bankId = bk.id
            WHERE b.bankId = @bankId
            ORDER BY b.code
        `, { bankId });
    },

    /**
     * 根據銀行代碼取得分行列表
     */
    async getBranchesByBankCode(bankCode: string) {
        return await executeQuery<SQLBranch>(`
            SELECT 
                b.id, b.bankId, b.code, b.name, b.phone,
                b.establishmentDate, b.address, b.notes, b.isActive,
                b.createdAt, b.updatedAt,
                bk.code as bankCode, bk.name as bankName
            FROM Branches b
            INNER JOIN Banks bk ON b.bankId = bk.id
            WHERE bk.code = @bankCode
            ORDER BY b.code
        `, { bankCode });
    },

    /**
     * 取得單一分行
     */
    async getBranchById(id: string) {
        const result = await executeQuery<SQLBranch>(`
            SELECT 
                b.*,
                bk.code as bankCode, bk.name as bankName
            FROM Branches b
            INNER JOIN Banks bk ON b.bankId = bk.id
            WHERE b.id = @id
        `, { id });
        return result[0];
    },

    /**
     * 建立新分行
     */
    async createBranch(data: any) {
        const id = crypto.randomUUID();
        
        // 如果提供 bankCode，需要轉換為 bankId
        let bankId = data.bankId;
        if (!bankId && data.bankCode) {
            const bank = await executeQuery<any>(`
                SELECT id FROM Banks WHERE code = @bankCode
            `, { bankCode: data.bankCode });
            if (bank.length === 0) {
                throw new Error('找不到指定的銀行');
            }
            bankId = bank[0].id;
        }

        if (!bankId) {
            throw new Error('必須提供 bankId 或 bankCode');
        }

        const query = `
            INSERT INTO Branches (
                id, bankId, code, name, phone,
                establishmentDate, address, notes, isActive
            ) VALUES (
                @id, @bankId, @code, @name, @phone,
                @establishmentDate, @address, @notes, @isActive
            )
        `;
        await executeCommand(query, {
            id,
            bankId,
            code: data.code,
            name: data.name,
            phone: data.phone || null,
            establishmentDate: data.establishmentDate || null,
            address: data.address || null,
            notes: data.notes || null,
            isActive: data.isActive !== undefined ? (data.isActive ? 1 : 0) : 1
        });
        return await this.getBranchById(id);
    },

    /**
     * 更新分行
     */
    async updateBranch(id: string, data: any) {
        let bankId = data.bankId;
        if (!bankId && data.bankCode) {
            const bank = await executeQuery<any>(`
                SELECT id FROM Banks WHERE code = @bankCode
            `, { bankCode: data.bankCode });
            if (bank.length === 0) {
                throw new Error('找不到指定的銀行');
            }
            bankId = bank[0].id;
        }

        const query = `
            UPDATE Branches SET 
                bankId = @bankId,
                code = @code,
                name = @name,
                phone = @phone,
                establishmentDate = @establishmentDate,
                address = @address,
                notes = @notes,
                isActive = @isActive,
                updatedAt = GETDATE()
            WHERE id = @id
        `;
        await executeCommand(query, {
            id,
            bankId: bankId || data.bankId,
            code: data.code,
            name: data.name,
            phone: data.phone || null,
            establishmentDate: data.establishmentDate || null,
            address: data.address || null,
            notes: data.notes || null,
            isActive: data.isActive !== undefined ? (data.isActive ? 1 : 0) : 1
        });
        return await this.getBranchById(id);
    },

    /**
     * 刪除分行
     */
    async deleteBranch(id: string) {
        const affectedRows = await executeCommand(`DELETE FROM Branches WHERE id = @id`, { id });
        return affectedRows > 0;
    }
};



