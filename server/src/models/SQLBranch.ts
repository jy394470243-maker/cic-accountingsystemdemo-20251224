/**
 * 分行資料模型 (SQL 映射)
 */

export interface SQLBranch {
    id: string;
    bankId: string;
    code: string;
    name: string;
    phone?: string | null;
    establishmentDate?: string | null;
    address?: string | null;
    notes?: string | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    // JOIN 欄位
    bankCode?: string;
    bankName?: string;
}



