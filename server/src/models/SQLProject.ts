/**
 * 專案資料模型 (SQL 映射)
 */

export interface SQLProject {
    id: string;
    code: string;
    name: string;
    company?: string | null;
    status: string;
    startDate?: string | null;
    endDate?: string | null;
    projectManager?: string | null;
    accountingManager?: string | null;
    accountingSupervisor?: string | null;
    payer?: string | null;
    payee?: string | null;
    collectionStaff?: string | null;
    description?: string | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
