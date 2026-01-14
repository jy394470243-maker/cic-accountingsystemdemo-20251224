/**
 * 固定資產服務層
 * 處理與 SQL Server 的資料互動
 */

import { executeQuery, executeCommand } from '../utils/db';
import crypto from 'crypto';
import { SQLFixedAsset, SQLFixedAssetDepreciationRecord, SQLFixedAssetMaintenanceRecord } from '../models/SQLFixedAsset';

export const fixedAssetSQLService = {
    /**
     * 取得所有固定資產
     */
    async getAllFixedAssets() {
        return await executeQuery<SQLFixedAsset>(`
            SELECT 
                id, assetCode, assetName, category, vendor, purchaseDate,
                purchaseCost, depreciationMethod, usefulLife, accumulatedDepreciation,
                netValue, warrantyExpiry, department, custodian, location,
                status, remarks, isActive, createdAt, updatedAt
            FROM FixedAssets
            WHERE isActive = 1
            ORDER BY assetCode
        `);
    },

    /**
     * 取得單一固定資產
     */
    async getFixedAssetById(id: string) {
        const result = await executeQuery<SQLFixedAsset>(`
            SELECT * FROM FixedAssets WHERE id = @id
        `, { id });
        return result[0];
    },

    /**
     * 根據資產編號取得固定資產
     */
    async getFixedAssetByCode(assetCode: string) {
        const result = await executeQuery<SQLFixedAsset>(`
            SELECT * FROM FixedAssets WHERE assetCode = @assetCode
        `, { assetCode });
        return result[0];
    },

    /**
     * 建立新固定資產
     */
    async createFixedAsset(data: any) {
        // 檢查資產編號是否已存在
        const existing = await this.getFixedAssetByCode(data.assetCode);
        if (existing) {
            throw new Error(`資產編號 ${data.assetCode} 已存在`);
        }

        const id = crypto.randomUUID();
        const query = `
            INSERT INTO FixedAssets (
                id, assetCode, assetName, category, vendor, purchaseDate,
                purchaseCost, depreciationMethod, usefulLife, accumulatedDepreciation,
                netValue, warrantyExpiry, department, custodian, location,
                status, remarks, isActive
            ) VALUES (
                @id, @assetCode, @assetName, @category, @vendor, @purchaseDate,
                @purchaseCost, @depreciationMethod, @usefulLife, @accumulatedDepreciation,
                @netValue, @warrantyExpiry, @department, @custodian, @location,
                @status, @remarks, @isActive
            )
        `;
        await executeCommand(query, {
            id,
            assetCode: data.assetCode,
            assetName: data.assetName,
            category: data.category || null,
            vendor: data.vendor || null,
            purchaseDate: data.purchaseDate || null,
            purchaseCost: data.purchaseCost || null,
            depreciationMethod: data.depreciationMethod || null,
            usefulLife: data.usefulLife || null,
            accumulatedDepreciation: data.accumulatedDepreciation || 0,
            netValue: data.netValue || null,
            warrantyExpiry: data.warrantyExpiry || null,
            department: data.department || null,
            custodian: data.custodian || null,
            location: data.location || null,
            status: data.status || '正常使用',
            remarks: data.remarks || null,
            isActive: data.isActive !== undefined ? (data.isActive ? 1 : 0) : 1
        });
        return await this.getFixedAssetById(id);
    },

    /**
     * 更新固定資產
     */
    async updateFixedAsset(id: string, data: any) {
        const query = `
            UPDATE FixedAssets SET 
                assetCode = @assetCode,
                assetName = @assetName,
                category = @category,
                vendor = @vendor,
                purchaseDate = @purchaseDate,
                purchaseCost = @purchaseCost,
                depreciationMethod = @depreciationMethod,
                usefulLife = @usefulLife,
                accumulatedDepreciation = @accumulatedDepreciation,
                netValue = @netValue,
                warrantyExpiry = @warrantyExpiry,
                department = @department,
                custodian = @custodian,
                location = @location,
                status = @status,
                remarks = @remarks,
                isActive = @isActive,
                updatedAt = GETDATE()
            WHERE id = @id
        `;
        await executeCommand(query, {
            id,
            assetCode: data.assetCode,
            assetName: data.assetName,
            category: data.category || null,
            vendor: data.vendor || null,
            purchaseDate: data.purchaseDate || null,
            purchaseCost: data.purchaseCost || null,
            depreciationMethod: data.depreciationMethod || null,
            usefulLife: data.usefulLife || null,
            accumulatedDepreciation: data.accumulatedDepreciation || 0,
            netValue: data.netValue || null,
            warrantyExpiry: data.warrantyExpiry || null,
            department: data.department || null,
            custodian: data.custodian || null,
            location: data.location || null,
            status: data.status || '正常使用',
            remarks: data.remarks || null,
            isActive: data.isActive !== undefined ? (data.isActive ? 1 : 0) : 1
        });
        return await this.getFixedAssetById(id);
    },

    /**
     * 刪除固定資產（軟刪除）
     */
    async deleteFixedAsset(id: string) {
        const query = `
            UPDATE FixedAssets SET 
                isActive = 0,
                updatedAt = GETDATE()
            WHERE id = @id
        `;
        await executeCommand(query, { id });
        return { success: true };
    },

    /**
     * 取得固定資產的折舊紀錄
     */
    async getDepreciationRecords(fixedAssetId: string) {
        return await executeQuery<SQLFixedAssetDepreciationRecord>(`
            SELECT * FROM FixedAssetDepreciationRecords
            WHERE fixedAssetId = @fixedAssetId
            ORDER BY date DESC
        `, { fixedAssetId });
    },

    /**
     * 建立折舊紀錄
     */
    async createDepreciationRecord(data: any) {
        const id = crypto.randomUUID();
        const query = `
            INSERT INTO FixedAssetDepreciationRecords (
                id, fixedAssetId, date, amount, method,
                accumulatedDepreciation, netValue
            ) VALUES (
                @id, @fixedAssetId, @date, @amount, @method,
                @accumulatedDepreciation, @netValue
            )
        `;
        await executeCommand(query, {
            id,
            fixedAssetId: data.fixedAssetId,
            date: data.date,
            amount: data.amount,
            method: data.method || null,
            accumulatedDepreciation: data.accumulatedDepreciation,
            netValue: data.netValue
        });
        return await this.getDepreciationRecordById(id);
    },

    /**
     * 取得單一折舊紀錄
     */
    async getDepreciationRecordById(id: string) {
        const result = await executeQuery<SQLFixedAssetDepreciationRecord>(`
            SELECT * FROM FixedAssetDepreciationRecords WHERE id = @id
        `, { id });
        return result[0];
    },

    /**
     * 取得固定資產的維護保養紀錄
     */
    async getMaintenanceRecords(fixedAssetId: string) {
        return await executeQuery<SQLFixedAssetMaintenanceRecord>(`
            SELECT * FROM FixedAssetMaintenanceRecords
            WHERE fixedAssetId = @fixedAssetId
            ORDER BY maintenanceDate DESC
        `, { fixedAssetId });
    },

    /**
     * 建立維護保養紀錄
     */
    async createMaintenanceRecord(data: any) {
        const id = crypto.randomUUID();
        const query = `
            INSERT INTO FixedAssetMaintenanceRecords (
                id, fixedAssetId, maintenanceDate, maintenanceTime,
                maintenanceType, content, performer, cost,
                nextMaintenanceDate, reminderDays, reminderEnabled, remarks
            ) VALUES (
                @id, @fixedAssetId, @maintenanceDate, @maintenanceTime,
                @maintenanceType, @content, @performer, @cost,
                @nextMaintenanceDate, @reminderDays, @reminderEnabled, @remarks
            )
        `;
        await executeCommand(query, {
            id,
            fixedAssetId: data.fixedAssetId,
            maintenanceDate: data.maintenanceDate,
            maintenanceTime: data.maintenanceTime || null,
            maintenanceType: data.maintenanceType,
            content: data.content || null,
            performer: data.performer || null,
            cost: data.cost || 0,
            nextMaintenanceDate: data.nextMaintenanceDate || null,
            reminderDays: data.reminderDays || 7,
            reminderEnabled: data.reminderEnabled ? 1 : 0,
            remarks: data.remarks || null
        });
        return await this.getMaintenanceRecordById(id);
    },

    /**
     * 取得單一維護保養紀錄
     */
    async getMaintenanceRecordById(id: string) {
        const result = await executeQuery<SQLFixedAssetMaintenanceRecord>(`
            SELECT * FROM FixedAssetMaintenanceRecords WHERE id = @id
        `, { id });
        return result[0];
    },

    /**
     * 更新維護保養紀錄
     */
    async updateMaintenanceRecord(id: string, data: any) {
        const query = `
            UPDATE FixedAssetMaintenanceRecords SET 
                maintenanceDate = @maintenanceDate,
                maintenanceTime = @maintenanceTime,
                maintenanceType = @maintenanceType,
                content = @content,
                performer = @performer,
                cost = @cost,
                nextMaintenanceDate = @nextMaintenanceDate,
                reminderDays = @reminderDays,
                reminderEnabled = @reminderEnabled,
                remarks = @remarks,
                updatedAt = GETDATE()
            WHERE id = @id
        `;
        await executeCommand(query, {
            id,
            maintenanceDate: data.maintenanceDate,
            maintenanceTime: data.maintenanceTime || null,
            maintenanceType: data.maintenanceType,
            content: data.content || null,
            performer: data.performer || null,
            cost: data.cost || 0,
            nextMaintenanceDate: data.nextMaintenanceDate || null,
            reminderDays: data.reminderDays || 7,
            reminderEnabled: data.reminderEnabled ? 1 : 0,
            remarks: data.remarks || null
        });
        return await this.getMaintenanceRecordById(id);
    },

    /**
     * 刪除維護保養紀錄
     */
    async deleteMaintenanceRecord(id: string) {
        const query = `DELETE FROM FixedAssetMaintenanceRecords WHERE id = @id`;
        await executeCommand(query, { id });
        return { success: true };
    }
};



