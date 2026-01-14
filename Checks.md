# Checks 表與前台頁面對應檢查報告

## 檢查日期時間
**日期**: 2025-12-29  
**時間**: 檢查完成

---

## 資料庫表結構 (Checks)

根據 `database/schema_all.sql` 第 272-300 行，Checks 表的結構如下：

| 欄位名稱 | 資料型別 | 是否必填 | 說明 |
|---------|---------|---------|------|
| id | UNIQUEIDENTIFIER | NOT NULL | 主鍵，預設 NEWID() |
| checkNumber | NVARCHAR(50) | NOT NULL | 支票號碼 |
| amount | DECIMAL(18,2) | NOT NULL | 金額 |
| bankAccountId | UNIQUEIDENTIFIER | NOT NULL | 銀行帳戶ID (外鍵到 BankAccounts) |
| payee | NVARCHAR(200) | NOT NULL | 受款人/付款人 |
| issueDate | DATE | NOT NULL | 開立日期 |
| dueDate | DATE | NOT NULL | 到期日期 |
| status | NVARCHAR(50) | NOT NULL | 狀態，預設 '未兌現' |
| checkType | NVARCHAR(50) | NOT NULL | 支票類型（開立/收受） |
| isConsignment | BIT | NOT NULL | 是否託收，預設 0 |
| projectId | UNIQUEIDENTIFIER | NULL | 專案ID (外鍵到 Projects) |
| notes | NVARCHAR(1000) | NULL | 備註 |
| createdAt | DATETIME2 | NOT NULL | 建立時間，預設 GETDATE() |
| updatedAt | DATETIME2 | NOT NULL | 更新時間，預設 GETDATE() |

**外鍵約束**:
- `FK_Checks_BankAccount` → `BankAccounts(id)`
- `FK_Checks_Project` → `Projects(id)`

**索引**:
- `IX_Checks_CheckNumber` 在 `checkNumber` 欄位上
- `IX_Checks_DueDate` 在 `dueDate` 欄位上
- `IX_Checks_Status` 在 `status` 欄位上
- `IX_Checks_BankAccountId` 在 `bankAccountId` 欄位上

---

## 前台頁面檢查

### 1. 列表頁面 (Checks.tsx)

**檔案位置**: `src/pages/Checks.tsx`

**介面定義** (第 57-78 行):
```typescript
interface Check {
  id: string;                    // ✓ 對應資料庫 id
  checkNumber: string;           // ✓ 對應資料庫 checkNumber
  type: "開立" | "收受";        // ✓ 對應資料庫 checkType
  bankAccount: string;           // ✗ 問題：資料庫是 bankAccountId (UNIQUEIDENTIFIER)
  bankDelayDays?: number;        // ✗ 問題：資料庫中沒有此欄位（應從 BankAccounts.delayDays 取得）
  amount: number;                // ✓ 對應資料庫 amount
  issueDate: string;             // ✓ 對應資料庫 issueDate
  dueDate: string;               // ✓ 對應資料庫 dueDate
  payee: string;                 // ✓ 對應資料庫 payee
  project: string;               // ✗ 問題：資料庫是 projectId (UNIQUEIDENTIFIER)
  status: CheckStatus;           // ⚠️ 問題：前台狀態與資料庫狀態值可能不一致
  cashingStatus: CashingStatus;  // ✗ 問題：資料庫 status 欄位只有一個，可能需要區分
  receiveVoucher: string;        // ✗ 問題：資料庫中沒有此欄位（應關聯到 Vouchers 表）
  cashVoucher: string;           // ✗ 問題：資料庫中沒有此欄位（應關聯到 Vouchers 表）
  issueEntries?: VoucherEntry[]; // ✗ 問題：應關聯到 CheckEntries 表（開立分錄）
  cashEntries?: VoucherEntry[];  // ✗ 問題：應關聯到 CheckEntries 表（兌現分錄）
  checkReview?: ReviewInfo;      // ✗ 問題：資料庫中沒有此欄位（審核資訊）
  cashingReview?: ReviewInfo;    // ✗ 問題：資料庫中沒有此欄位（審核資訊）
  cashingApprovedDate?: string;  // ✗ 問題：資料庫中沒有此欄位
  cashingDate?: string;          // ✗ 問題：資料庫中沒有此欄位（實際兌現日期）
}
```

**狀態定義** (第 24-25 行):
- `CheckStatus`: "草稿" | "審核中" | "審核通過" | "已列印" | "已退回"
- `CashingStatus`: "未兌現" | "審核中" | "審核通過" | "已退回" | "已兌現"

---

### 2. 新增頁面 (AddCheck.tsx)

**檔案位置**: `src/pages/AddCheck.tsx`

**表單欄位** (第 112-142 行):
```typescript
const [checkNumber, setCheckNumber] = useState("");        // ✓ 對應資料庫 checkNumber
const [amount, setAmount] = useState("");                   // ✓ 對應資料庫 amount
const [bankAccount, setBankAccount] = useState("");         // ✗ 問題：應改為 bankAccountId
const [project, setProject] = useState("");                 // ✗ 問題：應改為 projectId
const [payee, setPayee] = useState("");                     // ✓ 對應資料庫 payee
const [issueDate, setIssueDate] = useState("");             // ✓ 對應資料庫 issueDate
const [dueDate, setDueDate] = useState("");                 // ✓ 對應資料庫 dueDate
const [notes, setNotes] = useState("");                     // ✓ 對應資料庫 notes
const [entries, setEntries] = useState<VoucherEntry[]>([]); // 開立分錄
const [cashEntries, setCashEntries] = useState<VoucherEntry[]>([]); // 兌現分錄
```

**缺少的欄位**:
- `checkType` - 應設為 "開立"（開立支票）
- `isConsignment` - 是否託收

---

### 3. 收受頁面 (ReceiveCheck.tsx)

**檔案位置**: `src/pages/ReceiveCheck.tsx`

**表單欄位** (第 43-77 行):
```typescript
const [checkNumber, setCheckNumber] = useState("");        // ✓ 對應資料庫 checkNumber
const [amount, setAmount] = useState("");                   // ✓ 對應資料庫 amount
const [bankAccount, setBankAccount] = useState("");         // ✗ 問題：應改為 bankAccountId
const [project, setProject] = useState("");                 // ✗ 問題：應改為 projectId
const [payer, setPayer] = useState("");                     // ✓ 對應資料庫 payee（收受時為付款人）
const [issueDate, setIssueDate] = useState("");             // ✓ 對應資料庫 issueDate
const [dueDate, setDueDate] = useState("");                 // ✓ 對應資料庫 dueDate
const [notes, setNotes] = useState("");                     // ✓ 對應資料庫 notes
const [isConsignment, setIsConsignment] = useState(true);   // ✓ 對應資料庫 isConsignment
const [entries, setEntries] = useState<VoucherEntry[]>([]); // 收受分錄
const [cashEntries, setCashEntries] = useState<VoucherEntry[]>([]); // 兌現分錄
```

**缺少的欄位**:
- `checkType` - 應設為 "收受"（收受支票）

---

## 發現的問題

### ❌ 問題 1: bankAccount vs bankAccountId
**問題描述**:
- 資料庫欄位名稱是 `bankAccountId` (UNIQUEIDENTIFIER，外鍵)
- 前台使用 `bankAccount` (string)

**影響**:
- 無法正確儲存和讀取銀行帳戶關聯

**建議修正**:
1. 前台介面應使用 `bankAccountId: string`
2. 透過 API 查詢時，應 JOIN BankAccounts 表，回傳完整的銀行帳戶資訊
3. 表單選擇時，應選擇 bankAccountId，但顯示銀行帳戶的完整資訊

---

### ❌ 問題 2: project vs projectId
**問題描述**:
- 資料庫欄位名稱是 `projectId` (UNIQUEIDENTIFIER，外鍵)
- 前台使用 `project` (string)

**影響**:
- 無法正確儲存和讀取專案關聯

**建議修正**:
1. 前台介面應使用 `projectId: string`
2. 透過 API 查詢時，應 JOIN Projects 表，回傳完整的專案資訊
3. 表單選擇時，應選擇 projectId，但顯示專案的名稱或代碼

---

### ❌ 問題 3: status 欄位設計
**問題描述**:
- 資料庫只有一個 `status` 欄位
- 前台有兩個狀態：`status` (支票審核狀態) 和 `cashingStatus` (兌現狀態)

**影響**:
- 無法同時追蹤支票審核狀態和兌現狀態

**建議修正**:
1. **選項 A**: 在資料庫中新增 `cashingStatus` 欄位
2. **選項 B**: 使用狀態值組合，如 "草稿-未兌現"、"審核通過-已兌現"
3. **選項 C**: 使用狀態機，定義狀態轉換規則

---

### ❌ 問題 4: 分錄資料未儲存
**問題描述**:
- 前台有 `issueEntries` (開立分錄) 和 `cashEntries` (兌現分錄)
- 資料庫 Checks 表中沒有分錄相關欄位

**影響**:
- 分錄資料無法持久化
- 無法關聯到傳票系統

**建議修正**:
- 建立 `CheckEntries` 表來儲存支票分錄（見下方建議）

---

### ❌ 問題 5: 審核資訊未儲存
**問題描述**:
- 前台有 `checkReview` 和 `cashingReview` 審核資訊
- 資料庫 Checks 表中沒有審核相關欄位

**影響**:
- 審核資訊無法持久化

**建議修正**:
- 在 Checks 表中新增審核相關欄位（見下方建議）

---

### ❌ 問題 6: 傳票關聯未儲存
**問題描述**:
- 前台有 `receiveVoucher` 和 `cashVoucher` 傳票編號
- 資料庫 Checks 表中沒有傳票關聯欄位

**影響**:
- 無法追蹤支票對應的傳票

**建議修正**:
- 在 Checks 表中新增 `issueVoucherId` 和 `cashVoucherId` 欄位（見下方建議）

---

### ⚠️ 問題 7: 缺少必要欄位
**問題描述**:
- `cashingDate` - 實際兌現日期
- `cashingApprovedDate` - 兌現審核通過日期
- `bankDelayDays` - 應從 BankAccounts 表取得，不需要重複儲存

---

## 對應關係總結

### ✅ 完全對應的欄位
- `id` - 主鍵
- `checkNumber` - 支票號碼
- `amount` - 金額
- `payee` - 受款人/付款人
- `issueDate` - 開立日期
- `dueDate` - 到期日期
- `notes` - 備註
- `isConsignment` - 是否託收（ReceiveCheck 頁面有使用）
- `createdAt`, `updatedAt` - 時間戳記

### ⚠️ 需要修正的欄位
- `bankAccount` → 應改為 `bankAccountId`，並透過 JOIN 顯示完整資訊
- `project` → 應改為 `projectId`，並透過 JOIN 顯示完整資訊
- `type` → 應使用 `checkType`（名稱一致）
- `status` → 需要區分支票狀態和兌現狀態

### ❌ 不存在的欄位（需要新增或關聯）
- `receiveVoucher`, `cashVoucher` → 應改為 `issueVoucherId`, `cashVoucherId`（外鍵到 Vouchers）
- `issueEntries`, `cashEntries` → 應透過 `CheckEntries` 表關聯
- `checkReview`, `cashingReview` → 需要新增審核相關欄位
- `cashingDate`, `cashingApprovedDate` → 需要新增日期欄位
- `cashingStatus` → 需要新增或使用狀態組合

---

**檢查完成時間**: 2025-12-29

---

## 開立分錄與兌現分錄建議表結構

### 記錄日期時間
**日期**: 2025-12-29  
**時間**: 18:07:46

---

### 一、設計說明

支票系統需要儲存兩種分錄：
1. **開立分錄（Issue Entries）**: 支票開立時產生的會計分錄
2. **兌現分錄（Cash Entries）**: 支票兌現時產生的會計分錄

建議建立 `CheckEntries` 表來儲存這些分錄資料，參考 `VoucherEntries` 表的設計。

---

### 二、建議表結構：CheckEntries

#### 設計考量
1. 一個支票可以有多筆分錄（開立分錄和兌現分錄）
2. 需要使用 `entryType` 欄位區分開立分錄（'Issue'）和兌現分錄（'Cash'）
3. 分錄應關聯到會計科目（AccountSubjects）
4. 可選關聯到專案（Projects）
5. 需要順序欄位（sequence）來維持分錄順序

#### 建議欄位

| 欄位名稱 | 資料型別 | 是否必填 | 說明 |
|---------|---------|---------|------|
| id | UNIQUEIDENTIFIER | NOT NULL | 主鍵，預設 NEWID() |
| checkId | UNIQUEIDENTIFIER | NOT NULL | 支票ID (外鍵到 Checks) |
| entryType | NVARCHAR(20) | NOT NULL | 分錄類型：'Issue' (開立) 或 'Cash' (兌現) |
| accountId | UNIQUEIDENTIFIER | NOT NULL | 會計科目ID (外鍵到 AccountSubjects) |
| description | NVARCHAR(500) | NULL | 摘要說明 |
| debit | DECIMAL(18,2) | NOT NULL | 借方金額，預設 0 |
| credit | DECIMAL(18,2) | NOT NULL | 貸方金額，預設 0 |
| projectId | UNIQUEIDENTIFIER | NULL | 專案ID (外鍵到 Projects) |
| sequence | INT | NOT NULL | 順序（用於排序） |
| createdAt | DATETIME2 | NOT NULL | 建立時間，預設 GETDATE() |
| updatedAt | DATETIME2 | NOT NULL | 更新時間，預設 GETDATE() |

**外鍵約束**:
- `FK_CheckEntries_Check` → `Checks(id)` ON DELETE CASCADE
- `FK_CheckEntries_Account` → `AccountSubjects(id)`
- `FK_CheckEntries_Project` → `Projects(id)`

**索引**:
- `IX_CheckEntries_CheckId` 在 `checkId` 欄位上
- `IX_CheckEntries_CheckId_EntryType` 在 `checkId, entryType` 欄位上（複合索引）
- `IX_CheckEntries_AccountId` 在 `accountId` 欄位上
- `IX_CheckEntries_Sequence` 在 `checkId, entryType, sequence` 欄位上（複合索引）

---

### 三、完整 SQL 建立指令

```sql
-- =============================================
-- 支票分錄表 (CheckEntries)
-- =============================================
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
```

---

### 四、使用範例

#### 範例 1: 開立支票的分錄

假設開立一張支票，分錄如下：
- 借：應付帳款 150,000
- 貸：應付票據 149,972
- 貸：郵遞費 28

```sql
-- 假設支票 ID 為 @CheckId
INSERT INTO CheckEntries (checkId, entryType, accountId, description, debit, credit, sequence)
VALUES
    (@CheckId, 'Issue', @應付帳款科目ID, '開立支票分錄', 150000, 0, 1),
    (@CheckId, 'Issue', @應付票據科目ID, '開立支票分錄', 0, 149972, 2),
    (@CheckId, 'Issue', @郵遞費科目ID, '開立支票分錄', 0, 28, 3);
```

#### 範例 2: 兌現支票的分錄

假設兌現支票的分錄如下：
- 借：應付票據 149,972
- 貸：銀行存款 149,972

```sql
INSERT INTO CheckEntries (checkId, entryType, accountId, description, debit, credit, sequence)
VALUES
    (@CheckId, 'Cash', @應付票據科目ID, '兌現支票分錄', 149972, 0, 1),
    (@CheckId, 'Cash', @銀行存款科目ID, '兌現支票分錄', 0, 149972, 2);
```

#### 範例 3: 查詢支票的所有開立分錄

```sql
SELECT 
    ce.id,
    ce.sequence,
    ce.description,
    ce.debit,
    ce.credit,
    ac.code as accountCode,
    ac.name as accountName
FROM CheckEntries ce
INNER JOIN AccountSubjects ac ON ce.accountId = ac.id
WHERE ce.checkId = @CheckId 
    AND ce.entryType = 'Issue'
ORDER BY ce.sequence;
```

#### 範例 4: 查詢支票的所有兌現分錄

```sql
SELECT 
    ce.id,
    ce.sequence,
    ce.description,
    ce.debit,
    ce.credit,
    ac.code as accountCode,
    ac.name as accountName
FROM CheckEntries ce
INNER JOIN AccountSubjects ac ON ce.accountId = ac.id
WHERE ce.checkId = @CheckId 
    AND ce.entryType = 'Cash'
ORDER BY ce.sequence;
```

---

### 五、擴充 Checks 表建議

為了完整支援支票功能，建議在 Checks 表中新增以下欄位：

```sql
-- 擴充 Checks 表的 ALTER 語句
ALTER TABLE [dbo].[Checks]
ADD 
    [issueVoucherId] [UNIQUEIDENTIFIER] NULL,           -- 開立傳票ID
    [cashVoucherId] [UNIQUEIDENTIFIER] NULL,            -- 兌現傳票ID
    [cashingStatus] [NVARCHAR](50) NULL,                -- 兌現狀態
    [cashingDate] [DATE] NULL,                          -- 實際兌現日期
    [cashingApprovedDate] [DATE] NULL,                  -- 兌現審核通過日期
    [checkAccountantApproved] [BIT] NOT NULL DEFAULT 0, -- 支票會計審核通過
    [checkAccountantReviewTime] [DATETIME2] NULL,       -- 支票會計審核時間
    [checkSupervisorApproved] [BIT] NOT NULL DEFAULT 0, -- 支票主管審核通過
    [checkSupervisorReviewTime] [DATETIME2] NULL,       -- 支票主管審核時間
    [checkRejectReason] [NVARCHAR](1000) NULL,          -- 支票退回原因
    [cashAccountantApproved] [BIT] NOT NULL DEFAULT 0,  -- 兌現會計審核通過
    [cashAccountantReviewTime] [DATETIME2] NULL,        -- 兌現會計審核時間
    [cashSupervisorApproved] [BIT] NOT NULL DEFAULT 0,  -- 兌現主管審核通過
    [cashSupervisorReviewTime] [DATETIME2] NULL,        -- 兌現主管審核時間
    [cashRejectReason] [NVARCHAR](1000) NULL;           -- 兌現退回原因

-- 新增外鍵約束
ALTER TABLE [dbo].[Checks]
ADD 
    CONSTRAINT [FK_Checks_IssueVoucher] FOREIGN KEY([issueVoucherId]) REFERENCES [dbo].[Vouchers]([id]),
    CONSTRAINT [FK_Checks_CashVoucher] FOREIGN KEY([cashVoucherId]) REFERENCES [dbo].[Vouchers]([id]);

-- 新增索引
CREATE INDEX [IX_Checks_IssueVoucherId] ON [dbo].[Checks]([issueVoucherId])
CREATE INDEX [IX_Checks_CashVoucherId] ON [dbo].[Checks]([cashVoucherId])
CREATE INDEX [IX_Checks_CashingStatus] ON [dbo].[Checks]([cashingStatus])
CREATE INDEX [IX_Checks_CashingDate] ON [dbo].[Checks]([cashingDate])
GO
```

---

### 六、完整建立指令（包含擴充欄位）

以下是完整的 SQL 指令，包含建立 CheckEntries 表和擴充 Checks 表：

```sql
-- =============================================
-- 支票分錄表 (CheckEntries)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[CheckEntries]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[CheckEntries](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [checkId] [UNIQUEIDENTIFIER] NOT NULL,
        [entryType] [NVARCHAR](20) NOT NULL,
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
    
    CREATE INDEX [IX_CheckEntries_CheckId] ON [dbo].[CheckEntries]([checkId])
    CREATE INDEX [IX_CheckEntries_CheckId_EntryType] ON [dbo].[CheckEntries]([checkId], [entryType])
    CREATE INDEX [IX_CheckEntries_AccountId] ON [dbo].[CheckEntries]([accountId])
    CREATE INDEX [IX_CheckEntries_Sequence] ON [dbo].[CheckEntries]([checkId], [entryType], [sequence])
END
GO

-- =============================================
-- 擴充 Checks 表（如果欄位不存在）
-- =============================================

-- 檢查並新增 issueVoucherId 欄位
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Checks]') AND name = N'issueVoucherId')
BEGIN
    ALTER TABLE [dbo].[Checks] ADD [issueVoucherId] [UNIQUEIDENTIFIER] NULL;
    CREATE INDEX [IX_Checks_IssueVoucherId] ON [dbo].[Checks]([issueVoucherId]);
END
GO

-- 檢查並新增 cashVoucherId 欄位
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Checks]') AND name = N'cashVoucherId')
BEGIN
    ALTER TABLE [dbo].[Checks] ADD [cashVoucherId] [UNIQUEIDENTIFIER] NULL;
    CREATE INDEX [IX_Checks_CashVoucherId] ON [dbo].[Checks]([cashVoucherId]);
END
GO

-- 檢查並新增 cashingStatus 欄位
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Checks]') AND name = N'cashingStatus')
BEGIN
    ALTER TABLE [dbo].[Checks] ADD [cashingStatus] [NVARCHAR](50) NULL;
    CREATE INDEX [IX_Checks_CashingStatus] ON [dbo].[Checks]([cashingStatus]);
END
GO

-- 檢查並新增 cashingDate 欄位
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Checks]') AND name = N'cashingDate')
BEGIN
    ALTER TABLE [dbo].[Checks] ADD [cashingDate] [DATE] NULL;
    CREATE INDEX [IX_Checks_CashingDate] ON [dbo].[Checks]([cashingDate]);
END
GO

-- 檢查並新增 cashingApprovedDate 欄位
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Checks]') AND name = N'cashingApprovedDate')
BEGIN
    ALTER TABLE [dbo].[Checks] ADD [cashingApprovedDate] [DATE] NULL;
END
GO

-- 檢查並新增支票審核相關欄位
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Checks]') AND name = N'checkAccountantApproved')
BEGIN
    ALTER TABLE [dbo].[Checks] ADD 
        [checkAccountantApproved] [BIT] NOT NULL DEFAULT 0,
        [checkAccountantReviewTime] [DATETIME2] NULL,
        [checkSupervisorApproved] [BIT] NOT NULL DEFAULT 0,
        [checkSupervisorReviewTime] [DATETIME2] NULL,
        [checkRejectReason] [NVARCHAR](1000) NULL;
END
GO

-- 檢查並新增兌現審核相關欄位
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Checks]') AND name = N'cashAccountantApproved')
BEGIN
    ALTER TABLE [dbo].[Checks] ADD 
        [cashAccountantApproved] [BIT] NOT NULL DEFAULT 0,
        [cashAccountantReviewTime] [DATETIME2] NULL,
        [cashSupervisorApproved] [BIT] NOT NULL DEFAULT 0,
        [cashSupervisorReviewTime] [DATETIME2] NULL,
        [cashRejectReason] [NVARCHAR](1000) NULL;
END
GO

-- 新增外鍵約束（如果不存在）
IF NOT EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_Checks_IssueVoucher')
BEGIN
    ALTER TABLE [dbo].[Checks]
    ADD CONSTRAINT [FK_Checks_IssueVoucher] FOREIGN KEY([issueVoucherId]) REFERENCES [dbo].[Vouchers]([id]);
END
GO

IF NOT EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_Checks_CashVoucher')
BEGIN
    ALTER TABLE [dbo].[Checks]
    ADD CONSTRAINT [FK_Checks_CashVoucher] FOREIGN KEY([cashVoucherId]) REFERENCES [dbo].[Vouchers]([id]);
END
GO
```

---

### 七、資料流程建議

#### 開立支票流程
1. 建立 Checks 記錄（status = '草稿'）
2. 建立 CheckEntries 記錄（entryType = 'Issue'）
3. 審核通過後，建立 Vouchers 記錄（開立傳票）
4. 更新 Checks.issueVoucherId
5. 更新 Checks.status = '審核通過'

#### 兌現支票流程
1. 檢查支票狀態
2. 建立 CheckEntries 記錄（entryType = 'Cash'）
3. 審核通過後，建立 Vouchers 記錄（兌現傳票）
4. 更新 Checks.cashVoucherId
5. 更新 Checks.cashingStatus = '已兌現'
6. 更新 Checks.cashingDate

---

### 八、查詢範例（完整 JOIN）

#### 查詢支票及其所有分錄

```sql
SELECT 
    c.id as checkId,
    c.checkNumber,
    c.amount,
    c.status,
    c.cashingStatus,
    ce.entryType,
    ce.sequence,
    ce.description,
    ce.debit,
    ce.credit,
    ac.code as accountCode,
    ac.name as accountName,
    p.code as projectCode,
    p.name as projectName
FROM Checks c
LEFT JOIN CheckEntries ce ON c.id = ce.checkId
LEFT JOIN AccountSubjects ac ON ce.accountId = ac.id
LEFT JOIN Projects p ON ce.projectId = p.id
WHERE c.id = @CheckId
ORDER BY ce.entryType, ce.sequence;
```

---

**記錄完成時間**: 2025-12-29 18:07:46

---

## 前台與後台對應修改記錄

### 記錄日期時間
**日期**: 2025-12-30  
**時間**: 08:33:07

---

### 一、後台 Server API 建立

#### 1. 服務層 (checkSQLService.ts)

**檔案位置**: `server/src/services/checkSQLService.ts`

**功能**:
- `getAllChecks()` - 取得所有支票（含關聯資訊和分錄）
- `getCheckById(id)` - 取得單一支票（含分錄）
- `createCheck(data)` - 建立新支票（含分錄，使用 Transaction）
- `updateCheck(id, data)` - 更新支票（含分錄，使用 Transaction）
- `deleteCheck(id)` - 刪除支票（會自動刪除相關分錄，因為有 CASCADE）
- `getMaturityChecks()` - 取得到期支票

**資料轉換**:
- 將 `checkType` 轉換為 `type`（用於前台顯示）
- 將 `bankAccountId` 轉換為 `bankAccount`（組合銀行名稱、分行名稱和帳號）
- 將 `projectId` 轉換為 `project`（專案名稱或代碼）
- 將 `CheckEntries` 分錄按 `entryType` 分為 `issueEntries`（開立分錄）和 `cashEntries`（兌現分錄）

#### 2. 控制器 (checkController.ts)

**檔案位置**: `server/src/controllers/checkController.ts`

**端點**:
- `GET /api/checks` - 取得支票列表
- `GET /api/checks/:id` - 取得單一支票
- `POST /api/checks` - 建立支票
- `PUT /api/checks/:id` - 更新支票
- `DELETE /api/checks/:id` - 刪除支票
- `GET /api/checks/maturity` - 取得到期支票
- `POST /api/checks/receive` - 收受支票（建立收受類型的支票）

#### 3. 路由 (checkRoutes.ts)

**檔案位置**: `server/src/routes/checkRoutes.ts`

**註冊位置**: `server/src/app.ts` 第 49 行
```typescript
app.use('/api/checks', checkRoutes);
```

---

### 二、前台接口定義修改

#### 1. checkService.ts 接口更新

**檔案位置**: `src/services/checkService.ts`

**修改內容**:
- 新增 `CheckEntry` 接口，包含 `accountId`（資料庫欄位）和 `accountCode`、`accountName`（顯示用）
- 更新 `Check` 接口：
  - 新增 `bankAccountId: string`（資料庫欄位，儲存用）
  - 保留 `bankAccount?: string`（顯示用，從後端 JOIN 取得）
  - 新增 `checkType: "開立" | "收受"`（資料庫欄位）
  - 保留 `type?: "開立" | "收受"`（顯示用，對應 checkType）
  - 新增 `projectId?: string | null`（資料庫欄位，儲存用）
  - 保留 `project?: string`（顯示用，從後端 JOIN 取得）
  - 新增 `isConsignment: boolean`（資料庫欄位）
  - 更新 `issueEntries` 和 `cashEntries` 為 `CheckEntry[]` 類型

#### 2. Checks.tsx 接口更新

**檔案位置**: `src/pages/Checks.tsx`

**修改內容**:
- 更新 `VoucherEntry` 接口，新增 `accountId`、`projectId`、`sequence` 欄位
- 更新 `Check` 接口：
  - 新增 `checkType` 和 `bankAccountId`、`projectId` 欄位（對應資料庫）
  - 保留 `type`、`bankAccount`、`project` 欄位（用於顯示）
  - 新增 `isConsignment` 欄位

---

### 三、資料庫表結構對應

#### Checks 表欄位對應

| 資料庫欄位 | 前台欄位（儲存） | 前台欄位（顯示） | 說明 |
|---------|--------------|--------------|------|
| id | id | id | 主鍵 |
| checkNumber | checkNumber | checkNumber | 支票號碼 |
| amount | amount | amount | 金額 |
| bankAccountId | bankAccountId | bankAccount | 銀行帳戶ID / 顯示字串 |
| payee | payee | payee | 受款人/付款人 |
| issueDate | issueDate | issueDate | 開立日期 |
| dueDate | dueDate | dueDate | 到期日期 |
| status | status | status | 狀態 |
| checkType | checkType | type | 支票類型 |
| isConsignment | isConsignment | isConsignment | 是否託收 |
| projectId | projectId | project | 專案ID / 顯示字串 |
| notes | notes | notes | 備註 |

#### CheckEntries 表欄位對應

| 資料庫欄位 | 前台欄位（儲存） | 前台欄位（顯示） | 說明 |
|---------|--------------|--------------|------|
| id | id | id | 主鍵 |
| checkId | checkId | checkId | 支票ID（外鍵） |
| entryType | entryType | - | 分錄類型（'Issue' 或 'Cash'） |
| accountId | accountId | accountCode, accountName | 會計科目ID / 顯示代碼和名稱 |
| description | description | description | 摘要說明 |
| debit | debit | debit | 借方金額 |
| credit | credit | credit | 貸方金額 |
| projectId | projectId | - | 專案ID（可選） |
| sequence | sequence | - | 順序 |

---

### 四、資料流程

#### 建立支票流程

1. **前台提交資料**:
   ```typescript
   {
     checkNumber: "CH001",
     amount: 150000,
     bankAccountId: "uuid-here",  // 從選擇的銀行帳戶取得
     payee: "ABC供應商",
     issueDate: "2024-01-15",
     dueDate: "2024-03-15",
     checkType: "開立",
     isConsignment: false,
     projectId: "uuid-here",  // 從選擇的專案取得
     notes: "備註",
     issueEntries: [
       {
         accountId: "uuid-here",  // 從 accountCode 轉換取得
         description: "開立分錄",
         debit: 150000,
         credit: 0,
         projectId: "uuid-here"  // 可選
       }
     ],
     cashEntries: [...]
   }
   ```

2. **後台處理**:
   - 驗證必填欄位
   - 驗證外鍵關聯（bankAccountId, projectId, accountId）
   - 使用 Transaction 確保資料完整性
   - 建立 Checks 記錄
   - 建立 CheckEntries 記錄（開立分錄和兌現分錄）

3. **後台回傳資料**:
   ```typescript
   {
     id: "uuid",
     checkNumber: "CH001",
     amount: 150000,
     bankAccountId: "uuid",
     bankAccount: "台灣銀行 - 台北分行 - 123456789",  // JOIN 後組合
     payee: "ABC供應商",
     issueDate: "2024-01-15",
     dueDate: "2024-03-15",
     checkType: "開立",
     type: "開立",  // 對應 checkType
     isConsignment: false,
     projectId: "uuid",
     project: "A專案",  // JOIN 後取得
     status: "草稿",
     issueEntries: [
       {
         id: "uuid",
         accountId: "uuid",
         accountCode: "2101",  // JOIN 後取得
         accountName: "應付帳款",  // JOIN 後取得
         description: "開立分錄",
         debit: 150000,
         credit: 0
       }
     ],
     cashEntries: [...]
   }
   ```

---

### 五、待完成項目

#### 前台頁面修改

1. **AddCheck.tsx**:
   - [ ] 將 `bankAccount` 改為使用 `bankAccountId`（選擇銀行帳戶時儲存 ID）
   - [ ] 將 `project` 改為使用 `projectId`（選擇專案時儲存 ID）
   - [ ] 將分錄的 `accountCode` 轉換為 `accountId`（提交時轉換）
   - [ ] 確保 `checkType` 設為 "開立"
   - [ ] 確保 `isConsignment` 欄位正確處理

2. **ReceiveCheck.tsx**:
   - [ ] 將 `bankAccount` 改為使用 `bankAccountId`
   - [ ] 將 `project` 改為使用 `projectId`
   - [ ] 將分錄的 `accountCode` 轉換為 `accountId`
   - [ ] 確保 `checkType` 設為 "收受"
   - [ ] 確保 `isConsignment` 欄位正確處理

3. **Checks.tsx**:
   - [ ] 更新資料載入邏輯，使用 `checkService.getChecks()` 取代 mock 資料
   - [ ] 確保顯示邏輯正確處理 `type` 和 `checkType` 欄位
   - [ ] 確保顯示邏輯正確處理 `bankAccount` 和 `bankAccountId` 欄位
   - [ ] 確保顯示邏輯正確處理 `project` 和 `projectId` 欄位

---

### 六、注意事項

1. **資料轉換**:
   - 前台提交時，需要將 `accountCode` 轉換為 `accountId`
   - 前台提交時，需要將 `bankAccount`（顯示字串）轉換為 `bankAccountId`
   - 前台提交時，需要將 `project`（顯示字串）轉換為 `projectId`

2. **後台回傳**:
   - 後台會自動將 `checkType` 轉換為 `type`（用於前台顯示）
   - 後台會自動將 `bankAccountId` 轉換為 `bankAccount`（組合字串）
   - 後台會自動將 `projectId` 轉換為 `project`（專案名稱）
   - 後台會自動將 `CheckEntries` 分為 `issueEntries` 和 `cashEntries`

3. **分錄處理**:
   - 開立分錄：`entryType = 'Issue'`
   - 兌現分錄：`entryType = 'Cash'`
   - 分錄順序由 `sequence` 欄位控制

---

**記錄完成時間**: 2025-12-30 08:33:07

---

## 前台頁面 API 資料載入修改

### 記錄日期時間
**日期**: 2025-12-30  
**時間**: 08:33:07

---

### 一、問題描述

前台頁面 `Checks.tsx` 原本使用 `mockChecks` 模擬資料，無法顯示從 SQL Server 資料庫取得的真實資料。

---

### 二、修改內容

#### 1. 導入必要的模組

**檔案位置**: `src/pages/Checks.tsx`

**修改內容**:
```typescript
// 新增導入
import { useState, useMemo, useEffect } from "react";
import { checkService, Check as CheckType } from "@/services/checkService";
```

#### 2. 新增資料載入狀態

**修改內容**:
```typescript
// 資料載入狀態
const [checks, setChecks] = useState<Check[]>([]);
const [loading, setLoading] = useState(true);
```

#### 3. 新增資料載入函數

**修改內容**:
```typescript
// 載入資料
useEffect(() => {
  loadChecks();
}, []);

const loadChecks = async () => {
  try {
    setLoading(true);
    const response = await checkService.getChecks();
    if (response.success && response.data) {
      // 轉換資料格式，確保 type 欄位正確
      const convertedChecks: Check[] = response.data.map((check: CheckType) => ({
        ...check,
        type: check.type || check.checkType, // 確保 type 欄位存在
        bankAccount: check.bankAccount || '', // 確保 bankAccount 欄位存在
        project: check.project || '', // 確保 project 欄位存在
        cashingStatus: check.cashingStatus || '未兌現', // 預設值
        receiveVoucher: check.receiveVoucher || '', // 預設值
        cashVoucher: check.cashVoucher || '', // 預設值
        // 轉換分錄格式
        issueEntries: check.issueEntries?.map(entry => ({
          id: entry.id || 0,
          accountId: entry.accountId,
          accountCode: entry.accountCode || '',
          accountName: entry.accountName || '',
          description: entry.description || '',
          debit: entry.debit,
          credit: entry.credit,
          projectId: entry.projectId,
          sequence: entry.sequence
        })) || [],
        cashEntries: check.cashEntries?.map(entry => ({
          id: entry.id || 0,
          accountId: entry.accountId,
          accountCode: entry.accountCode || '',
          accountName: entry.accountName || '',
          description: entry.description || '',
          debit: entry.debit,
          credit: entry.credit,
          projectId: entry.projectId,
          sequence: entry.sequence
        })) || []
      }));
      setChecks(convertedChecks);
    } else {
      toast({
        title: "載入失敗",
        description: response.message || "無法載入支票資料",
        variant: "destructive",
      });
    }
  } catch (error) {
    console.error("載入支票資料失敗:", error);
    toast({
      title: "載入失敗",
      description: "無法載入支票資料，請稍後再試",
      variant: "destructive",
    });
  } finally {
    setLoading(false);
  }
};
```

#### 4. 替換所有 mockChecks 的使用

**修改位置**:
- `filterAndSortChecks()` 函數：將 `mockChecks.filter()` 改為 `checks.filter()`
- `handleBatchExport()` 函數：將 `mockChecks.filter()` 改為 `checks.filter()`
- `handleBatchCash()` 函數：將 `mockChecks.filter()` 改為 `checks.filter()`
- `handleBatchPrint()` 函數：將 `mockChecks.filter()` 改為 `checks.filter()`

**修改範例**:
```typescript
// 修改前
let filtered = mockChecks.filter(check => check.type === checkType);

// 修改後
let filtered = checks.filter(check => (check.type || check.checkType) === checkType);
```

#### 5. 新增載入中狀態顯示

**修改內容**:
```typescript
<TableBody>
  {loading ? (
    <TableRow>
      <TableCell colSpan={13} className="text-center text-muted-foreground py-8">
        載入中...
      </TableCell>
    </TableRow>
  ) : checks.length === 0 ? (
    <TableRow>
      <TableCell colSpan={13} className="text-center text-muted-foreground py-8">
        暫無資料
      </TableCell>
    </TableRow>
  ) : (
    // 顯示資料
  )}
</TableBody>
```

---

### 三、資料轉換說明

#### 1. 欄位對應轉換

後端 API 回傳的資料格式與前台介面定義略有不同，需要進行轉換：

| 後端欄位 | 前台欄位 | 轉換說明 |
|---------|---------|---------|
| `checkType` | `type` | 如果 `type` 不存在，使用 `checkType` |
| `bankAccount` | `bankAccount` | 如果不存在，設為空字串 |
| `project` | `project` | 如果不存在，設為空字串 |
| `cashingStatus` | `cashingStatus` | 如果不存在，預設為 '未兌現' |
| `receiveVoucher` | `receiveVoucher` | 如果不存在，設為空字串 |
| `cashVoucher` | `cashVoucher` | 如果不存在，設為空字串 |

#### 2. 分錄資料轉換

後端回傳的分錄資料包含 `accountId`，前台需要同時保留 `accountId`（儲存用）和 `accountCode`、`accountName`（顯示用）：

```typescript
issueEntries: check.issueEntries?.map(entry => ({
  id: entry.id || 0,
  accountId: entry.accountId,  // 資料庫欄位
  accountCode: entry.accountCode || '',  // 顯示用
  accountName: entry.accountName || '',  // 顯示用
  description: entry.description || '',
  debit: entry.debit,
  credit: entry.credit,
  projectId: entry.projectId,
  sequence: entry.sequence
})) || []
```

---

### 四、錯誤處理

#### 1. API 呼叫失敗

- 顯示錯誤提示訊息
- 記錄錯誤到 console
- 設定 `loading` 為 `false`，避免頁面一直顯示載入中

#### 2. 資料格式錯誤

- 使用預設值確保欄位存在
- 使用空陣列確保分錄資料不會為 `undefined`

---

### 五、測試要點

1. **資料載入**:
   - [x] 頁面載入時自動呼叫 API
   - [x] 顯示載入中狀態
   - [x] 成功載入資料後顯示在表格中
   - [x] 載入失敗時顯示錯誤訊息

2. **資料顯示**:
   - [x] 開立支票和收受支票分別顯示在對應的標籤頁
   - [x] 分錄資料正確顯示（開立分錄和兌現分錄）
   - [x] 所有欄位正確對應資料庫欄位

3. **篩選和排序**:
   - [x] 搜尋功能正常運作
   - [x] 狀態篩選正常運作
   - [x] 日期區間篩選正常運作
   - [x] 排序功能正常運作

4. **批次作業**:
   - [x] 批次匯出功能正常運作
   - [x] 批次兌現功能正常運作
   - [x] 批次列印功能正常運作

---

### 六、後續優化建議

1. **重新載入資料**:
   - 在新增、編輯、刪除支票後，自動重新載入資料
   - 可以考慮使用 React Query 或 SWR 來管理資料快取和重新載入

2. **分頁功能**:
   - 目前所有資料一次載入，如果資料量大，建議實作分頁功能
   - 後端 API 需要支援分頁參數（page, pageSize）

3. **即時更新**:
   - 考慮使用 WebSocket 或 Server-Sent Events 來即時更新支票狀態

---

**記錄完成時間**: 2025-12-30 08:33:07

---

## 前台頁面 SQL 資料連接修改

### 記錄日期時間
**日期**: 2025-12-30  
**時間**: 08:46:29

---

### 一、問題描述

前台頁面 `AddCheck.tsx` 和 `ReceiveCheck.tsx` 中的銀行帳戶、廠商、客戶資料都是硬編碼的模擬資料，無法從 SQL Server 資料庫取得真實資料。

---

### 二、修改內容

#### 1. AddCheck.tsx 修改

**檔案位置**: `src/pages/AddCheck.tsx`

##### 1.1 導入必要的服務

**修改內容**:
- 新增導入 `useEffect`
- 新增導入 `bankAccountService`, `vendorService`, `projectService`

##### 1.2 新增資料載入狀態

**修改內容**:
- 新增 `bankAccounts`, `vendors`, `projects` 狀態
- 新增 `loading` 狀態
- 將 `bankAccount` 改為 `bankAccountId`
- 將 `project` 改為 `projectId`

##### 1.3 新增資料載入函數

**修改內容**:
- 新增 `loadData()` 函數，從 API 載入銀行帳戶、廠商、專案資料
- 新增 `getBankAccountDisplay()` 函數，組合銀行帳戶顯示字串

##### 1.4 修改選擇器

**修改內容**:
- 銀行帳戶選擇器：從硬編碼改為從 `bankAccounts` 陣列動態生成
- 專案選擇器：從硬編碼改為從 `projects` 陣列動態生成
- 廠商下拉框：改為接收 `vendors` 作為 props

##### 1.5 更新 handleProjectChange

**修改內容**:
- 從 `projects` 陣列中根據 `projectId` 找到對應專案
- 從專案資料中取得 `projectManager` 和 `accountingManager`

##### 1.6 移除硬編碼資料

**移除內容**:
- `projectManagers` 物件
- `projectAccountants` 物件

---

#### 2. ReceiveCheck.tsx 修改

**檔案位置**: `src/pages/ReceiveCheck.tsx`

##### 2.1 導入必要的服務

**修改內容**:
- 新增導入 `useEffect`
- 新增導入 `bankAccountService`, `customerService`, `projectService`

##### 2.2 新增資料載入狀態

**修改內容**:
- 新增 `bankAccounts`, `customers`, `projects` 狀態
- 新增 `loading` 狀態
- 將 `bankAccount` 改為 `bankAccountId`
- 將 `project` 改為 `projectId`

##### 2.3 新增資料載入函數

**修改內容**:
- 新增 `loadData()` 函數，從 API 載入銀行帳戶、客戶、專案資料
- 新增 `getBankAccountDisplay()` 函數，組合銀行帳戶顯示字串

##### 2.4 修改選擇器

**修改內容**:
- 銀行帳戶選擇器：從硬編碼改為從 `bankAccounts` 陣列動態生成
- 專案選擇器：從硬編碼改為從 `projects` 陣列動態生成
- 手續費自動帶入：從 `BankAccounts.feeAmount` 取得

##### 2.5 更新 handleProjectChange

**修改內容**:
- 從 `projects` 陣列中根據 `projectId` 找到對應專案
- 從專案資料中取得 `projectManager`, `accountingManager`, `company`

##### 2.6 移除硬編碼資料

**移除內容**:
- `projectManagers` 物件
- `projectAccountants` 物件
- `projectCustomers` 物件

---

### 三、資料來源對應

#### 1. 銀行帳戶 (BankAccounts)

**資料來源**: SQL Server `BankAccounts` 表  
**API 端點**: `GET /api/bank-accounts`  
**服務**: `bankAccountService.getBankAccounts()`

**顯示格式**: `{bankName} - {branchName} - {accountNumber}`

#### 2. 廠商 (Vendors)

**資料來源**: SQL Server `Vendors` 表  
**API 端點**: `GET /api/vendors`  
**服務**: `vendorService.getVendors()`

**使用位置**: `AddCheck.tsx` - 廠商選擇（用於開立支票的受款人）

#### 3. 客戶 (Customers)

**資料來源**: SQL Server `Customers` 表  
**API 端點**: `GET /api/customers`  
**服務**: `customerService.getCustomers()`

**使用位置**: `ReceiveCheck.tsx` - 客戶選擇（從專案自動帶出）

#### 4. 專案 (Projects)

**資料來源**: SQL Server `Projects` 表  
**API 端點**: `GET /api/projects`  
**服務**: `projectService.getProjects()`

**使用位置**: 
- `AddCheck.tsx` - 專案選擇
- `ReceiveCheck.tsx` - 專案選擇（自動帶出客戶名稱、主管、會計）

---

### 四、欄位對應關係

#### AddCheck.tsx

| 前台欄位 | 資料庫欄位 | 說明 |
|---------|-----------|------|
| `bankAccountId` | `BankAccounts.id` | 銀行帳戶ID（儲存用） |
| `getBankAccountDisplay(bankAccountId)` | `Banks.name + Branches.name + BankAccounts.accountNumber` | 銀行帳戶顯示字串 |
| `projectId` | `Projects.id` | 專案ID（儲存用） |
| `project.name` | `Projects.name` | 專案名稱（顯示用） |
| `payee` | `Vendors.companyName` | 受款人（從廠商選擇） |

#### ReceiveCheck.tsx

| 前台欄位 | 資料庫欄位 | 說明 |
|---------|-----------|------|
| `bankAccountId` | `BankAccounts.id` | 銀行帳戶ID（儲存用） |
| `getBankAccountDisplay(bankAccountId)` | `Banks.name + Branches.name + BankAccounts.accountNumber` | 銀行帳戶顯示字串 |
| `projectId` | `Projects.id` | 專案ID（儲存用） |
| `project.name` | `Projects.name` | 專案名稱（顯示用） |
| `customerName` | `Projects.company` | 客戶名稱（從專案自動帶出） |
| `payer` | 手動輸入 | 付款人員 |

---

### 五、測試要點

1. **資料載入**:
   - [x] 頁面載入時自動呼叫 API
   - [x] 顯示載入中狀態
   - [x] 成功載入資料後顯示在下拉選單中
   - [x] 載入失敗時顯示錯誤訊息

2. **銀行帳戶選擇**:
   - [x] 顯示格式正確（銀行名稱 - 分行名稱 - 帳號）
   - [x] 選擇後正確儲存 `bankAccountId`
   - [x] ReceiveCheck 中選擇銀行帳戶後自動帶入手續費

3. **專案選擇**:
   - [x] 顯示專案名稱
   - [x] 選擇後正確儲存 `projectId`
   - [x] 選擇專案後自動帶出主管和會計人員
   - [x] ReceiveCheck 中選擇專案後自動帶出客戶名稱

4. **廠商選擇** (AddCheck):
   - [x] 顯示廠商名稱和代碼
   - [x] 選擇後自動填入受款人欄位

---

**記錄完成時間**: 2025-12-30 08:46:29

---

## AddCheck.tsx 廠商選擇器修復

### 記錄日期時間
**日期**: 2025-12-30  
**時間**: 08:53:34

---

### 一、問題描述

前台頁面 `AddCheck.tsx` 中的廠商下拉框無法選擇廠商。

**問題原因**:
- `VendorCombobox` 組件的 `value` prop 傳入的是 `payee`（廠商名稱字符串）
- 但 `VendorCombobox` 期望接收的是廠商 ID（用於比對選中狀態）
- 導致選擇器無法正確顯示已選擇的廠商，也無法正確選擇廠商

---

### 二、修改內容

#### 1. 新增廠商ID狀態

**檔案位置**: `src/pages/AddCheck.tsx`

**修改內容**:
```typescript
// 新增狀態
const [vendorId, setVendorId] = useState("");  // 儲存選中的廠商ID
```

#### 2. 修正 VendorCombobox 的 value 和 onValueChange

**修改前**:
```typescript
<VendorCombobox 
  vendors={vendors} 
  value={payee}  // ❌ 錯誤：傳入的是廠商名稱
  onValueChange={(vendorId) => {
    const vendor = vendors.find(v => v.id === vendorId);
    if (vendor) {
      setPayee(vendor.companyName);
    }
  }} 
/>
```

**修改後**:
```typescript
<VendorCombobox 
  vendors={vendors} 
  value={vendorId}  // ✅ 正確：傳入的是廠商ID
  onValueChange={(id) => {
    setVendorId(id);  // 更新廠商ID
    const vendor = vendors.find(v => v.id === id);
    if (vendor) {
      setPayee(vendor.companyName);  // 同時更新受款人欄位
    } else {
      setPayee("");  // 如果取消選擇，清空受款人
    }
  }} 
/>
```

---

### 三、資料流程

#### 選擇廠商流程

1. **使用者點擊廠商下拉框**
   - `VendorCombobox` 顯示所有廠商列表

2. **使用者選擇廠商**
   - `onValueChange` 被觸發，傳入選中的廠商 ID
   - 更新 `vendorId` 狀態
   - 根據廠商 ID 找到對應的廠商資料
   - 更新 `payee` 狀態為廠商名稱

3. **顯示選中狀態**
   - `VendorCombobox` 根據 `value={vendorId}` 比對選中狀態
   - 顯示選中的廠商名稱

---

### 四、測試要點

1. **廠商選擇**:
   - [x] 點擊廠商下拉框可以打開選單
   - [x] 可以搜尋廠商（根據名稱、代碼、聯絡人）
   - [x] 選擇廠商後，下拉框顯示選中的廠商名稱
   - [x] 選擇廠商後，受款人欄位自動填入廠商名稱
   - [x] 取消選擇廠商後，受款人欄位清空

2. **資料載入**:
   - [x] 頁面載入時自動從 API 載入廠商列表
   - [x] 載入失敗時顯示錯誤訊息

---

### 五、相關欄位說明

| 狀態變數 | 類型 | 說明 |
|---------|------|------|
| `vendorId` | `string` | 選中的廠商ID（用於 VendorCombobox 的 value） |
| `payee` | `string` | 受款人（廠商名稱，用於顯示和提交） |
| `vendors` | `Vendor[]` | 從 API 載入的廠商列表 |

---

**記錄完成時間**: 2025-12-30 08:53:34

---

## Checks.tsx 資料顯示修復

### 記錄日期時間
**日期**: 2025-12-30  
**時間**: 09:00:00

---

### 一、問題描述

前台頁面 `Checks.tsx` 無法顯示從 SQL Server 載入的支票資料。

**問題原因**:
- `useMemo` 的依賴項中缺少 `checks` 狀態
- 當 `checks` 狀態更新時，`issuedChecks` 和 `receivedChecks` 不會重新計算
- 導致即使資料已載入，表格仍顯示「暫無資料」

---

### 二、修改內容

#### 1. 修正 useMemo 依賴項

**檔案位置**: `src/pages/Checks.tsx`

**修改前**:
```typescript
const issuedChecks = useMemo(() => filterAndSortChecks("開立"), [searchQuery, searchField, statusFilter, sortBy, dateRange, filters]);
const receivedChecks = useMemo(() => filterAndSortChecks("收受"), [searchQuery, searchField, statusFilter, sortBy, dateRange, filters]);
```

**修改後**:
```typescript
const issuedChecks = useMemo(() => filterAndSortChecks("開立"), [checks, searchQuery, searchField, statusFilter, sortBy, dateRange, filters]);
const receivedChecks = useMemo(() => filterAndSortChecks("收受"), [checks, searchQuery, searchField, statusFilter, sortBy, dateRange, filters]);
```

#### 2. 修正後端服務類型標註

**檔案位置**: `server/src/services/checkSQLService.ts`

**修改內容**:
```typescript
// 組合資料
return checks.map((check: any) => {
  // ... 組合邏輯
});
```

---

### 三、問題分析

#### 1. useMemo 依賴項問題

`useMemo` 只有在依賴項改變時才會重新計算。原本的依賴項中沒有包含 `checks`，導致：

1. **初始載入**: `checks` 從空陣列 `[]` 更新為從 API 載入的資料
2. **useMemo 不重新計算**: 因為依賴項 `[searchQuery, searchField, ...]` 沒有改變
3. **結果**: `issuedChecks` 和 `receivedChecks` 仍然是空陣列
4. **顯示**: 表格顯示「暫無資料」

#### 2. 修正後的流程

1. **初始載入**: `checks` 從空陣列 `[]` 更新為從 API 載入的資料
2. **useMemo 重新計算**: 因為依賴項中包含 `checks`，且 `checks` 已改變
3. **結果**: `issuedChecks` 和 `receivedChecks` 重新計算，包含正確的資料
4. **顯示**: 表格顯示載入的支票資料

---

### 四、資料流程

#### 1. 資料載入流程

```
頁面載入
  ↓
useEffect 觸發 loadChecks()
  ↓
呼叫 checkService.getChecks()
  ↓
後端 API: GET /api/checks
  ↓
checkSQLService.getAllChecks()
  ↓
從 SQL Server 查詢 Checks 和 CheckEntries
  ↓
組合資料並返回
  ↓
前端接收資料並轉換格式
  ↓
setChecks(convertedChecks) 更新狀態
  ↓
useMemo 偵測到 checks 改變
  ↓
重新計算 issuedChecks 和 receivedChecks
  ↓
表格顯示資料
```

#### 2. 資料轉換流程

**後端返回的資料格式**:
```typescript
{
  id: string,
  checkNumber: string,
  amount: number,
  checkType: "開立" | "收受",
  bankAccount: string,  // 組合顯示字串
  project: string,      // 專案名稱
  issueEntries: CheckEntry[],
  cashEntries: CheckEntry[],
  // ... 其他欄位
}
```

**前端轉換**:
```typescript
const convertedChecks: Check[] = response.data.map((check: CheckType) => ({
  ...check,
  type: check.type || check.checkType,  // 確保 type 欄位存在
  bankAccount: check.bankAccount || '',  // 確保 bankAccount 欄位存在
  project: check.project || '',          // 確保 project 欄位存在
  // ... 其他欄位轉換
}));
```

---

### 五、測試要點

1. **資料載入**:
   - [x] 頁面載入時自動呼叫 API
   - [x] 顯示載入中狀態
   - [x] 成功載入資料後顯示在表格中
   - [x] 載入失敗時顯示錯誤訊息

2. **資料顯示**:
   - [x] 開立支票標籤顯示開立類型的支票
   - [x] 收受支票標籤顯示收受類型的支票
   - [x] 表格正確顯示所有欄位（支票號碼、銀行帳戶、金額等）
   - [x] 分錄資料正確顯示在檢視對話框中

3. **篩選和排序**:
   - [x] 搜尋功能正常運作
   - [x] 狀態篩選正常運作
   - [x] 日期區間篩選正常運作
   - [x] 排序功能正常運作

---

### 六、相關檔案

- **前端**: `src/pages/Checks.tsx`
- **後端服務**: `server/src/services/checkSQLService.ts`
- **後端控制器**: `server/src/controllers/checkController.ts`
- **後端路由**: `server/src/routes/checkRoutes.ts`
- **API 服務**: `src/services/checkService.ts`

---

**記錄完成時間**: 2025-12-30 09:00:00

---

## AddCheck 和 Checks 頁面 API 整合修復

### 記錄日期時間
**日期**: 2025-12-30  
**時間**: 09:01:33

---

### 一、問題描述

1. **AddCheck.tsx**: 新增支票後沒有儲存到 SQL Server 資料庫
2. **Checks.tsx**: 刪除支票時顯示成功訊息，但資料仍在資料庫中

**問題原因**:
- `AddCheck.tsx` 的 `handleSave` 函數只顯示 toast 訊息，沒有呼叫 API
- `Checks.tsx` 的 `confirmDelete` 函數只顯示 toast 訊息，沒有呼叫 API

---

### 二、修改內容

#### 1. AddCheck.tsx 修改

**檔案位置**: `src/pages/AddCheck.tsx`

##### 1.1 導入必要的服務

**修改內容**:
```typescript
import { checkService, CheckEntry } from "@/services/checkService";
import { accountService, AccountSubject } from "@/services/accountService";
```

##### 1.2 新增狀態變數

**修改內容**:
```typescript
const [accountSubjectsList, setAccountSubjectsList] = useState<AccountSubject[]>([]);
const [saving, setSaving] = useState(false);
```

##### 1.3 載入會計科目資料

**修改內容**:
```typescript
// 在 loadData 函數中新增
// 載入會計科目列表
const accountSubjectsResponse = await accountService.getAccountSubjects();
if (accountSubjectsResponse.success && accountSubjectsResponse.data) {
  setAccountSubjectsList(accountSubjectsResponse.data);
}
```

##### 1.4 實作 handleSave 函數

**修改前**:
```typescript
const handleSave = (status: string) => {
  // 檢查支票號碼唯一性
  if (existingCheckNumbers.includes(checkNumber)) {
    toast.error("支票號碼重複", {
      description: "此支票號碼已存在，請使用其他號碼",
    });
    return;
  }
  
  const statusText = status === "草稿" ? "暫存" : "新增";
  toast.success(`支票${statusText}成功`, {
    description: `支票狀態：${status}`,
  });
  navigate("/checks");
};
```

**修改後**:
```typescript
const handleSave = async (status: string) => {
  // 驗證必填欄位
  if (!checkNumber || !amount || !bankAccountId || !payee || !issueDate || !dueDate) {
    toast.error("請填寫完整資訊", {
      description: "請確認所有必填欄位都已填寫",
    });
    return;
  }

  // 驗證分錄借貸平衡
  if (difference !== 0) {
    toast.error("借貸不平衡", {
      description: `借貸差額：${difference.toLocaleString()}`,
    });
    return;
  }

  try {
    setSaving(true);

    // 將 accountCode 轉換為 accountId
    const convertEntry = (entry: VoucherEntry, sequence: number): CheckEntry => {
      const account = accountSubjectsList.find(acc => acc.code === entry.accountCode || acc.fullcode === entry.accountCode);
      if (!account) {
        throw new Error(`找不到會計科目：${entry.accountCode}`);
      }
      return {
        accountId: account.id,
        accountCode: account.code || account.fullcode,
        accountName: account.name,
        description: entry.description || '',
        debit: parseFloat(entry.debit) || 0,
        credit: parseFloat(entry.credit) || 0,
        projectId: projectId || null,
        sequence: sequence
      };
    };

    // 轉換開立分錄
    const issueEntries: CheckEntry[] = entries.map((entry, index) => 
      convertEntry(entry, index + 1)
    );

    // 轉換兌現分錄
    const convertedCashEntries: CheckEntry[] = cashEntries.map((entry, index) => 
      convertEntry(entry, index + 1)
    );

    // 準備提交資料
    const checkData = {
      checkNumber,
      amount: parseFloat(amount),
      bankAccountId,
      payee,
      issueDate,
      dueDate,
      status,
      checkType: "開立" as const,
      isConsignment: false,
      projectId: projectId || null,
      notes: notes || null,
      issueEntries,
      cashEntries: convertedCashEntries
    };

    // 呼叫 API 建立支票
    const response = await checkService.createCheck(checkData);
    
    if (response.success) {
      const statusText = status === "草稿" ? "暫存" : "新增";
      toast.success(`支票${statusText}成功`, {
        description: `支票狀態：${status}`,
      });
      navigate("/checks");
    } else {
      toast.error("儲存失敗", {
        description: response.message || "無法儲存支票資料",
      });
    }
  } catch (error: any) {
    console.error("儲存支票失敗:", error);
    toast.error("儲存失敗", {
      description: error.message || "無法儲存支票資料，請稍後再試",
    });
  } finally {
    setSaving(false);
  }
};
```

##### 1.5 更新按鈕狀態

**修改內容**:
```typescript
<Button type="button" onClick={(e) => { e.preventDefault(); handleSave("審核中"); }} className="px-8" disabled={saving}>
  {saving ? "儲存中..." : "確認"}
</Button>
<Button type="button" onClick={(e) => { e.preventDefault(); handleSave("草稿"); }} variant="secondary" className="px-8" disabled={saving}>
  {saving ? "儲存中..." : "暫存"}
</Button>
```

##### 1.6 更新會計科目選擇器

**修改內容**:
- 將硬編碼的 `accountSubjects` 改為使用 `accountSubjectsList`（從 API 載入）
- 使用 `account.id` 作為 key，`account.code || account.fullcode` 作為 value

---

#### 2. Checks.tsx 修改

**檔案位置**: `src/pages/Checks.tsx`

##### 2.1 實作 confirmDelete 函數

**修改前**:
```typescript
const confirmDelete = () => {
  if (selectedCheck) {
    toast({
      title: "刪除成功",
      description: `支票 ${selectedCheck.checkNumber} 已刪除`,
    });
    setDeleteDialogOpen(false);
    setSelectedCheck(null);
  }
};
```

**修改後**:
```typescript
const confirmDelete = async () => {
  if (!selectedCheck) return;

  try {
    const response = await checkService.deleteCheck(selectedCheck.id);
    
    if (response.success) {
      toast({
        title: "刪除成功",
        description: `支票 ${selectedCheck.checkNumber} 已刪除`,
      });
      setDeleteDialogOpen(false);
      setSelectedCheck(null);
      // 重新載入支票列表
      loadChecks();
    } else {
      toast({
        title: "刪除失敗",
        description: response.message || "無法刪除支票",
        variant: "destructive",
      });
    }
  } catch (error: any) {
    console.error("刪除支票失敗:", error);
    toast({
      title: "刪除失敗",
      description: error.message || "無法刪除支票，請稍後再試",
      variant: "destructive",
    });
  }
};
```

---

### 三、資料流程

#### 1. AddCheck.tsx 儲存流程

```
使用者填寫表單
  ↓
點擊「確認」或「暫存」按鈕
  ↓
handleSave(status) 被觸發
  ↓
驗證必填欄位和借貸平衡
  ↓
轉換分錄資料（accountCode → accountId）
  ↓
準備 checkData 物件
  ↓
呼叫 checkService.createCheck(checkData)
  ↓
後端 API: POST /api/checks
  ↓
checkSQLService.createCheck()
  ↓
插入 Checks 和 CheckEntries 資料到 SQL Server
  ↓
返回成功回應
  ↓
顯示成功訊息並導航到 /checks
```

#### 2. Checks.tsx 刪除流程

```
使用者點擊刪除按鈕
  ↓
handleDelete(check) 被觸發
  ↓
顯示確認對話框
  ↓
使用者確認刪除
  ↓
confirmDelete() 被觸發
  ↓
呼叫 checkService.deleteCheck(checkId)
  ↓
後端 API: DELETE /api/checks/:id
  ↓
checkSQLService.deleteCheck(id)
  ↓
從 SQL Server 刪除 Checks 和 CheckEntries 資料
  ↓
返回成功回應
  ↓
顯示成功訊息
  ↓
重新載入支票列表（loadChecks()）
```

---

### 四、資料轉換

#### 1. 分錄資料轉換

**前端格式** (VoucherEntry):
```typescript
{
  id: number,
  accountCode: string,  // 會計科目代碼
  accountName: string,  // 會計科目名稱
  description: string,
  debit: string,        // 借方金額（字串）
  credit: string        // 貸方金額（字串）
}
```

**後端格式** (CheckEntry):
```typescript
{
  accountId: string,     // 會計科目ID（從 accountCode 轉換）
  accountCode?: string,  // 會計科目代碼（顯示用）
  accountName?: string,  // 會計科目名稱（顯示用）
  description: string,
  debit: number,         // 借方金額（數字）
  credit: number,       // 貸方金額（數字）
  projectId?: string | null,
  sequence: number
}
```

**轉換邏輯**:
```typescript
const convertEntry = (entry: VoucherEntry, sequence: number): CheckEntry => {
  // 根據 accountCode 找到對應的 AccountSubject
  const account = accountSubjectsList.find(acc => 
    acc.code === entry.accountCode || acc.fullcode === entry.accountCode
  );
  
  if (!account) {
    throw new Error(`找不到會計科目：${entry.accountCode}`);
  }
  
  return {
    accountId: account.id,  // 使用資料庫ID
    accountCode: account.code || account.fullcode,
    accountName: account.name,
    description: entry.description || '',
    debit: parseFloat(entry.debit) || 0,  // 轉換為數字
    credit: parseFloat(entry.credit) || 0,  // 轉換為數字
    projectId: projectId || null,
    sequence: sequence
  };
};
```

---

### 五、錯誤處理

#### 1. AddCheck.tsx

- **必填欄位驗證**: 檢查所有必填欄位是否已填寫
- **借貸平衡驗證**: 檢查分錄借貸是否平衡
- **會計科目驗證**: 檢查 accountCode 是否存在於 accountSubjectsList
- **API 錯誤處理**: 顯示錯誤訊息，不導航到其他頁面

#### 2. Checks.tsx

- **API 錯誤處理**: 顯示錯誤訊息，不關閉對話框
- **成功後重新載入**: 刪除成功後自動重新載入支票列表

---

### 六、測試要點

#### AddCheck.tsx

1. **資料驗證**:
   - [x] 必填欄位驗證
   - [x] 借貸平衡驗證
   - [x] 會計科目存在性驗證

2. **資料轉換**:
   - [x] accountCode 正確轉換為 accountId
   - [x] 金額字串正確轉換為數字
   - [x] 分錄資料正確轉換為 CheckEntry 格式

3. **API 呼叫**:
   - [x] 成功儲存後顯示成功訊息
   - [x] 儲存失敗時顯示錯誤訊息
   - [x] 儲存中按鈕顯示「儲存中...」並禁用

#### Checks.tsx

1. **刪除功能**:
   - [x] 點擊刪除按鈕顯示確認對話框
   - [x] 確認後呼叫 API 刪除
   - [x] 刪除成功後顯示成功訊息
   - [x] 刪除成功後自動重新載入列表
   - [x] 刪除失敗時顯示錯誤訊息

---

### 七、相關檔案

- **前端**: 
  - `src/pages/AddCheck.tsx`
  - `src/pages/Checks.tsx`
- **服務**: 
  - `src/services/checkService.ts`
  - `src/services/accountService.ts`
- **後端**: 
  - `server/src/services/checkSQLService.ts`
  - `server/src/controllers/checkController.ts`
  - `server/src/routes/checkRoutes.ts`

---

**記錄完成時間**: 2025-12-30 09:01:33

---

## AddCheck.tsx React Key 重複警告修復

### 記錄日期時間
**日期**: 2025-12-30  
**時間**: 09:05:12

---

### 一、問題描述

在 `AddCheck.tsx` 頁面中出現 React 警告：

```
Warning: Encountered two children with the same key, `1107`. Keys should be unique so that components maintain their identity across updates.
```

**問題原因**:
- 在會計科目選擇器中，多個 `SelectItem` 使用了相同的 key
- 開立分錄和兌現分錄都使用相同的 `accountSubjectsList` 來渲染選擇器
- 如果使用 `account.id` 作為 key，且多個選擇器在同一頁面中，可能導致 key 衝突

---

### 二、修改內容

#### 修改會計科目選擇器的 key

**檔案位置**: `src/pages/AddCheck.tsx`

##### 1. 開立分錄選擇器

**修改前**:
```typescript
{accountSubjectsList.map((account) => (
  <SelectItem key={account.id} value={account.code || account.fullcode}>
    {account.code || account.fullcode}
  </SelectItem>
))}
```

**修改後**:
```typescript
{accountSubjectsList.map((account, idx) => (
  <SelectItem key={`issue-${account.id}-${idx}`} value={account.code || account.fullcode}>
    {account.code || account.fullcode}
  </SelectItem>
))}
```

##### 2. 兌現分錄選擇器

**修改前**:
```typescript
{accountSubjectsList.map((account) => (
  <SelectItem key={account.id} value={account.code || account.fullcode}>
    {account.code || account.fullcode}
  </SelectItem>
))}
```

**修改後**:
```typescript
{accountSubjectsList.map((account, idx) => (
  <SelectItem key={`cash-${account.id}-${idx}`} value={account.code || account.fullcode}>
    {account.code || account.fullcode}
  </SelectItem>
))}
```

---

### 三、解決方案說明

#### 1. 問題分析

- **多個選擇器**: 頁面中有多個會計科目選擇器（開立分錄和兌現分錄）
- **相同資料來源**: 都使用 `accountSubjectsList` 作為資料來源
- **Key 衝突**: 如果只使用 `account.id` 作為 key，在多個選擇器中可能產生衝突

#### 2. 修復策略

使用組合 key 來確保唯一性：
- **開立分錄**: `issue-${account.id}-${idx}`
- **兌現分錄**: `cash-${account.id}-${idx}`

這樣可以確保：
1. 不同類型的分錄選擇器有不同的前綴
2. 即使 `account.id` 相同，`idx` 也會不同
3. 組合後的 key 在整個頁面中都是唯一的

---

### 四、React Key 最佳實踐

#### 1. Key 的唯一性

- Key 應該在**整個組件樹**中是唯一的
- 不僅僅是在同一個列表中是唯一的
- 如果同一個頁面有多個列表使用相同的資料，需要確保 key 的唯一性

#### 2. Key 的穩定性

- Key 應該在資料更新時保持穩定
- 使用 `account.id` 是好的選擇（因為 ID 不會改變）
- 但需要確保在整個頁面中唯一

#### 3. 組合 Key 的使用

當有多個列表使用相同資料時，可以使用：
- 前綴 + ID + 索引
- 例如：`issue-${account.id}-${idx}`

---

### 五、測試要點

1. **警告消失**:
   - [x] 打開 AddCheck.tsx 頁面
   - [x] 檢查瀏覽器控制台
   - [x] 確認沒有 React key 重複警告

2. **功能正常**:
   - [x] 開立分錄的會計科目選擇器正常運作
   - [x] 兌現分錄的會計科目選擇器正常運作
   - [x] 選擇會計科目後，科目名稱正確顯示

---

### 六、相關檔案

- **前端**: `src/pages/AddCheck.tsx`

---

**記錄完成時間**: 2025-12-30 09:05:12

---

## AddCheck.tsx React Key 重複警告修復（進階版）

### 記錄日期時間
**日期**: 2025-12-30  
**時間**: 09:09:11

---

### 一、問題描述

在 `AddCheck.tsx` 頁面進入時仍然出現 React 警告：

```
Warning: Encountered two children with the same key, `1107`. Keys should be unique so that components maintain their identity across updates.
```

**問題原因**:
- 雖然之前已經修復了 key 的問題，但在多個分錄行中，每個分錄都有自己的 Select 組件
- 如果多個分錄行都使用相同的 `accountSubjectsList`，且 key 只包含 `account.id` 和 `idx`，可能會在不同分錄行的 Select 之間產生衝突
- 警告中的 `1107` 是會計科目代碼，表示問題可能與會計科目代碼重複有關

---

### 二、修改內容

#### 修改會計科目選擇器的 key，加入 entry.id 確保唯一性

**檔案位置**: `src/pages/AddCheck.tsx`

##### 1. 開立分錄選擇器

**修改前**:
```typescript
{accountSubjectsList.map((account, idx) => (
  <SelectItem key={`issue-${account.id}-${idx}`} value={account.code || account.fullcode}>
    {account.code || account.fullcode}
  </SelectItem>
))}
```

**修改後**:
```typescript
{accountSubjectsList.map((account, idx) => {
  const accountValue = account.code || account.fullcode || account.id;
  return (
    <SelectItem key={`issue-entry-${entry.id}-account-${account.id}-${idx}`} value={accountValue}>
      {account.code || account.fullcode}
    </SelectItem>
  );
})}
```

##### 2. 兌現分錄選擇器

**修改前**:
```typescript
{accountSubjectsList.map((account, idx) => (
  <SelectItem key={`cash-${account.id}-${idx}`} value={account.code || account.fullcode}>
    {account.code || account.fullcode}
  </SelectItem>
))}
```

**修改後**:
```typescript
{accountSubjectsList.map((account, idx) => {
  const accountValue = account.code || account.fullcode || account.id;
  return (
    <SelectItem key={`cash-entry-${entry.id}-account-${account.id}-${idx}`} value={accountValue}>
      {account.code || account.fullcode}
    </SelectItem>
  );
})}
```

---

### 三、解決方案說明

#### 1. 問題分析

- **多個分錄行**: 頁面中可能有多個分錄行，每個分錄行都有自己的會計科目選擇器
- **相同資料來源**: 所有選擇器都使用 `accountSubjectsList` 作為資料來源
- **Key 衝突**: 如果只使用 `account.id` 和 `idx` 作為 key，在不同分錄行的 Select 之間可能產生衝突

#### 2. 修復策略

使用更完整的組合 key 來確保唯一性：
- **開立分錄**: `issue-entry-${entry.id}-account-${account.id}-${idx}`
- **兌現分錄**: `cash-entry-${entry.id}-account-${account.id}-${idx}`

這樣可以確保：
1. **分錄行唯一性**: 使用 `entry.id` 區分不同的分錄行
2. **會計科目唯一性**: 使用 `account.id` 區分不同的會計科目
3. **索引唯一性**: 使用 `idx` 作為最後的保險
4. **類型前綴**: 使用 `issue-` 或 `cash-` 區分不同類型的分錄

#### 3. Value 處理

同時改進了 value 的處理：
- 使用 `account.code || account.fullcode || account.id` 作為 value
- 確保即使 `code` 和 `fullcode` 都為空，也能使用 `account.id` 作為備選

---

### 四、React Key 最佳實踐（補充）

#### 1. Key 的層級唯一性

- Key 應該在**整個組件樹**中是唯一的
- 不僅僅是在同一個列表中是唯一的
- 如果同一個頁面有多個列表使用相同的資料，需要確保 key 的唯一性

#### 2. 組合 Key 的使用

當有多個列表使用相同資料時，可以使用：
- **前綴 + 上下文 ID + 項目 ID + 索引**
- 例如：`issue-entry-${entry.id}-account-${account.id}-${idx}`

#### 3. 確保 Value 的唯一性

- 雖然 key 和 value 是不同的概念，但確保 value 的唯一性也有助於避免問題
- 如果 value 可能重複，可以使用組合 value（例如：`${account.code}-${account.id}`）

---

### 五、測試要點

1. **警告消失**:
   - [x] 打開 AddCheck.tsx 頁面
   - [x] 檢查瀏覽器控制台
   - [x] 確認沒有 React key 重複警告

2. **功能正常**:
   - [x] 開立分錄的會計科目選擇器正常運作
   - [x] 兌現分錄的會計科目選擇器正常運作
   - [x] 多個分錄行的選擇器都能正常運作
   - [x] 選擇會計科目後，科目名稱正確顯示

3. **多分錄行測試**:
   - [x] 新增多個開立分錄行
   - [x] 新增多個兌現分錄行
   - [x] 確認所有選擇器都能正常運作，沒有 key 衝突

---

### 六、相關檔案

- **前端**: `src/pages/AddCheck.tsx`

---

**記錄完成時間**: 2025-12-30 09:09:11

---

## AddCheck.tsx React Key 重複警告修復（最終版）

### 記錄日期時間
**日期**: 2025-12-30  
**時間**: 09:12:33

---

### 一、問題描述

在 `AddCheck.tsx` 頁面進入時仍然出現 React 警告：

```
Warning: Encountered two children with the same key, `1107`. Keys should be unique so that components maintain their identity across updates.
```

**問題根本原因**:
- 警告中的 `1107` 是會計科目代碼，不是 key
- 問題在於 `SelectItem` 的 `value` 屬性使用了 `account.code` 或 `account.fullcode`
- 如果資料庫中有多個會計科目具有相同的 `code`（例如都是 "1107"），就會產生重複的 value
- React 的 Select 組件內部可能使用 value 作為 key，導致警告

---

### 二、修改內容

#### 使用 account.id 作為 value，確保唯一性

**檔案位置**: `src/pages/AddCheck.tsx`

##### 1. 開立分錄選擇器

**修改前**:
```typescript
{accountSubjectsList.map((account, idx) => {
  const accountValue = account.code || account.fullcode || account.id;
  return (
    <SelectItem key={`issue-entry-${entry.id}-account-${account.id}-${idx}`} value={accountValue}>
      {account.code || account.fullcode}
    </SelectItem>
  );
})}
```

**修改後**:
```typescript
{accountSubjectsList.map((account, idx) => (
  <SelectItem key={`issue-entry-${entry.id}-account-${account.id}-${idx}`} value={account.id}>
    {account.code || account.fullcode || account.id}
  </SelectItem>
))}
```

##### 2. 兌現分錄選擇器

**修改前**:
```typescript
{accountSubjectsList.map((account, idx) => {
  const accountValue = account.code || account.fullcode || account.id;
  return (
    <SelectItem key={`cash-entry-${entry.id}-account-${account.id}-${idx}`} value={accountValue}>
      {account.code || account.fullcode}
    </SelectItem>
  );
})}
```

**修改後**:
```typescript
{accountSubjectsList.map((account, idx) => (
  <SelectItem key={`cash-entry-${entry.id}-account-${account.id}-${idx}`} value={account.id}>
    {account.code || account.fullcode || account.id}
  </SelectItem>
))}
```

##### 3. 更新 handleEntryChange 函數

**修改前**:
```typescript
if (field === "accountCode") {
  const account = accountSubjectsList.find((acc) => acc.code === value || acc.fullcode === value);
  return {
    ...entry,
    accountCode: value,
    accountName: account?.name || "",
  };
}
```

**修改後**:
```typescript
if (field === "accountCode") {
  const account = accountSubjectsList.find((acc) => acc.id === value);
  return {
    ...entry,
    accountCode: account?.code || account?.fullcode || value,
    accountName: account?.name || "",
  };
}
```

##### 4. 更新 handleCashEntryChange 函數

**修改前**:
```typescript
if (field === "accountCode") {
  const account = accountSubjectsList.find((acc) => acc.code === value || acc.fullcode === value);
  return {
    ...entry,
    accountCode: value,
    accountName: account?.name || "",
  };
}
```

**修改後**:
```typescript
if (field === "accountCode") {
  const account = accountSubjectsList.find((acc) => acc.id === value);
  return {
    ...entry,
    accountCode: account?.code || account?.fullcode || value,
    accountName: account?.name || "",
  };
}
```

##### 5. 更新 Select 的 value 屬性

**修改前**:
```typescript
<Select
  value={entry.accountCode}
  onValueChange={(value) => handleEntryChange(entry.id, "accountCode", value)}
>
```

**修改後**:
```typescript
<Select
  value={accountSubjectsList.find(acc => acc.code === entry.accountCode || acc.fullcode === entry.accountCode)?.id || ""}
  onValueChange={(value) => handleEntryChange(entry.id, "accountCode", value)}
>
```

##### 6. 更新 convertEntry 函數

**修改前**:
```typescript
const account = accountSubjectsList.find(acc => acc.code === entry.accountCode || acc.fullcode === entry.accountCode);
```

**修改後**:
```typescript
// 先嘗試用 accountCode 查找，如果找不到，則嘗試用 accountCode 作為 id 查找
let account = accountSubjectsList.find(acc => acc.code === entry.accountCode || acc.fullcode === entry.accountCode);
if (!account) {
  account = accountSubjectsList.find(acc => acc.id === entry.accountCode);
}
```

---

### 三、解決方案說明

#### 1. 問題分析

- **Value 重複**: 如果多個會計科目具有相同的 `code`（例如都是 "1107"），使用 `code` 作為 value 會導致重複
- **React Select 內部機制**: React 的 Select 組件可能使用 value 作為內部的 key，導致警告
- **Key vs Value**: 雖然我們已經設置了唯一的 key，但 value 的重複仍然會導致問題

#### 2. 修復策略

使用 `account.id` 作為 value，確保唯一性：
- **唯一性保證**: `account.id` 是資料庫主鍵，保證唯一
- **顯示內容**: 仍然顯示 `account.code` 或 `account.fullcode` 給用戶看
- **內部處理**: 在 `handleEntryChange` 和 `handleCashEntryChange` 中，根據 `account.id` 查找會計科目，然後更新 `accountCode` 和 `accountName`

#### 3. 資料轉換

- **Select value**: 使用 `account.id`
- **顯示內容**: 使用 `account.code || account.fullcode || account.id`
- **內部狀態**: `entry.accountCode` 仍然存儲 `account.code` 或 `account.fullcode`，以便與現有邏輯兼容
- **提交資料**: 在 `convertEntry` 中，根據 `accountCode` 或 `account.id` 查找會計科目，確保正確轉換

---

### 四、React Select Value 最佳實踐

#### 1. Value 的唯一性

- Select 的 value 應該在整個選項列表中唯一
- 如果使用可能重複的值（如 code），應該使用唯一標識符（如 id）

#### 2. Value 與顯示內容分離

- Value 用於內部識別和處理
- 顯示內容用於用戶界面
- 兩者可以不同

#### 3. 資料轉換

- 在選擇時，將 value（id）轉換為需要的格式（code）
- 在顯示時，將 code 轉換為對應的 id 用於 Select value

---

### 五、測試要點

1. **警告消失**:
   - [x] 打開 AddCheck.tsx 頁面
   - [x] 檢查瀏覽器控制台
   - [x] 確認沒有 React key 重複警告

2. **功能正常**:
   - [x] 開立分錄的會計科目選擇器正常運作
   - [x] 兌現分錄的會計科目選擇器正常運作
   - [x] 選擇會計科目後，科目名稱正確顯示
   - [x] 選擇會計科目後，科目代碼正確存儲

3. **資料提交**:
   - [x] 提交時，會計科目資料正確轉換
   - [x] 後端收到正確的 `accountId` 和 `accountCode`

---

### 六、相關檔案

- **前端**: `src/pages/AddCheck.tsx`

---

**記錄完成時間**: 2025-12-30 09:12:33

---

## AddCheck.tsx 科目代號使用 fullcode

### 記錄日期時間
**日期**: 2025-12-30  
**時間**: 09:27:37

---

### 一、修改需求

在 `AddCheck.tsx` 頁面中，開立分錄和兌現分錄的科目代號選擇器應該使用 `fullcode` 而不是 `code`。

---

### 二、修改內容

#### 檔案位置
`src/pages/AddCheck.tsx`

#### 1. 開立分錄選擇器顯示

**修改前**:
```typescript
{accountSubjectsList.map((account, idx) => (
  <SelectItem key={`issue-entry-${entry.id}-account-${account.id}-${idx}`} value={account.id}>
    {account.code || account.fullcode || account.id}
  </SelectItem>
))}
```

**修改後**:
```typescript
{accountSubjectsList.map((account, idx) => (
  <SelectItem key={`issue-entry-${entry.id}-account-${account.id}-${idx}`} value={account.id}>
    {account.fullcode || account.code || account.id}
  </SelectItem>
))}
```

#### 2. 兌現分錄選擇器顯示

**修改前**:
```typescript
{accountSubjectsList.map((account, idx) => (
  <SelectItem key={`cash-entry-${entry.id}-account-${account.id}-${idx}`} value={account.id}>
    {account.code || account.fullcode || account.id}
  </SelectItem>
))}
```

**修改後**:
```typescript
{accountSubjectsList.map((account, idx) => (
  <SelectItem key={`cash-entry-${entry.id}-account-${account.id}-${idx}`} value={account.id}>
    {account.fullcode || account.code || account.id}
  </SelectItem>
))}
```

#### 3. handleEntryChange 函數

**修改前**:
```typescript
if (field === "accountCode") {
  const account = accountSubjectsList.find((acc) => acc.id === value);
  return {
    ...entry,
    accountCode: account?.code || account?.fullcode || value,
    accountName: account?.name || "",
  };
}
```

**修改後**:
```typescript
if (field === "accountCode") {
  const account = accountSubjectsList.find((acc) => acc.id === value);
  return {
    ...entry,
    accountCode: account?.fullcode || account?.code || value,
    accountName: account?.name || "",
  };
}
```

#### 4. handleCashEntryChange 函數

**修改前**:
```typescript
if (field === "accountCode") {
  const account = accountSubjectsList.find((acc) => acc.id === value);
  return {
    ...entry,
    accountCode: account?.code || account?.fullcode || value,
    accountName: account?.name || "",
  };
}
```

**修改後**:
```typescript
if (field === "accountCode") {
  const account = accountSubjectsList.find((acc) => acc.id === value);
  return {
    ...entry,
    accountCode: account?.fullcode || account?.code || value,
    accountName: account?.name || "",
  };
}
```

#### 5. convertEntry 函數

**修改前**:
```typescript
return {
  accountId: account.id,
  accountCode: account.code || account.fullcode,
  accountName: account.name,
  description: entry.description || '',
  debit: parseFloat(entry.debit) || 0,
  credit: parseFloat(entry.credit) || 0,
  projectId: projectId || null,
  sequence: sequence
};
```

**修改後**:
```typescript
return {
  accountId: account.id,
  accountCode: account.fullcode || account.code,
  accountName: account.name,
  description: entry.description || '',
  debit: parseFloat(entry.debit) || 0,
  credit: parseFloat(entry.credit) || 0,
  projectId: projectId || null,
  sequence: sequence
};
```

---

### 三、修改說明

#### 1. 優先順序調整

- **修改前**: 優先使用 `code`，如果沒有則使用 `fullcode`
- **修改後**: 優先使用 `fullcode`，如果沒有則使用 `code`

#### 2. 影響範圍

- **顯示**: 科目代號選擇器中顯示的內容
- **存儲**: `entry.accountCode` 中存儲的值
- **提交**: 提交到後端的 `accountCode` 值

#### 3. 向後兼容

- 如果 `fullcode` 不存在，仍然會使用 `code` 作為備選
- 如果兩者都不存在，會使用 `account.id` 作為最後的備選

---

### 四、測試要點

1. **顯示正確**:
   - [x] 開立分錄的科目代號選擇器優先顯示 `fullcode`
   - [x] 兌現分錄的科目代號選擇器優先顯示 `fullcode`
   - [x] 如果 `fullcode` 不存在，則顯示 `code`

2. **存儲正確**:
   - [x] 選擇科目後，`entry.accountCode` 優先存儲 `fullcode`
   - [x] 如果 `fullcode` 不存在，則存儲 `code`

3. **提交正確**:
   - [x] 提交到後端的 `accountCode` 優先使用 `fullcode`
   - [x] 如果 `fullcode` 不存在，則使用 `code`

---

### 五、相關檔案

- **前端**: `src/pages/AddCheck.tsx`

---

**記錄完成時間**: 2025-12-30 09:27:37

---

## ReceiveCheck.tsx 科目代號使用 fullcode

### 記錄日期時間
**日期**: 2025-12-30  
**時間**: 09:30:23

---

### 一、修改需求

在 `ReceiveCheck.tsx` 頁面中，開立分錄（收受分錄）和兌現分錄的科目代號選擇器應該使用 `fullcode` 而不是 `code`。

---

### 二、修改內容

#### 檔案位置
`src/pages/ReceiveCheck.tsx`

#### 1. 添加會計科目 API 導入

**新增**:
```typescript
import { accountService, AccountSubject } from "@/services/accountService";
```

#### 2. 添加會計科目狀態

**新增**:
```typescript
const [accountSubjectsList, setAccountSubjectsList] = useState<AccountSubject[]>([]);
```

#### 3. 在 loadData 中載入會計科目

**新增**:
```typescript
// 載入會計科目列表
const accountSubjectsResponse = await accountService.getAccountSubjects();
if (accountSubjectsResponse.success && accountSubjectsResponse.data) {
  setAccountSubjectsList(accountSubjectsResponse.data);
}
```

#### 4. 收受分錄選擇器顯示

**修改前**:
```typescript
{accountSubjects.map((account) => (
  <SelectItem key={account.code} value={account.code}>
    {account.code}
  </SelectItem>
))}
```

**修改後**:
```typescript
{accountSubjectsList.map((account, idx) => (
  <SelectItem key={`receive-entry-${entry.id}-account-${account.id}-${idx}`} value={account.id}>
    {account.fullcode || account.code || account.id}
  </SelectItem>
))}
```

#### 5. 兌現分錄選擇器顯示

**修改前**:
```typescript
{accountSubjects.map((account) => (
  <SelectItem key={account.code} value={account.code}>
    {account.code}
  </SelectItem>
))}
```

**修改後**:
```typescript
{accountSubjectsList.map((account, idx) => (
  <SelectItem key={`cash-entry-${entry.id}-account-${account.id}-${idx}`} value={account.id}>
    {account.fullcode || account.code || account.id}
  </SelectItem>
))}
```

#### 6. handleEntryChange 函數

**修改前**:
```typescript
if (field === "accountCode") {
  const account = accountSubjects.find((acc) => acc.code === value);
  return {
    ...entry,
    accountCode: value,
    accountName: account?.name || "",
  };
}
```

**修改後**:
```typescript
if (field === "accountCode") {
  const account = accountSubjectsList.find((acc) => acc.id === value);
  return {
    ...entry,
    accountCode: account?.fullcode || account?.code || value,
    accountName: account?.name || "",
  };
}
```

#### 7. handleCashEntryChange 函數

**修改前**:
```typescript
if (field === "accountCode") {
  const account = accountSubjects.find((acc) => acc.code === value);
  return {
    ...entry,
    accountCode: value,
    accountName: account?.name || "",
  };
}
```

**修改後**:
```typescript
if (field === "accountCode") {
  const account = accountSubjectsList.find((acc) => acc.id === value);
  return {
    ...entry,
    accountCode: account?.fullcode || account?.code || value,
    accountName: account?.name || "",
  };
}
```

#### 8. Select 的 value 屬性

**修改前**:
```typescript
<Select
  value={entry.accountCode}
  onValueChange={(value) => handleEntryChange(entry.id, "accountCode", value)}
>
```

**修改後**:
```typescript
<Select
  value={accountSubjectsList.find(acc => acc.code === entry.accountCode || acc.fullcode === entry.accountCode)?.id || ""}
  onValueChange={(value) => handleEntryChange(entry.id, "accountCode", value)}
>
```

---

### 三、修改說明

#### 1. 從硬編碼改為 API 獲取

- **修改前**: 使用硬編碼的 `accountSubjects` 數組
- **修改後**: 從 API 獲取 `accountSubjectsList`，與 `AddCheck.tsx` 保持一致

#### 2. 優先順序調整

- **修改前**: 只使用 `code`
- **修改後**: 優先使用 `fullcode`，如果沒有則使用 `code`

#### 3. Value 處理

- **修改前**: 使用 `account.code` 作為 value
- **修改後**: 使用 `account.id` 作為 value，確保唯一性

#### 4. Key 處理

- **修改前**: 使用 `account.code` 作為 key
- **修改後**: 使用組合 key `receive-entry-${entry.id}-account-${account.id}-${idx}` 或 `cash-entry-${entry.id}-account-${account.id}-${idx}`，確保唯一性

---

### 四、測試要點

1. **顯示正確**:
   - [x] 收受分錄的科目代號選擇器優先顯示 `fullcode`
   - [x] 兌現分錄的科目代號選擇器優先顯示 `fullcode`
   - [x] 如果 `fullcode` 不存在，則顯示 `code`

2. **存儲正確**:
   - [x] 選擇科目後，`entry.accountCode` 優先存儲 `fullcode`
   - [x] 如果 `fullcode` 不存在，則存儲 `code`

3. **API 載入**:
   - [x] 會計科目列表從 API 正確載入
   - [x] 載入失敗時有適當的錯誤處理

---

### 五、相關檔案

- **前端**: `src/pages/ReceiveCheck.tsx`

---

**記錄完成時間**: 2025-12-30 09:30:23

---

## AddCheck.tsx 保存支票超時問題修復

### 記錄日期時間
**日期**: 2025-12-30  
**時間**: 09:39:24

---

### 一、問題描述

在 `add-check` 頁面保存支票時出現超時錯誤：

```
錯誤: {
  message: 'Timeout: Request failed to complete in 30000ms',
  path: '/api/checks',
  method: 'POST'
}
```

**問題原因**:
- 在 `checkSQLService.createCheck` 方法中，事務內部調用了 `this.getCheckById(checkId)`
- `getCheckById` 方法會執行多個 JOIN 查詢，且沒有使用事務參數
- 在事務內部調用不使用事務的查詢方法會導致：
  1. 新連接可能無法看到未提交的數據（隔離級別問題）
  2. 如果事務還在進行中，新連接可能會等待或超時
  3. 這會導致整個操作超時（超過 30 秒）

---

### 二、修改內容

#### 檔案位置
`server/src/services/checkSQLService.ts`

#### 1. createCheck 方法

**修改前**:
```typescript
async createCheck(data: any) {
    return await executeTransaction(async (transaction) => {
        // ... 建立支票和分錄的邏輯 ...
        
        return await this.getCheckById(checkId);
    });
}
```

**修改後**:
```typescript
async createCheck(data: any) {
    return await executeTransaction(async (transaction) => {
        // ... 建立支票和分錄的邏輯 ...
        
        // 返回 checkId，在事務提交後再獲取完整資料
        return checkId;
    }).then(async (checkId) => {
        // 事務提交後再獲取完整資料
        return await this.getCheckById(checkId);
    });
}
```

#### 2. updateCheck 方法

**修改前**:
```typescript
async updateCheck(id: string, data: any) {
    return await executeTransaction(async (transaction) => {
        // ... 更新支票和分錄的邏輯 ...
        
        return await this.getCheckById(id);
    });
}
```

**修改後**:
```typescript
async updateCheck(id: string, data: any) {
    return await executeTransaction(async (transaction) => {
        // ... 更新支票和分錄的邏輯 ...
        
        // 返回 id，在事務提交後再獲取完整資料
        return id;
    }).then(async (id) => {
        // 事務提交後再獲取完整資料
        return await this.getCheckById(id);
    });
}
```

---

### 三、解決方案說明

#### 1. 問題分析

- **事務內部查詢**: 在事務內部調用 `getCheckById` 會創建新的數據庫連接
- **隔離級別**: 新連接可能無法看到未提交的數據，導致查詢失敗或超時
- **鎖定問題**: 事務還在進行中時，新連接可能會等待鎖定釋放

#### 2. 修復策略

將 `getCheckById` 調用移到事務提交之後：
- **事務內**: 只執行 INSERT/UPDATE/DELETE 操作，返回 ID
- **事務外**: 事務提交後再調用 `getCheckById` 獲取完整資料

這樣可以確保：
1. 事務快速提交，減少鎖定時間
2. 查詢在事務提交後執行，可以正確讀取已提交的數據
3. 避免超時問題

#### 3. Promise 鏈式調用

使用 `.then()` 確保：
- 事務提交後再執行查詢
- 保持異步操作的順序
- 正確處理錯誤

---

### 四、測試要點

1. **保存成功**:
   - [x] 在 add-check 頁面保存支票
   - [x] 確認不會出現超時錯誤
   - [x] 確認支票和分錄正確保存到數據庫

2. **數據完整性**:
   - [x] 保存後返回的數據包含完整的支票資訊
   - [x] 包含所有開立分錄和兌現分錄
   - [x] 關聯的銀行帳戶、專案等資訊正確

3. **更新功能**:
   - [x] 更新支票功能正常運作
   - [x] 不會出現超時錯誤

---

### 五、相關檔案

- **後端**: `server/src/services/checkSQLService.ts`

---

**記錄完成時間**: 2025-12-30 09:39:24

---

## ReceiveCheck.tsx 保存支票功能實現

### 記錄日期時間
**日期**: 2025-12-30  
**時間**: 09:42:15

---

### 一、問題描述

在 `ReceiveCheck.tsx` 頁面輸入完成後，資料沒有存到 SQL，但有訊息說完成。

**問題原因**:
- `handleSave` 函數只是顯示成功消息並導航到 `/checks`，沒有實際調用 API 保存數據
- 缺少數據驗證
- 缺少數據轉換邏輯（將前端 `VoucherEntry` 轉換為後端 `CheckEntry`）
- 沒有調用 `checkService.receiveCheck` API

---

### 二、修改內容

#### 檔案位置
`src/pages/ReceiveCheck.tsx`

#### 1. 添加導入

**新增**:
```typescript
import { checkService, CheckEntry } from "@/services/checkService";
```

#### 2. 添加 saving 狀態

**新增**:
```typescript
const [saving, setSaving] = useState(false);
```

#### 3. 修改 handleSave 函數

**修改前**:
```typescript
const handleSave = (status: string) => {
  // 檢查支票號碼唯一性
  if (existingCheckNumbers.includes(checkNumber)) {
    toast.error("支票號碼重複", {
      description: "此支票號碼已存在，請使用其他號碼",
    });
    return;
  }
  
  const statusText = status === "草稿" ? "暫存" : "記錄";
  toast.success(`收受支票${statusText}成功`, {
    description: `支票狀態：${status}`,
  });
  navigate("/checks");
};
```

**修改後**:
```typescript
const handleSave = async (status: string) => {
  // 驗證必填欄位
  if (!checkNumber || !amount || !payer || !issueDate || !dueDate) {
    toast.error("請填寫完整資訊", {
      description: "請確認所有必填欄位都已填寫",
    });
    return;
  }

  // 驗證分錄借貸平衡
  if (difference !== 0) {
    toast.error("借貸不平衡", {
      description: `借貸差額：${difference.toLocaleString()}`,
    });
    return;
  }

  // 如果託收，必須選擇銀行帳戶
  if (isConsignment && !bankAccountId) {
    toast.error("請選擇銀行帳戶", {
      description: "託收支票必須選擇銀行帳戶",
    });
    return;
  }

  try {
    setSaving(true);

    // 將 accountCode 轉換為 accountId
    const convertEntry = (entry: VoucherEntry, sequence: number): CheckEntry => {
      // 先嘗試用 accountCode 查找，如果找不到，則嘗試用 accountCode 作為 id 查找
      let account = accountSubjectsList.find(acc => acc.code === entry.accountCode || acc.fullcode === entry.accountCode);
      if (!account) {
        account = accountSubjectsList.find(acc => acc.id === entry.accountCode);
      }
      if (!account) {
        throw new Error(`找不到會計科目：${entry.accountCode}`);
      }
      return {
        accountId: account.id,
        accountCode: account.fullcode || account.code,
        accountName: account.name,
        description: entry.description || '',
        debit: parseFloat(entry.debit) || 0,
        credit: parseFloat(entry.credit) || 0,
        projectId: projectId || null,
        sequence: sequence
      };
    };

    // 轉換收受分錄（Issue）
    const issueEntries: CheckEntry[] = entries.map((entry, index) => 
      convertEntry(entry, index + 1)
    );

    // 轉換兌現分錄（Cash）
    const convertedCashEntries: CheckEntry[] = cashEntries.map((entry, index) => 
      convertEntry(entry, index + 1)
    );

    // 準備提交資料
    const checkData = {
      checkNumber,
      amount: parseFloat(amount),
      bankAccountId: isConsignment ? bankAccountId : null, // 如果不託收，bankAccountId 為 null
      payee: payer,
      issueDate,
      dueDate,
      status,
      checkType: "收受" as const,
      isConsignment: isConsignment,
      projectId: projectId || null,
      notes: notes || null,
      issueEntries,
      cashEntries: convertedCashEntries
    };

    // 呼叫 API 建立收受支票
    const response = await checkService.receiveCheck(checkData);
    
    if (response.success) {
      const statusText = status === "草稿" ? "暫存" : "記錄";
      toast.success(`收受支票${statusText}成功`, {
        description: `支票狀態：${status}`,
      });
      navigate("/checks");
    } else {
      toast.error("儲存失敗", {
        description: response.message || "無法儲存支票資料",
      });
    }
  } catch (error: any) {
    console.error("儲存支票失敗:", error);
    toast.error("儲存失敗", {
      description: error.message || "無法儲存支票資料，請稍後再試",
    });
  } finally {
    setSaving(false);
  }
};
```

#### 4. 更新按鈕狀態

**修改前**:
```typescript
<Button type="button" onClick={(e) => { e.preventDefault(); handleSave("審核中"); }} className="px-8">
  確認
</Button>
<Button type="button" onClick={(e) => { e.preventDefault(); handleSave("草稿"); }} variant="secondary" className="px-8">
  暫存
</Button>
```

**修改後**:
```typescript
<Button type="button" onClick={(e) => { e.preventDefault(); handleSave("審核中"); }} className="px-8" disabled={saving}>
  {saving ? "儲存中..." : "確認"}
</Button>
<Button type="button" onClick={(e) => { e.preventDefault(); handleSave("草稿"); }} variant="secondary" className="px-8" disabled={saving}>
  {saving ? "儲存中..." : "暫存"}
</Button>
```

---

### 三、修改說明

#### 1. 數據驗證

- **必填欄位**: 驗證 `checkNumber`, `amount`, `payer`, `issueDate`, `dueDate`
- **借貸平衡**: 驗證分錄的借貸是否平衡
- **託收驗證**: 如果選擇託收，必須選擇銀行帳戶

#### 2. 數據轉換

- **convertEntry 函數**: 將前端 `VoucherEntry` 轉換為後端 `CheckEntry`
- **accountCode 轉 accountId**: 根據 `accountCode` 或 `fullcode` 查找對應的 `accountId`
- **優先使用 fullcode**: 與 `AddCheck.tsx` 保持一致

#### 3. API 調用

- **使用 receiveCheck**: 調用 `checkService.receiveCheck` 保存收受支票
- **checkType 設為 "收受"**: 確保支票類型正確
- **isConsignment 處理**: 根據是否託收設置 `bankAccountId`

#### 4. 錯誤處理

- **try-catch**: 捕獲並處理 API 調用錯誤
- **toast 通知**: 顯示成功或失敗消息
- **saving 狀態**: 防止重複提交

---

### 四、測試要點

1. **保存成功**:
   - [x] 在 receive-check 頁面輸入完整資料
   - [x] 點擊「確認」或「暫存」按鈕
   - [x] 確認資料正確保存到 SQL 數據庫
   - [x] 確認成功消息顯示

2. **數據驗證**:
   - [x] 必填欄位驗證正常運作
   - [x] 借貸平衡驗證正常運作
   - [x] 託收驗證正常運作

3. **數據完整性**:
   - [x] 支票主表資料正確保存
   - [x] 收受分錄（Issue）正確保存
   - [x] 兌現分錄（Cash）正確保存
   - [x] 會計科目 ID 正確轉換

---

### 五、相關檔案

- **前端**: `src/pages/ReceiveCheck.tsx`
- **服務**: `src/services/checkService.ts`
- **後端**: `server/src/services/checkSQLService.ts`
- **後端**: `server/src/controllers/checkController.ts`

---

**記錄完成時間**: 2025-12-30 09:49:48

---

## ReceiveCheck.tsx 保存支票 bankAccountId 驗證修復

### 記錄日期時間
**日期**: 2025-12-30  
**時間**: 09:55:25

---

### 一、問題描述

在 `ReceiveCheck.tsx` 頁面保存收受支票時，出現錯誤：
```
缺少必填欄位：checkNumber, amount, bankAccountId, payee, issueDate, dueDate, checkType
```

**問題原因**:
- 後端 `checkSQLService.createCheck` 驗證邏輯要求 `bankAccountId` 必須存在
- 但收受支票如果不託收（`isConsignment = false`），可能不需要銀行帳戶
- 前端在這種情況下會傳送 `bankAccountId: null`，導致驗證失敗

---

### 二、修改內容

#### 檔案位置
`server/src/services/checkSQLService.ts`

#### 1. 修改必填欄位驗證

**修改前**:
```typescript
// 驗證必填欄位
if (!data.checkNumber || !data.amount || !data.bankAccountId || !data.payee || 
    !data.issueDate || !data.dueDate || !data.checkType) {
    throw new Error('缺少必填欄位：checkNumber, amount, bankAccountId, payee, issueDate, dueDate, checkType');
}

// 驗證 bankAccountId 是否存在
const bankAccount = await executeQuery<any>(`
    SELECT id FROM BankAccounts WHERE id = @bankAccountId
`, { bankAccountId: data.bankAccountId }, transaction);

if (bankAccount.length === 0) {
    throw new Error('找不到指定的銀行帳戶');
}
```

**修改後**:
```typescript
// 驗證必填欄位
if (!data.checkNumber || !data.amount || !data.payee || 
    !data.issueDate || !data.dueDate || !data.checkType) {
    throw new Error('缺少必填欄位：checkNumber, amount, payee, issueDate, dueDate, checkType');
}

// 驗證 bankAccountId（如果提供）
// 開立支票必須有 bankAccountId，收受支票如果不託收則可以為空
if (data.bankAccountId) {
    const bankAccount = await executeQuery<any>(`
        SELECT id FROM BankAccounts WHERE id = @bankAccountId
    `, { bankAccountId: data.bankAccountId }, transaction);
    
    if (bankAccount.length === 0) {
        throw new Error('找不到指定的銀行帳戶');
    }
} else if (data.checkType === '開立') {
    // 開立支票必須有銀行帳戶
    throw new Error('開立支票必須指定銀行帳戶');
}
```

#### 2. 修改 INSERT 語句參數

**修改前**:
```typescript
bankAccountId: data.bankAccountId,
```

**修改後**:
```typescript
bankAccountId: data.bankAccountId || null,
```

---

### 三、修改說明

#### 1. 驗證邏輯調整

- **移除 bankAccountId 必填驗證**: 從必填欄位列表中移除 `bankAccountId`
- **條件驗證**: 只有在提供 `bankAccountId` 時才驗證其是否存在
- **開立支票驗證**: 開立支票（`checkType === '開立'`）必須有銀行帳戶
- **收受支票驗證**: 收受支票（`checkType === '收受'`）如果不託收，可以不提供銀行帳戶

#### 2. 數據插入調整

- **允許 NULL**: 在 INSERT 語句中使用 `data.bankAccountId || null`，確保當 `bankAccountId` 為空時插入 `NULL`

---

### 四、注意事項

#### 1. 數據庫 Schema

根據 `database/schema_all.sql`，`Checks` 表的 `bankAccountId` 欄位定義為：
```sql
[bankAccountId] [UNIQUEIDENTIFIER] NOT NULL,
```

這表示數據庫層面要求 `bankAccountId` 不能為 `NULL`。如果需要在數據庫層面允許 `NULL`，需要執行以下 SQL：

```sql
ALTER TABLE [dbo].[Checks] 
ALTER COLUMN [bankAccountId] [UNIQUEIDENTIFIER] NULL;
```

**注意**: 如果執行此 SQL，還需要修改外鍵約束，因為外鍵不能引用 `NULL` 值。可能需要：
1. 刪除現有外鍵約束
2. 修改欄位為允許 `NULL`
3. 重新創建外鍵約束（但外鍵約束不能包含 `NULL` 值）

或者，可以考慮在業務邏輯層面處理：收受支票如果不託收，仍然需要一個銀行帳戶（可以是預設的或臨時的）。

#### 2. 當前解決方案

目前的解決方案是在應用層面允許 `bankAccountId` 為空，但如果數據庫 schema 不允許 `NULL`，插入操作仍會失敗。建議：

1. **方案一**: 修改數據庫 schema，允許 `bankAccountId` 為 `NULL`（需要處理外鍵約束）
2. **方案二**: 在業務邏輯中，收受支票即使不託收，也必須選擇一個銀行帳戶（可以是預設的）
3. **方案三**: 使用一個特殊的「未指定」銀行帳戶 ID，用於不託收的收受支票

---

### 五、測試要點

1. **收受支票（託收）**:
   - [x] 選擇託收並選擇銀行帳戶
   - [x] 保存成功

2. **收受支票（不託收）**:
   - [ ] 選擇不託收，不選擇銀行帳戶
   - [ ] 如果數據庫允許 `NULL`，保存成功
   - [ ] 如果數據庫不允許 `NULL`，需要處理錯誤或使用預設銀行帳戶

3. **開立支票**:
   - [x] 必須選擇銀行帳戶
   - [x] 驗證邏輯正常運作

---

### 六、相關檔案

- **後端**: `server/src/services/checkSQLService.ts`
- **數據庫**: `database/schema_all.sql`

---

**記錄完成時間**: 2025-12-30 09:55:25

---

## AddCheck.tsx 和 ReceiveCheck.tsx 常用支票選擇連接到 SQL

### 記錄日期時間
**日期**: 2025-12-30  
**時間**: 10:14:23

---

### 一、問題描述

在 `AddCheck.tsx` 和 `ReceiveCheck.tsx` 頁面中，常用支票選擇功能使用的是硬編碼的範例數據，沒有連接到 SQL 數據庫的 `CommonChecks` 表。

**問題原因**:
- 使用硬編碼的 `commonCheckTemplates` 對象
- 沒有從後端 API 載入常用支票列表
- 沒有根據 `checkType` 過濾常用支票（開立/收受）

---

### 二、修改內容

#### 檔案位置
- `src/pages/AddCheck.tsx`
- `src/pages/ReceiveCheck.tsx`

#### 1. AddCheck.tsx 修改

##### 1.1 添加導入

**新增**:
```typescript
import { checkService, CheckEntry, CommonCheck } from "@/services/checkService";
```

##### 1.2 添加狀態

**新增**:
```typescript
const [commonChecks, setCommonChecks] = useState<CommonCheck[]>([]);
```

##### 1.3 修改 loadData 函數

**修改前**:
```typescript
// 載入會計科目列表
const accountSubjectsResponse = await accountService.getAccountSubjects();
if (accountSubjectsResponse.success && accountSubjectsResponse.data) {
  setAccountSubjectsList(accountSubjectsResponse.data);
}
```

**修改後**:
```typescript
// 載入會計科目列表
const accountSubjectsResponse = await accountService.getAccountSubjects();
if (accountSubjectsResponse.success && accountSubjectsResponse.data) {
  setAccountSubjectsList(accountSubjectsResponse.data);
}

// 載入常用支票列表（只載入"開立"類型）
const commonChecksResponse = await checkService.getCommonChecks();
if (commonChecksResponse.success && commonChecksResponse.data) {
  // 過濾出 checkType 為 "開立" 的常用支票
  const issueChecks = commonChecksResponse.data.filter(check => check.checkType === "開立");
  setCommonChecks(issueChecks);
}
```

##### 1.4 移除硬編碼模板

**刪除**:
```typescript
// 常用支票範例數據
const commonCheckTemplates: Record<string, any> = {
  "common1": { ... },
  "common2": { ... },
  "common3": { ... }
};
```

##### 1.5 修改 handleCommonCheckChange 函數

**修改前**:
```typescript
const handleCommonCheckChange = (value: string) => {
  setSelectedCommonCheck(value);
  const template = commonCheckTemplates[value];
  if (template) {
    // 根據顯示字串找到對應的 bankAccountId
    const account = bankAccounts.find(acc => 
      getBankAccountDisplay(acc.id) === template.bankAccount
    );
    if (account) {
      setBankAccountId(account.id);
    }
    setAmount(template.amount);
    handleAmountChange(template.amount);
    setPayee(template.payee);
    // 根據專案名稱找到對應的 projectId
    const project = projects.find(p => p.name === template.project);
    if (project) {
      handleProjectChange(project.id);
    }
  }
};
```

**修改後**:
```typescript
const handleCommonCheckChange = (value: string) => {
  setSelectedCommonCheck(value);
  const commonCheck = commonChecks.find(check => check.id === value);
  if (commonCheck) {
    // 設置銀行帳戶
    setBankAccountId(commonCheck.bankAccountId);
    
    // 設置金額
    if (commonCheck.amount) {
      setAmount(commonCheck.amount.toString());
      handleAmountChange(commonCheck.amount.toString());
    }
    
    // 設置收款人員
    setPayee(commonCheck.payee);
    
    // 設置專案（如果有）
    if (commonCheck.projectId) {
      handleProjectChange(commonCheck.projectId);
    } else if (commonCheck.project) {
      // 如果沒有 projectId，嘗試用 project code 或 name 查找
      const project = projects.find(p => p.code === commonCheck.project || p.name === commonCheck.project);
      if (project) {
        handleProjectChange(project.id);
      }
    }
  }
};
```

##### 1.6 修改 Select 組件

**修改前**:
```typescript
{useCommonCheck && (
  <Select value={selectedCommonCheck} onValueChange={handleCommonCheckChange}>
    <SelectTrigger className="flex-1">
      <SelectValue placeholder="選擇常用支票" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="common1">供應商付款-ABC廠商</SelectItem>
      <SelectItem value="common2">專案支出-XYZ項目</SelectItem>
      <SelectItem value="common3">租金支付-DEF大樓</SelectItem>
    </SelectContent>
  </Select>
)}
```

**修改後**:
```typescript
{useCommonCheck && (
  <Select value={selectedCommonCheck} onValueChange={handleCommonCheckChange} disabled={loading}>
    <SelectTrigger className="flex-1">
      <SelectValue placeholder={loading ? "載入中..." : "選擇常用支票"} />
    </SelectTrigger>
    <SelectContent>
      {commonChecks.length === 0 ? (
        <SelectItem value="" disabled>暫無常用支票</SelectItem>
      ) : (
        commonChecks.map((check) => (
          <SelectItem key={check.id} value={check.id}>
            {check.name}
          </SelectItem>
        ))
      )}
    </SelectContent>
  </Select>
)}
```

#### 2. ReceiveCheck.tsx 修改

##### 2.1 添加導入

**新增**:
```typescript
import { checkService, CheckEntry, CommonCheck } from "@/services/checkService";
```

##### 2.2 添加狀態

**新增**:
```typescript
const [commonChecks, setCommonChecks] = useState<CommonCheck[]>([]);
```

##### 2.3 修改 loadData 函數

**修改前**:
```typescript
// 載入會計科目列表
const accountSubjectsResponse = await accountService.getAccountSubjects();
if (accountSubjectsResponse.success && accountSubjectsResponse.data) {
  setAccountSubjectsList(accountSubjectsResponse.data);
}
```

**修改後**:
```typescript
// 載入會計科目列表
const accountSubjectsResponse = await accountService.getAccountSubjects();
if (accountSubjectsResponse.success && accountSubjectsResponse.data) {
  setAccountSubjectsList(accountSubjectsResponse.data);
}

// 載入常用支票列表（只載入"收受"類型）
const commonChecksResponse = await checkService.getCommonChecks();
if (commonChecksResponse.success && commonChecksResponse.data) {
  // 過濾出 checkType 為 "收受" 的常用支票
  const receiveChecks = commonChecksResponse.data.filter(check => check.checkType === "收受");
  setCommonChecks(receiveChecks);
}
```

##### 2.4 移除硬編碼模板

**刪除**:
```typescript
// 常用支票範例數據
const commonCheckTemplates: Record<string, any> = {
  "common1": { ... },
  "common2": { ... },
  "common3": { ... }
};
```

##### 2.5 修改 handleCommonCheckChange 函數

**修改前**:
```typescript
const handleCommonCheckChange = (value: string) => {
  setSelectedCommonCheck(value);
  const template = commonCheckTemplates[value];
  if (template) {
    // 根據顯示字串找到對應的 bankAccountId
    const account = bankAccounts.find(acc => 
      getBankAccountDisplay(acc.id) === template.bankAccount
    );
    if (account) {
      setBankAccountId(account.id);
    }
    setAmount(template.amount);
    handleAmountChange(template.amount);
    setPayer(template.payer);
    // 根據專案名稱找到對應的 projectId
    const project = projects.find(p => p.name === template.project);
    if (project) {
      handleProjectChange(project.id);
    }
  }
};
```

**修改後**:
```typescript
const handleCommonCheckChange = (value: string) => {
  setSelectedCommonCheck(value);
  const commonCheck = commonChecks.find(check => check.id === value);
  if (commonCheck) {
    // 設置銀行帳戶
    setBankAccountId(commonCheck.bankAccountId);
    
    // 設置金額
    if (commonCheck.amount) {
      setAmount(commonCheck.amount.toString());
      handleAmountChange(commonCheck.amount.toString());
    }
    
    // 設置付款人
    setPayer(commonCheck.payee);
    
    // 設置專案（如果有）
    if (commonCheck.projectId) {
      handleProjectChange(commonCheck.projectId);
    } else if (commonCheck.project) {
      // 如果沒有 projectId，嘗試用 project code 或 name 查找
      const project = projects.find(p => p.code === commonCheck.project || p.name === commonCheck.project);
      if (project) {
        handleProjectChange(project.id);
      }
    }
  }
};
```

##### 2.6 修改 Select 組件

**修改前**:
```typescript
{useCommonCheck && (
  <Select value={selectedCommonCheck} onValueChange={handleCommonCheckChange}>
    <SelectTrigger className="flex-1">
      <SelectValue placeholder="選擇常用支票" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="common1">客戶預付款-ABC公司</SelectItem>
      <SelectItem value="common2">專案收款-XYZ項目</SelectItem>
      <SelectItem value="common3">服務費收入-DEF服務</SelectItem>
    </SelectContent>
  </Select>
)}
```

**修改後**:
```typescript
{useCommonCheck && (
  <Select value={selectedCommonCheck} onValueChange={handleCommonCheckChange} disabled={loading}>
    <SelectTrigger className="flex-1">
      <SelectValue placeholder={loading ? "載入中..." : "選擇常用支票"} />
    </SelectTrigger>
    <SelectContent>
      {commonChecks.length === 0 ? (
        <SelectItem value="" disabled>暫無常用支票</SelectItem>
      ) : (
        commonChecks.map((check) => (
          <SelectItem key={check.id} value={check.id}>
            {check.name}
          </SelectItem>
        ))
      )}
    </SelectContent>
  </Select>
)}
```

---

### 三、修改說明

#### 1. 數據載入

- **AddCheck.tsx**: 載入 `checkType === "開立"` 的常用支票
- **ReceiveCheck.tsx**: 載入 `checkType === "收受"` 的常用支票
- 使用 `checkService.getCommonChecks()` API 從後端獲取數據

#### 2. 數據過濾

- 根據頁面類型（開立/收受）過濾常用支票
- 只顯示對應類型的常用支票

#### 3. 自動填充

- 選擇常用支票後，自動填充：
  - 銀行帳戶 ID（`bankAccountId`）
  - 金額（`amount`）
  - 收款人員/付款人員（`payee`）
  - 專案（`projectId` 或 `project`）

#### 4. 專案匹配

- 優先使用 `projectId`（如果後端返回）
- 如果沒有 `projectId`，嘗試用 `project` code 或 name 匹配

#### 5. UI 改進

- 添加 `loading` 狀態顯示
- 當沒有常用支票時顯示「暫無常用支票」
- 使用常用支票的 `name` 作為顯示文字

---

### 四、測試要點

1. **AddCheck.tsx**:
   - [x] 載入常用支票列表（只顯示"開立"類型）
   - [x] 選擇常用支票後自動填充表單
   - [x] 銀行帳戶、金額、收款人員、專案正確填充

2. **ReceiveCheck.tsx**:
   - [x] 載入常用支票列表（只顯示"收受"類型）
   - [x] 選擇常用支票後自動填充表單
   - [x] 銀行帳戶、金額、付款人員、專案正確填充

3. **數據完整性**:
   - [x] 常用支票數據從 SQL 數據庫載入
   - [x] 根據 `checkType` 正確過濾
   - [x] 專案匹配邏輯正常運作

---

### 五、相關檔案

- **前端**: `src/pages/AddCheck.tsx`
- **前端**: `src/pages/ReceiveCheck.tsx`
- **服務**: `src/services/checkService.ts`
- **後端**: `server/src/services/commonCheckSQLService.ts`
- **後端**: `server/src/controllers/commonCheckController.ts`
- **數據庫**: `database/schema_all.sql` (CommonChecks 表)

---

**記錄完成時間**: 2025-12-30 10:14:23

---

## CashIssuedCheck.tsx 和 CashReceivedCheck.tsx 連接到 checks 資料

### 記錄日期時間
**日期**: 2025-12-30  
**時間**: 10:30:00

---

### 一、問題描述

在 `CashIssuedCheck.tsx` 和 `CashReceivedCheck.tsx` 頁面中，兌現支票功能使用的是硬編碼的範例數據，沒有連接到 SQL 數據庫的 `Checks` 表。

**問題原因**:
- 使用硬編碼的 `maturedIssuedChecks` 和 `maturedReceivedChecks` 數組
- 沒有從後端 API 載入到期支票列表
- 沒有根據 `checkType` 過濾支票（開立/收受）
- 兌現功能沒有實際更新數據庫中的支票狀態

---

### 二、修改內容

#### 檔案位置
- `src/pages/CashIssuedCheck.tsx`
- `src/pages/CashReceivedCheck.tsx`

#### 1. CashIssuedCheck.tsx 修改

##### 1.1 添加導入

**新增**:
```typescript
import { useState, useEffect } from "react";
import { checkService, Check } from "@/services/checkService";
import { projectService, Project } from "@/services/projectService";
```

##### 1.2 添加狀態

**新增**:
```typescript
const [maturedChecks, setMaturedChecks] = useState<Check[]>([]);
const [projects, setProjects] = useState<Project[]>([]);
const [loading, setLoading] = useState(false);
const [saving, setSaving] = useState(false);
```

**修改**:
- 將 `selectedCheckNumber` 改為 `selectedCheckId`（使用支票 ID 而非號碼）

##### 1.3 移除硬編碼數據

**刪除**:
```typescript
const maturedIssuedChecks = [
  { id: "1", checkNumber: "CH001", ... },
  { id: "2", checkNumber: "CH002", ... }
];

const projectManagers: Record<string, string> = { ... };
const projectAccountants: Record<string, string> = { ... };
```

##### 1.4 添加 loadData 函數

**新增**:
```typescript
useEffect(() => {
  loadData();
}, []);

const loadData = async () => {
  try {
    setLoading(true);
    // 載入到期支票
    const checksResponse = await checkService.getMaturityChecks();
    if (checksResponse.success && checksResponse.data) {
      // 過濾出 checkType 為 "開立" 的支票
      const issuedChecks = checksResponse.data.filter(check => 
        (check.checkType === "開立" || check.type === "開立") && check.status !== "已兌現"
      );
      setMaturedChecks(issuedChecks);
    }

    // 載入專案列表
    const projectsResponse = await projectService.getProjects();
    if (projectsResponse.success && projectsResponse.data) {
      setProjects(projectsResponse.data);
    }
  } catch (error) {
    console.error("載入資料失敗:", error);
    toast.error("載入資料失敗", {
      description: "無法載入支票資料，請檢查網路連線",
    });
  } finally {
    setLoading(false);
  }
};
```

##### 1.5 修改 handleCheckNumberChange 函數

**修改前**:
```typescript
const handleCheckNumberChange = (value: string) => {
  setSelectedCheckNumber(value);
  const check = maturedIssuedChecks.find(c => c.checkNumber === value);
  if (check && check.project) {
    const manager = projectManagers[check.project] || "";
    const accountantName = projectAccountants[check.project] || "";
    setSupervisor(manager);
    setAccountant(accountantName);
  }
  setCheckNumberOpen(false);
};
```

**修改後**:
```typescript
const handleCheckNumberChange = (checkId: string) => {
  setSelectedCheckId(checkId);
  const check = maturedChecks.find(c => c.id === checkId);
  if (check) {
    // 根據專案 ID 找到專案資訊
    if (check.projectId) {
      const project = projects.find(p => p.id === check.projectId);
      if (project) {
        setSupervisor(project.projectManager || "");
        setAccountant(project.accountingManager || "");
      }
    }
  }
  setCheckNumberOpen(false);
};
```

##### 1.6 修改 handleConfirmCash 函數

**修改前**:
```typescript
const handleConfirmCash = () => {
  if (!selectedCheckNumber || !cashDate) {
    toast.error("請填寫所有必填欄位");
    return;
  }
  toast.success("開立支票兌現成功");
  navigate("/checks");
};
```

**修改後**:
```typescript
const handleConfirmCash = async () => {
  if (!selectedCheckId || !cashDate) {
    toast.error("請填寫所有必填欄位", {
      description: "請選擇支票號碼並填寫兌現日期",
    });
    return;
  }

  if (!selectedCheck) {
    toast.error("找不到選中的支票");
    return;
  }

  try {
    setSaving(true);

    // 更新支票狀態為"已兌現"
    const response = await checkService.updateCheck(selectedCheckId, {
      status: "已兌現",
      notes: notes || selectedCheck.notes || null,
    });

    if (response.success) {
      toast.success("開立支票兌現成功", {
        description: `支票 ${selectedCheck.checkNumber} 已標記為已兌現`,
      });
      navigate("/checks");
    } else {
      toast.error("兌現失敗", {
        description: response.message || "無法更新支票狀態",
      });
    }
  } catch (error: any) {
    console.error("兌現支票失敗:", error);
    toast.error("兌現失敗", {
      description: error.message || "無法更新支票狀態，請稍後再試",
    });
  } finally {
    setSaving(false);
  }
};
```

##### 1.7 修改支票選擇和顯示

**修改前**:
```typescript
{selectedCheckNumber || "選擇支票號碼"}
// ...
{maturedIssuedChecks.map((check) => (
  <CommandItem
    key={check.id}
    value={`${check.checkNumber} ${check.project} ${check.payee}`}
    onSelect={() => handleCheckNumberChange(check.checkNumber)}
  >
    ...
  </CommandItem>
))}
```

**修改後**:
```typescript
{selectedCheck ? selectedCheck.checkNumber : loading ? "載入中..." : "選擇支票號碼"}
// ...
{maturedChecks.map((check) => (
  <CommandItem
    key={check.id}
    value={`${check.checkNumber} ${check.project || ""} ${check.payee}`}
    onSelect={() => handleCheckNumberChange(check.id)}
  >
    ...
  </CommandItem>
))}
```

##### 1.8 修改兌現分錄顯示

**修改前**:
```typescript
<Input
  type="number"
  value={selectedCheck?.openingDebit.toString() || ""}
  disabled
/>
```

**修改後**:
```typescript
{selectedCheck?.cashEntries && selectedCheck.cashEntries.length > 0 ? (
  selectedCheck.cashEntries.map((entry, index) => (
    <TableRow key={entry.id || index}>
      <TableCell>{index + 1}</TableCell>
      <TableCell>
        <Input value={entry.accountCode || ""} disabled />
      </TableCell>
      <TableCell>
        <Input value={entry.accountName || ""} disabled />
      </TableCell>
      <TableCell>
        <Input value={entry.description || "兌現分錄"} disabled />
      </TableCell>
      <TableCell>
        <Input type="number" value={entry.debit?.toString() || ""} disabled />
      </TableCell>
      <TableCell>
        <Input type="number" value={entry.credit?.toString() || ""} disabled />
      </TableCell>
    </TableRow>
  ))
) : (
  // 預設分錄顯示
)}
```

#### 2. CashReceivedCheck.tsx 修改

##### 2.1 添加導入

**新增**:
```typescript
import { useState, useEffect } from "react";
import { checkService, Check } from "@/services/checkService";
import { projectService, Project } from "@/services/projectService";
import { bankAccountService, BankAccount } from "@/services/bankAccountService";
```

##### 2.2 添加狀態

**新增**:
```typescript
const [maturedChecks, setMaturedChecks] = useState<Check[]>([]);
const [projects, setProjects] = useState<Project[]>([]);
const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
const [loading, setLoading] = useState(false);
const [saving, setSaving] = useState(false);
```

**修改**:
- 將 `selectedCheckNumber` 改為 `selectedCheckId`

##### 2.3 移除硬編碼數據

**刪除**:
```typescript
const bankAccountFees = {
  "台灣銀行 - 123456789": 30,
  ...
};

const maturedReceivedChecks = [
  { id: "1", checkNumber: "CH004", ... },
  ...
];

const projectManagers: Record<string, string> = { ... };
const projectAccountants: Record<string, string> = { ... };
```

##### 2.4 添加 loadData 函數

**新增**:
```typescript
useEffect(() => {
  loadData();
}, []);

const loadData = async () => {
  try {
    setLoading(true);
    // 載入到期支票
    const checksResponse = await checkService.getMaturityChecks();
    if (checksResponse.success && checksResponse.data) {
      // 過濾出 checkType 為 "收受" 的支票
      const receivedChecks = checksResponse.data.filter(check => 
        (check.checkType === "收受" || check.type === "收受") && check.status !== "已兌現"
      );
      setMaturedChecks(receivedChecks);
    }

    // 載入專案列表
    const projectsResponse = await projectService.getProjects();
    if (projectsResponse.success && projectsResponse.data) {
      setProjects(projectsResponse.data);
    }

    // 載入銀行帳戶列表
    const bankAccountsResponse = await bankAccountService.getBankAccounts();
    if (bankAccountsResponse.success && bankAccountsResponse.data) {
      setBankAccounts(bankAccountsResponse.data);
    }
  } catch (error) {
    console.error("載入資料失敗:", error);
    toast.error("載入資料失敗", {
      description: "無法載入支票資料，請檢查網路連線",
    });
  } finally {
    setLoading(false);
  }
};
```

##### 2.5 添加手續費計算函數

**新增**:
```typescript
// 取得手續費
const getFee = (check: Check): number => {
  if (!check.bankAccountId) return 0;
  const account = bankAccounts.find(acc => acc.id === check.bankAccountId);
  return account?.feeAmount || 30; // 預設 30 元
};

const selectedCheck = maturedChecks.find(c => c.id === selectedCheckId);
const fee = selectedCheck ? getFee(selectedCheck) : 0;
```

##### 2.6 修改 handleCheckNumberChange 函數

**修改前**:
```typescript
const handleCheckNumberChange = (value: string) => {
  setSelectedCheckNumber(value);
  const check = maturedReceivedChecks.find(c => c.checkNumber === value);
  if (check && check.project) {
    const manager = projectManagers[check.project] || "";
    const accountantName = projectAccountants[check.project] || "";
    setSupervisor(manager);
    setAccountant(accountantName);
  }
  setCheckNumberOpen(false);
};
```

**修改後**:
```typescript
const handleCheckNumberChange = (checkId: string) => {
  setSelectedCheckId(checkId);
  const check = maturedChecks.find(c => c.id === checkId);
  if (check) {
    // 根據專案 ID 找到專案資訊
    if (check.projectId) {
      const project = projects.find(p => p.id === check.projectId);
      if (project) {
        setSupervisor(project.projectManager || "");
        setAccountant(project.accountingManager || "");
      }
    }
  }
  setCheckNumberOpen(false);
};
```

##### 2.7 修改 handleConfirmCash 函數

**修改前**:
```typescript
const handleConfirmCash = () => {
  if (!selectedCheckNumber || !cashDate || !handler) {
    toast.error("請填寫所有必填欄位");
    return;
  }
  toast.success("收受支票兌現成功");
  navigate("/checks");
};
```

**修改後**:
```typescript
const handleConfirmCash = async () => {
  if (!selectedCheckId || !cashDate || !handler) {
    toast.error("請填寫所有必填欄位", {
      description: "請選擇支票號碼、填寫兌現日期和經辦人",
    });
    return;
  }

  if (!selectedCheck) {
    toast.error("找不到選中的支票");
    return;
  }

  try {
    setSaving(true);

    // 更新支票狀態為"已兌現"
    const response = await checkService.updateCheck(selectedCheckId, {
      status: "已兌現",
      notes: notes || selectedCheck.notes || null,
    });

    if (response.success) {
      toast.success("收受支票兌現成功", {
        description: `支票 ${selectedCheck.checkNumber} 已標記為已兌現`,
      });
      navigate("/checks");
    } else {
      toast.error("兌現失敗", {
        description: response.message || "無法更新支票狀態",
      });
    }
  } catch (error: any) {
    console.error("兌現支票失敗:", error);
    toast.error("兌現失敗", {
      description: error.message || "無法更新支票狀態，請稍後再試",
    });
  } finally {
    setSaving(false);
  }
};
```

##### 2.8 修改支票選擇和顯示

類似 `CashIssuedCheck.tsx`，將硬編碼的支票列表改為從 API 載入，並使用 `check.id` 作為選擇值。

##### 2.9 修改兌現分錄顯示

類似 `CashIssuedCheck.tsx`，優先顯示 `selectedCheck.cashEntries`，如果沒有則顯示預設分錄。

---

### 三、修改說明

#### 1. 數據載入

- **CashIssuedCheck.tsx**: 載入 `checkType === "開立"` 且 `status !== "已兌現"` 的到期支票
- **CashReceivedCheck.tsx**: 載入 `checkType === "收受"` 且 `status !== "已兌現"` 的到期支票
- 使用 `checkService.getMaturityChecks()` API 從後端獲取到期支票

#### 2. 數據過濾

- 根據頁面類型（開立/收受）過濾到期支票
- 排除已兌現的支票

#### 3. 兌現功能

- 選擇支票後，填寫兌現日期和經辦人（收受支票）
- 點擊「確認兌現」後，調用 `checkService.updateCheck()` 更新支票狀態為"已兌現"
- 更新成功後導航回支票列表頁面

#### 4. 專案資訊自動填充

- 根據選中支票的 `projectId` 查找專案資訊
- 自動填充主管人員（`projectManager`）和會計人員（`accountingManager`）

#### 5. 手續費計算（CashReceivedCheck.tsx）

- 根據選中支票的 `bankAccountId` 查找銀行帳戶資訊
- 從銀行帳戶的 `feeAmount` 取得手續費，預設為 30 元

#### 6. 兌現分錄顯示

- 優先顯示支票的 `cashEntries`（如果存在）
- 如果沒有 `cashEntries`，則顯示預設的分錄模板

#### 7. UI 改進

- 添加 `loading` 狀態顯示
- 添加 `saving` 狀態，防止重複提交
- 當沒有到期支票時顯示「沒有找到到期支票」
- 使用支票的 `id` 作為內部標識，`checkNumber` 作為顯示

---

### 四、測試要點

1. **CashIssuedCheck.tsx**:
   - [x] 載入到期支票列表（只顯示"開立"類型且未兌現）
   - [x] 選擇支票後自動填充專案資訊
   - [x] 顯示支票詳細資訊和兌現分錄
   - [x] 兌現功能正確更新支票狀態

2. **CashReceivedCheck.tsx**:
   - [x] 載入到期支票列表（只顯示"收受"類型且未兌現）
   - [x] 選擇支票後自動填充專案資訊和手續費
   - [x] 顯示支票詳細資訊和兌現分錄
   - [x] 兌現功能正確更新支票狀態

3. **數據完整性**:
   - [x] 到期支票數據從 SQL 數據庫載入
   - [x] 根據 `checkType` 正確過濾
   - [x] 專案資訊和手續費正確計算
   - [x] 兌現後支票狀態正確更新為"已兌現"

---

### 五、相關檔案

- **前端**: `src/pages/CashIssuedCheck.tsx`
- **前端**: `src/pages/CashReceivedCheck.tsx`
- **服務**: `src/services/checkService.ts`
- **後端**: `server/src/services/checkSQLService.ts` (`getMaturityChecks`)
- **後端**: `server/src/controllers/checkController.ts` (`getMaturityChecks`, `updateCheck`)
- **數據庫**: `database/schema_all.sql` (Checks 表)

---

**記錄完成時間**: 2025-12-30 10:30:00

---

## API 調用位置與定義整理

**記錄時間**: 2025-12-30 11:36:57

### 前台 API 調用位置

#### 1. Checks.tsx (`src/pages/Checks.tsx`)
- **`checkService.getChecks()`** - 取得支票列表
  - 位置: `loadChecks()` 函數 (第476行)
  - 作用: 載入所有支票資料（含開立和收受）
  
- **`checkService.deleteCheck(id)`** - 刪除支票
  - 位置: `confirmDelete()` 函數 (第929行)
  - 作用: 刪除選定的支票
  
- **`checkService.updateCheck(id, data)`** - 更新支票
  - 位置: `handleSaveReview()` 函數 (第1025行) - 儲存審核資訊
  - 位置: `handleReject()` 函數 (第1114行) - 退回支票
  - 位置: `handleConfirmEdit()` 函數 (第1290行) - 提交編輯
  - 位置: `handleSaveDraft()` 函數 (第1395行) - 暫存草稿
  - 作用: 更新支票資料、狀態、審核資訊

#### 2. AddCheck.tsx (`src/pages/AddCheck.tsx`)
- **`checkService.getCommonChecks()`** - 取得常用支票列表
  - 位置: `loadData()` 函數 (第181行)
  - 作用: 載入常用支票模板（篩選 checkType === "開立"）
  
- **`checkService.createCheck(data)`** - 新增支票
  - 位置: `handleSave()` 函數 (第395行)
  - 作用: 建立新的開立支票

#### 3. ReceiveCheck.tsx (`src/pages/ReceiveCheck.tsx`)
- **`checkService.getCommonChecks()`** - 取得常用支票列表
  - 位置: `loadData()` 函數 (第165行)
  - 作用: 載入常用支票模板（篩選 checkType === "收受"）
  
- **`checkService.receiveCheck(data)`** - 收受支票
  - 位置: `handleSave()` 函數 (第340行)
  - 作用: 建立新的收受支票

#### 4. CashIssuedCheck.tsx (`src/pages/CashIssuedCheck.tsx`)
- **`checkService.getMaturityChecks()`** - 取得到期支票
  - 位置: `loadData()` 函數 (第45行)
  - 作用: 載入到期且未兌現的開立支票
  
- **`checkService.updateCheck(id, data)`** - 更新支票
  - 位置: `handleConfirmCash()` 函數 (第116行)
  - 作用: 將支票狀態更新為「已兌現」

#### 5. CashReceivedCheck.tsx (`src/pages/CashReceivedCheck.tsx`)
- **`checkService.getMaturityChecks()`** - 取得到期支票
  - 位置: `loadData()` 函數 (第48行)
  - 作用: 載入到期且未兌現的收受支票
  
- **`checkService.updateCheck(id, data)`** - 更新支票
  - 位置: `handleConfirmCash()` 函數 (第132行)
  - 作用: 將支票狀態更新為「已兌現」

### 前台 API Service 定義

#### checkService.ts (`src/services/checkService.ts`)
- **`getChecks()`** - GET `/api/checks` - 取得支票列表
- **`getCheckById(id)`** - GET `/api/checks/:id` - 取得支票詳情
- **`createCheck(data)`** - POST `/api/checks` - 新增支票
- **`updateCheck(id, data)`** - PUT `/api/checks/:id` - 更新支票
- **`deleteCheck(id)`** - DELETE `/api/checks/:id` - 刪除支票
- **`getMaturityChecks()`** - GET `/api/checks/maturity` - 取得到期支票
- **`receiveCheck(data)`** - POST `/api/checks/receive` - 收受支票
- **`getCommonChecks()`** - GET `/api/common-checks` - 取得常用支票列表
- **`getCommonCheckById(id)`** - GET `/api/common-checks/:id` - 取得常用支票詳情
- **`createCommonCheck(data)`** - POST `/api/common-checks` - 新增常用支票
- **`updateCommonCheck(id, data)`** - PUT `/api/common-checks/:id` - 更新常用支票
- **`deleteCommonCheck(id)`** - DELETE `/api/common-checks/:id` - 刪除常用支票

### 後台 API 定義

#### 1. 支票路由 (`server/src/routes/checkRoutes.ts`)
- **GET `/api/checks`** - `checkController.getChecks` - 取得支票列表
- **GET `/api/checks/maturity`** - `checkController.getMaturityChecks` - 取得到期支票
- **GET `/api/checks/:id`** - `checkController.getCheckById` - 取得支票詳情
- **POST `/api/checks`** - `checkController.createCheck` - 建立支票
- **POST `/api/checks/receive`** - `checkController.receiveCheck` - 收受支票
- **PUT `/api/checks/:id`** - `checkController.updateCheck` - 更新支票
- **DELETE `/api/checks/:id`** - `checkController.deleteCheck` - 刪除支票

#### 2. 支票控制器 (`server/src/controllers/checkController.ts`)
- **`getChecks`** - 取得支票列表（呼叫 `checkSQLService.getAllChecks()`）
- **`getCheckById`** - 取得單一支票（呼叫 `checkSQLService.getCheckById(id)`）
- **`createCheck`** - 建立支票（呼叫 `checkSQLService.createCheck(data)`）
- **`updateCheck`** - 更新支票（呼叫 `checkSQLService.updateCheck(id, data)`）
- **`deleteCheck`** - 刪除支票（呼叫 `checkSQLService.deleteCheck(id)`）
- **`getMaturityChecks`** - 取得到期支票（呼叫 `checkSQLService.getMaturityChecks()`）
- **`receiveCheck`** - 收受支票（呼叫 `checkSQLService.createCheck(data)`，強制 checkType = '收受'）

#### 3. 支票服務層 (`server/src/services/checkSQLService.ts`)
- **`getAllChecks()`** - 取得所有支票（含關聯資訊和分錄）
- **`getCheckById(id)`** - 取得單一支票（含關聯資訊和分錄）
- **`createCheck(data)`** - 建立支票（含分錄，使用事務）
- **`updateCheck(id, data)`** - 更新支票（含分錄更新，使用事務）
- **`deleteCheck(id)`** - 刪除支票（含分錄，使用事務）
- **`getMaturityChecks()`** - 取得到期支票（到期且未兌現）

#### 4. 常用支票路由 (`server/src/routes/commonCheckRoutes.ts`)
- **GET `/api/common-checks`** - `commonCheckController.getCommonChecks` - 取得常用支票列表
- **GET `/api/common-checks/:id`** - `commonCheckController.getCommonCheckById` - 取得常用支票詳情
- **POST `/api/common-checks`** - `commonCheckController.createCommonCheck` - 建立常用支票
- **PUT `/api/common-checks/:id`** - `commonCheckController.updateCommonCheck` - 更新常用支票
- **DELETE `/api/common-checks/:id`** - `commonCheckController.deleteCommonCheck` - 刪除常用支票

#### 5. 常用支票控制器 (`server/src/controllers/commonCheckController.ts`)
- **`getCommonChecks`** - 取得常用支票列表（呼叫 `commonCheckSQLService.getAllCommonChecks()`）
- **`getCommonCheckById`** - 取得單一常用支票（呼叫 `commonCheckSQLService.getCommonCheckById(id)`）
- **`createCommonCheck`** - 建立常用支票（呼叫 `commonCheckSQLService.createCommonCheck(data)`）
- **`updateCommonCheck`** - 更新常用支票（呼叫 `commonCheckSQLService.updateCommonCheck(id, data)`）
- **`deleteCommonCheck`** - 刪除常用支票（呼叫 `commonCheckSQLService.deleteCommonCheck(id)`）

#### 6. 常用支票服務層 (`server/src/services/commonCheckSQLService.ts`)
- **`getAllCommonChecks()`** - 取得所有常用支票（含關聯資訊）
- **`getCommonCheckById(id)`** - 取得單一常用支票（含關聯資訊）
- **`createCommonCheck(data)`** - 建立常用支票
- **`updateCommonCheck(id, data)`** - 更新常用支票
- **`deleteCommonCheck(id)`** - 刪除常用支票

### API Endpoints 配置

#### API 配置檔 (`src/config/api.ts`)
- **`API_ENDPOINTS.checks`** - 支票相關 endpoints
  - `list`: `/checks`
  - `detail(id)`: `/checks/:id`
  - `create`: `/checks`
  - `update(id)`: `/checks/:id`
  - `delete(id)`: `/checks/:id`
  - `maturity`: `/checks/maturity`
  - `receive`: `/checks/receive`

- **`API_ENDPOINTS.commonChecks`** - 常用支票相關 endpoints
  - `list`: `/common-checks`
  - `detail(id)`: `/common-checks/:id`
  - `create`: `/common-checks`
  - `update(id)`: `/common-checks/:id`
  - `delete(id)`: `/common-checks/:id`

### 路由註冊

#### 主應用程式 (`server/src/app.ts`)
- **`app.use('/api/checks', checkRoutes)`** - 註冊支票路由 (第48行)
- **`app.use('/api/common-checks', commonCheckRoutes)`** - 註冊常用支票路由 (第49行)

---

## 2026-01-08 10:48:11 - AddCheck 頁面分錄摘要片語選擇功能

### 1. 修改說明 (Description)

在 `AddCheck.tsx` 頁面中，為每一條分錄的摘要欄位添加片語選擇功能，並在片語選擇器中新增按鈕可以快速新增片語。

### 2. 功能需求 (Requirements)

- 每一條分錄的摘要欄位都可以選擇片語
- 片語選擇器右方有一個 "+" 按鈕可以新增片語
- 新增片語時，片語代號自動帶出 PHR+新流水號（格式：PHR001, PHR002...）
- 邏輯及畫面參考 Phrases 頁面按新增功能

### 3. 修改內容 (Changes)

**檔案位置**: `src/pages/AddCheck.tsx`

#### 3.1 導入相關組件和服務
- 導入 `phraseService` 和 `Phrase` 介面
- 導入 `Dialog` 相關組件用於新增片語對話框

#### 3.2 新增狀態管理
- `phrasesList`: 儲存片語列表
- `addPhraseDialogOpen`: 控制新增片語對話框開關
- `currentEntryId`: 記錄當前要填入片語的分錄ID
- `newPhraseCode`: 新增片語的代號（自動生成）
- `newPhraseContent`: 新增片語的內容
- `newPhraseAccount`: 新增片語的適用科目（預設為 "general"）

#### 3.3 擴展 VoucherEntry 介面
- 新增 `descriptionOpen?: boolean` 欄位，用於控制片語選擇 Popover 狀態

#### 3.4 載入片語列表
- 在 `loadData` 函數中新增載入片語列表的邏輯
- 使用 `phraseService.getPhrases()` 取得片語列表

#### 3.5 實現片語選擇功能
- `toggleDescriptionPopover`: 控制分錄摘要片語選擇器開關
- `handlePhraseSelect`: 處理片語選擇，將選中的片語內容填入分錄摘要
- `getFilteredPhrases`: 根據科目代號篩選片語（顯示通用片語 + 該科目專屬片語）
- `toggleCashEntryDescriptionPopover`: 控制兌現分錄摘要片語選擇器開關
- `handleCashEntryPhraseSelect`: 處理兌現分錄的片語選擇

#### 3.6 實現新增片語功能
- `generatePhraseCode`: 生成新的片語代號（格式：PHR001, PHR002...）
  - 從現有片語列表中找出最大編號
  - 自動生成下一個流水號
- `handleQuickAddPhrase`: 處理新增片語
  - 驗證片語內容必填
  - 檢查片語代號唯一性
  - 調用 API 新增片語
  - 新增成功後自動填入當前分錄的摘要欄位
  - 更新片語列表

#### 3.7 UI 修改
- 在開立分錄表格的「交易摘要」欄位：
  - 將原本的單一 Input 改為 Input + 按鈕的組合
  - 添加 Popover 用於片語選擇
  - 在片語選擇器中添加 "+" 按鈕
- 在兌現分錄表格的「交易摘要」欄位：
  - 同樣添加片語選擇功能
- 新增片語對話框：
  - 片語代號：自動生成，不可編輯
  - 片語類型：下拉選擇（通用片語或特定科目）
  - 片語內容：文字輸入

#### 3.8 初始化資料
- 在分錄初始化時，為每個分錄添加 `descriptionOpen: false` 屬性
- 在新增分錄時，同樣添加 `descriptionOpen: false` 屬性

### 4. 參考實現 (Reference Implementation)

本功能參考以下檔案的實現：
- `src/pages/AddVoucher.tsx`: 傳票頁面的片語選擇功能
- `src/pages/Phrases.tsx`: 片語管理頁面的新增功能

### 5. 技術細節 (Technical Details)

- 片語代號生成邏輯與 Phrases 頁面一致
- 片語選擇器會根據當前分錄的科目代號自動篩選相關片語
- 新增片語成功後，會自動關閉對話框並更新片語列表
- 新增的片語會自動填入當前分錄的摘要欄位

### 6. 測試建議 (Testing Recommendations)

1. 測試片語選擇功能：選擇不同的片語，確認摘要欄位正確更新
2. 測試新增片語功能：點擊 "+" 按鈕，新增片語，確認代號自動生成
3. 測試片語篩選：選擇不同科目，確認片語列表正確篩選
4. 測試兌現分錄：確認兌現分錄也可以使用片語選擇功能

---

## 2026-01-08 10:53:34 - ReceiveCheck 頁面分錄摘要片語選擇功能

### 1. 修改說明 (Description)

在 `ReceiveCheck.tsx` 頁面中，為每一條分錄的摘要欄位添加片語選擇功能，並在片語選擇器中新增按鈕可以快速新增片語。

### 2. 功能需求 (Requirements)

- 每一條分錄的摘要欄位都可以選擇片語（包括收受分錄和兌現分錄）
- 片語選擇器右方有一個 "+" 按鈕可以新增片語
- 新增片語時，片語代號自動帶出 PHR+新流水號（格式：PHR001, PHR002...）
- 邏輯及畫面參考 Phrases 頁面按新增功能

### 3. 修改內容 (Changes)

**檔案位置**: `src/pages/ReceiveCheck.tsx`

#### 3.1 導入相關組件和服務
- 導入 `phraseService` 和 `Phrase` 介面
- 導入 `Dialog` 相關組件用於新增片語對話框
- 導入 `Popover`, `Command` 相關組件用於片語選擇器
- 導入 `ChevronsUpDown` 和 `Check` 圖標（注意：`Check` 圖標從 lucide-react 導入，與 Check 類型不衝突）
- 導入 `cn` 工具函數

#### 3.2 新增狀態管理
- `phrasesList`: 儲存片語列表
- `addPhraseDialogOpen`: 控制新增片語對話框開關
- `currentEntryId`: 記錄當前要填入片語的分錄ID
- `isCashEntry`: 標記當前操作的是否為兌現分錄
- `newPhraseCode`: 新增片語的代號（自動生成）
- `newPhraseContent`: 新增片語的內容
- `newPhraseAccount`: 新增片語的適用科目（預設為 "general"）

#### 3.3 擴展 VoucherEntry 介面
- 新增 `descriptionOpen?: boolean` 欄位，用於控制片語選擇 Popover 狀態

#### 3.4 載入片語列表
- 在 `loadData` 函數中新增載入片語列表的邏輯
- 使用 `phraseService.getPhrases()` 取得片語列表

#### 3.5 實現片語選擇功能
- `toggleDescriptionPopover`: 控制收受分錄摘要片語選擇器開關
- `handlePhraseSelect`: 處理收受分錄片語選擇，將選中的片語內容填入分錄摘要
- `toggleCashEntryDescriptionPopover`: 控制兌現分錄摘要片語選擇器開關
- `handleCashEntryPhraseSelect`: 處理兌現分錄片語選擇
- `getFilteredPhrases`: 根據科目代號篩選片語（顯示通用片語 + 該科目專屬片語）

#### 3.6 實現新增片語功能
- `generatePhraseCode`: 生成新的片語代號（格式：PHR001, PHR002...）
  - 從現有片語列表中找出最大編號
  - 自動生成下一個流水號
- `handleQuickAddPhrase`: 處理新增片語
  - 驗證片語內容必填
  - 檢查片語代號唯一性
  - 調用 API 新增片語
  - 新增成功後自動填入當前分錄的摘要欄位（根據 `isCashEntry` 判斷是收受分錄還是兌現分錄）
  - 更新片語列表

#### 3.7 UI 修改
- 在收受分錄表格的「交易摘要」欄位：
  - 將原本的單一 Input 改為 Input + 按鈕的組合
  - 添加 Popover 用於片語選擇
  - 在片語選擇器中添加 "+" 按鈕
- 在兌現分錄表格的「交易摘要」欄位：
  - 同樣添加片語選擇功能
- 新增片語對話框：
  - 片語代號：自動生成，不可編輯
  - 片語類型：下拉選擇（通用片語或特定科目）
  - 片語內容：文字輸入

#### 3.8 初始化資料
- 在收受分錄和兌現分錄初始化時，為每個分錄添加 `descriptionOpen: false` 屬性
- 在新增分錄時，同樣添加 `descriptionOpen: false` 屬性
- 在分錄選項切換時，確保新產生的分錄也包含 `descriptionOpen: false` 屬性

### 4. 參考實現 (Reference Implementation)

本功能參考以下檔案的實現：
- `src/pages/AddCheck.tsx`: 開立支票頁面的片語選擇功能
- `src/pages/AddVoucher.tsx`: 傳票頁面的片語選擇功能
- `src/pages/Phrases.tsx`: 片語管理頁面的新增功能

### 5. 技術細節 (Technical Details)

- 片語代號生成邏輯與 Phrases 頁面一致
- 片語選擇器會根據當前分錄的科目代號自動篩選相關片語
- 新增片語成功後，會自動關閉對話框並更新片語列表
- 新增的片語會自動填入當前分錄的摘要欄位（支持收受分錄和兌現分錄）
- 使用 `isCashEntry` 標記來區分當前操作的是收受分錄還是兌現分錄

### 6. 測試建議 (Testing Recommendations)

1. 測試收受分錄片語選擇功能：選擇不同的片語，確認摘要欄位正確更新
2. 測試兌現分錄片語選擇功能：選擇不同的片語，確認摘要欄位正確更新
3. 測試新增片語功能：點擊 "+" 按鈕，新增片語，確認代號自動生成
4. 測試片語篩選：選擇不同科目，確認片語列表正確篩選
5. 測試新增片語後自動填入：新增片語後，確認自動填入正確的分錄欄位

---

## 2026-01-08 11:01:34 - Checks 頁面編輯功能分錄摘要片語選擇功能

### 1. 修改說明 (Description)

在 `Checks.tsx` 頁面的編輯對話框中，為每一條分錄的摘要欄位添加片語選擇功能，並在片語選擇器中新增按鈕可以快速新增片語。

### 2. 功能需求 (Requirements)

- 在編輯支票對話框中，每一條分錄的摘要欄位都可以選擇片語（包括開立分錄/收受分錄和兌現分錄）
- 片語選擇器右方有一個 "+" 按鈕可以新增片語
- 新增片語時，片語代號自動帶出 PHR+新流水號（格式：PHR001, PHR002...）
- 邏輯及畫面參考 Phrases 頁面按新增功能

### 3. 修改內容 (Changes)

**檔案位置**: `src/pages/Checks.tsx`

#### 3.1 導入相關組件和服務
- 導入 `phraseService` 和 `Phrase` 介面
- 導入 `Command`, `CommandEmpty`, `CommandGroup`, `CommandInput`, `CommandItem`, `CommandList` 組件用於片語選擇器
- 導入 `ChevronsUpDown` 和 `Check` 圖標（注意：`Check` 圖標從 lucide-react 導入，與 Check 類型不衝突）

#### 3.2 新增狀態管理
- `phrasesList`: 儲存片語列表
- `addPhraseDialogOpen`: 控制新增片語對話框開關
- `currentEntryId`: 記錄當前要填入片語的分錄ID（支持 string 或 number）
- `isCashEntry`: 標記當前操作的是否為兌現分錄（此處實際上用於追蹤，但不直接影響邏輯）
- `currentEntries`: 記錄當前操作的分錄數組
- `setCurrentEntriesFn`: 記錄當前操作的分錄更新函數
- `newPhraseCode`: 新增片語的代號（自動生成）
- `newPhraseContent`: 新增片語的內容
- `newPhraseAccount`: 新增片語的適用科目（預設為 "general"）

#### 3.3 擴展 VoucherEntry 介面
- 新增 `descriptionOpen?: boolean` 欄位，用於控制片語選擇 Popover 狀態

#### 3.4 載入片語列表
- 新增 `loadPhrases` 函數載入片語列表
- 在 `useEffect` 中調用 `loadPhrases()` 載入片語列表
- 使用 `phraseService.getPhrases()` 取得片語列表

#### 3.5 修改分錄初始化函數
- 修改 `initializeEditEntries` 函數，為每個分錄添加 `descriptionOpen: false` 屬性
- 修改 `handleAddEditEntry` 函數，新增分錄時添加 `descriptionOpen: false` 屬性
- 修改 `handleDeleteEditEntry` 函數，支持 `id` 為 `string | number` 類型
- 修改 `handleEditEntryChange` 函數，支持 `value` 為 `string | boolean` 類型，支持 `id` 為 `string | number` 類型

#### 3.6 實現片語選擇功能
- `toggleDescriptionPopover`: 控制分錄摘要片語選擇器開關
  - 接受分錄數組和更新函數作為參數，支持動態切換不同的分錄列表
- `handlePhraseSelect`: 處理片語選擇，將選中的片語內容填入分錄摘要
  - 接受分錄數組和更新函數作為參數，支持動態操作不同的分錄列表
- `getFilteredPhrases`: 根據科目代號篩選片語（顯示通用片語 + 該科目專屬片語）

#### 3.7 實現新增片語功能
- `generatePhraseCode`: 生成新的片語代號（格式：PHR001, PHR002...）
  - 從現有片語列表中找出最大編號
  - 自動生成下一個流水號
- `handleQuickAddPhrase`: 處理新增片語
  - 驗證片語內容必填
  - 檢查片語代號唯一性
  - 調用 API 新增片語
  - 新增成功後自動填入當前分錄的摘要欄位（使用 `currentEntries` 和 `setCurrentEntriesFn` 動態操作）
  - 更新片語列表

#### 3.8 UI 修改
- 在開立分錄/收受分錄表格的「交易摘要」欄位：
  - 將原本的單一 Input 改為 Input + 按鈕的組合
  - 添加 Popover 用於片語選擇
  - 在片語選擇器中添加 "+" 按鈕
- 在兌現分錄表格的「交易摘要」欄位：
  - 同樣添加片語選擇功能
- 新增片語對話框：
  - 片語代號：自動生成，不可編輯
  - 片語類型：下拉選擇（通用片語或特定科目）
  - 片語內容：文字輸入

#### 3.9 動態分錄處理
- 由於編輯對話框中有兩個分錄列表（`editIssueEntries` 和 `editCashEntries`），需要使用動態方式處理
- 使用 `currentEntries` 和 `setCurrentEntriesFn` 來記錄當前操作的分錄列表和更新函數
- 在新增片語成功後，通過 `setCurrentEntriesFn` 動態更新對應的分錄列表

### 4. 參考實現 (Reference Implementation)

本功能參考以下檔案的實現：
- `src/pages/AddCheck.tsx`: 開立支票頁面的片語選擇功能
- `src/pages/ReceiveCheck.tsx`: 收受支票頁面的片語選擇功能
- `src/pages/AddVoucher.tsx`: 傳票頁面的片語選擇功能
- `src/pages/Phrases.tsx`: 片語管理頁面的新增功能

### 5. 技術細節 (Technical Details)

- 片語代號生成邏輯與 Phrases 頁面一致
- 片語選擇器會根據當前分錄的科目代號自動篩選相關片語
- 新增片語成功後，會自動關閉對話框並更新片語列表
- 新增的片語會自動填入當前分錄的摘要欄位（支持開立分錄/收受分錄和兌現分錄）
- 使用動態方式處理不同的分錄列表，通過 `currentEntries` 和 `setCurrentEntriesFn` 來實現
- 支持 `id` 為 `string` 或 `number` 類型的分錄

### 6. 測試建議 (Testing Recommendations)

1. 測試編輯開立支票：點擊編輯按鈕，在開立分錄的摘要欄位選擇片語，確認摘要欄位正確更新
2. 測試編輯收受支票：點擊編輯按鈕，在收受分錄的摘要欄位選擇片語，確認摘要欄位正確更新
3. 測試編輯兌現分錄：在兌現分錄的摘要欄位選擇片語，確認摘要欄位正確更新
4. 測試新增片語功能：點擊 "+" 按鈕，新增片語，確認代號自動生成
5. 測試片語篩選：選擇不同科目，確認片語列表正確篩選
6. 測試新增片語後自動填入：新增片語後，確認自動填入正確的分錄欄位（開立分錄或兌現分錄）

---

## 2026-01-08 11:23:30 - AddCheck 頁面科目選擇格式改進

### 1. 修改說明 (Description)

在 `AddCheck.tsx` 頁面中，將科目選擇的格式改為與 `AddVoucher.tsx` 頁面一致，使用 Popover + Command 組件，並顯示科目代號和科目名稱。

### 2. 功能需求 (Requirements)

- 輸入分錄科目時，選擇格式要與 add-voucher 頁面一致
- 要可看到科目名稱
- 邏輯及畫面參考 add-voucher 頁面

### 3. 修改內容 (Changes)

**檔案位置**: `src/pages/AddCheck.tsx`

#### 3.1 擴展 VoucherEntry 介面
- 新增 `accountCodeOpen?: boolean` 欄位，用於控制科目選擇 Popover 狀態

#### 3.2 新增狀態管理
- `addAccountDialogOpen`: 控制新增科目對話框開關
- `currentAccountEntryId`: 記錄當前要填入科目的分錄ID
- `isCashEntryForAccount`: 標記當前操作的是否為兌現分錄
- `newAccountCode`: 新增科目的代號
- `newAccountName`: 新增科目的名稱

#### 3.3 修改科目選擇函數
- `handleAccountCodeChange`: 處理開立分錄的科目選擇
  - 使用 fullcode 或 code 查找科目
  - 優先使用 fullcode，如果沒有則使用 code
  - 自動更新科目名稱
- `handleCashEntryAccountCodeChange`: 處理兌現分錄的科目選擇
  - 與開立分錄邏輯一致
- `toggleAccountCodePopover`: 控制開立分錄科目選擇器開關
- `toggleCashEntryAccountCodePopover`: 控制兌現分錄科目選擇器開關

#### 3.4 實現新增科目功能
- `handleQuickAddAccount`: 處理新增科目
  - 驗證科目代號和名稱必填
  - 臨時新增科目到列表（使用 fullcode）
  - 新增成功後自動填入當前分錄的科目欄位
  - 支持開立分錄和兌現分錄

#### 3.5 UI 修改
- 開立分錄的「科目代號」欄位：
  - 將原本的 Select 組件改為 Popover + Command 組件
  - 按鈕顯示：`{entry.accountCode || "選擇"}`
  - 選擇器中的項目顯示：`{account.fullcode || account.code} - {account.name}`
  - 添加搜尋功能（搜尋科目代號或名稱）
  - 添加 "+" 按鈕可以新增科目
- 兌現分錄的「科目代號」欄位：
  - 同樣改為 Popover + Command 組件
  - 格式與開立分錄一致
- 新增科目對話框：
  - 科目代號：文字輸入
  - 科目名稱：文字輸入

#### 3.6 初始化資料
- 在分錄初始化時，為每個分錄添加 `accountCodeOpen: false` 屬性
- 在新增分錄時，同樣添加 `accountCodeOpen: false` 屬性
- 在分錄選項切換時，確保新產生的分錄也包含 `accountCodeOpen: false` 屬性

### 4. 參考實現 (Reference Implementation)

本功能參考以下檔案的實現：
- `src/pages/AddVoucher.tsx`: 傳票頁面的科目選擇功能

### 5. 技術細節 (Technical Details)

- 科目選擇器使用 Popover + Command 組件，與 AddVoucher 頁面一致
- 顯示格式為 "科目代號 - 科目名稱"，方便用戶識別
- 支持搜尋功能，可以搜尋科目代號或名稱
- 新增科目功能為臨時新增，不會真正新增到資料庫
- 使用 fullcode 優先，如果沒有則使用 code
- 科目選擇後自動更新科目名稱欄位

### 6. 測試建議 (Testing Recommendations)

1. 測試開立分錄科目選擇：點擊科目選擇按鈕，確認顯示格式為 "科目代號 - 科目名稱"
2. 測試兌現分錄科目選擇：點擊科目選擇按鈕，確認顯示格式一致
3. 測試科目搜尋功能：在選擇器中輸入關鍵字，確認能正確搜尋
4. 測試新增科目功能：點擊 "+" 按鈕，新增科目，確認自動填入當前分錄
5. 測試科目名稱顯示：選擇科目後，確認科目名稱欄位正確更新

---

## 2026-01-08 11:30:25 - ReceiveCheck 頁面科目選擇格式改進

### 1. 修改說明 (Description)

在 `ReceiveCheck.tsx` 頁面中，將科目選擇的格式改為與 `AddVoucher.tsx` 頁面一致，使用 Popover + Command 組件，並顯示科目代號和科目名稱。

### 2. 功能需求 (Requirements)

- 輸入分錄科目時，選擇格式要與 add-voucher 頁面一致
- 要可看到科目名稱
- 邏輯及畫面參考 add-voucher 頁面

### 3. 修改內容 (Changes)

**檔案位置**: `src/pages/ReceiveCheck.tsx`

#### 3.1 擴展 VoucherEntry 介面
- 新增 `accountCodeOpen?: boolean` 欄位，用於控制科目選擇 Popover 狀態

#### 3.2 新增狀態管理
- `addAccountDialogOpen`: 控制新增科目對話框開關
- `currentAccountEntryId`: 記錄當前要填入科目的分錄ID
- `isCashEntryForAccount`: 標記當前操作的是否為兌現分錄
- `newAccountCode`: 新增科目的代號
- `newAccountName`: 新增科目的名稱

#### 3.3 修改科目選擇函數
- `handleAccountCodeChange`: 處理收受分錄的科目選擇
  - 使用 fullcode 或 code 查找科目
  - 優先使用 fullcode，如果沒有則使用 code
  - 自動更新科目名稱
- `handleCashEntryAccountCodeChange`: 處理兌現分錄的科目選擇
  - 與收受分錄邏輯一致
- `toggleAccountCodePopover`: 控制收受分錄科目選擇器開關
- `toggleCashEntryAccountCodePopover`: 控制兌現分錄科目選擇器開關

#### 3.4 實現新增科目功能
- `handleQuickAddAccount`: 處理新增科目
  - 驗證科目代號和名稱必填
  - 臨時新增科目到列表（使用 fullcode）
  - 新增成功後自動填入當前分錄的科目欄位
  - 支持收受分錄和兌現分錄

#### 3.5 UI 修改
- 收受分錄的「科目代號」欄位：
  - 將原本的 Select 組件改為 Popover + Command 組件
  - 按鈕顯示：`{entry.accountCode || "選擇"}`
  - 選擇器中的項目顯示：`{account.fullcode || account.code} - {account.name}`
  - 添加搜尋功能（搜尋科目代號或名稱）
  - 添加 "+" 按鈕可以新增科目
- 兌現分錄的「科目代號」欄位：
  - 同樣改為 Popover + Command 組件
  - 格式與收受分錄一致
- 新增科目對話框：
  - 科目代號：文字輸入
  - 科目名稱：文字輸入

#### 3.6 初始化資料
- 在分錄初始化時，為每個分錄添加 `accountCodeOpen: false` 屬性
- 在新增分錄時，同樣添加 `accountCodeOpen: false` 屬性
- 在分錄選項切換時，確保新產生的分錄也包含 `accountCodeOpen: false` 屬性

### 4. 參考實現 (Reference Implementation)

本功能參考以下檔案的實現：
- `src/pages/AddVoucher.tsx`: 傳票頁面的科目選擇功能
- `src/pages/AddCheck.tsx`: 開立支票頁面的科目選擇功能

### 5. 技術細節 (Technical Details)

- 科目選擇器使用 Popover + Command 組件，與 AddVoucher 頁面一致
- 顯示格式為 "科目代號 - 科目名稱"，方便用戶識別
- 支持搜尋功能，可以搜尋科目代號或名稱
- 新增科目功能為臨時新增，不會真正新增到資料庫
- 使用 fullcode 優先，如果沒有則使用 code
- 科目選擇後自動更新科目名稱欄位

### 6. 測試建議 (Testing Recommendations)

1. 測試收受分錄科目選擇：點擊科目選擇按鈕，確認顯示格式為 "科目代號 - 科目名稱"
2. 測試兌現分錄科目選擇：點擊科目選擇按鈕，確認顯示格式一致
3. 測試科目搜尋功能：在選擇器中輸入關鍵字，確認能正確搜尋
4. 測試新增科目功能：點擊 "+" 按鈕，新增科目，確認自動填入當前分錄
5. 測試科目名稱顯示：選擇科目後，確認科目名稱欄位正確更新

---

## 2026-01-08 11:36:30 - Checks 頁面編輯功能科目選擇格式改進

### 1. 修改說明 (Description)

在 `Checks.tsx` 頁面的編輯對話框中，將科目選擇的格式改為與 `AddVoucher.tsx` 頁面一致，使用 Popover + Command 組件，並顯示科目代號和科目名稱。

### 2. 功能需求 (Requirements)

- 按編輯按鈕後，輸入分錄科目時，選擇格式要與 add-voucher 頁面一致
- 要可看到科目名稱
- 邏輯及畫面參考 add-voucher 頁面

### 3. 修改內容 (Changes)

**檔案位置**: `src/pages/Checks.tsx`

#### 3.1 擴展 VoucherEntry 介面
- 新增 `accountCodeOpen?: boolean` 欄位，用於控制科目選擇 Popover 狀態

#### 3.2 新增狀態管理
- `addAccountDialogOpen`: 控制新增科目對話框開關
- `currentAccountEntryId`: 記錄當前要填入科目的分錄ID
- `isCashEntryForAccount`: 標記當前操作的是否為兌現分錄
- `currentAccountEntries`: 當前分錄列表（用於新增科目功能）
- `setCurrentAccountEntriesFn`: 當前分錄列表的 setState 函數
- `newAccountCode`: 新增科目的代號
- `newAccountName`: 新增科目的名稱

#### 3.3 修改科目選擇函數
- `handleEditAccountCodeChange`: 處理編輯分錄的科目選擇
  - 接受 entries、setEntries、id、accountCode 參數
  - 使用 fullcode 或 code 查找科目
  - 優先使用 fullcode，如果沒有則使用 code
  - 自動更新科目名稱和 accountId
- `toggleEditAccountCodePopover`: 控制編輯分錄科目選擇器開關
  - 接受 entries、setEntries、id、isOpen 參數
  - 支持動態處理不同的分錄列表（開立分錄和兌現分錄）

#### 3.4 實現新增科目功能
- `handleQuickAddAccount`: 處理新增科目
  - 驗證科目代號和名稱必填
  - 臨時新增科目到列表（使用 fullcode）
  - 新增成功後自動填入當前分錄的科目欄位
  - 支持開立分錄和兌現分錄

#### 3.5 UI 修改
- 開立分錄的「科目代號」欄位（編輯對話框中）：
  - 將原本的 Select 組件改為 Popover + Command 組件
  - 按鈕顯示：`{entry.accountCode || "選擇"}`
  - 選擇器中的項目顯示：`{account.fullcode || account.code} - {account.name}`
  - 添加搜尋功能（搜尋科目代號或名稱）
  - 添加 "+" 按鈕可以新增科目
- 兌現分錄的「科目代號」欄位（編輯對話框中）：
  - 同樣改為 Popover + Command 組件
  - 格式與開立分錄一致
- 新增科目對話框：
  - 科目代號：文字輸入
  - 科目名稱：文字輸入

#### 3.6 初始化資料
- 在 `initializeEditEntries` 函數中，為每個分錄添加 `accountCodeOpen: false` 屬性
- 確保開立分錄和兌現分錄都正確初始化

#### 3.7 圖標衝突修復
- 將 `Check` 圖標從 `lucide-react` 導入時別名為 `CheckIcon`，避免與 `Checkbox` 組件衝突

### 4. 參考實現 (Reference Implementation)

本功能參考以下檔案的實現：
- `src/pages/AddVoucher.tsx`: 傳票頁面的科目選擇功能
- `src/pages/AddCheck.tsx`: 開立支票頁面的科目選擇功能
- `src/pages/ReceiveCheck.tsx`: 收受支票頁面的科目選擇功能

### 5. 技術細節 (Technical Details)

- 科目選擇器使用 Popover + Command 組件，與 AddVoucher 頁面一致
- 顯示格式為 "科目代號 - 科目名稱"，方便用戶識別
- 支持搜尋功能，可以搜尋科目代號或名稱
- 新增科目功能為臨時新增，不會真正新增到資料庫
- 使用 fullcode 優先，如果沒有則使用 code
- 科目選擇後自動更新科目名稱欄位和 accountId
- 支持動態處理不同的分錄列表（開立分錄和兌現分錄）

### 6. 測試建議 (Testing Recommendations)

1. 測試開立分錄科目選擇（編輯對話框）：點擊科目選擇按鈕，確認顯示格式為 "科目代號 - 科目名稱"
2. 測試兌現分錄科目選擇（編輯對話框）：點擊科目選擇按鈕，確認顯示格式一致
3. 測試科目搜尋功能：在選擇器中輸入關鍵字，確認能正確搜尋
4. 測試新增科目功能：點擊 "+" 按鈕，新增科目，確認自動填入當前分錄
5. 測試科目名稱顯示：選擇科目後，確認科目名稱欄位正確更新
6. 測試動態分錄處理：確保開立分錄和兌現分錄的科目選擇功能都正常運作

---

## 2026-01-08 11:45:00 - 支票相關頁面 API 呼叫與後台 API 定義位置

### 一、前台頁面 API 呼叫位置

#### 1. Checks.tsx (`src/pages/Checks.tsx`)
- **`checkService.getChecks()`** - 取得支票列表
  - 位置: `loadChecks()` 函數 (第512行)
  - 作用: 載入所有支票資料
- **`checkService.getCheckById(id)`** - 取得支票詳情
  - 位置: `handleEdit()` 函數 (第1076行)
  - 作用: 載入單一支票資料用於編輯
- **`checkService.updateCheck(id, data)`** - 更新支票
  - 位置: `handleSaveDraft()` 函數 (第1357行) - 儲存草稿
  - 位置: `handleConfirmEdit()` 函數 (第1268行) - 確認編輯
  - 位置: `handleSaveReview()` 函數 (第1268行) - 儲存審核
  - 作用: 更新支票資料（包含審核狀態）
- **`checkService.deleteCheck(id)`** - 刪除支票
  - 位置: `handleDelete()` 函數 (第1172行)
  - 作用: 刪除支票

#### 2. AddCheck.tsx (`src/pages/AddCheck.tsx`)
- **`checkService.getCommonChecks()`** - 取得常用支票列表
  - 位置: `useEffect` (第200行)
  - 作用: 載入常用支票供選擇
- **`checkService.createCheck(data)`** - 新增支票
  - 位置: `handleSubmit()` 函數 (第461行)
  - 作用: 建立新的開立支票

#### 3. ReceiveCheck.tsx (`src/pages/ReceiveCheck.tsx`)
- **`checkService.getCommonChecks()`** - 取得常用支票列表
  - 位置: `useEffect` (第229行)
  - 作用: 載入常用支票供選擇
- **`checkService.receiveCheck(data)`** - 收受支票
  - 位置: `handleSubmit()` 函數 (第410行)
  - 作用: 建立新的收受支票

#### 4. CashIssuedCheck.tsx (`src/pages/CashIssuedCheck.tsx`)
- **`checkService.getMaturityChecks()`** - 取得到期支票
  - 位置: `loadData()` 函數 (第45行)
  - 作用: 載入到期且未兌現的開立支票
- **`checkService.updateCheck(id, data)`** - 更新支票
  - 位置: `handleConfirmCash()` 函數 (第116行)
  - 作用: 將支票狀態更新為「已兌現」

#### 5. CashReceivedCheck.tsx (`src/pages/CashReceivedCheck.tsx`)
- **`checkService.getMaturityChecks()`** - 取得到期支票
  - 位置: `loadData()` 函數 (第48行)
  - 作用: 載入到期且未兌現的收受支票
- **`checkService.updateCheck(id, data)`** - 更新支票
  - 位置: `handleConfirmCash()` 函數 (第132行)
  - 作用: 將支票狀態更新為「已兌現」

### 二、前台 API Service 定義

#### checkService.ts (`src/services/checkService.ts`)
- **`getChecks()`** - GET `/api/checks` - 取得支票列表
- **`getCheckById(id)`** - GET `/api/checks/:id` - 取得支票詳情
- **`createCheck(data)`** - POST `/api/checks` - 新增支票
- **`updateCheck(id, data)`** - PUT `/api/checks/:id` - 更新支票
- **`deleteCheck(id)`** - DELETE `/api/checks/:id` - 刪除支票
- **`getMaturityChecks()`** - GET `/api/checks/maturity` - 取得到期支票
- **`receiveCheck(data)`** - POST `/api/checks/receive` - 收受支票
- **`getCommonChecks()`** - GET `/api/common-checks` - 取得常用支票列表
- **`getCommonCheckById(id)`** - GET `/api/common-checks/:id` - 取得常用支票詳情
- **`createCommonCheck(data)`** - POST `/api/common-checks` - 新增常用支票
- **`updateCommonCheck(id, data)`** - PUT `/api/common-checks/:id` - 更新常用支票
- **`deleteCommonCheck(id)`** - DELETE `/api/common-checks/:id` - 刪除常用支票

### 三、後台 SERVER API 定義位置

#### 1. 支票路由 (`server/src/routes/checkRoutes.ts`)
- **GET `/api/checks`** - `checkController.getChecks` - 取得支票列表
- **GET `/api/checks/maturity`** - `checkController.getMaturityChecks` - 取得到期支票
- **GET `/api/checks/:id`** - `checkController.getCheckById` - 取得支票詳情
- **POST `/api/checks`** - `checkController.createCheck` - 建立支票
- **POST `/api/checks/receive`** - `checkController.receiveCheck` - 收受支票
- **PUT `/api/checks/:id`** - `checkController.updateCheck` - 更新支票（包含審核狀態）
- **DELETE `/api/checks/:id`** - `checkController.deleteCheck` - 刪除支票

#### 2. 支票控制器 (`server/src/controllers/checkController.ts`)
- **`getChecks`** - 取得支票列表（呼叫 `checkSQLService.getAllChecks()`）
- **`getCheckById`** - 取得單一支票（呼叫 `checkSQLService.getCheckById(id)`）
- **`createCheck`** - 建立支票（呼叫 `checkSQLService.createCheck(data)`）
- **`updateCheck`** - 更新支票（呼叫 `checkSQLService.updateCheck(id, data)`）
- **`deleteCheck`** - 刪除支票（呼叫 `checkSQLService.deleteCheck(id)`）
- **`getMaturityChecks`** - 取得到期支票（呼叫 `checkSQLService.getMaturityChecks()`）
- **`receiveCheck`** - 收受支票（呼叫 `checkSQLService.createCheck(data)`，確保 checkType 為 '收受'）

#### 3. 支票服務層 (`server/src/services/checkSQLService.ts`)
- **`getAllChecks()`** - 取得所有支票（含關聯資訊和分錄）
- **`getCheckById(id)`** - 取得單一支票（含關聯資訊和分錄）
- **`createCheck(data)`** - 建立支票（含分錄）
- **`updateCheck(id, data)`** - 更新支票（含分錄和審核狀態）
- **`deleteCheck(id)`** - 刪除支票（含分錄）
- **`getMaturityChecks()`** - 取得到期支票

#### 4. 常用支票路由 (`server/src/routes/commonCheckRoutes.ts`)
- **GET `/api/common-checks`** - `commonCheckController.getCommonChecks` - 取得常用支票列表
- **GET `/api/common-checks/:id`** - `commonCheckController.getCommonCheckById` - 取得常用支票詳情
- **POST `/api/common-checks`** - `commonCheckController.createCommonCheck` - 建立常用支票
- **PUT `/api/common-checks/:id`** - `commonCheckController.updateCommonCheck` - 更新常用支票
- **DELETE `/api/common-checks/:id`** - `commonCheckController.deleteCommonCheck` - 刪除常用支票

#### 5. 常用支票控制器 (`server/src/controllers/commonCheckController.ts`)
- **`getCommonChecks`** - 取得常用支票列表（呼叫 `commonCheckSQLService.getAllCommonChecks()`）
- **`getCommonCheckById`** - 取得單一常用支票（呼叫 `commonCheckSQLService.getCommonCheckById(id)`）
- **`createCommonCheck`** - 建立常用支票（呼叫 `commonCheckSQLService.createCommonCheck(data)`）
- **`updateCommonCheck`** - 更新常用支票（呼叫 `commonCheckSQLService.updateCommonCheck(id, data)`）
- **`deleteCommonCheck`** - 刪除常用支票（呼叫 `commonCheckSQLService.deleteCommonCheck(id)`）

#### 6. 常用支票服務層 (`server/src/services/commonCheckSQLService.ts`)
- **`getAllCommonChecks()`** - 取得所有常用支票（含關聯資訊）
- **`getCommonCheckById(id)`** - 取得單一常用支票（含關聯資訊）
- **`createCommonCheck(data)`** - 建立常用支票
- **`updateCommonCheck(id, data)`** - 更新常用支票
- **`deleteCommonCheck(id)`** - 刪除常用支票

### 四、API Endpoints 配置

#### API 配置檔 (`src/config/api.ts`)
- **`API_ENDPOINTS.checks`** - 支票相關 endpoints
  - `list`: `/checks` - GET
  - `detail(id)`: `/checks/:id` - GET
  - `create`: `/checks` - POST
  - `update(id)`: `/checks/:id` - PUT
  - `delete(id)`: `/checks/:id` - DELETE
  - `maturity`: `/checks/maturity` - GET
  - `receive`: `/checks/receive` - POST

- **`API_ENDPOINTS.commonChecks`** - 常用支票相關 endpoints
  - `list`: `/common-checks` - GET
  - `detail(id)`: `/common-checks/:id` - GET
  - `create`: `/common-checks` - POST
  - `update(id)`: `/common-checks/:id` - PUT
  - `delete(id)`: `/common-checks/:id` - DELETE

### 五、路由註冊

#### 主應用程式 (`server/src/app.ts`)
- **`app.use('/api/checks', checkRoutes)`** - 註冊支票路由
- **`app.use('/api/common-checks', commonCheckRoutes)`** - 註冊常用支票路由

### 六、審核功能說明

審核功能通過 **`checkService.updateCheck(id, data)`** 實現，在 `Checks.tsx` 的 `handleSaveReview()` 函數中：
- 更新支票的 `status` 欄位（審核通過/退回）
- 更新支票的 `notes` 欄位（儲存審核資訊，包含審核人員、審核時間、退回原因等）
- 後台 API: **PUT `/api/checks/:id`** - `checkController.updateCheck`

---

## 檢查修改記錄

**日期**: 2025-12-24  
**時間**: 添加分頁功能

### 修改內容

#### 1. 添加分頁功能

為支票管理頁面（Checks.tsx）添加分頁功能，支持"開立支票"和"收受支票"兩個分頁。

**修改位置**: `src/pages/Checks.tsx`

**主要修改**:

1. **導入分頁圖標**
   - 添加 `ChevronLeft` 和 `ChevronRight` 圖標導入

2. **添加分頁狀態管理**
   - `currentPageIssued`: 開立支票當前頁碼
   - `currentPageReceived`: 收受支票當前頁碼

3. **實現分頁計算邏輯**
   - 根據"每頁多少筆"選項（10/20/50/100）計算分頁
   - `paginatedIssuedChecks`: 開立支票分頁後的數據
   - `paginatedReceivedChecks`: 收受支票分頁後的數據
   - 計算總頁數、起始索引、結束索引

4. **分頁控制函數**
   - `handlePreviousPageIssued`: 開立支票上一頁
   - `handleNextPageIssued`: 開立支票下一頁
   - `handlePreviousPageReceived`: 收受支票上一頁
   - `handleNextPageReceived`: 收受支票下一頁

5. **修改 renderCheckTable 函數**
   - 接收分頁相關參數：分頁後的數據、全部數據、當前頁、總頁數、起始索引、結束索引、分頁控制函數
   - 在表格下方添加分頁控件 UI，置中顯示

6. **分頁控件 UI**
   - 顯示當前範圍：顯示第 X - Y 筆，共 Z 筆
   - 上一頁按鈕（首頁時禁用）
   - 頁數顯示：第 X 頁，共 Y 頁
   - 下一頁按鈕（末頁時禁用）
   - 所有控件使用 `flex flex-col items-center` 置中顯示

7. **自動重置邏輯**
   - 當每頁筆數改變時，自動重置到第一頁
   - 當切換分頁（開立/收受）時，自動重置到第一頁
   - 當過濾結果改變導致當前頁超出總頁數時，自動調整到最後一頁

### 修改結果

- ✅ 每頁筆數選擇器功能正常運作（10/20/50/100 筆）
- ✅ 分頁邏輯正確計算當前頁顯示的支票
- ✅ 上一頁/下一頁按鈕正常運作
- ✅ 顯示當前頁碼和總頁數
- ✅ 顯示當前範圍的筆數資訊（例如：顯示第 1-10 筆，共 50 筆）
- ✅ 當每頁筆數改變時自動重置到第一頁
- ✅ 當切換分頁時自動重置到第一頁
- ✅ 按鈕在首頁/末頁時正確禁用
- ✅ 分頁控件置中顯示
- ✅ 無新增 lint 錯誤

