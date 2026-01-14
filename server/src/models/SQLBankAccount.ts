/**
 * 銀行帳戶資料模型 (SQL 映射)
 */

export interface SQLBankAccount {
    id: string;
    bankId: string;
    branchId?: string | null;
    accountNumber: string;
    accountName: string;
    accountType: string;
    currency: string;
    ownerType?: string | null;
    ownerId?: string | null;
    feeAmount?: number | null;
    delayDays?: number | null;
    balance: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    // JOIN 欄位
    bankCode?: string;
    bankName?: string;
    branchCode?: string;
    branchName?: string;
    ownerName?: string;
}



