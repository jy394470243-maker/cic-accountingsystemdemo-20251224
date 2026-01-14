/**
 * 分行聯絡人資料模型 (SQL 映射)
 */

export interface SQLBranchContact {
    id: string;
    branchId: string;
    priority: string;
    name: string;
    phone?: string | null;
    notes?: string | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}



