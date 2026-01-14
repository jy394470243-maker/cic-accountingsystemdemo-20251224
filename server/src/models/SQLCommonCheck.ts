/**
 * 常用支票資料模型 (SQL 映射)
 */

export interface SQLCommonCheck {
    id: string;
    name: string;
    checkType: string;
    bankAccountId: string;
    amount?: number | null;
    payee: string;
    project?: string | null;
    description?: string | null;
    createdAt: Date;
    updatedAt: Date;
    // JOIN 欄位
    bankAccountNumber?: string;
    bankAccountName?: string;
    bankName?: string;
    branchName?: string;
    projectId?: string;
    projectCode?: string;
    projectName?: string;
    projectCompany?: string;
}

