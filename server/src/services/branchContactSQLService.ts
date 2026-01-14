/**
 * 分行聯絡人服務層
 * 處理與 SQL Server 的資料互動
 */

import { executeQuery, executeCommand } from '../utils/db';
import crypto from 'crypto';
import { SQLBranchContact } from '../models/SQLBranchContact';

export const branchContactSQLService = {
    /**
     * 取得所有分行聯絡人
     */
    async getAllBranchContacts() {
        return await executeQuery<SQLBranchContact>(`
            SELECT * FROM BranchContacts
            ORDER BY branchId, priority
        `);
    },

    /**
     * 根據分行ID取得聯絡人列表
     */
    async getBranchContactsByBranchId(branchId: string) {
        return await executeQuery<SQLBranchContact>(`
            SELECT * FROM BranchContacts
            WHERE branchId = @branchId
            ORDER BY priority
        `, { branchId });
    },

    /**
     * 取得單一聯絡人
     */
    async getBranchContactById(id: string) {
        const result = await executeQuery<SQLBranchContact>(`
            SELECT * FROM BranchContacts WHERE id = @id
        `, { id });
        return result[0];
    },

    /**
     * 建立新聯絡人
     */
    async createBranchContact(data: any) {
        const id = crypto.randomUUID();
        
        // 如果提供 branchCode，需要轉換為 branchId
        let branchId = data.branchId;
        if (!branchId && data.branchCode) {
            const branch = await executeQuery<any>(`
                SELECT id FROM Branches WHERE code = @branchCode
            `, { branchCode: data.branchCode });
            if (branch.length === 0) {
                throw new Error('找不到指定的分行');
            }
            branchId = branch[0].id;
        }

        if (!branchId) {
            throw new Error('必須提供 branchId 或 branchCode');
        }

        const query = `
            INSERT INTO BranchContacts (
                id, branchId, priority, name, phone, notes, isActive
            ) VALUES (
                @id, @branchId, @priority, @name, @phone, @notes, @isActive
            )
        `;
        await executeCommand(query, {
            id,
            branchId,
            priority: data.priority || '1',
            name: data.name,
            phone: data.phone || null,
            notes: data.notes || null,
            isActive: data.isActive !== undefined ? (data.isActive ? 1 : 0) : 1
        });
        return await this.getBranchContactById(id);
    },

    /**
     * 批次建立聯絡人
     */
    async createBranchContacts(branchId: string, contacts: any[]) {
        const results = [];
        for (const contact of contacts) {
            const result = await this.createBranchContact({
                ...contact,
                branchId
            });
            results.push(result);
        }
        return results;
    },

    /**
     * 更新聯絡人
     */
    async updateBranchContact(id: string, data: any) {
        let branchId = data.branchId;
        if (!branchId && data.branchCode) {
            const branch = await executeQuery<any>(`
                SELECT id FROM Branches WHERE code = @branchCode
            `, { branchCode: data.branchCode });
            if (branch.length === 0) {
                throw new Error('找不到指定的分行');
            }
            branchId = branch[0].id;
        }

        const query = `
            UPDATE BranchContacts SET 
                branchId = @branchId,
                priority = @priority,
                name = @name,
                phone = @phone,
                notes = @notes,
                isActive = @isActive,
                updatedAt = GETDATE()
            WHERE id = @id
        `;
        await executeCommand(query, {
            id,
            branchId: branchId || data.branchId,
            priority: data.priority,
            name: data.name,
            phone: data.phone || null,
            notes: data.notes || null,
            isActive: data.isActive !== undefined ? (data.isActive ? 1 : 0) : 1
        });
        return await this.getBranchContactById(id);
    },

    /**
     * 刪除聯絡人
     */
    async deleteBranchContact(id: string) {
        const affectedRows = await executeCommand(`DELETE FROM BranchContacts WHERE id = @id`, { id });
        return affectedRows > 0;
    },

    /**
     * 根據分行ID刪除所有聯絡人
     */
    async deleteBranchContactsByBranchId(branchId: string) {
        const affectedRows = await executeCommand(
            `DELETE FROM BranchContacts WHERE branchId = @branchId`,
            { branchId }
        );
        return affectedRows;
    }
};

