-- =============================================
-- 資料庫索引建立腳本
-- Database: accfull
-- =============================================
-- 使用說明：在執行 init.sql 後執行此腳本建立索引

USE accfull;
GO

-- =============================================
-- 會計科目表索引
-- =============================================
CREATE INDEX IX_account_subjects_parent_id ON account_subjects(parent_id);
CREATE INDEX IX_account_subjects_type ON account_subjects(type);
GO

-- =============================================
-- 銀行分行表索引
-- =============================================
CREATE INDEX IX_bank_branches_bank_id ON bank_branches(bank_id);
GO

-- =============================================
-- 銀行帳戶表索引
-- =============================================
CREATE INDEX IX_bank_accounts_bank_id ON bank_accounts(bank_id);
CREATE INDEX IX_bank_accounts_branch_id ON bank_accounts(branch_id);
GO

-- =============================================
-- 專案表索引
-- =============================================
CREATE INDEX IX_projects_status ON projects(status);
GO

-- =============================================
-- 廠商相關表索引
-- =============================================
CREATE INDEX IX_vendor_addresses_vendor_id ON vendor_addresses(vendor_id);
CREATE INDEX IX_vendor_contacts_vendor_id ON vendor_contacts(vendor_id);
CREATE INDEX IX_vendor_invoice_info_vendor_id ON vendor_invoice_info(vendor_id);
CREATE INDEX IX_vendors_status ON vendors(status);
GO

-- =============================================
-- 客戶相關表索引
-- =============================================
CREATE INDEX IX_customer_addresses_customer_id ON customer_addresses(customer_id);
CREATE INDEX IX_customer_contacts_customer_id ON customer_contacts(customer_id);
CREATE INDEX IX_customer_invoice_info_customer_id ON customer_invoice_info(customer_id);
CREATE INDEX IX_customers_status ON customers(status);
GO

-- =============================================
-- 傳票相關表索引
-- =============================================
CREATE INDEX IX_voucher_entries_voucher_id ON voucher_entries(voucher_id);
CREATE INDEX IX_voucher_entries_project_id ON voucher_entries(project_id);
CREATE INDEX IX_voucher_entries_account_code ON voucher_entries(account_code);
CREATE INDEX IX_vouchers_date ON vouchers(date);
GO

-- =============================================
-- 常用傳票相關表索引
-- =============================================
CREATE INDEX IX_common_voucher_entries_common_voucher_id ON common_voucher_entries(common_voucher_id);
CREATE INDEX IX_common_voucher_entries_project_id ON common_voucher_entries(project_id);
GO

-- =============================================
-- 支票相關表索引
-- =============================================
CREATE INDEX IX_checks_bank_account_id ON checks(bank_account_id);
CREATE INDEX IX_checks_project_id ON checks(project_id);
CREATE INDEX IX_checks_status ON checks(status);
CREATE INDEX IX_checks_due_date ON checks(due_date);
CREATE INDEX IX_checks_issue_date ON checks(issue_date);
GO

-- =============================================
-- 常用支票表索引
-- =============================================
CREATE INDEX IX_common_checks_bank_account_id ON common_checks(bank_account_id);
GO

-- =============================================
-- 片語表索引
-- =============================================
CREATE INDEX IX_phrases_account_code ON phrases(account_code);
GO

PRINT '所有索引已建立完成！';
GO

