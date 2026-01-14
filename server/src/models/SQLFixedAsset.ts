/**
 * 固定資產資料模型 (SQL 映射)
 */

export interface SQLFixedAsset {
    id: string;
    assetCode: string;
    assetName: string;
    category?: string | null;
    vendor?: string | null;
    purchaseDate?: string | null;
    purchaseCost?: number | null;
    depreciationMethod?: string | null;
    usefulLife?: number | null;
    accumulatedDepreciation?: number | null;
    netValue?: number | null;
    warrantyExpiry?: string | null;
    department?: string | null;
    custodian?: string | null;
    location?: string | null;
    status?: string | null;
    remarks?: string | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface SQLFixedAssetDepreciationRecord {
    id: string;
    fixedAssetId: string;
    date: string;
    amount: number;
    method?: string | null;
    accumulatedDepreciation: number;
    netValue: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface SQLFixedAssetMaintenanceRecord {
    id: string;
    fixedAssetId: string;
    maintenanceDate: string;
    maintenanceTime?: string | null;
    maintenanceType: string;
    content?: string | null;
    performer?: string | null;
    cost?: number | null;
    nextMaintenanceDate?: string | null;
    reminderDays?: number | null;
    reminderEnabled: boolean;
    remarks?: string | null;
    createdAt: Date;
    updatedAt: Date;
}



