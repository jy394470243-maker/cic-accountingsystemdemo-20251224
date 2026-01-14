/**
 * 銀行資料模型 (SQL 映射)
 */

export interface SQLBank {
    id: string;
    code: string;
    name: string;
    country: string;
    swiftCode?: string | null;
    phone?: string | null;
    establishmentDate?: string | null;
    address?: string | null;
    notes?: string | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}



