/**
 * 客戶資料模型 (對應 SQL schema)
 */

export interface SQLCustomer {
    id: string;
    companyCode: string;
    companyName: string;
    companyNationality?: string;
    companyEnglishName?: string;
    companyWebsite?: string;
    companyCurrency?: string;
    industry?: string;
    channel?: string;
    companyPhone?: string;
    companyFax?: string;
    companyEmail?: string;
    mailingFeeDeducted: boolean;
    mailingAddressList?: string; // SQL 存儲為 NVARCHAR(MAX)，通常是 JSON string
    currency: string;
    companyCategory?: string;
    notes?: string;
    isActive: boolean;
    closingDay?: string;
    collectionMonths?: string;
    paymentDay?: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface SQLCustomerContact {
    id: string;
    customerId: string;
    name: string;
    position?: string;
    mobile?: string;
    email?: string;
    phone?: string;
    isActive: boolean;
    contactType?: string;
    gender?: string;
    department?: string;
    extension?: string;
    fax?: string;
    alternatePhone?: string;
    notes?: string;
}

export interface SQLCustomerInvoiceInfo {
    id: string;
    customerId: string;
    taxId?: string;
    invoiceName: string;
    invoiceAddress?: string;
}
