-- =============================================
-- 資料庫約束建立腳本
-- Database: accfull
-- =============================================
-- 使用說明：此腳本包含額外的約束定義
-- 注意：大部分外鍵約束已在 init.sql 中定義
-- 此腳本主要用於新增檢查約束和補充約束

USE accfull;
GO

-- =============================================
-- 檢查約束
-- =============================================

-- 傳票明細表：借方和貸方至少一個不為0
ALTER TABLE voucher_entries
ADD CONSTRAINT CK_voucher_entries_debit_credit 
CHECK (debit > 0 OR credit > 0);
GO

-- 常用傳票明細表：借方和貸方至少一個不為0
ALTER TABLE common_voucher_entries
ADD CONSTRAINT CK_common_voucher_entries_debit_credit 
CHECK (debit > 0 OR credit > 0);
GO

-- 支票表：到期日期應大於等於開立日期
ALTER TABLE checks
ADD CONSTRAINT CK_checks_due_date_after_issue_date 
CHECK (due_date >= issue_date);
GO

-- 專案表：結束日期應大於等於開始日期（如果兩者都有值）
ALTER TABLE projects
ADD CONSTRAINT CK_projects_end_date_after_start_date 
CHECK (end_date IS NULL OR start_date IS NULL OR end_date >= start_date);
GO

-- 金額欄位：必須大於等於0
ALTER TABLE bank_accounts
ADD CONSTRAINT CK_bank_accounts_balance_non_negative 
CHECK (balance >= 0);
GO

ALTER TABLE checks
ADD CONSTRAINT CK_checks_amount_positive 
CHECK (amount > 0);
GO

ALTER TABLE voucher_entries
ADD CONSTRAINT CK_voucher_entries_debit_non_negative 
CHECK (debit >= 0);
GO

ALTER TABLE voucher_entries
ADD CONSTRAINT CK_voucher_entries_credit_non_negative 
CHECK (credit >= 0);
GO

ALTER TABLE common_voucher_entries
ADD CONSTRAINT CK_common_voucher_entries_debit_non_negative 
CHECK (debit >= 0);
GO

ALTER TABLE common_voucher_entries
ADD CONSTRAINT CK_common_voucher_entries_credit_non_negative 
CHECK (credit >= 0);
GO

ALTER TABLE common_checks
ADD CONSTRAINT CK_common_checks_amount_non_negative 
CHECK (amount IS NULL OR amount >= 0);
GO

PRINT '所有約束已建立完成！';
GO

