/**
 * 銀行帳戶服務層
 * 處理與 SQL Server 的資料互動
 */

import { executeQuery, executeCommand } from '../utils/db';
import crypto from 'crypto';
import { SQLBankAccount } from '../models/SQLBankAccount';

export const bankAccountSQLService = {
    /**
     * 取得所有銀行帳戶（含關聯資訊）
     */
    async getAllBankAccounts() {
        return await executeQuery<SQLBankAccount>(`
            SELECT 
                ba.id, ba.bankId, ba.branchId, ba.accountNumber, ba.accountName,
                ba.accountType, ba.currency, ba.ownerType, ba.ownerId,
                ba.feeAmount, ba.delayDays, ba.balance, ba.isActive,
                ba.createdAt, ba.updatedAt,
                bk.code as bankCode, bk.name as bankName,
                br.code as branchCode, br.name as branchName,
                CASE 
                    WHEN ba.ownerType = 'Companies' THEN (SELECT companyName FROM Companies WHERE id = ba.ownerId)
                    WHEN ba.ownerType = 'Vendors' THEN (SELECT companyName FROM Vendors WHERE id = ba.ownerId)
                    WHEN ba.ownerType = 'Customers' THEN (SELECT companyName FROM Customers WHERE id = ba.ownerId)
                    ELSE NULL
                END as ownerName
            FROM BankAccounts ba
            INNER JOIN Banks bk ON ba.bankId = bk.id
            LEFT JOIN Branches br ON ba.branchId = br.id
            ORDER BY ba.accountNumber
        `);
    },

    /**
     * 取得單一銀行帳戶
     */
    async getBankAccountById(id: string) {
        const result = await executeQuery<SQLBankAccount>(`
            SELECT 
                ba.*,
                bk.code as bankCode, bk.name as bankName,
                br.code as branchCode, br.name as branchName,
                CASE 
                    WHEN ba.ownerType = 'Companies' THEN (SELECT companyName FROM Companies WHERE id = ba.ownerId)
                    WHEN ba.ownerType = 'Vendors' THEN (SELECT companyName FROM Vendors WHERE id = ba.ownerId)
                    WHEN ba.ownerType = 'Customers' THEN (SELECT companyName FROM Customers WHERE id = ba.ownerId)
                    ELSE NULL
                END as ownerName
            FROM BankAccounts ba
            INNER JOIN Banks bk ON ba.bankId = bk.id
            LEFT JOIN Branches br ON ba.branchId = br.id
            WHERE ba.id = @id
        `, { id });
        return result[0];
    },

    /**
     * 根據帳號取得銀行帳戶
     */
    async getBankAccountByAccountNumber(accountNumber: string) {
        const result = await executeQuery<SQLBankAccount>(`
            SELECT * FROM BankAccounts WHERE accountNumber = @accountNumber
        `, { accountNumber });
        return result[0];
    },

    /**
     * 建立新銀行帳戶
     */
    async createBankAccount(data: any) {
        const id = crypto.randomUUID();
        
        // 轉換 bankCode 為 bankId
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

        // 轉換 branchCode 為 branchId
        let branchId = data.branchId || null;
        if (!branchId && data.branchCode && bankId) {
            const branch = await executeQuery<any>(`
                SELECT id FROM Branches WHERE code = @branchCode AND bankId = @bankId
            `, { branchCode: data.branchCode, bankId });
            if (branch.length > 0) {
                branchId = branch[0].id;
            }
        }

        // 轉換 ownerName 為 ownerId
        let ownerId = data.ownerId || null;
        if (!ownerId && data.ownerName && data.ownerType) {
            let tableName = '';
            if (data.ownerType === 'Companies' || data.ownerType === 'company') {
                tableName = 'Companies';
            } else if (data.ownerType === 'Vendors' || data.ownerType === 'vendor') {
                tableName = 'Vendors';
            } else if (data.ownerType === 'Customers' || data.ownerType === 'customer') {
                tableName = 'Customers';
            }
            
            if (tableName) {
                const owner = await executeQuery<any>(`
                    SELECT id FROM ${tableName} WHERE companyName = @ownerName
                `, { ownerName: data.ownerName });
                if (owner.length > 0) {
                    ownerId = owner[0].id;
                }
            }
        }

        // 統一 ownerType 格式為表名（Companies/Customers/Vendors）
        let ownerType = data.ownerType;
        if (ownerType === 'company') ownerType = 'Companies';
        if (ownerType === 'vendor') ownerType = 'Vendors';
        if (ownerType === 'customer') ownerType = 'Customers';

        const query = `
            INSERT INTO BankAccounts (
                id, bankId, branchId, accountNumber, accountName,
                accountType, currency, ownerType, ownerId,
                feeAmount, delayDays, balance, isActive
            ) VALUES (
                @id, @bankId, @branchId, @accountNumber, @accountName,
                @accountType, @currency, @ownerType, @ownerId,
                @feeAmount, @delayDays, @balance, @isActive
            )
        `;
        await executeCommand(query, {
            id,
            bankId,
            branchId,
            accountNumber: data.accountNumber,
            accountName: data.accountName,
            accountType: data.accountType,
            currency: data.currency || 'TWD',
            ownerType: ownerType || null,
            ownerId,
            feeAmount: data.feeAmount || null,
            delayDays: data.delayDays || null,
            balance: data.balance || 0,
            isActive: data.isActive !== undefined ? (data.isActive ? 1 : 0) : 1
        });
        return await this.getBankAccountById(id);
    },

    /**
     * 更新銀行帳戶
     */
    async updateBankAccount(id: string, data: any) {
        // 轉換 bankCode 為 bankId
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

        // 轉換 branchCode 為 branchId
        let branchId = data.branchId;
        if (data.branchCode !== undefined) {
            if (data.branchCode && bankId) {
                const branch = await executeQuery<any>(`
                    SELECT id FROM Branches WHERE code = @branchCode AND bankId = @bankId
                `, { branchCode: data.branchCode, bankId });
                if (branch.length > 0) {
                    branchId = branch[0].id;
                } else {
                    branchId = null;
                }
            } else {
                branchId = null;
            }
        }

        // 轉換 ownerName 為 ownerId
        let ownerId = data.ownerId;
        if (data.ownerName !== undefined && data.ownerType) {
            let tableName = '';
            if (data.ownerType === 'Companies' || data.ownerType === 'company') {
                tableName = 'Companies';
            } else if (data.ownerType === 'Vendors' || data.ownerType === 'vendor') {
                tableName = 'Vendors';
            } else if (data.ownerType === 'Customers' || data.ownerType === 'customer') {
                tableName = 'Customers';
            }
            
            if (tableName && data.ownerName) {
                const owner = await executeQuery<any>(`
                    SELECT id FROM ${tableName} WHERE companyName = @ownerName
                `, { ownerName: data.ownerName });
                if (owner.length > 0) {
                    ownerId = owner[0].id;
                } else {
                    ownerId = null;
                }
            } else {
                ownerId = null;
            }
        }

        // 統一 ownerType 格式為表名（Companies/Customers/Vendors）
        let ownerType = data.ownerType;
        if (ownerType === 'company') ownerType = 'Companies';
        if (ownerType === 'vendor') ownerType = 'Vendors';
        if (ownerType === 'customer') ownerType = 'Customers';

        const query = `
            UPDATE BankAccounts SET 
                bankId = @bankId,
                branchId = @branchId,
                accountNumber = @accountNumber,
                accountName = @accountName,
                accountType = @accountType,
                currency = @currency,
                ownerType = @ownerType,
                ownerId = @ownerId,
                feeAmount = @feeAmount,
                delayDays = @delayDays,
                balance = @balance,
                isActive = @isActive,
                updatedAt = GETDATE()
            WHERE id = @id
        `;
        await executeCommand(query, {
            id,
            bankId,
            branchId,
            accountNumber: data.accountNumber,
            accountName: data.accountName,
            accountType: data.accountType,
            currency: data.currency,
            ownerType: ownerType || null,
            ownerId,
            feeAmount: data.feeAmount || null,
            delayDays: data.delayDays || null,
            balance: data.balance !== undefined ? data.balance : 0,
            isActive: data.isActive !== undefined ? (data.isActive ? 1 : 0) : 1
        });
        return await this.getBankAccountById(id);
    },

    /**
     * 刪除銀行帳戶
     */
    async deleteBankAccount(id: string) {
        const affectedRows = await executeCommand(`DELETE FROM BankAccounts WHERE id = @id`, { id });
        return affectedRows > 0;
    }
};

