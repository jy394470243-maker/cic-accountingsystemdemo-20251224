-- =============================================
-- 會計系統資料庫初始化腳本
-- Database: accfull
-- =============================================
-- 使用說明：
-- 1. 請先手動在MSSQL中建立資料庫：CREATE DATABASE accfull;
-- 2. 然後執行此腳本建立所有表結構

USE accfull;
GO

-- =============================================
-- 1. 會計科目表
-- =============================================
CREATE TABLE account_subjects (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    code NVARCHAR(50) NOT NULL UNIQUE,
    name NVARCHAR(200) NOT NULL,
    type NVARCHAR(50) NOT NULL,
    parent_id UNIQUEIDENTIFIER NULL,
    description NVARCHAR(500) NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (parent_id) REFERENCES account_subjects(id)
);
GO

-- =============================================
-- 2. 銀行表
-- =============================================
CREATE TABLE banks (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    code NVARCHAR(50) NOT NULL UNIQUE,
    name NVARCHAR(200) NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME2 NOT NULL DEFAULT GETDATE()
);
GO

-- =============================================
-- 3. 銀行分行表
-- =============================================
CREATE TABLE bank_branches (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    bank_id UNIQUEIDENTIFIER NOT NULL,
    code NVARCHAR(50) NOT NULL,
    name NVARCHAR(200) NOT NULL,
    address NVARCHAR(500) NULL,
    phone NVARCHAR(50) NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (bank_id) REFERENCES banks(id) ON DELETE CASCADE,
    UNIQUE(bank_id, code)
);
GO

-- =============================================
-- 4. 銀行帳戶表
-- =============================================
CREATE TABLE bank_accounts (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    account_number NVARCHAR(100) NOT NULL UNIQUE,
    bank_id UNIQUEIDENTIFIER NOT NULL,
    branch_id UNIQUEIDENTIFIER NULL,
    account_name NVARCHAR(200) NOT NULL,
    balance DECIMAL(18,2) NOT NULL DEFAULT 0,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (bank_id) REFERENCES banks(id),
    FOREIGN KEY (branch_id) REFERENCES bank_branches(id)
);
GO

-- =============================================
-- 5. 專案表
-- =============================================
CREATE TABLE projects (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    code NVARCHAR(50) NOT NULL UNIQUE,
    name NVARCHAR(200) NOT NULL,
    company NVARCHAR(200) NOT NULL,
    status NVARCHAR(50) NOT NULL,
    start_date DATE NULL,
    end_date DATE NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME2 NOT NULL DEFAULT GETDATE()
);
GO

-- =============================================
-- 6. 廠商主表
-- =============================================
CREATE TABLE vendors (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    vendor_code NVARCHAR(50) NOT NULL UNIQUE,
    company_name NVARCHAR(200) NOT NULL,
    company_nationality NVARCHAR(100) NULL,
    company_english_name NVARCHAR(200) NULL,
    company_website NVARCHAR(500) NULL,
    company_currency NVARCHAR(10) NULL,
    mailing_fee_deducted BIT NOT NULL DEFAULT 0,
    company_category NVARCHAR(50) NOT NULL,
    notes NVARCHAR(1000) NULL,
    status NVARCHAR(20) NOT NULL,
    closing_day INT NULL CHECK (closing_day IS NULL OR (closing_day >= 1 AND closing_day <= 31)),
    collection_months INT NULL,
    payment_day INT NULL CHECK (payment_day IS NULL OR (payment_day >= 1 AND payment_day <= 31)),
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME2 NOT NULL DEFAULT GETDATE()
);
GO

-- =============================================
-- 7. 廠商地址表
-- =============================================
CREATE TABLE vendor_addresses (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    vendor_id UNIQUEIDENTIFIER NOT NULL,
    address NVARCHAR(500) NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE CASCADE
);
GO

-- =============================================
-- 8. 廠商聯絡人表
-- =============================================
CREATE TABLE vendor_contacts (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    vendor_id UNIQUEIDENTIFIER NOT NULL,
    contact_type NVARCHAR(50) NOT NULL,
    contact_name NVARCHAR(100) NOT NULL,
    gender NVARCHAR(10) NULL,
    department NVARCHAR(100) NULL,
    job_title NVARCHAR(100) NULL,
    phone NVARCHAR(50) NULL,
    extension NVARCHAR(20) NULL,
    fax NVARCHAR(50) NULL,
    mobile NVARCHAR(50) NULL,
    alternate_phone NVARCHAR(50) NULL,
    email NVARCHAR(200) NULL,
    notes NVARCHAR(500) NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE CASCADE
);
GO

-- =============================================
-- 9. 廠商發票資訊表
-- =============================================
CREATE TABLE vendor_invoice_info (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    vendor_id UNIQUEIDENTIFIER NOT NULL,
    tax_id NVARCHAR(50) NOT NULL,
    invoice_name NVARCHAR(200) NOT NULL,
    invoice_address NVARCHAR(500) NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE CASCADE
);
GO

-- =============================================
-- 10. 客戶主表
-- =============================================
CREATE TABLE customers (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    customer_code NVARCHAR(50) NOT NULL UNIQUE,
    company_name NVARCHAR(200) NOT NULL,
    company_nationality NVARCHAR(100) NULL,
    company_english_name NVARCHAR(200) NULL,
    company_website NVARCHAR(500) NULL,
    company_currency NVARCHAR(10) NULL,
    industry NVARCHAR(100) NULL,
    channel NVARCHAR(100) NULL,
    company_phone NVARCHAR(50) NULL,
    company_fax NVARCHAR(50) NULL,
    company_email NVARCHAR(200) NULL,
    mailing_fee_deducted BIT NOT NULL DEFAULT 0,
    company_category NVARCHAR(50) NOT NULL,
    notes NVARCHAR(1000) NULL,
    status NVARCHAR(20) NOT NULL,
    closing_day INT NULL CHECK (closing_day IS NULL OR (closing_day >= 1 AND closing_day <= 31)),
    collection_months INT NULL,
    payment_day INT NULL CHECK (payment_day IS NULL OR (payment_day >= 1 AND payment_day <= 31)),
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME2 NOT NULL DEFAULT GETDATE()
);
GO

-- =============================================
-- 11. 客戶地址表
-- =============================================
CREATE TABLE customer_addresses (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    customer_id UNIQUEIDENTIFIER NOT NULL,
    address NVARCHAR(500) NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);
GO

-- =============================================
-- 12. 客戶聯絡人表
-- =============================================
CREATE TABLE customer_contacts (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    customer_id UNIQUEIDENTIFIER NOT NULL,
    contact_type NVARCHAR(50) NOT NULL,
    contact_name NVARCHAR(100) NOT NULL,
    gender NVARCHAR(10) NULL,
    department NVARCHAR(100) NULL,
    job_title NVARCHAR(100) NULL,
    phone NVARCHAR(50) NULL,
    extension NVARCHAR(20) NULL,
    fax NVARCHAR(50) NULL,
    mobile NVARCHAR(50) NULL,
    alternate_phone NVARCHAR(50) NULL,
    email NVARCHAR(200) NULL,
    notes NVARCHAR(500) NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);
GO

-- =============================================
-- 13. 客戶發票資訊表
-- =============================================
CREATE TABLE customer_invoice_info (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    customer_id UNIQUEIDENTIFIER NOT NULL,
    tax_id NVARCHAR(50) NOT NULL,
    invoice_name NVARCHAR(200) NOT NULL,
    invoice_address NVARCHAR(500) NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);
GO

-- =============================================
-- 14. 傳票主表
-- =============================================
CREATE TABLE vouchers (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    voucher_number NVARCHAR(50) NOT NULL UNIQUE,
    date DATE NOT NULL,
    remarks NVARCHAR(1000) NULL,
    created_by NVARCHAR(100) NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME2 NOT NULL DEFAULT GETDATE()
);
GO

-- =============================================
-- 15. 傳票明細表
-- =============================================
CREATE TABLE voucher_entries (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    voucher_id UNIQUEIDENTIFIER NOT NULL,
    account_code NVARCHAR(50) NOT NULL,
    account_name NVARCHAR(200) NOT NULL,
    description NVARCHAR(500) NULL,
    debit DECIMAL(18,2) NOT NULL DEFAULT 0,
    credit DECIMAL(18,2) NOT NULL DEFAULT 0,
    project_id UNIQUEIDENTIFIER NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (voucher_id) REFERENCES vouchers(id) ON DELETE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(id)
);
GO

-- =============================================
-- 16. 常用傳票主表
-- =============================================
CREATE TABLE common_vouchers (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    name NVARCHAR(200) NOT NULL,
    remarks NVARCHAR(1000) NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME2 NOT NULL DEFAULT GETDATE()
);
GO

-- =============================================
-- 17. 常用傳票明細表
-- =============================================
CREATE TABLE common_voucher_entries (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    common_voucher_id UNIQUEIDENTIFIER NOT NULL,
    account_code NVARCHAR(50) NOT NULL,
    account_name NVARCHAR(200) NOT NULL,
    description NVARCHAR(500) NULL,
    debit DECIMAL(18,2) NOT NULL DEFAULT 0,
    credit DECIMAL(18,2) NOT NULL DEFAULT 0,
    project_id UNIQUEIDENTIFIER NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (common_voucher_id) REFERENCES common_vouchers(id) ON DELETE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(id)
);
GO

-- =============================================
-- 18. 支票表
-- =============================================
CREATE TABLE checks (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    check_number NVARCHAR(50) NOT NULL UNIQUE,
    amount DECIMAL(18,2) NOT NULL,
    bank_account_id UNIQUEIDENTIFIER NOT NULL,
    payee NVARCHAR(200) NOT NULL,
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    status NVARCHAR(50) NOT NULL,
    notes NVARCHAR(500) NULL,
    is_consignment BIT NOT NULL DEFAULT 0,
    project_id UNIQUEIDENTIFIER NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (bank_account_id) REFERENCES bank_accounts(id),
    FOREIGN KEY (project_id) REFERENCES projects(id)
);
GO

-- =============================================
-- 19. 常用支票表
-- =============================================
CREATE TABLE common_checks (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    name NVARCHAR(200) NOT NULL,
    check_type NVARCHAR(50) NOT NULL,
    bank_account_id UNIQUEIDENTIFIER NOT NULL,
    amount DECIMAL(18,2) NULL,
    payee NVARCHAR(200) NOT NULL,
    description NVARCHAR(500) NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (bank_account_id) REFERENCES bank_accounts(id)
);
GO

-- =============================================
-- 20. 片語表
-- =============================================
CREATE TABLE phrases (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    code NVARCHAR(50) NOT NULL UNIQUE,
    content NVARCHAR(500) NOT NULL,
    account_code NVARCHAR(50) NOT NULL,
    account_name NVARCHAR(200) NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME2 NOT NULL DEFAULT GETDATE()
);
GO

PRINT '所有表結構已建立完成！';
GO

