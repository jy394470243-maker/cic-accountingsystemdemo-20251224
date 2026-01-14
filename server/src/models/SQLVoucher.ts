/**
 * 傳票資料模型 (SQL 映射)
 */

export interface SQLVoucher {
    id: string;
    serialNumber: string;
    voucherNumber?: string | null;
    date: Date;
    projectId?: string | null;
    remarks?: string | null;
    amount?: number | null;
    status: string;
    source?: string | null;
    accountant?: string | null;
    supervisor?: string | null;
    accountantReviewTime?: string | null;
    supervisorReviewTime?: string | null;
    createdBy?: string | null;
    createdAt: Date;
    updatedAt: Date;
    // 關聯的明細資料
    entries?: SQLVoucherEntry[];
    // JOIN 取得的關聯資料
    projectName?: string | null;
}

export interface SQLVoucherEntry {
    id: string;
    voucherId: string;
    accountId: string;
    description?: string | null;
    debit: number;
    credit: number;
    projectId?: string | null;
    sequence: number;
    createdAt: Date;
    updatedAt: Date;
    // JOIN 取得的關聯資料
    accountCode?: string | null;
    accountName?: string | null;
    projectName?: string | null;
}


