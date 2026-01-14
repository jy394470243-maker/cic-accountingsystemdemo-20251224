/**
 * 常用傳票資料模型 (SQL 映射)
 */

export interface SQLCommonVoucher {
    id: string;
    code: string;
    name: string;
    remark?: string | null;
    autoTransfer: boolean;
    transferDay?: number | null;
    createdAt: Date;
    updatedAt: Date;
    // 關聯的明細資料
    entries?: SQLCommonVoucherEntry[];
}

export interface SQLCommonVoucherEntry {
    id: string;
    commonVoucherId: string;
    accountCode: string;
    accountName: string;
    description?: string | null;
    debit: number;
    credit: number;
    projectId?: string | null;
    sequence: number;
}



