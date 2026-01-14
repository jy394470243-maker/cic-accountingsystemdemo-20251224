/**
 * 銀行服務層
 * 處理與 SQL Server 的資料互動
 */

import { executeQuery, executeCommand } from '../utils/db';
import crypto from 'crypto';
import { SQLBank } from '../models/SQLBank';

export const bankSQLService = {
    /**
     * 取得所有銀行
     */
    async getAllBanks() {
        return await executeQuery<SQLBank>(`
            SELECT 
                id, code, name, country, swiftCode, phone, 
                establishmentDate, address, notes, isActive,
                createdAt, updatedAt
            FROM Banks
            ORDER BY code
        `);
    },

    /**
     * 取得單一銀行
     */
    async getBankById(id: string) {
        const result = await executeQuery<SQLBank>(`
            SELECT * FROM Banks WHERE id = @id
        `, { id });
        return result[0];
    },

    /**
     * 根據代碼取得銀行
     */
    async getBankByCode(code: string) {
        const result = await executeQuery<SQLBank>(`
            SELECT * FROM Banks WHERE code = @code
        `, { code });
        return result[0];
    },

    /**
     * 建立新銀行
     */
    async createBank(data: any) {
        // 檢查銀行代碼是否已存在
        const existing = await this.getBankByCode(data.code);
        if (existing) {
            throw new Error(`銀行代碼 ${data.code} 已存在`);
        }

        const id = crypto.randomUUID();
        const query = `
            INSERT INTO Banks (
                id, code, name, country, swiftCode, phone,
                establishmentDate, address, notes, isActive
            ) VALUES (
                @id, @code, @name, @country, @swiftCode, @phone,
                @establishmentDate, @address, @notes, @isActive
            )
        `;
        await executeCommand(query, {
            id,
            code: data.code,
            name: data.name,
            country: data.country || '台灣',
            swiftCode: data.swiftCode || null,
            phone: data.phone || null,
            establishmentDate: data.establishmentDate || null,
            address: data.address || null,
            notes: data.notes || null,
            isActive: data.isActive !== undefined ? (data.isActive ? 1 : 0) : 1
        });
        return await this.getBankById(id);
    },

    /**
     * 更新銀行
     */
    async updateBank(id: string, data: any) {
        const query = `
            UPDATE Banks SET 
                code = @code,
                name = @name,
                country = @country,
                swiftCode = @swiftCode,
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
            code: data.code,
            name: data.name,
            country: data.country,
            swiftCode: data.swiftCode || null,
            phone: data.phone || null,
            establishmentDate: data.establishmentDate || null,
            address: data.address || null,
            notes: data.notes || null,
            isActive: data.isActive !== undefined ? (data.isActive ? 1 : 0) : 1
        });
        return await this.getBankById(id);
    },

    /**
     * 刪除銀行
     */
    async deleteBank(id: string) {
        const affectedRows = await executeCommand(`DELETE FROM Banks WHERE id = @id`, { id });
        return affectedRows > 0;
    }
};

