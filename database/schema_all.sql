-- =============================================
-- 會計系統資料庫結構
-- Database: accfull
-- Server: 192.168.0.43
-- =============================================

USE [accfull]
GO

-- =============================================
-- 1. 會計科目表 (AccountSubjects)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[AccountSubjects]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[AccountSubjects](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [code] [NVARCHAR](20) NOT NULL ,
        [childCode] [NVARCHAR](20) NOT NULL DEFAULT '' ,  
        [fullcode] [NVARCHAR](40) NOT NULL ,              
        [name] [NVARCHAR](200) NOT NULL,
        [subjectEnglishName] [NVARCHAR](200) NULL,        
        [accountType] [NVARCHAR](10) NOT NULL DEFAULT 'debit',      
        [parentId] [UNIQUEIDENTIFIER] NULL,
        [description] [NVARCHAR](500) NULL,
        [isActive] [BIT] NOT NULL DEFAULT 1,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [createdBy] [NVARCHAR](100) NULL,
        [updatedBy] [NVARCHAR](100) NULL,
        CONSTRAINT [FK_AccountSubjects_Parent] FOREIGN KEY([parentId]) REFERENCES [dbo].[AccountSubjects]([id])
    )
    
    CREATE INDEX [IX_AccountSubjects_Code] ON [dbo].[AccountSubjects]([fullcode])
    CREATE INDEX [IX_AccountSubjects_ParentId] ON [dbo].[AccountSubjects]([parentId])
END
GO

-- =============================================
-- 2. 銀行資料表 (Banks)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Banks]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Banks](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [code] [NVARCHAR](50) NOT NULL UNIQUE,
        [name] [NVARCHAR](200) NOT NULL,
        [country] [NVARCHAR](50) NOT NULL DEFAULT '台灣',
        [swiftCode] [NVARCHAR](50) NULL,
        [phone] [NVARCHAR](50) NULL,
        [establishmentDate] [DATE] NULL,
        [address] [NVARCHAR](500) NULL,
        [notes] [NVARCHAR](MAX) NULL,
        [isActive] [BIT] NOT NULL DEFAULT 1,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE()
    )
    
    CREATE INDEX [IX_Banks_Code] ON [dbo].[Banks]([code])
END
GO

-- =============================================
-- 3. 銀行分行表 (Branches)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Branches]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Branches](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [bankId] [UNIQUEIDENTIFIER] NOT NULL,
        [code] [NVARCHAR](50) NOT NULL,
        [name] [NVARCHAR](200) NOT NULL,
        [phone] [NVARCHAR](50) NULL,
        [establishmentDate] [DATE] NULL,
        [address] [NVARCHAR](500) NULL,
        [notes] [NVARCHAR](MAX) NULL,
        [isActive] [BIT] NOT NULL DEFAULT 1,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        CONSTRAINT [FK_Branches_Bank] FOREIGN KEY([bankId]) REFERENCES [dbo].[Banks]([id]) ON DELETE CASCADE,
        CONSTRAINT [UQ_Branches_BankCode] UNIQUE([bankId], [code])
    )
    
    CREATE INDEX [IX_Branches_BankId] ON [dbo].[Branches]([bankId])
END
GO

-- =============================================
-- 3.1. 分行聯絡人表 (BranchContacts)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[BranchContacts]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[BranchContacts](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [branchId] [UNIQUEIDENTIFIER] NOT NULL,
        [priority] [NVARCHAR](10) NOT NULL DEFAULT '1',
        [name] [NVARCHAR](100) NOT NULL,
        [phone] [NVARCHAR](50) NULL,
        [notes] [NVARCHAR](500) NULL,
        [isActive] [BIT] NOT NULL DEFAULT 1,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        CONSTRAINT [FK_BranchContacts_Branch] FOREIGN KEY([branchId]) REFERENCES [dbo].[Branches]([id]) ON DELETE CASCADE
    )
    
    CREATE INDEX [IX_BranchContacts_BranchId] ON [dbo].[BranchContacts]([branchId])
    CREATE INDEX [IX_BranchContacts_Priority] ON [dbo].[BranchContacts]([branchId], [priority])
END
GO

-- =============================================
-- 4. 銀行帳戶表 (BankAccounts)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[BankAccounts]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[BankAccounts](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [bankId] [UNIQUEIDENTIFIER] NOT NULL,
        [branchId] [UNIQUEIDENTIFIER] NULL,
        [accountNumber] [NVARCHAR](100) NOT NULL,
        [accountName] [NVARCHAR](200) NOT NULL,
        [accountType] [NVARCHAR](50) NOT NULL,
        [currency] [NVARCHAR](10) NOT NULL DEFAULT 'TWD',
        [ownerType] [NVARCHAR](50) NULL,
        [ownerId] [UNIQUEIDENTIFIER] NULL,
        [feeAmount] [DECIMAL](18,2) NULL,
        [delayDays] [INT] NULL,
        [balance] [DECIMAL](18,2) NOT NULL DEFAULT 0,
        [isActive] [BIT] NOT NULL DEFAULT 1,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        CONSTRAINT [FK_BankAccounts_Bank] FOREIGN KEY([bankId]) REFERENCES [dbo].[Banks]([id]),
        CONSTRAINT [FK_BankAccounts_Branch] FOREIGN KEY([branchId]) REFERENCES [dbo].[Branches]([id])
    )
    
    CREATE INDEX [IX_BankAccounts_BankId] ON [dbo].[BankAccounts]([bankId])
    CREATE INDEX [IX_BankAccounts_AccountNumber] ON [dbo].[BankAccounts]([accountNumber])
    CREATE INDEX [IX_BankAccounts_Owner] ON [dbo].[BankAccounts]([ownerType], [ownerId])
END
GO

-- =============================================
-- 5. 專案表 (Projects)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Projects]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Projects](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [code] [NVARCHAR](50) NOT NULL UNIQUE,
        [name] [NVARCHAR](200) NOT NULL,
        [company] [NVARCHAR](200) NULL,
        [status] [NVARCHAR](50) NOT NULL DEFAULT '規劃中',
        [startDate] [DATE] NULL,
        [endDate] [DATE] NULL,
        [projectManager] [NVARCHAR](200) NULL,
        [accountingManager] [NVARCHAR](200) NULL,
        [accountingSupervisor] [NVARCHAR](200) NULL,
        [payer] [NVARCHAR](200) NULL,
        [payee] [NVARCHAR](200) NULL,
        [collectionStaff] [NVARCHAR](200) NULL,
        [description] [NVARCHAR](1000) NULL,
        [isActive] [BIT] NOT NULL DEFAULT 1,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE()
    )
    
    CREATE INDEX [IX_Projects_Code] ON [dbo].[Projects]([code])
    CREATE INDEX [IX_Projects_Status] ON [dbo].[Projects]([status])
END
GO

-- =============================================
-- 6. 傳票主表 (Vouchers)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Vouchers]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Vouchers](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [serialNumber] [NVARCHAR](50) NOT NULL UNIQUE, -- 流水編號（系統自動編號）
        [voucherNumber] [NVARCHAR](50) NULL, -- 傳票編號（已過帳才顯示）
        [date] [DATE] NOT NULL,
        [projectId] [UNIQUEIDENTIFIER] NULL, -- 專案ID
        [remarks] [NVARCHAR](1000) NULL, -- 交易摘要
        [amount] [DECIMAL](18,2) NULL, -- 傳票總金額
        [status] [NVARCHAR](50) NOT NULL DEFAULT '草稿',
        [source] [NVARCHAR](50) NULL, -- 來源（拋轉傳票、支票轉入、常用傳票等）
        [accountant] [NVARCHAR](200) NULL, -- 會計人員
        [supervisor] [NVARCHAR](200) NULL, -- 主管人員
accountantReviewTime [NVARCHAR](50) NULL,
supervisorReviewTime [NVARCHAR](50) NULL,
        [createdBy] [NVARCHAR](100) NULL,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        CONSTRAINT [FK_Vouchers_Project] FOREIGN KEY([projectId]) REFERENCES [dbo].[Projects]([id])
    )

    CREATE INDEX [IX_Vouchers_SerialNumber] ON [dbo].[Vouchers]([serialNumber])
    CREATE INDEX [IX_Vouchers_VoucherNumber] ON [dbo].[Vouchers]([voucherNumber])
    CREATE INDEX [IX_Vouchers_Date] ON [dbo].[Vouchers]([date])
    CREATE INDEX [IX_Vouchers_Status] ON [dbo].[Vouchers]([status])
    CREATE INDEX [IX_Vouchers_ProjectId] ON [dbo].[Vouchers]([projectId])
    CREATE INDEX [IX_Vouchers_Source] ON [dbo].[Vouchers]([source])
END
GO

-- =============================================
-- 7. 傳票明細表 (VoucherEntries)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[VoucherEntries]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[VoucherEntries](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [voucherId] [UNIQUEIDENTIFIER] NOT NULL,
        [accountId] [UNIQUEIDENTIFIER] NOT NULL,
        [description] [NVARCHAR](500) NULL,
        [debit] [DECIMAL](18,2) NOT NULL DEFAULT 0,
        [credit] [DECIMAL](18,2) NOT NULL DEFAULT 0,
        [projectId] [UNIQUEIDENTIFIER] NULL,
        [sequence] [INT] NOT NULL,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        CONSTRAINT [FK_VoucherEntries_Voucher] FOREIGN KEY([voucherId]) REFERENCES [dbo].[Vouchers]([id]) ON DELETE CASCADE,
        CONSTRAINT [FK_VoucherEntries_Account] FOREIGN KEY([accountId]) REFERENCES [dbo].[AccountSubjects]([id]),
        CONSTRAINT [FK_VoucherEntries_Project] FOREIGN KEY([projectId]) REFERENCES [dbo].[Projects]([id])    
    )

    CREATE INDEX [IX_VoucherEntries_VoucherId] ON [dbo].[VoucherEntries]([voucherId])
    CREATE INDEX [IX_VoucherEntries_AccountId] ON [dbo].[VoucherEntries]([accountId])
    CREATE INDEX [IX_VoucherEntries_ProjectId] ON [dbo].[VoucherEntries]([projectId])
    CREATE INDEX [IX_VoucherEntries_Sequence] ON [dbo].[VoucherEntries]([voucherId], [sequence])
END
GO

-- =============================================
-- 8. 常用傳票表 (CommonVouchers)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[CommonVouchers]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[CommonVouchers](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [code] [NVARCHAR](50) NOT NULL,        
        [name] [NVARCHAR](200)  NULL,
        [remark] [NVARCHAR](1000) NULL,
        [autoTransfer] [BIT] NOT NULL DEFAULT 0,
        [transferDay] [INT] NULL,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE()
    )

    CREATE INDEX [IX_CommonVouchers_Name] ON [dbo].[CommonVouchers]([name])
END
GO

-- =============================================
-- 9. 常用傳票明細表 (CommonVoucherEntries)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[CommonVoucherEntries]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[CommonVoucherEntries](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [commonVoucherId] [UNIQUEIDENTIFIER] NOT NULL,
        [accountCode] [NVARCHAR](50) NOT NULL,
        [accountName] [NVARCHAR](200) NOT NULL,
        [description] [NVARCHAR](500) NULL,
        [debit] [DECIMAL](18,2) NOT NULL DEFAULT 0,
        [credit] [DECIMAL](18,2) NOT NULL DEFAULT 0,
        [projectId] [NVARCHAR](50) NULL,
        [sequence] [INT] NOT NULL,
        CONSTRAINT [FK_CommonVoucherEntries_CommonVoucher] FOREIGN KEY([commonVoucherId]) REFERENCES [dbo].[CommonVouchers]([id]) ON DELETE CASCADE
    )

    CREATE INDEX [IX_CommonVoucherEntries_CommonVoucherId] ON [dbo].[CommonVoucherEntries]([commonVoucherId])
END
GO

-- =============================================
-- 10. 支票表 (Checks)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Checks]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Checks](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [checkNumber] [NVARCHAR](50) NOT NULL,
        [amount] [DECIMAL](18,2) NOT NULL,
        [bankAccountId] [UNIQUEIDENTIFIER] NOT NULL,
        [payee] [NVARCHAR](200) NOT NULL,
        [issueDate] [DATE] NOT NULL,
        [dueDate] [DATE] NOT NULL,
        [status] [NVARCHAR](50) NOT NULL DEFAULT '未兌現',
        [checkType] [NVARCHAR](50) NOT NULL,
        [isConsignment] [BIT] NOT NULL DEFAULT 0,
        [projectId] [UNIQUEIDENTIFIER] NULL,
        [notes] [NVARCHAR](1000) NULL,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        CONSTRAINT [FK_Checks_BankAccount] FOREIGN KEY([bankAccountId]) REFERENCES [dbo].[BankAccounts]([id]),
        CONSTRAINT [FK_Checks_Project] FOREIGN KEY([projectId]) REFERENCES [dbo].[Projects]([id])
    )
    
    CREATE INDEX [IX_Checks_CheckNumber] ON [dbo].[Checks]([checkNumber])
    CREATE INDEX [IX_Checks_DueDate] ON [dbo].[Checks]([dueDate])
    CREATE INDEX [IX_Checks_Status] ON [dbo].[Checks]([status])
    CREATE INDEX [IX_Checks_BankAccountId] ON [dbo].[Checks]([bankAccountId])
END
GO

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[CheckEntries]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[CheckEntries](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [checkId] [UNIQUEIDENTIFIER] NOT NULL,
        [entryType] [NVARCHAR](20) NOT NULL, -- 'Issue' (開立) 或 'Cash' (兌現)
        [accountId] [UNIQUEIDENTIFIER] NOT NULL,
        [description] [NVARCHAR](500) NULL,
        [debit] [DECIMAL](18,2) NOT NULL DEFAULT 0,
        [credit] [DECIMAL](18,2) NOT NULL DEFAULT 0,
        [projectId] [UNIQUEIDENTIFIER] NULL,
        [sequence] [INT] NOT NULL,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        CONSTRAINT [FK_CheckEntries_Check] FOREIGN KEY([checkId]) REFERENCES [dbo].[Checks]([id]) ON DELETE CASCADE,
        CONSTRAINT [FK_CheckEntries_Account] FOREIGN KEY([accountId]) REFERENCES [dbo].[AccountSubjects]([id]),
        CONSTRAINT [FK_CheckEntries_Project] FOREIGN KEY([projectId]) REFERENCES [dbo].[Projects]([id]),
        CONSTRAINT [CK_CheckEntries_EntryType] CHECK ([entryType] IN ('Issue', 'Cash'))
    )
    
    -- 索引
    CREATE INDEX [IX_CheckEntries_CheckId] ON [dbo].[CheckEntries]([checkId])
    CREATE INDEX [IX_CheckEntries_CheckId_EntryType] ON [dbo].[CheckEntries]([checkId], [entryType])
    CREATE INDEX [IX_CheckEntries_AccountId] ON [dbo].[CheckEntries]([accountId])
    CREATE INDEX [IX_CheckEntries_Sequence] ON [dbo].[CheckEntries]([checkId], [entryType], [sequence])
END
GO

-- =============================================
-- 11. 常用支票表 (CommonChecks)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[CommonChecks]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[CommonChecks](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [name] [NVARCHAR](200) NOT NULL,
        [checkType] [NVARCHAR](50) NOT NULL,
        [bankAccountId] [UNIQUEIDENTIFIER] NOT NULL,
        [amount] [DECIMAL](18,2) NULL,
        [payee] [NVARCHAR](200) NOT NULL,
        project [NVARCHAR](50) NULL,        
        [description] [NVARCHAR](500) NULL,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        CONSTRAINT [FK_CommonChecks_BankAccount] FOREIGN KEY([bankAccountId]) REFERENCES [dbo].[BankAccounts]([id])
    )
    
    CREATE INDEX [IX_CommonChecks_Name] ON [dbo].[CommonChecks]([name])
END
GO

-- =============================================
-- 12. 片語表 (Phrases)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Phrases]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Phrases](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [code] [NVARCHAR](50) NOT NULL UNIQUE,
        [content] [NVARCHAR](500) NOT NULL,
        [accountCode] [NVARCHAR](50) NULL,
        [accountName] [NVARCHAR](200) NULL,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE()
    )
    
    CREATE INDEX [IX_Phrases_Code] ON [dbo].[Phrases]([code])
    CREATE INDEX [IX_Phrases_AccountCode] ON [dbo].[Phrases]([accountCode])
END
GO

-- =============================================
-- 13. 客戶資料表 (Customers)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Customers]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Customers](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [companyCode] [NVARCHAR](50) NOT NULL UNIQUE,
        [companyName] [NVARCHAR](200) NOT NULL,
        [companyNationality] [NVARCHAR](50) NULL,
        [companyEnglishName] [NVARCHAR](200) NULL,
        [companyWebsite] [NVARCHAR](500) NULL,
        [companyCurrency] [NVARCHAR](10) NULL,
        [industry] [NVARCHAR](100) NULL,
        [channel] [NVARCHAR](100) NULL,
        [companyPhone] [NVARCHAR](50) NULL,
        [companyFax] [NVARCHAR](50) NULL,
        [companyEmail] [NVARCHAR](200) NULL,
        [mailingFeeDeducted] [BIT] NOT NULL DEFAULT 1,
        [mailingAddressList] [NVARCHAR](MAX) NULL,
        [currency] [NVARCHAR](10) NOT NULL DEFAULT 'TWD',
        [companyCategory] [NVARCHAR](50) NULL,
        [notes] [NVARCHAR](MAX) NULL,
        [isActive] [BIT] NOT NULL DEFAULT 1,
        closingDay [NVARCHAR](10) NULL ,
        collectionMonths [NVARCHAR](10) NULL, 
        paymentDay [NVARCHAR](10) NULL,       
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE()
    )
    
    CREATE INDEX [IX_Customers_CompanyCode] ON [dbo].[Customers]([companyCode])
    CREATE INDEX [IX_Customers_CompanyName] ON [dbo].[Customers]([companyName])
END
GO

-- =============================================
-- 13.1. 公司資料表 (Companies)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Companies]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Companies](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [companyCode] [NVARCHAR](50) NOT NULL UNIQUE,
        [companyName] [NVARCHAR](200) NOT NULL,
        [companyNationality] [NVARCHAR](50) NULL,
        [companyEnglishName] [NVARCHAR](200) NULL,
        [companyWebsite] [NVARCHAR](500) NULL,
        [companyCurrency] [NVARCHAR](10) NULL,
        [industry] [NVARCHAR](100) NULL,
        [channel] [NVARCHAR](100) NULL,
        [companyPhone] [NVARCHAR](50) NULL,
        [companyFax] [NVARCHAR](50) NULL,
        [companyEmail] [NVARCHAR](200) NULL,
        [mailingFeeDeducted] [BIT] NOT NULL DEFAULT 1,
        [mailingAddressList] [NVARCHAR](MAX) NULL,
        [currency] [NVARCHAR](10) NOT NULL DEFAULT 'TWD',
        [companyCategory] [NVARCHAR](50) NULL,
        [notes] [NVARCHAR](MAX) NULL,
        closingDay [NVARCHAR](10) NULL ,
        collectionMonths [NVARCHAR](10) NULL, 
        paymentDay [NVARCHAR](10) NULL,          
        [isActive] [BIT] NOT NULL DEFAULT 1,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE()
    )
    
    CREATE INDEX [IX_Companies_CompanyCode] ON [dbo].[Companies]([companyCode])
    CREATE INDEX [IX_Companies_CompanyName] ON [dbo].[Companies]([companyName])
END
GO

-- =============================================
-- 14. 客戶聯絡人表 (CustomerContacts)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[CustomerContacts]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[CustomerContacts](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [customerId] [UNIQUEIDENTIFIER] NOT NULL,
        [name] [NVARCHAR](100) NOT NULL,
        [position] [NVARCHAR](100) NULL,
        [mobile] [NVARCHAR](50) NULL,
        [email] [NVARCHAR](200) NULL,
        [phone] [NVARCHAR](50) NULL,
        [isActive] [BIT] NOT NULL DEFAULT 1,
        contactType NVARCHAR(50) NULL,
        gender NVARCHAR(10) NULL,
        department NVARCHAR(100) NULL, 
        extension NVARCHAR(20) NULL,   
        fax NVARCHAR(50) NULL, 
        alternatePhone NVARCHAR(50) NULL, 
        notes NVARCHAR(500) NULL,                          
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        CONSTRAINT [FK_CustomerContacts_Customer] FOREIGN KEY([customerId]) REFERENCES [dbo].[Customers]([id]) ON DELETE CASCADE
    )
    
    CREATE INDEX [IX_CustomerContacts_CustomerId] ON [dbo].[CustomerContacts]([customerId])
END
GO

-- =============================================
-- 14.1. 客戶發票資訊表 (CustomerInvoiceInfo)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[CustomerInvoiceInfo]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[CustomerInvoiceInfo](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [customerId] [UNIQUEIDENTIFIER] NOT NULL,
        [taxId] [NVARCHAR](50) NULL,
        [invoiceName] [NVARCHAR](200) NOT NULL,
        [invoiceAddress] [NVARCHAR](500) NULL,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        CONSTRAINT [FK_CustomerInvoiceInfo_Customer] FOREIGN KEY([customerId]) REFERENCES [dbo].[Customers]([id]) ON DELETE CASCADE
    )
    
    CREATE INDEX [IX_CustomerInvoiceInfo_CustomerId] ON [dbo].[CustomerInvoiceInfo]([customerId])
    CREATE INDEX [IX_CustomerInvoiceInfo_TaxId] ON [dbo].[CustomerInvoiceInfo]([taxId])
END
GO

-- =============================================
-- 15. 廠商資料表 (Vendors)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Vendors]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Vendors](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [companyCode] [NVARCHAR](50) NOT NULL UNIQUE,
        [companyName] [NVARCHAR](200) NOT NULL,
        [companyNationality] [NVARCHAR](50) NULL,
        [companyEnglishName] [NVARCHAR](200) NULL,
        [companyWebsite] [NVARCHAR](500) NULL,
        [companyCurrency] [NVARCHAR](10) NULL,
        [industry] [NVARCHAR](100) NULL,
        [channel] [NVARCHAR](100) NULL,
        [companyPhone] [NVARCHAR](50) NULL,
        [companyFax] [NVARCHAR](50) NULL,
        [companyEmail] [NVARCHAR](200) NULL,
        [mailingFeeDeducted] [BIT] NOT NULL DEFAULT 1,
        [mailingAddressList] [NVARCHAR](MAX) NULL,
        [currency] [NVARCHAR](10) NOT NULL DEFAULT 'TWD',
        [companyCategory] [NVARCHAR](50) NULL,
        [notes] [NVARCHAR](MAX) NULL,
        [isActive] [BIT] NOT NULL DEFAULT 1,
        closingDay [NVARCHAR](10) NULL ,
        collectionMonths [NVARCHAR](10) NULL, 
        paymentDay [NVARCHAR](10) NULL,            
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE()
    )
    
    CREATE INDEX [IX_Vendors_CompanyCode] ON [dbo].[Vendors]([companyCode])
    CREATE INDEX [IX_Vendors_CompanyName] ON [dbo].[Vendors]([companyName])
END
GO

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[VendorContacts]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[VendorContacts](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [vendorId] [UNIQUEIDENTIFIER] NOT NULL,
        [name] [NVARCHAR](100) NOT NULL,
        [position] [NVARCHAR](100) NULL,
        [mobile] [NVARCHAR](50) NULL,
        [email] [NVARCHAR](200) NULL,
        [phone] [NVARCHAR](50) NULL,
        [isActive] [BIT] NOT NULL DEFAULT 1,
        contactType NVARCHAR(50) NULL,
        gender NVARCHAR(10) NULL,
        department NVARCHAR(100) NULL, 
        extension NVARCHAR(20) NULL,   
        fax NVARCHAR(50) NULL, 
        alternatePhone NVARCHAR(50) NULL, 
        notes NVARCHAR(500) NULL,             
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        CONSTRAINT [FK_VendorContacts_Vendor] FOREIGN KEY([vendorId]) REFERENCES [dbo].[Vendors]([id]) ON DELETE CASCADE
    )
    
    CREATE INDEX [IX_VendorContacts_vendorId] ON [dbo].[VendorContacts]([vendorId])
END
ELSE
    -- 確保現有表也有正確欄位
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[VendorContacts]') AND name = N'contactName')
    BEGIN
        -- 如果有舊的 name 則更名，否則新增
        IF EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[VendorContacts]') AND name = N'name')
            EXEC sp_rename 'VendorContacts.name', 'contactName', 'COLUMN';
        ELSE
            ALTER TABLE [dbo].[VendorContacts] ADD [contactName] [NVARCHAR](100) NOT NULL DEFAULT '';
    END

    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[VendorContacts]') AND name = N'jobTitle')
    BEGIN
        IF EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[VendorContacts]') AND name = N'position')
            EXEC sp_rename 'VendorContacts.position', 'jobTitle', 'COLUMN';
        ELSE
            ALTER TABLE [dbo].[VendorContacts] ADD [jobTitle] [NVARCHAR](100) NULL;
    END
END
GO

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[VendorInvoiceInfo]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[VendorInvoiceInfo](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [vendorId] [UNIQUEIDENTIFIER] NOT NULL,
        [taxId] [NVARCHAR](50) NULL,
        [invoiceName] [NVARCHAR](200) NOT NULL,
        [invoiceAddress] [NVARCHAR](500) NULL,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        CONSTRAINT [FK_VendorInvoiceInfo_Vendor] FOREIGN KEY([vendorId]) REFERENCES [dbo].[Vendors]([id]) ON DELETE CASCADE
    )
    
    CREATE INDEX [IX_VendorInvoiceInfo_vendorId] ON [dbo].[VendorInvoiceInfo]([vendorId])
    CREATE INDEX [IX_VendorInvoiceInfo_TaxId] ON [dbo].[VendorInvoiceInfo]([taxId])
END
GO

-- =============================================
-- 16. 固定資產表 (FixedAssets)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[FixedAssets]') AND type in (N'U'))
BEGIN
CREATE TABLE [dbo].[FixedAssets](
    [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
    [assetCode] [NVARCHAR](50) NOT NULL,
    [assetName] [NVARCHAR](200) NOT NULL,
    [category] [NVARCHAR](100) NULL,
    [vendor] [NVARCHAR](200) NULL,
    [purchaseDate] [DATE] NULL,
    [purchaseCost] [DECIMAL](18,2) NULL,
    [depreciationMethod] [NVARCHAR](50) NULL,
    [usefulLife] [INT] NULL,
    [accumulatedDepreciation] [DECIMAL](18,2) NULL DEFAULT 0,
    [netValue] [DECIMAL](18,2) NULL,
    [warrantyExpiry] [DATE] NULL,
    [department] [NVARCHAR](100) NULL,
    [custodian] [NVARCHAR](100) NULL,
    [location] [NVARCHAR](200) NULL,
    [status] [NVARCHAR](50) NULL DEFAULT '正常使用',
    [remarks] [NVARCHAR](1000) NULL,
    [isActive] [BIT] NOT NULL DEFAULT 1,
    [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
    [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
    
    -- 唯一約束：資產編號必須唯一
    CONSTRAINT [UQ_FixedAssets_AssetCode] UNIQUE([assetCode])
)
GO

-- 建立索引
CREATE INDEX [IX_FixedAssets_AssetCode] ON [dbo].[FixedAssets]([assetCode])
CREATE INDEX [IX_FixedAssets_Category] ON [dbo].[FixedAssets]([category])
CREATE INDEX [IX_FixedAssets_Status] ON [dbo].[FixedAssets]([status])
CREATE INDEX [IX_FixedAssets_Department] ON [dbo].[FixedAssets]([department])
CREATE INDEX [IX_FixedAssets_PurchaseDate] ON [dbo].[FixedAssets]([purchaseDate])
CREATE INDEX [IX_FixedAssets_IsActive] ON [dbo].[FixedAssets]([isActive])
END
GO

-- =============================================
-- 固定資產折舊紀錄表 (FixedAssetDepreciationRecords)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[FixedAssetDepreciationRecords]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[FixedAssetDepreciationRecords](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [fixedAssetId] [UNIQUEIDENTIFIER] NOT NULL,
        [date] [DATE] NOT NULL,
        [amount] [DECIMAL](18,2) NOT NULL,
        [method] [NVARCHAR](50) NULL,
        [accumulatedDepreciation] [DECIMAL](18,2) NOT NULL,
        [netValue] [DECIMAL](18,2) NOT NULL,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        
        CONSTRAINT [FK_FixedAssetDepreciationRecords_FixedAsset] 
            FOREIGN KEY([fixedAssetId]) 
            REFERENCES [dbo].[FixedAssets]([id]) 
            ON DELETE CASCADE
    )
    
    CREATE INDEX [IX_FixedAssetDepreciationRecords_FixedAssetId] 
        ON [dbo].[FixedAssetDepreciationRecords]([fixedAssetId])
    CREATE INDEX [IX_FixedAssetDepreciationRecords_Date] 
        ON [dbo].[FixedAssetDepreciationRecords]([date])
END
GO

-- =============================================
-- 固定資產維護保養紀錄表 (FixedAssetMaintenanceRecords)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[FixedAssetMaintenanceRecords]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[FixedAssetMaintenanceRecords](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [fixedAssetId] [UNIQUEIDENTIFIER] NOT NULL,
        [maintenanceDate] [DATE] NOT NULL,
        [maintenanceTime] [TIME] NULL,
        [maintenanceType] [NVARCHAR](50) NOT NULL,
        [content] [NVARCHAR](500) NULL,
        [performer] [NVARCHAR](200) NULL,
        [cost] [DECIMAL](18,2) NULL DEFAULT 0,
        [nextMaintenanceDate] [DATE] NULL,
        [reminderDays] [INT] NULL DEFAULT 7,
        [reminderEnabled] [BIT] NOT NULL DEFAULT 0,
        [remarks] [NVARCHAR](500) NULL,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        
        CONSTRAINT [FK_FixedAssetMaintenanceRecords_FixedAsset] 
            FOREIGN KEY([fixedAssetId]) 
            REFERENCES [dbo].[FixedAssets]([id]) 
            ON DELETE CASCADE
    )
    
    CREATE INDEX [IX_FixedAssetMaintenanceRecords_FixedAssetId] 
        ON [dbo].[FixedAssetMaintenanceRecords]([fixedAssetId])
    CREATE INDEX [IX_FixedAssetMaintenanceRecords_MaintenanceDate] 
        ON [dbo].[FixedAssetMaintenanceRecords]([maintenanceDate])
    CREATE INDEX [IX_FixedAssetMaintenanceRecords_NextMaintenanceDate] 
        ON [dbo].[FixedAssetMaintenanceRecords]([nextMaintenanceDate])
END
GO

-- =============================================
-- 17. 角色表 (Roles)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Roles]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Roles](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [roleCode] [NVARCHAR](50) NOT NULL UNIQUE,
        [roleName] [NVARCHAR](200) NOT NULL,
        [description] [NVARCHAR](500) NULL,
        [status] [NVARCHAR](50) NOT NULL DEFAULT '已啟用',
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE()
    )
    
    CREATE INDEX [IX_Roles_RoleCode] ON [dbo].[Roles]([roleCode])
END
GO

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Permissions]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Permissions](
        [id] [NVARCHAR](50) NOT NULL PRIMARY KEY, -- 使用字串ID (如: 'p1', 'USER_VIEW') 以便程式對照
        [name] [NVARCHAR](100) NOT NULL,
        [category] [NVARCHAR](50) NOT NULL, -- 權限分類 (如: '銀行帳戶', '系統管理')
        [description] [NVARCHAR](500) NULL,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE()
    )
    
    CREATE INDEX [IX_Permissions_Category] ON [dbo].[Permissions]([category])
END
GO

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[RolePermissions]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[RolePermissions](
        [roleId] [UNIQUEIDENTIFIER] NOT NULL,
        [permissionId] [NVARCHAR](50) NOT NULL,
        [assignedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        
        CONSTRAINT [PK_RolePermissions] PRIMARY KEY ([roleId], [permissionId]),
        CONSTRAINT [FK_RolePermissions_Role] FOREIGN KEY([roleId]) REFERENCES [dbo].[Roles]([id]) ON DELETE CASCADE,
        CONSTRAINT [FK_RolePermissions_Permission] FOREIGN KEY([permissionId]) REFERENCES [dbo].[Permissions]([id]) ON DELETE CASCADE
    )
    
    CREATE INDEX [IX_RolePermissions_RoleId] ON [dbo].[RolePermissions]([roleId])
END
GO

-- =============================================
-- 先暫存要 insert 的資料
DECLARE @PermissionsTable TABLE (
    [id] [NVARCHAR](50),
    [name] [NVARCHAR](100),
    [category] [NVARCHAR](50)
)

INSERT INTO @PermissionsTable ([id], [name], [category]) VALUES
('p1', N'查看儀表板', N'儀表板'),
('p2', N'查看銀行帳戶', N'銀行帳戶'),
('p3', N'新增銀行帳戶', N'銀行帳戶'),
('p4', N'編輯銀行帳戶', N'銀行帳戶'),
('p5', N'刪除銀行帳戶', N'銀行帳戶'),
('p6', N'查看支票', N'支票管理'),
('p7', N'新增支票', N'支票管理'),
('p8', N'編輯支票', N'支票管理'),
('p9', N'刪除支票', N'支票管理'),
('p10', N'查看傳票', N'傳票管理'),
('p11', N'新增傳票', N'傳票管理'),
('p12', N'編輯傳票', N'傳票管理'),
('p13', N'刪除傳票', N'傳票管理'),
('p14', N'查看會計科目', N'會計科目'),
('p15', N'維護會計科目', N'會計科目'),
('p16', N'查看專案', N'專案管理'),
('p17', N'新增專案', N'專案管理'),
('p18', N'編輯專案', N'專案管理'),
('p19', N'刪除專案', N'專案管理'),
('p20', N'查看廠商資料', N'廠商客戶'),
('p21', N'編輯廠商資料', N'廠商客戶'),
('p22', N'查看客戶資料', N'廠商客戶'),
('p23', N'編輯客戶資料', N'廠商客戶'),
('p24', N'查看資產負債表', N'報表'),
('p25', N'查看綜合損益表', N'報表'),
('p26', N'查看試算表', N'報表'),
('p27', N'匯出報表', N'報表'),
('p28', N'使用者管理', N'系統管理'),
('p29', N'角色權限管理', N'系統管理'),
('p30', N'系統設定', N'系統管理');

-- 使用 MERGE 語法進行 Insert 或 Update，避免重複與錯誤
MERGE INTO [dbo].[Permissions] AS target
USING @PermissionsTable AS source
ON target.id = source.id
WHEN MATCHED THEN
    UPDATE SET 
        target.name = source.name,
        target.category = source.category
WHEN NOT MATCHED THEN
    INSERT ([id], [name], [category])
    VALUES (source.id, source.name, source.category);

PRINT '權限資料初始化完成'
GO

-- =============================================
-- 18. 使用者表 (Users)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Users]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Users](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [userCode] [NVARCHAR](50) NOT NULL UNIQUE,
        [username] [NVARCHAR](100) NOT NULL,
        [password] [NVARCHAR](255) NOT NULL,
        [department] [NVARCHAR](100) NULL,
        [position] [NVARCHAR](100) NULL,
        [phone] [NVARCHAR](50) NULL,
        [extension] [NVARCHAR](20) NULL,
        [fax] [NVARCHAR](50) NULL,
        [mobile] [NVARCHAR](50) NULL,
        [backupPhone] [NVARCHAR](50) NULL,
        [email] [NVARCHAR](200) NULL,
        [remark] [NVARCHAR](1000) NULL,
        [status] [NVARCHAR](50) NOT NULL DEFAULT '已啟用',
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),

    )
    
    CREATE INDEX [IX_Users_UserCode] ON [dbo].[Users]([userCode])
    CREATE INDEX [IX_Users_Username] ON [dbo].[Users]([username])
END
GO

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[UserRoles]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[UserRoles](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [userId] [UNIQUEIDENTIFIER] NOT NULL,
        [roleId] [UNIQUEIDENTIFIER] NOT NULL,
        [assignedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        
        CONSTRAINT [FK_UserRoles_User] FOREIGN KEY([userId]) REFERENCES [dbo].[Users]([id]) ON DELETE CASCADE,
        CONSTRAINT [FK_UserRoles_Role] FOREIGN KEY([roleId]) REFERENCES [dbo].[Roles]([id]) ON DELETE CASCADE,
        CONSTRAINT [UQ_UserRoles_User_Role] UNIQUE([userId], [roleId]) -- 防止重複指派同一角色
    );

    CREATE INDEX [IX_UserRoles_UserId] ON [dbo].[UserRoles]([userId]);
    CREATE INDEX [IX_UserRoles_RoleId] ON [dbo].[UserRoles]([roleId]);
END
GO

-- =============================================
-- 完成訊息
-- =============================================
PRINT '資料庫結構建立完成！'
PRINT '共建立 20 個資料表'
GO

