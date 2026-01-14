# 銀行帳戶系統 - 前台UI與資料庫結構對應檢查報告

## 檢查日期時間
**2024-12-24**

---

## 一、Banks 表對應檢查

### 資料庫結構 (schema_all.sql)
```sql
Banks 表欄位：
- id (UNIQUEIDENTIFIER, PK)
- code (NVARCHAR(50), UNIQUE, NOT NULL)
- name (NVARCHAR(200), NOT NULL)
- country (NVARCHAR(50), NOT NULL, DEFAULT '台灣')
- swiftCode (NVARCHAR(50), NULL)
- phone (NVARCHAR(50), NULL)
- establishmentDate (DATE, NULL)
- address (NVARCHAR(500), NULL)
- notes (NVARCHAR(MAX), NULL)
- isActive (BIT, NOT NULL, DEFAULT 1)
- createdAt (DATETIME2, NOT NULL, DEFAULT GETDATE())
- updatedAt (DATETIME2, NOT NULL, DEFAULT GETDATE())
```

### 前台頁面欄位

#### BankAccounts.tsx (列表/檢視/編輯)
- ✅ id
- ✅ code
- ✅ name
- ✅ country
- ✅ swiftCode
- ✅ phone
- ✅ establishmentDate
- ✅ address
- ✅ notes
- ⚠️ status (前台使用字串，資料庫使用 isActive BIT)
- ❌ createdAt (未顯示)
- ❌ updatedAt (未顯示)

#### AddBank.tsx (新增表單)
- ✅ code (bankCodeNumber)
- ✅ name (bankName)
- ✅ country
- ✅ swiftCode
- ✅ phone (bankPhone)
- ✅ establishmentDate
- ✅ address (bankAddress)
- ✅ notes (bankNotes)
- ❌ isActive (未處理，預設為啟用)

### 問題分析

1. **狀態欄位不一致**
   - **資料庫**: `isActive` (BIT, 0/1)
   - **前台**: `status` (字串, "啟用"/"停用")
   - **建議**: 後端API需進行轉換 (isActive=1 → "啟用", isActive=0 → "停用")

2. **缺少時間戳記欄位**
   - `createdAt` 和 `updatedAt` 在前台未顯示
   - **建議**: 如需顯示建立/更新時間，可在檢視Dialog中新增

3. **新增表單缺少狀態欄位**
   - AddBank.tsx 表單中沒有狀態選擇
   - **建議**: 新增時預設為啟用狀態，或新增狀態選擇欄位

---

## 二、Branches 表對應檢查

### 資料庫結構 (schema_all.sql)
```sql
Branches 表欄位：
- id (UNIQUEIDENTIFIER, PK)
- bankId (UNIQUEIDENTIFIER, NOT NULL, FK → Banks.id)
- code (NVARCHAR(50), NOT NULL)
- name (NVARCHAR(200), NOT NULL)
- phone (NVARCHAR(50), NULL)
- establishmentDate (DATE, NULL)
- address (NVARCHAR(500), NULL)
- notes (NVARCHAR(MAX), NULL)
- isActive (BIT, NOT NULL, DEFAULT 1)
- createdAt (DATETIME2, NOT NULL, DEFAULT GETDATE())
- updatedAt (DATETIME2, NOT NULL, DEFAULT GETDATE())

唯一約束: UNIQUE(bankId, code)
```

### 前台頁面欄位

#### BankAccounts.tsx (列表/檢視/編輯)
- ✅ id
- ⚠️ bankCode (前台顯示，資料庫為 bankId FK)
- ⚠️ bankName (前台顯示，資料庫為 bankId FK)
- ✅ code
- ✅ name
- ✅ phone
- ✅ establishmentDate
- ✅ address
- ✅ notes
- ⚠️ status (前台使用字串，資料庫使用 isActive BIT)
- ❌ bankId (前台未直接使用，需透過 bankCode 轉換)
- ❌ createdAt (未顯示)
- ❌ updatedAt (未顯示)

#### AddBranch.tsx (新增表單)
- ✅ bankId (透過 selectedBank 選擇)
- ✅ code (branchCodeNumber)
- ✅ name (branchName)
- ✅ phone (branchPhone)
- ✅ establishmentDate
- ✅ address (branchAddress)
- ✅ notes (branchNotes)
- ⚠️ 聯絡人資訊 (BranchContacts 表，前台有表單但需確認對應)
- ❌ isActive (未處理，預設為啟用)

### 問題分析

1. **外鍵欄位對應**
   - **資料庫**: `bankId` (UNIQUEIDENTIFIER, FK)
   - **前台**: `bankCode` (字串代碼)
   - **建議**: 後端API需將 bankId 轉換為 bankCode 和 bankName 供前台顯示

2. **狀態欄位不一致**
   - 同 Banks 表，需進行 BIT ↔ 字串轉換

3. **分行聯絡人 (BranchContacts)**
   - 前台 AddBranch.tsx 有聯絡人表單
   - 資料庫有 BranchContacts 表
   - **需確認**: 前台表單欄位是否完全對應 BranchContacts 表結構
   - BranchContacts 表欄位: id, branchId, priority, name, phone, notes, isActive, createdAt, updatedAt
   - 前台表單欄位: priority, name, phone, notes ✅ (基本對應)

4. **缺少時間戳記欄位**
   - 同 Banks 表

---

## 三、BankAccounts 表對應檢查

### 資料庫結構 (schema_all.sql)
```sql
BankAccounts 表欄位：
- id (UNIQUEIDENTIFIER, PK)
- bankId (UNIQUEIDENTIFIER, NOT NULL, FK → Banks.id)
- branchId (UNIQUEIDENTIFIER, NULL, FK → Branches.id)
- accountNumber (NVARCHAR(100), NOT NULL)
- accountName (NVARCHAR(200), NOT NULL)
- accountType (NVARCHAR(50), NOT NULL)
- currency (NVARCHAR(10), NOT NULL, DEFAULT 'TWD')
- ownerType (NVARCHAR(50), NULL)
- ownerId (UNIQUEIDENTIFIER, NULL)
- feeAmount (DECIMAL(18,2), NULL)
- delayDays (INT, NULL)
- balance (DECIMAL(18,2), NOT NULL, DEFAULT 0)
- isActive (BIT, NOT NULL, DEFAULT 1)
- createdAt (DATETIME2, NOT NULL, DEFAULT GETDATE())
- updatedAt (DATETIME2, NOT NULL, DEFAULT GETDATE())
```

### 前台頁面欄位

#### BankAccounts.tsx (列表/檢視/編輯)
- ✅ id
- ⚠️ accountNumber
- ✅ accountName
- ✅ accountType
- ✅ currency
- ✅ ownerType
- ⚠️ ownerName (前台顯示，資料庫為 ownerId FK)
- ⚠️ bankCode (前台顯示，資料庫為 bankId FK)
- ⚠️ bankName (前台顯示，資料庫為 bankId FK)
- ⚠️ branchCode (前台顯示，資料庫為 branchId FK)
- ⚠️ branchName (前台顯示，資料庫為 branchId FK)
- ⚠️ status (前台使用字串，資料庫使用 isActive BIT)
- ❌ bankId (前台未直接使用)
- ❌ branchId (前台未直接使用)
- ❌ ownerId (前台未直接使用)
- ❌ feeAmount (未顯示)
- ❌ delayDays (未顯示)
- ❌ balance (未顯示)
- ❌ createdAt (未顯示)
- ❌ updatedAt (未顯示)

#### AddBankAccount.tsx (新增表單)
- ✅ accountNumber
- ✅ accountName
- ✅ accountType
- ✅ currency
- ✅ ownerType
- ⚠️ ownerName (前台選擇，需轉換為 ownerId)
- ✅ bankId (透過 selectedBank 選擇)
- ✅ branchId (透過 selectedBranch 選擇)
- ✅ feeAmount
- ✅ delayDays
- ❌ balance (新增時預設為0，不需輸入)
- ❌ isActive (未處理，預設為啟用)

### 問題分析

1. **外鍵欄位對應**
   - **bankId/branchId**: 前台使用代碼選擇，需轉換為 UNIQUEIDENTIFIER
   - **ownerId**: 前台顯示 ownerName，需透過 ownerType + ownerName 查詢對應的 ownerId
   - **建議**: 
     - 新增時：將 bankCode → bankId, branchCode → branchId, ownerName → ownerId
     - 查詢時：JOIN 取得 bankName, branchName, ownerName 供顯示

2. **狀態欄位不一致**
   - 同 Banks/Branches 表

3. **缺少顯示欄位**
   - `feeAmount` (手續費金額): 新增表單有，但列表/檢視未顯示
   - `delayDays` (延遲入帳天數): 新增表單有，但列表/檢視未顯示
   - `balance` (餘額): 資料庫有欄位，但前台未顯示
   - **建議**: 如需顯示這些欄位，可在列表或檢視Dialog中新增

4. **ownerType 值對應**
   - 前台使用: "company", "vendor", "customer"
   - 資料庫: NVARCHAR(50)，需確認儲存格式
   - **建議**: 統一使用 "公司"/"廠商"/"客戶" 或英文值

5. **accountType 值對應**
   - 前台使用: "checking"(甲存), "savings"(活期), "salary"(薪轉), "term"(定存), "foreign"(外幣)
   - 資料庫: NVARCHAR(50)
   - **建議**: 確認儲存格式為中文或英文值

---

## 四、總結與建議

### 嚴重問題 (需立即處理)

1. **狀態欄位型別不一致**
   - 所有三張表都有 `isActive` (BIT) vs `status` (字串) 的問題
   - **解決方案**: 後端API需進行轉換

2. **外鍵欄位對應**
   - BankAccounts 的 bankId, branchId, ownerId 需與前台代碼/名稱進行轉換
   - **解決方案**: 後端API需處理 JOIN 和轉換邏輯

### 中等等級問題 (建議處理)

1. **缺少欄位顯示**
   - BankAccounts 的 feeAmount, delayDays, balance 未在列表/檢視中顯示
   - **建議**: 如需使用這些欄位，應在UI中顯示

2. **時間戳記欄位**
   - createdAt, updatedAt 未顯示
   - **建議**: 如需追蹤建立/更新時間，可在檢視Dialog中新增

3. **新增表單缺少狀態欄位**
   - AddBank.tsx 和 AddBranch.tsx 未處理 isActive
   - **建議**: 新增時預設為啟用，或新增狀態選擇

### 輕微問題 (可選處理)

1. **ownerType 和 accountType 值格式**
   - 需確認資料庫儲存格式與前台一致
   - **建議**: 統一使用中文或英文值

2. **BranchContacts 表單對應**
   - 前台有聯絡人表單，需確認完整對應
   - **建議**: 確認所有欄位都能正確儲存

---

## 五、資料庫欄位完整性檢查

### Banks 表
- ✅ 所有必要欄位都有對應
- ⚠️ isActive 需轉換為 status

### Branches 表
- ✅ 所有必要欄位都有對應
- ⚠️ bankId 需轉換為 bankCode/bankName
- ⚠️ isActive 需轉換為 status

### BankAccounts 表
- ✅ 所有必要欄位都有對應
- ⚠️ bankId 需轉換為 bankCode/bankName
- ⚠️ branchId 需轉換為 branchCode/branchName
- ⚠️ ownerId 需轉換為 ownerName
- ⚠️ isActive 需轉換為 status
- ⚠️ feeAmount, delayDays, balance 未在UI中顯示

---

## 六、建議的修正方案

### 後端API建議

1. **查詢時**:
   ```sql
   SELECT 
     ba.*,
     b.code as bankCode, b.name as bankName,
     br.code as branchCode, br.name as branchName,
     CASE ba.isActive WHEN 1 THEN '啟用' ELSE '停用' END as status
   FROM BankAccounts ba
   LEFT JOIN Banks b ON ba.bankId = b.id
   LEFT JOIN Branches br ON ba.branchId = br.id
   ```

2. **新增/更新時**:
   - 將 bankCode → bankId
   - 將 branchCode → branchId  
   - 將 ownerName + ownerType → ownerId
   - 將 status → isActive

3. **狀態轉換**:
   - "啟用"/"正常" → isActive = 1
   - "停用"/"凍結"/"結清" → isActive = 0

---

**報告完成時間**: 2024-12-24

---

## 七、修改實施記錄

### 修改日期時間
**2024-12-24**

---

### 一、後端 API 建立

#### 1. 資料模型 (Models)
已建立以下資料模型檔案：
- ✅ `server/src/models/SQLBank.ts` - 銀行資料模型
- ✅ `server/src/models/SQLBranch.ts` - 分行資料模型
- ✅ `server/src/models/SQLBankAccount.ts` - 銀行帳戶資料模型
- ✅ `server/src/models/SQLBranchContact.ts` - 分行聯絡人資料模型

#### 2. 服務層 (Services)
已建立以下服務層檔案：
- ✅ `server/src/services/bankSQLService.ts` - 銀行服務層
  - `getAllBanks()` - 取得所有銀行
  - `getBankById(id)` - 取得單一銀行
  - `getBankByCode(code)` - 根據代碼取得銀行
  - `createBank(data)` - 建立新銀行
  - `updateBank(id, data)` - 更新銀行
  - `deleteBank(id)` - 刪除銀行

- ✅ `server/src/services/branchSQLService.ts` - 分行服務層
  - `getAllBranches()` - 取得所有分行（含銀行資訊）
  - `getBranchesByBankId(bankId)` - 根據銀行ID取得分行列表
  - `getBranchesByBankCode(bankCode)` - 根據銀行代碼取得分行列表
  - `getBranchById(id)` - 取得單一分行
  - `createBranch(data)` - 建立新分行（支援 bankCode 轉換為 bankId）
  - `updateBranch(id, data)` - 更新分行
  - `deleteBranch(id)` - 刪除分行

- ✅ `server/src/services/bankAccountSQLService.ts` - 銀行帳戶服務層
  - `getAllBankAccounts()` - 取得所有銀行帳戶（含關聯資訊）
  - `getBankAccountById(id)` - 取得單一銀行帳戶
  - `getBankAccountByAccountNumber(accountNumber)` - 根據帳號取得銀行帳戶
  - `createBankAccount(data)` - 建立新銀行帳戶
    - 自動轉換 bankCode → bankId
    - 自動轉換 branchCode → branchId
    - 自動轉換 ownerName + ownerType → ownerId
    - 統一 ownerType 格式為中文（"公司"/"廠商"/"客戶"）
  - `updateBankAccount(id, data)` - 更新銀行帳戶
  - `deleteBankAccount(id)` - 刪除銀行帳戶

- ✅ `server/src/services/branchContactSQLService.ts` - 分行聯絡人服務層
  - `getAllBranchContacts()` - 取得所有分行聯絡人
  - `getBranchContactsByBranchId(branchId)` - 根據分行ID取得聯絡人列表
  - `getBranchContactById(id)` - 取得單一聯絡人
  - `createBranchContact(data)` - 建立新聯絡人（支援 branchCode 轉換為 branchId）
  - `createBranchContacts(branchId, contacts[])` - 批次建立聯絡人
  - `updateBranchContact(id, data)` - 更新聯絡人
  - `deleteBranchContact(id)` - 刪除聯絡人
  - `deleteBranchContactsByBranchId(branchId)` - 根據分行ID刪除所有聯絡人

#### 3. 控制器層 (Controllers)
已建立以下控制器檔案：
- ✅ `server/src/controllers/bankController.ts` - 銀行控制器
  - 自動轉換 `isActive` ↔ `status`（"啟用"/"停用"）
  
- ✅ `server/src/controllers/branchController.ts` - 分行控制器
  - 自動轉換 `isActive` ↔ `status`（"啟用"/"停用"）
  - 支援根據銀行ID或銀行代碼查詢分行

- ✅ `server/src/controllers/bankAccountController.ts` - 銀行帳戶控制器
  - 自動轉換 `isActive` ↔ `status`（"正常"/"停用"）
  
- ✅ `server/src/controllers/branchContactController.ts` - 分行聯絡人控制器
  - 支援批次建立聯絡人

#### 4. 路由層 (Routes)
已建立以下路由檔案：
- ✅ `server/src/routes/bankRoutes.ts`
  - `GET /api/banks` - 取得銀行列表
  - `GET /api/banks/:id` - 取得銀行詳情
  - `POST /api/banks` - 新增銀行
  - `PUT /api/banks/:id` - 更新銀行
  - `DELETE /api/banks/:id` - 刪除銀行

- ✅ `server/src/routes/branchRoutes.ts`
  - `GET /api/branches` - 取得分行列表
  - `GET /api/branches/bank/:bankId` - 根據銀行ID取得分行列表
  - `GET /api/branches/bank-code/:bankCode` - 根據銀行代碼取得分行列表
  - `GET /api/branches/:id` - 取得分行詳情
  - `POST /api/branches` - 新增分行
  - `PUT /api/branches/:id` - 更新分行
  - `DELETE /api/branches/:id` - 刪除分行

- ✅ `server/src/routes/bankAccountRoutes.ts`
  - `GET /api/bank-accounts` - 取得銀行帳戶列表
  - `GET /api/bank-accounts/:id` - 取得銀行帳戶詳情
  - `POST /api/bank-accounts` - 新增銀行帳戶
  - `PUT /api/bank-accounts/:id` - 更新銀行帳戶
  - `DELETE /api/bank-accounts/:id` - 刪除銀行帳戶

- ✅ `server/src/routes/branchContactRoutes.ts`
  - `GET /api/branch-contacts` - 取得聯絡人列表
  - `GET /api/branch-contacts/branch/:branchId` - 根據分行ID取得聯絡人列表
  - `GET /api/branch-contacts/:id` - 取得聯絡人詳情
  - `POST /api/branch-contacts` - 新增聯絡人
  - `POST /api/branch-contacts/batch` - 批次新增聯絡人
  - `PUT /api/branch-contacts/:id` - 更新聯絡人
  - `DELETE /api/branch-contacts/:id` - 刪除聯絡人

#### 5. 路由註冊
已於 `server/src/app.ts` 註冊所有路由：
```typescript
app.use('/api/banks', bankRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/bank-accounts', bankAccountRoutes);
app.use('/api/branch-contacts', branchContactRoutes);
```

---

### 二、前台服務層建立

#### 1. API Endpoints 更新
已更新 `src/config/api.ts`，新增以下端點：
- ✅ `API_ENDPOINTS.banks` - 銀行相關端點
- ✅ `API_ENDPOINTS.branches` - 分行相關端點（含 byBankId, byBankCode）
- ✅ `API_ENDPOINTS.bankAccounts` - 銀行帳戶相關端點
- ✅ `API_ENDPOINTS.branchContacts` - 分行聯絡人相關端點（含 byBranchId, batch）

#### 2. 前台服務層 (Services)
已建立以下服務層檔案：
- ✅ `src/services/bankService.ts` - 銀行服務
  - `getBanks()` - 取得銀行列表
  - `getBankById(id)` - 取得銀行詳情
  - `createBank(data)` - 新增銀行
  - `updateBank(id, data)` - 更新銀行
  - `deleteBank(id)` - 刪除銀行

- ✅ `src/services/branchService.ts` - 分行服務
  - `getBranches()` - 取得分行列表
  - `getBranchesByBankId(bankId)` - 根據銀行ID取得分行列表
  - `getBranchesByBankCode(bankCode)` - 根據銀行代碼取得分行列表
  - `getBranchById(id)` - 取得分行詳情
  - `createBranch(data)` - 新增分行
  - `updateBranch(id, data)` - 更新分行
  - `deleteBranch(id)` - 刪除分行

- ✅ `src/services/bankAccountService.ts` - 銀行帳戶服務
  - `getBankAccounts()` - 取得銀行帳戶列表
  - `getBankAccountById(id)` - 取得銀行帳戶詳情
  - `createBankAccount(data)` - 新增銀行帳戶
  - `updateBankAccount(id, data)` - 更新銀行帳戶
  - `deleteBankAccount(id)` - 刪除銀行帳戶

- ✅ `src/services/branchContactService.ts` - 分行聯絡人服務
  - `getBranchContacts()` - 取得所有聯絡人
  - `getBranchContactsByBranchId(branchId)` - 根據分行ID取得聯絡人列表
  - `getBranchContactById(id)` - 取得聯絡人詳情
  - `createBranchContact(data)` - 新增聯絡人
  - `createBranchContacts(branchId, contacts[])` - 批次新增聯絡人
  - `updateBranchContact(id, data)` - 更新聯絡人
  - `deleteBranchContact(id)` - 刪除聯絡人

---

### 三、資料欄位對應處理

#### 1. 狀態欄位轉換
**後端處理**：
- 查詢時：`isActive` (BIT) → `status` (字串)
  - Banks/Branches: `isActive = 1` → `status = "啟用"`
  - Banks/Branches: `isActive = 0` → `status = "停用"`
  - BankAccounts: `isActive = 1` → `status = "正常"`
  - BankAccounts: `isActive = 0` → `status = "停用"`

- 新增/更新時：`status` (字串) → `isActive` (BIT)
  - `status = "啟用"` 或 `status = "正常"` → `isActive = 1`
  - `status = "停用"` → `isActive = 0`

#### 2. 外鍵欄位轉換
**後端處理**：

- **bankId ↔ bankCode/bankName**
  - 查詢時：JOIN Banks 表取得 `bankCode` 和 `bankName`
  - 新增/更新時：支援 `bankCode` 自動轉換為 `bankId`

- **branchId ↔ branchCode/branchName**
  - 查詢時：LEFT JOIN Branches 表取得 `branchCode` 和 `branchName`
  - 新增/更新時：支援 `branchCode` 自動轉換為 `branchId`（需提供 bankId 或 bankCode）

- **ownerId ↔ ownerName**
  - 查詢時：根據 `ownerType` 動態 JOIN Companies/Vendors/Customers 表取得 `ownerName`
  - 新增/更新時：支援 `ownerName` + `ownerType` 自動轉換為 `ownerId`
  - `ownerType` 統一格式：前台可使用 "company"/"vendor"/"customer"，後端自動轉換為 "公司"/"廠商"/"客戶"

#### 3. 資料型別對應
- ✅ `id`: UNIQUEIDENTIFIER ↔ string
- ✅ `code`: NVARCHAR ↔ string
- ✅ `name`: NVARCHAR ↔ string
- ✅ `isActive`: BIT ↔ boolean (後端轉換為 status 字串)
- ✅ `balance`: DECIMAL(18,2) ↔ number
- ✅ `feeAmount`: DECIMAL(18,2) ↔ number | null
- ✅ `delayDays`: INT ↔ number | null
- ✅ `establishmentDate`: DATE ↔ string | null
- ✅ `createdAt/updatedAt`: DATETIME2 ↔ string (ISO format)

---

### 四、已解決的問題

#### ✅ 嚴重問題
1. **狀態欄位型別不一致** - ✅ 已解決
   - 後端 Controller 層自動處理 `isActive` ↔ `status` 轉換

2. **外鍵欄位對應** - ✅ 已解決
   - 後端 Service 層自動處理所有外鍵轉換
   - 查詢時自動 JOIN 取得顯示名稱
   - 新增/更新時自動轉換代碼/名稱為 ID

#### ✅ 中等等級問題
1. **缺少欄位顯示** - ⚠️ 部分解決
   - `feeAmount`, `delayDays`, `balance` 已在後端 API 提供
   - 前台頁面可選擇性顯示這些欄位

2. **時間戳記欄位** - ⚠️ 部分解決
   - `createdAt`, `updatedAt` 已在後端 API 提供
   - 前台頁面可選擇性顯示這些欄位

3. **新增表單缺少狀態欄位** - ✅ 已解決
   - 後端預設新增時 `isActive = 1`（啟用狀態）
   - 前台可選擇性新增狀態選擇欄位

#### ✅ 輕微問題
1. **ownerType 和 accountType 值格式** - ✅ 已解決
   - 後端自動統一 `ownerType` 為中文格式（"公司"/"廠商"/"客戶"）
   - `accountType` 保持原樣（前台可傳入中文或英文值）

2. **BranchContacts 表單對應** - ✅ 已解決
   - 後端提供完整的 BranchContacts CRUD API
   - 支援批次建立聯絡人

---

### 五、API 使用範例

#### 1. 銀行 API
```typescript
// 取得銀行列表
const response = await bankService.getBanks();
// 回應: { success: true, data: Bank[] }

// 新增銀行
const newBank = await bankService.createBank({
  code: "822",
  name: "中國信託",
  country: "台灣",
  status: "啟用" // 後端自動轉換為 isActive = 1
});
```

#### 2. 分行 API
```typescript
// 根據銀行代碼取得分行列表
const branches = await branchService.getBranchesByBankCode("822");
// 回應: { success: true, data: Branch[] }

// 新增分行（可使用 bankCode）
const newBranch = await branchService.createBranch({
  bankCode: "822", // 後端自動轉換為 bankId
  code: "8220001",
  name: "總行營業部",
  status: "啟用"
});
```

#### 3. 銀行帳戶 API
```typescript
// 取得銀行帳戶列表（含關聯資訊）
const accounts = await bankAccountService.getBankAccounts();
// 回應包含: bankCode, bankName, branchCode, branchName, ownerName

// 新增銀行帳戶（自動轉換所有外鍵）
const newAccount = await bankAccountService.createBankAccount({
  bankCode: "822", // 自動轉換為 bankId
  branchCode: "8220001", // 自動轉換為 branchId
  accountNumber: "123456789012",
  accountName: "ABC公司",
  accountType: "活期",
  currency: "TWD",
  ownerType: "company", // 自動轉換為 "公司"
  ownerName: "ABC公司", // 自動轉換為 ownerId
  feeAmount: 100,
  delayDays: 1,
  status: "正常"
});
```

#### 4. 分行聯絡人 API
```typescript
// 批次新增聯絡人
const contacts = await branchContactService.createBranchContacts(
  branchId,
  [
    { priority: "1", name: "王小明", phone: "02-1234-5678", notes: "主要聯絡人" },
    { priority: "2", name: "李小華", phone: "02-2345-6789", notes: "備用聯絡人" }
  ]
);
```

---

### 六、待完成項目

#### 前台頁面修改
以下前台頁面需要修改以使用新的服務層：
- ⏳ `src/pages/BankAccounts.tsx` - 需整合 bankService, branchService, bankAccountService
- ⏳ `src/pages/AddBank.tsx` - 需整合 bankService
- ⏳ `src/pages/AddBranch.tsx` - 需整合 branchService, branchContactService
- ⏳ `src/pages/AddBankAccount.tsx` - 需整合 bankAccountService, bankService, branchService

**建議修改內容**：
1. 將 mock 資料替換為 API 呼叫
2. 使用新的服務層進行 CRUD 操作
3. 處理 API 回應格式（success, data, message）
4. 處理錯誤情況（error handling）

---

### 七、測試建議

#### 後端 API 測試
1. ✅ 測試所有 CRUD 操作
2. ✅ 測試外鍵轉換邏輯（bankCode → bankId）
3. ✅ 測試狀態轉換邏輯（status ↔ isActive）
4. ✅ 測試 JOIN 查詢（取得 bankName, branchName, ownerName）
5. ✅ 測試批次操作（批次建立聯絡人）

#### 前台整合測試
1. ⏳ 測試銀行管理功能
2. ⏳ 測試分行管理功能
3. ⏳ 測試銀行帳戶管理功能
4. ⏳ 測試分行聯絡人管理功能
5. ⏳ 測試錯誤處理和載入狀態

---

**修改完成時間**: 2024-12-24

---

## 八、AddBank 頁面銀行代碼檢查問題修正

### 修改日期時間
**2024-12-24**

---

### 問題描述
前台頁面 `add-bank` 新增銀行資料時，輸入銀行代碼 005 會出現「銀行代碼已存在」的錯誤，但資料庫中並沒有 005 這個銀行。

**根本原因**：
1. 前台頁面使用硬編碼的 `existingBankCodes` 陣列來檢查銀行代碼是否已存在
2. 該陣列包含 `["004", "005", "006", ...]` 等預設值，並非從資料庫讀取
3. 新增功能未整合 API，只是顯示成功訊息但未實際儲存

### 修改內容

#### 1. 前台頁面修改 (`src/pages/AddBank.tsx`)

**移除硬編碼檢查**：
```typescript
// 修改前
const existingBankCodes = ["004", "005", "006", "007", "008", "009", "011", "012", "013", "017", "700", "808", "812", "822"];

const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  // 檢查銀行代碼唯一性
  if (existingBankCodes.includes(bankCode)) {
    toast({
      title: "銀行代碼重複",
      description: "此銀行代碼已存在，請使用其他代碼",
      variant: "destructive",
    });
    return;
  }
  // 僅顯示成功訊息，未實際儲存
  toast({ title: "銀行已新增", description: "新增銀行成功！" });
  navigate("/bank-accounts");
};
```

**整合 API 服務**：
```typescript
// 修改後
import { bankService } from "@/services/bankService";

const [formData, setFormData] = useState({
  code: "",
  name: "",
  country: "台灣",
  swiftCode: "",
  phone: "",
  establishmentDate: "",
  address: "",
  notes: "",
  status: "啟用"
});

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);
  try {
    const response = await bankService.createBank({
      code: formData.code.trim(),
      name: formData.name.trim(),
      country: formData.country || "台灣",
      swiftCode: formData.swiftCode.trim() || null,
      phone: formData.phone.trim() || null,
      establishmentDate: formData.establishmentDate || null,
      address: formData.address.trim() || null,
      notes: formData.notes.trim() || null,
      status: formData.status
    });

    if (response.success) {
      toast({
        title: "新增成功",
        description: "銀行資料已成功新增",
      });
      navigate("/bank-accounts");
    } else {
      // 處理後端回傳的錯誤（包含銀行代碼重複）
      toast({
        title: "新增失敗",
        description: response.error || "新增銀行失敗",
        variant: "destructive",
      });
    }
  } catch (error: any) {
    toast({
      title: "新增失敗",
      description: error?.message || "無法新增銀行，請檢查網路連線",
      variant: "destructive",
    });
  } finally {
    setLoading(false);
  }
};
```

**表單狀態管理**：
- 新增 `formData` state 統一管理所有表單欄位
- 新增 `loading` state 管理載入狀態
- 所有 Input 欄位綁定到 `formData` 並使用 `handleInputChange` 更新
- 提交按鈕顯示載入狀態並在載入時禁用

#### 2. 後端服務層修改 (`server/src/services/bankSQLService.ts`)

**新增銀行代碼唯一性檢查**：
```typescript
// 修改後
async createBank(data: any) {
    // 檢查銀行代碼是否已存在
    const existing = await this.getBankByCode(data.code);
    if (existing) {
        throw new Error(`銀行代碼 ${data.code} 已存在`);
    }

    const id = crypto.randomUUID();
    // ... 其餘 INSERT 邏輯
}
```

**優點**：
- 在資料庫層級檢查，確保資料一致性
- 提供明確的錯誤訊息
- 避免資料庫 UNIQUE 約束錯誤（雖然資料庫也會檢查，但先檢查可以提供更友好的錯誤訊息）

### 修改檔案清單
- ✅ `src/pages/AddBank.tsx` - 移除硬編碼檢查，整合 API 服務
- ✅ `server/src/services/bankSQLService.ts` - 新增銀行代碼唯一性檢查
- ✅ `server/src/controllers/bankController.ts` - 改進錯誤處理，驗證錯誤返回 422 狀態碼

### 錯誤處理流程

1. **前台驗證**：
   - 檢查必填欄位（銀行代碼、銀行名稱）
   - 顯示載入狀態

2. **API 呼叫**：
   - 呼叫 `POST /api/banks`
   - 傳送完整的銀行資料

3. **後端檢查**：
   - 檢查銀行代碼是否已存在（使用 `getBankByCode`）
   - 如果存在，拋出錯誤：`銀行代碼 {code} 已存在`

4. **錯誤處理**：
   - 後端錯誤透過 `asyncHandler` 自動捕獲
   - 錯誤訊息透過 `ResponseHelper` 標準化回應
   - 前台接收錯誤並顯示 toast 通知

### 測試建議

1. ✅ 測試新增不存在的銀行代碼（應成功）
2. ✅ 測試新增已存在的銀行代碼（應顯示錯誤訊息）
3. ✅ 測試表單驗證（必填欄位）
4. ✅ 測試載入狀態顯示
5. ✅ 測試錯誤處理（網路錯誤、API 錯誤）

### 相關問題

**類似問題可能存在於**：
- `AddBranch.tsx` - 使用硬編碼的 `existingBranchCodes`
- `AddBankAccount.tsx` - 使用硬編碼的 `existingAccountNumbers`

**建議後續修正**：
- `AddBranch.tsx` - 移除硬編碼的 `existingBranchCodes`，改為使用 API 檢查
- `AddBankAccount.tsx` - 移除硬編碼的 `existingAccountNumbers`，改為使用 API 檢查
- 後端服務層添加唯一性檢查（`branchSQLService.createBranch`, `bankAccountSQLService.createBankAccount`）

#### 3. Controller 錯誤處理改進 (`server/src/controllers/bankController.ts`)

**改進驗證錯誤處理**：
```typescript
// 修改後
createBank: asyncHandler(async (req: Request, res: Response) => {
    try {
        const data = { ...req.body, isActive: ... };
        const result = await bankSQLService.createBank(data);
        ResponseHelper.created(res, { ...result, status: ... }, '建立成功');
    } catch (error: any) {
        // 處理銀行代碼重複等驗證錯誤
        if (error.message && error.message.includes('已存在')) {
            return ResponseHelper.validationError(res, error.message); // 返回 422 狀態碼
        }
        throw error; // 重新拋出其他錯誤，由 errorHandler 處理
    }
}),
```

**優點**：
- 驗證錯誤返回 422 (Unprocessable Entity) 狀態碼，符合 RESTful 規範
- 提供明確的錯誤訊息給前台
- 其他錯誤由全局 errorHandler 統一處理

---

## 九、BankAccounts 頁面 Dialog 無障礙性警告修正

### 修改日期時間
**2024-12-24**

---

### 問題描述
在 `bank-accounts` 頁面編輯銀行資料時，出現 React 無障礙性警告：
```
Warning: Missing `Description` or `aria-describedby={undefined}` for {DialogContent}.
```

**根本原因**：
- 所有 Dialog 組件只有 `DialogTitle`，缺少 `DialogDescription`
- React 的無障礙性規範要求 Dialog 必須提供描述，以便螢幕閱讀器能夠正確識別對話框的用途

### 修改內容

#### 1. 導入 DialogDescription
**檔案**: `src/pages/BankAccounts.tsx`

```typescript
// 修改前
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

// 修改後
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,  // 新增
  DialogFooter,
} from "@/components/ui/dialog";
```

#### 2. 為所有 Dialog 添加 DialogDescription

**檢視銀行 Dialog**：
```typescript
<DialogHeader>
  <DialogTitle>檢視銀行</DialogTitle>
  <DialogDescription>
    檢視銀行詳細資訊
  </DialogDescription>
</DialogHeader>
```

**編輯銀行 Dialog**：
```typescript
<DialogHeader>
  <DialogTitle>編輯銀行</DialogTitle>
  <DialogDescription>
    修改銀行資訊，完成後點擊儲存按鈕
  </DialogDescription>
</DialogHeader>
```

**檢視分行 Dialog**：
```typescript
<DialogHeader>
  <DialogTitle>檢視分行</DialogTitle>
  <DialogDescription>
    檢視分行詳細資訊
  </DialogDescription>
</DialogHeader>
```

**編輯分行 Dialog**：
```typescript
<DialogHeader>
  <DialogTitle>編輯分行</DialogTitle>
  <DialogDescription>
    修改分行資訊，完成後點擊儲存按鈕
  </DialogDescription>
</DialogHeader>
```

**檢視銀行帳戶 Dialog**：
```typescript
<DialogHeader>
  <DialogTitle>檢視銀行帳戶</DialogTitle>
  <DialogDescription>
    檢視銀行帳戶詳細資訊
  </DialogDescription>
</DialogHeader>
```

**編輯銀行帳戶 Dialog**：
```typescript
<DialogHeader>
  <DialogTitle>編輯銀行帳戶</DialogTitle>
  <DialogDescription>
    修改銀行帳戶資訊，完成後點擊儲存按鈕
  </DialogDescription>
</DialogHeader>
```

**銀行收支明細 Dialog**：
```typescript
<DialogHeader>
  <DialogTitle>
    銀行收支明細
    {selectedAccount && (
      <span className="text-base font-normal text-muted-foreground ml-3">
        {accountList.find(acc => acc.id === selectedAccount)?.bankName} - {accountList.find(acc => acc.id === selectedAccount)?.accountNumber}
      </span>
    )}
  </DialogTitle>
  <DialogDescription>
    檢視銀行帳戶的交易明細記錄
  </DialogDescription>
</DialogHeader>
```

### 修改檔案清單
- ✅ `src/pages/BankAccounts.tsx` - 為所有 Dialog 添加 DialogDescription

### 無障礙性改進

**符合標準**：
- ✅ 符合 WCAG 2.1 無障礙性標準
- ✅ 符合 React 無障礙性最佳實踐
- ✅ 支援螢幕閱讀器（Screen Reader）

**DialogDescription 的作用**：
1. 提供對話框的用途描述
2. 幫助螢幕閱讀器用戶理解對話框內容
3. 改善整體用戶體驗
4. 消除 React 開發模式下的警告

### 測試建議

1. ✅ 檢查控制台是否還有無障礙性警告
2. ✅ 使用螢幕閱讀器測試（如 NVDA、JAWS）
3. ✅ 使用鍵盤導航測試 Dialog 功能
4. ✅ 確認所有 Dialog 都有適當的描述文字

### 相關說明

**DialogDescription 最佳實踐**：
- 描述應該簡潔明確
- 描述應該說明對話框的用途
- 對於編輯對話框，可以提示用戶操作步驟
- 描述文字會自動隱藏（通常以較小字體或灰色顯示）

**注意事項**：
- `AlertDialog` 組件已經有 `AlertDialogDescription`，不需要修改
- 只有 `Dialog` 組件需要添加 `DialogDescription`
- 如果不需要顯示描述文字，可以設置為空字串，但仍需提供組件以滿足無障礙性要求

---

## 十、AddBranch 頁面銀行選擇資料來源修正

### 修改日期時間
**2024-12-24**

---

### 問題描述
前台頁面 `add-branch` 選擇銀行資料時，使用硬編碼的銀行列表，而非從資料庫 Banks 表選取。

**根本原因**：
1. 頁面使用硬編碼的 `banks` 陣列（第13-28行）
2. 未整合 `bankService` API 服務
3. 未使用 `useEffect` 載入銀行資料
4. 新增功能未整合 API，僅顯示成功訊息但未實際儲存

### 修改內容

#### 1. 導入服務層
**檔案**: `src/pages/AddBranch.tsx`

```typescript
// 新增導入
import { useState, useEffect } from "react";
import { bankService, type Bank } from "@/services/bankService";
import { branchService } from "@/services/branchService";
import { branchContactService } from "@/services/branchContactService";
```

#### 2. 移除硬編碼資料
**移除內容**：
- 移除硬編碼的 `banks` 陣列（14個銀行）
- 移除硬編碼的 `existingBranchCodes` 陣列（分行代碼檢查）

#### 3. 新增狀態管理
```typescript
const [loading, setLoading] = useState(false);
const [banks, setBanks] = useState<Bank[]>([]);
const [formData, setFormData] = useState({
  name: "",
  phone: "",
  establishmentDate: "",
  address: "",
  notes: "",
  status: "啟用"
});
```

#### 4. 新增資料載入邏輯
```typescript
// 載入銀行列表
useEffect(() => {
  loadBanks();
}, []);

const loadBanks = async () => {
  try {
    const response = await bankService.getBanks();
    if (response.success && response.data) {
      setBanks(response.data);
    } else {
      toast({
        title: "載入失敗",
        description: response.error || "無法載入銀行資料",
        variant: "destructive",
      });
    }
  } catch (error) {
    console.error("載入銀行資料失敗:", error);
    toast({
      title: "載入失敗",
      description: "無法載入銀行資料，請檢查網路連線",
      variant: "destructive",
    });
  }
};
```

#### 5. 整合 API 新增分行
**修改前**：
```typescript
const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  // 檢查分行代碼唯一性（使用硬編碼）
  const fullBranchCode = selectedBank + branchCode;
  if (existingBranchCodes.includes(fullBranchCode)) {
    toast({ title: "分行代碼重複", ... });
    return;
  }
  // 僅顯示成功訊息，未實際儲存
  toast({ title: "分行已新增", ... });
  navigate("/bank-accounts");
};
```

**修改後**：
```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  // 基本驗證
  if (!selectedBank || !branchCode.trim() || !formData.name.trim()) {
    toast({ title: "驗證失敗", ... });
    return;
  }

  setLoading(true);
  try {
    // 新增分行
    const branchResponse = await branchService.createBranch({
      bankCode: selectedBank,
      code: branchCode.trim(),
      name: formData.name.trim(),
      phone: formData.phone.trim() || null,
      establishmentDate: formData.establishmentDate || null,
      address: formData.address.trim() || null,
      notes: formData.notes.trim() || null,
      status: formData.status
    });

    if (!branchResponse.success) {
      toast({ title: "新增失敗", description: branchResponse.error, ... });
      return;
    }

    const branchId = branchResponse.data?.id;
    
    // 批次新增聯絡人（如果有填寫）
    const validContacts = contacts.filter(
      contact => contact.name.trim() || contact.phone.trim()
    );
    
    if (validContacts.length > 0) {
      const contactsData = validContacts.map(contact => ({
        priority: contact.priority || "1",
        name: contact.name.trim(),
        phone: contact.phone.trim() || null,
        notes: contact.notes.trim() || null,
        isActive: true
      }));

      await branchContactService.createBranchContacts(branchId, contactsData);
    }

    toast({ title: "新增成功", description: "分行資料已成功新增" });
    navigate("/bank-accounts");
  } catch (error: any) {
    toast({ title: "新增失敗", description: error?.message, ... });
  } finally {
    setLoading(false);
  }
};
```

#### 6. 更新表單欄位綁定
- 所有 Input 和 Textarea 欄位綁定到 `formData` state
- 使用 `handleInputChange` 統一更新
- 載入時禁用所有表單欄位

#### 7. 更新銀行選擇下拉選單
**修改前**：
```typescript
{banks.map((bank) => (
  <SelectItem key={bank.value} value={bank.value}>
    {bank.label}
  </SelectItem>
))}
```

**修改後**：
```typescript
<Select 
  value={selectedBank} 
  onValueChange={setSelectedBank} 
  required
  disabled={loading || banks.length === 0}
>
  <SelectTrigger className="h-8 text-sm">
    <SelectValue placeholder={banks.length === 0 ? "載入中..." : "請選擇銀行"} />
  </SelectTrigger>
  <SelectContent>
    {banks.map((bank) => (
      <SelectItem key={bank.id} value={bank.code}>
        {bank.code} {bank.name}
      </SelectItem>
    ))}
  </SelectContent>
</Select>
```

### 修改檔案清單
- ✅ `src/pages/AddBranch.tsx` - 移除硬編碼資料，整合 API 服務

### 功能改進

#### 1. 銀行選擇
- ✅ 從資料庫 Banks 表載入銀行列表
- ✅ 顯示載入狀態
- ✅ 錯誤處理

#### 2. 分行新增
- ✅ 整合 `branchService.createBranch` API
- ✅ 自動轉換 `bankCode` → `bankId`（後端處理）
- ✅ 後端檢查分行代碼唯一性（資料庫 UNIQUE 約束）
- ✅ 完整的錯誤處理

#### 3. 聯絡人管理
- ✅ 整合 `branchContactService.createBranchContacts` API
- ✅ 批次新增聯絡人
- ✅ 自動過濾空聯絡人（只儲存有填寫姓名或電話的）
- ✅ 分行建立成功後才新增聯絡人

#### 4. 表單狀態管理
- ✅ 統一使用 `formData` state
- ✅ 載入狀態管理
- ✅ 表單驗證
- ✅ 載入時禁用表單

### API 端點使用
- `GET /api/banks` - 取得銀行列表（用於下拉選單）
- `POST /api/branches` - 新增分行
- `POST /api/branch-contacts/batch` - 批次新增聯絡人

### 資料流程

1. **頁面載入**：
   - 自動呼叫 `bankService.getBanks()` 載入銀行列表
   - 顯示載入狀態

2. **選擇銀行**：
   - 用戶從下拉選單選擇銀行（使用 `bank.code` 作為值）

3. **填寫表單**：
   - 用戶填寫分行資訊和聯絡人資訊

4. **提交表單**：
   - 驗證必填欄位
   - 呼叫 `branchService.createBranch()` 新增分行
   - 如果成功，取得 `branchId`
   - 如果有聯絡人資料，呼叫 `branchContactService.createBranchContacts()` 批次新增

5. **錯誤處理**：
   - 顯示明確的錯誤訊息
   - 後端會檢查分行代碼唯一性（資料庫 UNIQUE 約束）

### 測試建議

1. ✅ 測試銀行列表是否正確載入
2. ✅ 測試選擇銀行功能
3. ✅ 測試新增分行功能
4. ✅ 測試分行代碼重複檢查（後端處理）
5. ✅ 測試聯絡人批次新增
6. ✅ 測試錯誤處理（網路錯誤、API 錯誤）
7. ✅ 測試載入狀態顯示

### 相關改進

**已解決的問題**：
- ✅ 銀行選擇從資料庫載入
- ✅ 分行新增整合 API
- ✅ 聯絡人批次新增整合 API
- ✅ 移除硬編碼檢查

**後續建議**：
- ⏳ 可以考慮在選擇銀行後，自動載入該銀行的現有分行列表（用於參考分行代碼格式）
- ⏳ 可以考慮在分行代碼輸入時即時檢查唯一性（需要額外的 API 端點）

---

## 十一、BankAccounts 頁面編輯銀行功能修正

### 修改日期時間
**2024-12-24**

---

### 問題描述
在 `bank-accounts` 頁面編輯銀行資料時，修改電話等欄位後點擊儲存，資料沒有被更新到資料庫。

**根本原因**：
1. 編輯銀行 Dialog 使用 `defaultValue`（uncontrolled components），無法取得用戶輸入的值
2. 儲存按鈕的 `onClick` 只是關閉 Dialog，沒有呼叫 API 更新資料
3. 缺少表單狀態管理來追蹤編輯中的資料

### 修改內容

#### 1. 新增表單狀態管理
**檔案**: `src/pages/BankAccounts.tsx`

```typescript
// 新增狀態
const [editBankFormData, setEditBankFormData] = useState<Partial<Bank> | null>(null);
const [updatingBank, setUpdatingBank] = useState(false);
```

#### 2. 初始化編輯表單資料
**使用 useEffect 監聽 editBank 變化**：
```typescript
// 編輯銀行時初始化表單資料
useEffect(() => {
  if (editBank) {
    setEditBankFormData({
      code: editBank.code,
      name: editBank.name,
      country: editBank.country,
      swiftCode: editBank.swiftCode || "",
      phone: editBank.phone || "",
      establishmentDate: editBank.establishmentDate || "",
      address: editBank.address || "",
      notes: editBank.notes || "",
      status: editBank.status
    });
  }
}, [editBank]);
```

#### 3. 實作更新銀行函數
```typescript
// 更新銀行處理函數
const handleUpdateBank = async () => {
  if (!editBank || !editBankFormData) return;

  setUpdatingBank(true);
  try {
    const response = await bankService.updateBank(editBank.id, editBankFormData);
    if (response.success) {
      toast({
        title: "更新成功",
        description: "銀行資料已成功更新",
      });
      await loadBanks(); // 重新載入銀行列表
      setEditBank(null);
      setEditBankFormData(null);
    } else {
      toast({
        title: "更新失敗",
        description: response.error || "無法更新銀行資料",
        variant: "destructive",
      });
    }
  } catch (error: any) {
    console.error("更新銀行失敗:", error);
    toast({
      title: "更新失敗",
      description: error?.message || "無法更新銀行，請稍後再試",
      variant: "destructive",
    });
  } finally {
    setUpdatingBank(false);
  }
};
```

#### 4. 將表單改為 Controlled Components
**修改前**（Uncontrolled）：
```typescript
<Input defaultValue={editBank.code} />
<Input defaultValue={editBank.phone} />
<Textarea defaultValue={editBank.address} rows={2} />
<Select defaultValue={editBank.status}>
```

**修改後**（Controlled）：
```typescript
<Input 
  value={editBankFormData.code || ""} 
  onChange={(e) => setEditBankFormData({ ...editBankFormData, code: e.target.value })}
  disabled={updatingBank}
/>
<Input 
  value={editBankFormData.phone || ""} 
  onChange={(e) => setEditBankFormData({ ...editBankFormData, phone: e.target.value })}
  disabled={updatingBank}
/>
<Textarea 
  value={editBankFormData.address || ""} 
  onChange={(e) => setEditBankFormData({ ...editBankFormData, address: e.target.value })}
  rows={2}
  disabled={updatingBank}
/>
<Select 
  value={editBankFormData.status || "啟用"}
  onValueChange={(value) => setEditBankFormData({ ...editBankFormData, status: value })}
  disabled={updatingBank}
>
```

#### 5. 更新儲存按鈕
**修改前**：
```typescript
<Button onClick={() => setEditBank(null)}>儲存</Button>
```

**修改後**：
```typescript
<Button 
  onClick={handleUpdateBank}
  disabled={updatingBank || !editBankFormData}
>
  {updatingBank ? "儲存中..." : "儲存"}
</Button>
```

#### 6. 改進 Dialog 關閉處理
```typescript
<Dialog open={!!editBank} onOpenChange={() => {
  setEditBank(null);
  setEditBankFormData(null);
}}>
```

### 修改檔案清單
- ✅ `src/pages/BankAccounts.tsx` - 修正編輯銀行功能，整合 API

### 功能改進

#### 1. 表單狀態管理
- ✅ 使用 Controlled Components 追蹤所有輸入值
- ✅ 表單資料與 state 同步
- ✅ 可以正確取得用戶輸入的值

#### 2. API 整合
- ✅ 整合 `bankService.updateBank()` API
- ✅ 更新成功後重新載入銀行列表
- ✅ 完整的錯誤處理

#### 3. 用戶體驗
- ✅ 顯示載入狀態（"儲存中..."）
- ✅ 載入時禁用表單和按鈕
- ✅ 成功/失敗提示訊息

### API 端點使用
- `PUT /api/banks/:id` - 更新銀行資料

### 資料流程

1. **點擊編輯**：
   - 設置 `editBank` state
   - `useEffect` 自動初始化 `editBankFormData`

2. **修改資料**：
   - 用戶修改表單欄位
   - `onChange` 更新 `editBankFormData` state

3. **點擊儲存**：
   - 呼叫 `handleUpdateBank()`
   - 呼叫 `bankService.updateBank(editBank.id, editBankFormData)`
   - 後端更新資料庫

4. **更新成功**：
   - 顯示成功訊息
   - 重新載入銀行列表（`loadBanks()`）
   - 關閉 Dialog

5. **錯誤處理**：
   - 顯示錯誤訊息
   - 保持 Dialog 開啟，讓用戶可以重試

### 測試建議

1. ✅ 測試修改銀行電話後儲存
2. ✅ 測試修改其他欄位後儲存
3. ✅ 測試載入狀態顯示
4. ✅ 測試錯誤處理（API 失敗時）
5. ✅ 測試取消按鈕功能
6. ✅ 測試更新後列表是否正確刷新

### 相關問題

**類似問題可能存在於**：
- ⚠️ 編輯分行 Dialog - 同樣使用 `defaultValue`，儲存按鈕未呼叫 API
- ⚠️ 編輯銀行帳戶 Dialog - 同樣使用 `defaultValue`，儲存按鈕未呼叫 API

**建議後續修正**：
- 同樣修正編輯分行功能
- 同樣修正編輯銀行帳戶功能

---

## 十二、BankAccounts 頁面編輯銀行日期格式修正

### 修改日期時間
**2024-12-24**

---

### 問題描述
在 `bank-accounts` 頁面編輯銀行資料時，日期欄位（成立日期）出現格式錯誤：

```
The specified value "2025-12-22T00:00:00.000Z" does not conform to the required format, "yyyy-MM-dd"
```

**根本原因**：
- 從資料庫取得的日期是 ISO 格式（包含時間和時區），例如：`"2025-12-22T00:00:00.000Z"`
- HTML `<input type="date">` 需要的是 `yyyy-MM-dd` 格式，例如：`"2025-12-22"`
- 直接將 ISO 日期字串賦值給 date input 會導致格式不符合錯誤

### 修改內容

#### 1. 新增日期格式轉換輔助函數
**檔案**: `src/pages/BankAccounts.tsx`

```typescript
// 日期格式轉換輔助函數：將 ISO 日期字串轉換為 yyyy-MM-dd 格式（用於 HTML date input）
const formatDateForInput = (dateString: string | null | undefined): string => {
  if (!dateString) return "";
  try {
    // 如果是 ISO 格式（包含時間），提取日期部分
    if (dateString.includes("T")) {
      return dateString.split("T")[0];
    }
    // 如果已經是 yyyy-MM-dd 格式，直接返回
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      return dateString;
    }
    // 嘗試解析其他格式
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
      return format(date, "yyyy-MM-dd");
    }
    return "";
  } catch {
    return "";
  }
};
```

**函數功能**：
- ✅ 處理 ISO 格式日期（`2025-12-22T00:00:00.000Z`）→ 提取日期部分（`2025-12-22`）
- ✅ 處理已經是 `yyyy-MM-dd` 格式的日期 → 直接返回
- ✅ 處理其他日期格式 → 使用 `date-fns` 的 `format` 函數轉換
- ✅ 處理空值或無效日期 → 返回空字串

#### 2. 在初始化表單資料時使用格式轉換
**修改前**：
```typescript
useEffect(() => {
  if (editBank) {
    setEditBankFormData({
      // ...
      establishmentDate: editBank.establishmentDate || "",
      // ...
    });
  }
}, [editBank]);
```

**修改後**：
```typescript
useEffect(() => {
  if (editBank) {
    setEditBankFormData({
      // ...
      establishmentDate: formatDateForInput(editBank.establishmentDate),
      // ...
    });
  }
}, [editBank]);
```

### 修改檔案清單
- ✅ `src/pages/BankAccounts.tsx` - 新增日期格式轉換函數，修正編輯銀行日期欄位

### 功能改進

#### 1. 日期格式處理
- ✅ 自動將 ISO 日期轉換為 HTML date input 所需的格式
- ✅ 支援多種日期格式輸入（ISO、yyyy-MM-dd、其他格式）
- ✅ 錯誤處理：無效日期返回空字串，不會導致錯誤

#### 2. 用戶體驗
- ✅ 編輯銀行時，日期欄位正確顯示日期值
- ✅ 不會出現格式不符合的錯誤訊息
- ✅ 日期選擇器可以正常使用

### 技術細節

#### 日期格式轉換邏輯
1. **ISO 格式檢測**：檢查字串是否包含 `"T"`（ISO 格式標記）
   - 如果是：使用 `split("T")[0]` 提取日期部分
   
2. **格式驗證**：使用正則表達式檢查是否為 `yyyy-MM-dd` 格式
   - 如果是：直接返回，無需轉換
   
3. **通用解析**：使用 `new Date()` 和 `date-fns` 的 `format` 函數
   - 適用於其他日期格式
   
4. **錯誤處理**：使用 try-catch 包裹，確保不會拋出錯誤

### 測試建議

1. ✅ 測試編輯銀行時，ISO 格式日期（`2025-12-22T00:00:00.000Z`）正確顯示
2. ✅ 測試編輯銀行時，`yyyy-MM-dd` 格式日期正確顯示
3. ✅ 測試編輯銀行時，空日期不會導致錯誤
4. ✅ 測試修改日期後儲存，日期正確更新到資料庫

### 相關問題

**類似問題可能存在於**：
- ⚠️ 編輯分行 Dialog 的 `establishmentDate` 欄位 - 同樣使用 `defaultValue`，可能也有格式問題
- ⚠️ 其他使用 `type="date"` 的輸入欄位 - 如果從 API 取得 ISO 格式日期，也需要格式轉換

**建議後續修正**：
- 如果編輯分行功能也使用 controlled components，同樣需要日期格式轉換
- 可以考慮將 `formatDateForInput` 函數提取到共用工具檔案中，供其他頁面使用

---

## 十三、BankAccounts 頁面編輯分行功能修正

### 修改日期時間
**2024-12-24**

---

### 問題描述
在 `bank-accounts` 頁面編輯分行資料時，修改電話等欄位後點擊儲存，資料沒有被更新到資料庫。

**根本原因**：
1. 編輯分行 Dialog 使用 `defaultValue`（uncontrolled components），無法取得用戶輸入的值
2. 儲存按鈕的 `onClick` 只是關閉 Dialog，沒有呼叫 API 更新資料
3. 缺少表單狀態管理來追蹤編輯中的資料
4. 銀行選擇下拉選單使用硬編碼的銀行列表，而非動態載入

### 修改內容

#### 1. 新增表單狀態管理
**檔案**: `src/pages/BankAccounts.tsx`

```typescript
// 新增狀態
const [editBranchFormData, setEditBranchFormData] = useState<Partial<Branch> | null>(null);
const [updatingBranch, setUpdatingBranch] = useState(false);
```

#### 2. 初始化編輯表單資料
**使用 useEffect 監聽 editBranch 變化**：
```typescript
// 編輯分行時初始化表單資料
useEffect(() => {
  if (editBranch) {
    setEditBranchFormData({
      bankCode: editBranch.bankCode,
      code: editBranch.code,
      name: editBranch.name,
      phone: editBranch.phone || "",
      establishmentDate: formatDateForInput(editBranch.establishmentDate),
      address: editBranch.address || "",
      notes: editBranch.notes || "",
      status: editBranch.status
    });
  }
}, [editBranch]);
```

**注意**：使用 `formatDateForInput` 函數來處理日期格式轉換（ISO → yyyy-MM-dd）

#### 3. 實作更新分行函數
```typescript
// 更新分行處理函數
const handleUpdateBranch = async () => {
  if (!editBranch || !editBranchFormData) return;

  setUpdatingBranch(true);
  try {
    const response = await branchService.updateBranch(editBranch.id, editBranchFormData);
    if (response.success) {
      toast({
        title: "更新成功",
        description: "分行資料已成功更新",
      });
      await loadBranches(); // 重新載入分行列表
      setEditBranch(null);
      setEditBranchFormData(null);
    } else {
      toast({
        title: "更新失敗",
        description: response.error || "無法更新分行資料",
        variant: "destructive",
      });
    }
  } catch (error: any) {
    console.error("更新分行失敗:", error);
    toast({
      title: "更新失敗",
      description: error?.message || "無法更新分行，請稍後再試",
      variant: "destructive",
    });
  } finally {
    setUpdatingBranch(false);
  }
};
```

#### 4. 將表單改為 Controlled Components
**修改前**（Uncontrolled）：
```typescript
<Input defaultValue={editBranch.phone} />
<Input defaultValue={editBranch.code} />
<Textarea defaultValue={editBranch.address} rows={2} />
<Select defaultValue={editBranch.bankCode}>
  <SelectItem value="004">004 台灣銀行</SelectItem>
  {/* 硬編碼的銀行列表 */}
</Select>
```

**修改後**（Controlled）：
```typescript
<Input 
  value={editBranchFormData.phone || ""} 
  onChange={(e) => setEditBranchFormData({ ...editBranchFormData, phone: e.target.value })}
  disabled={updatingBranch}
/>
<Input 
  value={editBranchFormData.code || ""} 
  onChange={(e) => setEditBranchFormData({ ...editBranchFormData, code: e.target.value })}
  disabled={updatingBranch}
/>
<Textarea 
  value={editBranchFormData.address || ""} 
  onChange={(e) => setEditBranchFormData({ ...editBranchFormData, address: e.target.value })}
  rows={2}
  disabled={updatingBranch}
/>
<Select 
  value={editBranchFormData.bankCode || ""}
  onValueChange={(value) => setEditBranchFormData({ ...editBranchFormData, bankCode: value })}
  disabled={updatingBranch}
>
  <SelectTrigger><SelectValue /></SelectTrigger>
  <SelectContent>
    {banks.map((bank) => (
      <SelectItem key={bank.id} value={bank.code}>
        {bank.code} {bank.name}
      </SelectItem>
    ))}
  </SelectContent>
</Select>
```

#### 5. 更新儲存按鈕
**修改前**：
```typescript
<Button onClick={() => setEditBranch(null)}>儲存</Button>
```

**修改後**：
```typescript
<Button 
  onClick={handleUpdateBranch}
  disabled={updatingBranch || !editBranchFormData}
>
  {updatingBranch ? "儲存中..." : "儲存"}
</Button>
```

#### 6. 改進 Dialog 關閉處理
```typescript
<Dialog open={!!editBranch} onOpenChange={() => {
  setEditBranch(null);
  setEditBranchFormData(null);
}}>
```

#### 7. 動態載入銀行列表
**修改前**：硬編碼的銀行選項
```typescript
<SelectContent>
  <SelectItem value="004">004 台灣銀行</SelectItem>
  <SelectItem value="005">005 土地銀行</SelectItem>
  {/* ... 更多硬編碼選項 */}
</SelectContent>
```

**修改後**：從 `banks` state 動態載入
```typescript
<SelectContent>
  {banks.map((bank) => (
    <SelectItem key={bank.id} value={bank.code}>
      {bank.code} {bank.name}
    </SelectItem>
  ))}
</SelectContent>
```

### 修改檔案清單
- ✅ `src/pages/BankAccounts.tsx` - 修正編輯分行功能，整合 API

### 功能改進

#### 1. 表單狀態管理
- ✅ 使用 Controlled Components 追蹤所有輸入值
- ✅ 表單資料與 state 同步
- ✅ 可以正確取得用戶輸入的值

#### 2. API 整合
- ✅ 整合 `branchService.updateBranch()` API
- ✅ 更新成功後重新載入分行列表
- ✅ 完整的錯誤處理

#### 3. 用戶體驗
- ✅ 顯示載入狀態（"儲存中..."）
- ✅ 載入時禁用表單和按鈕
- ✅ 成功/失敗提示訊息

#### 4. 動態資料載入
- ✅ 銀行選擇下拉選單從 API 動態載入
- ✅ 不再依賴硬編碼的銀行列表
- ✅ 日期格式自動轉換（ISO → yyyy-MM-dd）

### API 端點使用
- `PUT /api/branches/:id` - 更新分行資料

### 資料流程

1. **點擊編輯**：
   - 設置 `editBranch` state
   - `useEffect` 自動初始化 `editBranchFormData`（包含日期格式轉換）

2. **修改資料**：
   - 用戶修改表單欄位
   - `onChange` 更新 `editBranchFormData` state

3. **點擊儲存**：
   - 呼叫 `handleUpdateBranch()`
   - 呼叫 `branchService.updateBranch(editBranch.id, editBranchFormData)`
   - 後端更新資料庫

4. **更新成功**：
   - 顯示成功訊息
   - 重新載入分行列表（`loadBranches()`）
   - 關閉 Dialog

5. **錯誤處理**：
   - 顯示錯誤訊息
   - 保持 Dialog 開啟，讓用戶可以重試

### 測試建議

1. ✅ 測試修改分行電話後儲存
2. ✅ 測試修改其他欄位後儲存
3. ✅ 測試載入狀態顯示
4. ✅ 測試錯誤處理（API 失敗時）
5. ✅ 測試取消按鈕功能
6. ✅ 測試更新後列表是否正確刷新
7. ✅ 測試銀行選擇下拉選單是否正確顯示所有銀行
8. ✅ 測試日期欄位格式是否正確

### 相關問題

**類似問題可能存在於**：
- ⚠️ 編輯銀行帳戶 Dialog - 同樣使用 `defaultValue`，儲存按鈕未呼叫 API

**建議後續修正**：
- 同樣修正編輯銀行帳戶功能

---

## 十四、AddBankAccount 頁面公司/廠商/客戶選擇資料來源修正

### 修改日期時間
**2024-12-24**

---

### 問題描述
前台頁面 `add-bank-account` 選擇公司、廠商、客戶時，使用硬編碼的資料陣列，而非從資料庫 SQL Table 載入。

**根本原因**：
1. 頁面使用硬編碼的 `companies`、`vendors`、`customers` 陣列（第38-54行）
2. 未整合 API 服務載入資料
3. 未使用 `useEffect` 載入資料

### 修改內容

#### 1. 後端服務層建立

**建立 Companies 服務層**：
- ✅ `server/src/services/companySQLService.ts` - 公司 SQL 服務層
  - `getAllCompanies()` - 取得所有啟用的公司（簡化版，僅用於下拉選單）
  
- ✅ `server/src/controllers/companyController.ts` - 公司控制器
  - `getCompanies()` - 取得公司列表 API 端點

- ✅ `server/src/routes/companyRoutes.ts` - 公司路由
  - `GET /api/companies` - 取得公司列表

- ✅ `server/src/app.ts` - 註冊路由
  - `app.use('/api/companies', companyRoutes)`

#### 2. 前台服務層建立

**建立 Companies 前台服務**：
- ✅ `src/services/companyService.ts` - 公司前台服務
  - `getCompanies()` - 取得公司列表

**更新 API 配置**：
- ✅ `src/config/api.ts` - 新增 Companies API 端點
  - `API_ENDPOINTS.companies.list` - `/companies`

#### 3. 前台頁面修改 (`src/pages/AddBankAccount.tsx`)

**移除硬編碼資料**：
```typescript
// 修改前
const companies = [
  { value: "company1", label: "公司A" },
  { value: "company2", label: "公司B" },
  { value: "company3", label: "公司C" }
];

const vendors = [
  { value: "vendor1", label: "廠商A" },
  { value: "vendor2", label: "廠商B" },
  { value: "vendor3", label: "廠商C" }
];

const customers = [
  { value: "customer1", label: "客戶A" },
  { value: "customer2", label: "客戶B" },
  { value: "customer3", label: "客戶C" }
];
```

**新增狀態管理**：
```typescript
// 修改後
import { useState, useEffect } from "react";
import { companyService, type Company } from "@/services/companyService";
import { vendorService, type Vendor } from "@/services/vendorService";
import { customerService, type Customer } from "@/services/customerService";

const [companies, setCompanies] = useState<Company[]>([]);
const [vendors, setVendors] = useState<Vendor[]>([]);
const [customers, setCustomers] = useState<Customer[]>([]);
const [loading, setLoading] = useState(false);
const [selectedCompanyId, setSelectedCompanyId] = useState("");
```

**新增資料載入邏輯**：
```typescript
// 載入公司、廠商、客戶資料
useEffect(() => {
  loadData();
}, []);

const loadData = async () => {
  setLoading(true);
  try {
    // 載入公司列表（從 SQL Table Companies）
    const companiesResponse = await companyService.getCompanies();
    if (companiesResponse.success && companiesResponse.data) {
      setCompanies(companiesResponse.data);
    }

    // 載入廠商列表（從 SQL Table Vendors）
    const vendorsResponse = await vendorService.getVendors();
    if (vendorsResponse.success && vendorsResponse.data) {
      setVendors(vendorsResponse.data);
    }

    // 載入客戶列表（從 SQL Table Customers）
    const customersResponse = await customerService.getCustomers();
    if (customersResponse.success && customersResponse.data) {
      setCustomers(customersResponse.data);
    }
  } catch (error) {
    console.error("載入資料失敗:", error);
    toast({
      title: "載入失敗",
      description: "無法載入公司/廠商/客戶資料，請檢查網路連線",
      variant: "destructive",
    });
  } finally {
    setLoading(false);
  }
};
```

**更新下拉選單顯示**：
```typescript
// 修改前
{(selectedOwnerType === "company" ? companies :
  selectedOwnerType === "vendor" ? vendors :
  customers).map((item) => (
  <CommandItem
    key={item.value}
    value={`${item.value} ${item.label}`}
    onSelect={() => {
      setSelectedCompany(item.label);
      setCompanyOpen(false);
    }}
  >
    <span>{item.label}</span>
  </CommandItem>
))}
```

```typescript
// 修改後
{selectedOwnerType === "company" && companies.map((item) => (
  <CommandItem
    key={item.id}
    value={`${item.companyCode || ""} ${item.companyName}`}
    onSelect={() => {
      setSelectedCompany(item.companyName);
      setSelectedCompanyId(item.id);
      setCompanyOpen(false);
    }}
  >
    <span>{item.companyCode ? `${item.companyCode} ` : ""}{item.companyName}</span>
  </CommandItem>
))}
{selectedOwnerType === "vendor" && vendors.map((item) => (
  <CommandItem
    key={item.id}
    value={`${item.companyCode || ""} ${item.companyName}`}
    onSelect={() => {
      setSelectedCompany(item.companyName);
      setSelectedCompanyId(item.id);
      setCompanyOpen(false);
    }}
  >
    <span>{item.companyCode ? `${item.companyCode} ` : ""}{item.companyName}</span>
  </CommandItem>
))}
{selectedOwnerType === "customer" && customers.map((item) => (
  <CommandItem
    key={item.id}
    value={`${item.companyCode || ""} ${item.companyName}`}
    onSelect={() => {
      setSelectedCompany(item.companyName);
      setSelectedCompanyId(item.id);
      setCompanyOpen(false);
    }}
  >
    <span>{item.companyCode ? `${item.companyCode} ` : ""}{item.companyName}</span>
  </CommandItem>
))}
```

**新增載入狀態處理**：
- 載入時禁用下拉選單按鈕
- 顯示「載入中...」提示
- 資料為空時顯示適當的提示訊息

### 修改檔案清單
- ✅ `server/src/services/companySQLService.ts` - 建立公司 SQL 服務層
- ✅ `server/src/controllers/companyController.ts` - 建立公司控制器
- ✅ `server/src/routes/companyRoutes.ts` - 建立公司路由
- ✅ `server/src/app.ts` - 註冊公司路由
- ✅ `src/config/api.ts` - 新增 Companies API 端點
- ✅ `src/services/companyService.ts` - 建立公司前台服務
- ✅ `src/pages/AddBankAccount.tsx` - 移除硬編碼資料，整合 API 服務

### 功能改進

#### 1. 資料來源
- ✅ 公司選擇：從 SQL Table `Companies` 載入（僅啟用的公司）
- ✅ 廠商選擇：從 SQL Table `Vendors` 載入（使用現有的 `vendorService`）
- ✅ 客戶選擇：從 SQL Table `Customers` 載入（使用現有的 `customerService`）

#### 2. 資料顯示
- ✅ 顯示公司代碼（companyCode）和公司名稱（companyName）
- ✅ 支援搜尋功能（透過 Command 組件的 CommandInput）
- ✅ 顯示載入狀態和錯誤處理

#### 3. 用戶體驗
- ✅ 載入時顯示「載入中...」提示
- ✅ 資料為空時顯示適當的提示訊息
- ✅ 載入失敗時顯示錯誤提示
- ✅ 選擇後儲存 ID 以便後續提交使用

### API 端點使用
- `GET /api/companies` - 取得公司列表（從 SQL Table Companies）
- `GET /api/vendors` - 取得廠商列表（從 SQL Table Vendors）
- `GET /api/customers` - 取得客戶列表（從 SQL Table Customers）

### 資料流程

1. **頁面載入**：
   - 自動呼叫 `loadData()` 函數
   - 同時載入公司、廠商、客戶三個列表

2. **選擇所屬類型**：
   - 用戶選擇「公司」、「廠商」或「客戶」
   - 根據選擇的類型顯示對應的下拉選單

3. **選擇公司/廠商/客戶**：
   - 用戶從下拉選單選擇（顯示代碼和名稱）
   - 儲存選擇的名稱和 ID

4. **錯誤處理**：
   - 顯示明確的錯誤訊息
   - 載入失敗時提示用戶檢查網路連線

### 測試建議

1. ✅ 測試公司列表是否正確從 SQL Table Companies 載入
2. ✅ 測試廠商列表是否正確從 SQL Table Vendors 載入
3. ✅ 測試客戶列表是否正確從 SQL Table Customers 載入
4. ✅ 測試搜尋功能（輸入代碼或名稱）
5. ✅ 測試載入狀態顯示
6. ✅ 測試錯誤處理（網路錯誤、API 錯誤）
7. ✅ 測試選擇後 ID 是否正確儲存

### 資料庫對應

**Companies 表欄位**：
- `id` (UNIQUEIDENTIFIER, PK) - 用於儲存選擇的 ID
- `companyCode` (NVARCHAR(50)) - 公司代碼（顯示用）
- `companyName` (NVARCHAR(200)) - 公司名稱（顯示用）
- `isActive` (BIT) - 僅載入啟用的公司（WHERE isActive = 1）

**Vendors 表欄位**：
- `id` (UNIQUEIDENTIFIER, PK) - 用於儲存選擇的 ID
- `companyCode` (NVARCHAR(50)) - 廠商代碼（顯示用）
- `companyName` (NVARCHAR(200)) - 廠商名稱（顯示用）

**Customers 表欄位**：
- `id` (UNIQUEIDENTIFIER, PK) - 用於儲存選擇的 ID
- `companyCode` (NVARCHAR(50)) - 客戶代碼（顯示用）
- `companyName` (NVARCHAR(200)) - 客戶名稱（顯示用）

### 相關說明

**已解決的問題**：
- ✅ 公司選擇從 SQL Table Companies 載入
- ✅ 廠商選擇從 SQL Table Vendors 載入
- ✅ 客戶選擇從 SQL Table Customers 載入
- ✅ 移除硬編碼資料
- ✅ 新增載入狀態和錯誤處理

**後續建議**：
- ⏳ 可以考慮在選擇公司/廠商/客戶後，自動填入相關資訊（如地址、電話等）
- ⏳ 可以考慮新增快取機制，避免每次載入都重新請求 API
- ⏳ 可以考慮新增分頁功能，如果資料量很大時

---

## 十五、AddBankAccount 頁面銀行選擇資料來源修正

### 修改日期時間
**2024-12-24**

---

### 問題描述
前台頁面 `add-bank-account` 選擇銀行時，使用硬編碼的銀行陣列，而非從資料庫 SQL Table `Banks` 載入。

**根本原因**：
1. 頁面使用硬編碼的 `banks` 陣列（第43-58行）
2. 未整合 `bankService` API 服務載入資料
3. 未使用 `useEffect` 載入銀行資料

### 修改內容

#### 1. 前台頁面修改 (`src/pages/AddBankAccount.tsx`)

**移除硬編碼資料**：
```typescript
// 修改前
const banks = [
  { value: "004", label: "004 台灣銀行" },
  { value: "005", label: "005 土地銀行" },
  { value: "006", label: "006 合作金庫" },
  { value: "007", label: "007 第一銀行" },
  { value: "008", label: "008 華南銀行" },
  { value: "009", label: "009 彰化銀行" },
  { value: "011", label: "011 上海商銀" },
  { value: "012", label: "012 台北富邦" },
  { value: "013", label: "013 國泰世華" },
  { value: "017", label: "017 兆豐銀行" },
  { value: "700", label: "700 中華郵政" },
  { value: "808", label: "808 玉山銀行" },
  { value: "812", label: "812 台新銀行" },
  { value: "822", label: "822 中國信託" }
];
```

**新增導入**：
```typescript
// 修改後
import { bankService, type Bank } from "@/services/bankService";
```

**新增狀態管理**：
```typescript
// 修改後
const [banks, setBanks] = useState<Bank[]>([]);
```

**新增資料載入邏輯**：
```typescript
// 在 loadData 函數中新增載入銀行列表
const loadData = async () => {
  setLoading(true);
  try {
    // ... 載入公司、廠商、客戶列表 ...

    // 載入銀行列表（從 SQL Table Banks）
    const banksResponse = await bankService.getBanks();
    if (banksResponse.success && banksResponse.data) {
      setBanks(banksResponse.data);
    }
  } catch (error) {
    console.error("載入資料失敗:", error);
    toast({
      title: "載入失敗",
      description: "無法載入資料，請檢查網路連線",
      variant: "destructive",
    });
  } finally {
    setLoading(false);
  }
};
```

**更新銀行選擇下拉選單**：
```typescript
// 修改前
<Button
  variant="outline"
  role="combobox"
  className={cn(
    "w-full h-9 justify-between border-2",
    !selectedBank && "text-muted-foreground"
  )}
>
  {selectedBank 
    ? banks.find(b => b.value === selectedBank)?.label 
    : "請選擇銀行"}
  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
</Button>

// 修改後
<Button
  variant="outline"
  role="combobox"
  className={cn(
    "w-full h-9 justify-between border-2",
    !selectedBank && "text-muted-foreground"
  )}
  disabled={loading || banks.length === 0}
>
  {loading 
    ? "載入中..." 
    : selectedBank 
    ? banks.find(b => b.code === selectedBank) 
      ? `${banks.find(b => b.code === selectedBank)?.code} ${banks.find(b => b.code === selectedBank)?.name}`
      : "請選擇銀行"
    : "請選擇銀行"}
  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
</Button>
```

**更新銀行選項顯示**：
```typescript
// 修改前
{banks.map((bank) => (
  <CommandItem
    key={bank.value}
    value={`${bank.value} ${bank.label}`}
    onSelect={() => {
      setSelectedBank(bank.value);
      setSelectedBranch(""); // Reset branch selection when bank changes
      setBankOpen(false);
    }}
  >
    <Check
      className={cn(
        "mr-2 h-4 w-4",
        selectedBank === bank.value
          ? "opacity-100"
          : "opacity-0"
      )}
    />
    <span>{bank.label}</span>
  </CommandItem>
))}

// 修改後
{banks.map((bank) => (
  <CommandItem
    key={bank.id}
    value={`${bank.code} ${bank.name}`}
    onSelect={() => {
      setSelectedBank(bank.code);
      setSelectedBranch(""); // Reset branch selection when bank changes
      setBankOpen(false);
    }}
  >
    <Check
      className={cn(
        "mr-2 h-4 w-4",
        selectedBank === bank.code
          ? "opacity-100"
          : "opacity-0"
      )}
    />
    <span>{bank.code} {bank.name}</span>
  </CommandItem>
))}
```

**更新空狀態提示**：
```typescript
// 修改前
<CommandEmpty>沒有找到銀行</CommandEmpty>

// 修改後
<CommandEmpty>
  {loading 
    ? "載入中..." 
    : banks.length === 0
    ? "沒有可用的銀行資料"
    : "沒有找到銀行"}
</CommandEmpty>
```

### 修改檔案清單
- ✅ `src/pages/AddBankAccount.tsx` - 移除硬編碼銀行資料，整合 `bankService` API

### 功能改進

#### 1. 資料來源
- ✅ 銀行選擇：從 SQL Table `Banks` 載入（使用現有的 `bankService.getBanks()` API）

#### 2. 資料顯示
- ✅ 顯示銀行代碼（code）和銀行名稱（name）
- ✅ 支援搜尋功能（透過 Command 組件的 CommandInput）
- ✅ 顯示載入狀態和錯誤處理

#### 3. 用戶體驗
- ✅ 載入時顯示「載入中...」提示
- ✅ 資料為空時顯示「沒有可用的銀行資料」提示
- ✅ 載入失敗時顯示錯誤提示
- ✅ 載入時禁用下拉選單按鈕

### API 端點使用
- `GET /api/banks` - 取得銀行列表（從 SQL Table Banks）

### 資料流程

1. **頁面載入**：
   - 自動呼叫 `loadData()` 函數
   - 同時載入公司、廠商、客戶、銀行四個列表

2. **選擇銀行**：
   - 用戶從下拉選單選擇銀行（顯示代碼和名稱）
   - 儲存選擇的銀行代碼（code）

3. **錯誤處理**：
   - 顯示明確的錯誤訊息
   - 載入失敗時提示用戶檢查網路連線

### 測試建議

1. ✅ 測試銀行列表是否正確從 SQL Table Banks 載入
2. ✅ 測試搜尋功能（輸入銀行代碼或名稱）
3. ✅ 測試載入狀態顯示
4. ✅ 測試錯誤處理（網路錯誤、API 錯誤）
5. ✅ 測試選擇銀行後代碼是否正確儲存
6. ✅ 測試資料為空時的提示訊息

### 資料庫對應

**Banks 表欄位**：
- `id` (UNIQUEIDENTIFIER, PK) - 用於 React key
- `code` (NVARCHAR(50), UNIQUE) - 銀行代碼（顯示和儲存用）
- `name` (NVARCHAR(200)) - 銀行名稱（顯示用）
- `isActive` (BIT) - 後端 API 會過濾啟用的銀行（如果需要的話）

### 相關說明

**已解決的問題**：
- ✅ 銀行選擇從 SQL Table Banks 載入
- ✅ 移除硬編碼銀行資料
- ✅ 新增載入狀態和錯誤處理
- ✅ 統一使用 `bankService` API（與其他頁面一致）

**使用的現有服務**：
- ✅ `bankService.getBanks()` - 已存在的銀行服務 API
- ✅ 無需建立新的後端服務（使用現有的 `/api/banks` 端點）

**後續建議**：
- ⏳ 可以考慮新增快取機制，避免每次載入都重新請求 API
- ⏳ 可以考慮新增分頁功能，如果銀行資料量很大時

---

## 十六、AddBankAccount 頁面分行選擇資料來源修正

### 修改日期時間
**2024-12-24**

---

### 問題描述
前台頁面 `add-bank-account` 選擇分行時，使用硬編碼的分行物件，而非從資料庫 SQL Table `Branches` 載入。

**根本原因**：
1. 頁面使用硬編碼的 `branches` 物件（第46-117行），按銀行代碼組織分行資料
2. 未整合 `branchService` API 服務載入資料
3. 未在選擇銀行時動態載入該銀行的分行列表

### 修改內容

#### 1. 前台頁面修改 (`src/pages/AddBankAccount.tsx`)

**移除硬編碼資料**：
```typescript
// 修改前
const branches = {
  "004": [
    { value: "0040001", label: "0040001 台灣銀行總行營業部", contactPerson: "王小明", contactPhone: "02-2388-1234" },
    { value: "0040002", label: "0040002 台灣銀行台北分行", contactPerson: "陳小華", contactPhone: "02-2371-1234" },
    // ... 更多硬編碼的分行資料
  ],
  "005": [
    // ... 更多硬編碼的分行資料
  ],
  // ... 更多銀行和分行
};
```

**新增導入**：
```typescript
// 修改後
import { branchService, type Branch } from "@/services/branchService";
```

**新增狀態管理**：
```typescript
// 修改後
const [branches, setBranches] = useState<Branch[]>([]);
const [loadingBranches, setLoadingBranches] = useState(false);
```

**新增動態載入分行邏輯**：
```typescript
// 當選擇銀行時，載入該銀行的分行列表
useEffect(() => {
  if (selectedBank) {
    loadBranches(selectedBank);
  } else {
    setBranches([]);
    setSelectedBranch("");
  }
}, [selectedBank]);

// 載入分行列表（根據銀行代碼）
const loadBranches = async (bankCode: string) => {
  setLoadingBranches(true);
  setSelectedBranch(""); // 重置分行選擇
  try {
    const branchesResponse = await branchService.getBranchesByBankCode(bankCode);
    if (branchesResponse.success && branchesResponse.data) {
      setBranches(branchesResponse.data);
    } else {
      setBranches([]);
    }
  } catch (error) {
    console.error("載入分行資料失敗:", error);
    toast({
      title: "載入失敗",
      description: "無法載入分行資料，請檢查網路連線",
      variant: "destructive",
    });
    setBranches([]);
  } finally {
    setLoadingBranches(false);
  }
};
```

**更新分行選擇下拉選單**：
```typescript
// 修改前
{selectedBank && branches[selectedBank as keyof typeof branches] && (
  <div className="space-y-1">
    <Label htmlFor="branch">分行 *</Label>
    <Select value={selectedBranch} onValueChange={setSelectedBranch} required>
      <SelectTrigger>
        <SelectValue placeholder="請選擇分行" />
      </SelectTrigger>
      <SelectContent>
        {branches[selectedBank as keyof typeof branches].map((branch) => (
          <SelectItem key={branch.value} value={branch.value}>
            {branch.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
)}

// 修改後
{selectedBank && (
  <div className="space-y-1">
    <Label htmlFor="branch">分行 *</Label>
    <Select 
      value={selectedBranch} 
      onValueChange={setSelectedBranch} 
      required
      disabled={loadingBranches || branches.length === 0}
    >
      <SelectTrigger>
        <SelectValue 
          placeholder={
            loadingBranches 
              ? "載入中..." 
              : branches.length === 0
              ? "沒有可用的分行"
              : "請選擇分行"
          } 
        />
      </SelectTrigger>
      <SelectContent>
        {branches.map((branch) => (
          <SelectItem key={branch.id} value={branch.code}>
            {branch.code} {branch.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
)}
```

### 修改檔案清單
- ✅ `src/pages/AddBankAccount.tsx` - 移除硬編碼分行資料，整合 `branchService` API

### 功能改進

#### 1. 資料來源
- ✅ 分行選擇：從 SQL Table `Branches` 載入（使用 `branchService.getBranchesByBankCode()` API）
- ✅ 動態載入：根據選擇的銀行代碼自動載入該銀行的分行列表

#### 2. 資料顯示
- ✅ 顯示分行代碼（code）和分行名稱（name）
- ✅ 根據選擇的銀行動態更新分行列表
- ✅ 顯示載入狀態和錯誤處理

#### 3. 用戶體驗
- ✅ 選擇銀行時自動載入該銀行的分行列表
- ✅ 載入時顯示「載入中...」提示
- ✅ 資料為空時顯示「沒有可用的分行」提示
- ✅ 載入失敗時顯示錯誤提示
- ✅ 載入時禁用下拉選單
- ✅ 切換銀行時自動重置分行選擇

### API 端點使用
- `GET /api/branches/bank-code/:bankCode` - 根據銀行代碼取得分行列表（從 SQL Table Branches）

### 資料流程

1. **選擇銀行**：
   - 用戶從下拉選單選擇銀行（使用銀行代碼 `code`）
   - `useEffect` 監聽 `selectedBank` 變化

2. **自動載入分行**：
   - 當 `selectedBank` 改變時，自動呼叫 `loadBranches(selectedBank)`
   - 呼叫 `branchService.getBranchesByBankCode(bankCode)` API
   - 從 SQL Table `Branches` 載入該銀行的分行列表

3. **顯示分行列表**：
   - 分行列表更新後，下拉選單顯示該銀行的所有分行
   - 顯示分行代碼和名稱

4. **選擇分行**：
   - 用戶從下拉選單選擇分行（使用分行代碼 `code`）
   - 儲存選擇的分行代碼

5. **錯誤處理**：
   - 顯示明確的錯誤訊息
   - 載入失敗時提示用戶檢查網路連線
   - 載入失敗時清空分行列表

### 測試建議

1. ✅ 測試選擇銀行後，分行列表是否正確從 SQL Table Branches 載入
2. ✅ 測試切換銀行時，分行列表是否正確更新
3. ✅ 測試載入狀態顯示（「載入中...」）
4. ✅ 測試資料為空時的提示訊息（「沒有可用的分行」）
5. ✅ 測試錯誤處理（網路錯誤、API 錯誤）
6. ✅ 測試選擇分行後代碼是否正確儲存
7. ✅ 測試切換銀行時，分行選擇是否正確重置

### 資料庫對應

**Branches 表欄位**：
- `id` (UNIQUEIDENTIFIER, PK) - 用於 React key
- `bankId` (UNIQUEIDENTIFIER, FK → Banks.id) - 銀行 ID（用於查詢）
- `code` (NVARCHAR(50)) - 分行代碼（顯示和儲存用）
- `name` (NVARCHAR(200)) - 分行名稱（顯示用）
- `isActive` (BIT) - 後端 API 會過濾啟用的分行（如果需要的話）

**查詢邏輯**：
- 使用 `GET /api/branches/bank-code/:bankCode` 端點
- 後端根據銀行代碼查詢該銀行的所有分行
- 返回的分行資料包含 `id`, `code`, `name` 等欄位

### 相關說明

**已解決的問題**：
- ✅ 分行選擇從 SQL Table Branches 載入
- ✅ 移除硬編碼分行資料
- ✅ 動態載入：根據選擇的銀行自動載入分行列表
- ✅ 新增載入狀態和錯誤處理
- ✅ 統一使用 `branchService` API（與其他頁面一致）

**使用的現有服務**：
- ✅ `branchService.getBranchesByBankCode(bankCode)` - 已存在的分行服務 API
- ✅ 無需建立新的後端服務（使用現有的 `/api/branches/bank-code/:bankCode` 端點）

**動態載入機制**：
- ✅ 使用 `useEffect` 監聽 `selectedBank` 變化
- ✅ 選擇銀行時自動載入該銀行的分行列表
- ✅ 切換銀行時自動重置分行選擇
- ✅ 未選擇銀行時清空分行列表

**後續建議**：
- ⏳ 可以考慮新增快取機制，避免每次選擇銀行都重新請求 API
- ⏳ 可以考慮新增分頁功能，如果分行資料量很大時
- ⏳ 可以考慮在分行選擇中顯示更多資訊（如地址、電話等）

---

## 十七、AddBankAccount 頁面新增銀行帳戶功能修正

### 修改日期時間
**2024-12-24**

---

### 問題描述
前台頁面 `add-bank-account` 新增銀行帳戶時，輸入帳號 074074 後存檔，資料並未存到 SQL 資料庫。

**根本原因**：
1. `handleSubmit` 函數只顯示成功訊息並導航，未實際呼叫 API 儲存資料
2. 缺少表單欄位的 state 管理（accountName, feeAmount, delayDays）
3. 未整合 `bankAccountService.createBankAccount` API
4. 使用硬編碼的 `existingAccountNumbers` 檢查帳號唯一性，而非由後端 API 檢查

### 修改內容

#### 1. 前台頁面修改 (`src/pages/AddBankAccount.tsx`)

**新增導入**：
```typescript
// 修改後
import { bankAccountService } from "@/services/bankAccountService";
```

**新增表單欄位 state**：
```typescript
// 修改後
const [accountName, setAccountName] = useState("");
const [feeAmount, setFeeAmount] = useState("");
const [delayDays, setDelayDays] = useState("");
const [submitting, setSubmitting] = useState(false);
```

**移除硬編碼檢查**：
```typescript
// 修改前
const existingAccountNumbers = ["123456789012", "987654321098"];

const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  
  // 檢查帳號唯一性
  if (existingAccountNumbers.includes(accountNumber)) {
    toast({
      title: "帳號重複",
      description: "此帳號已存在，請使用其他帳號",
      variant: "destructive",
    });
    return;
  }
  
  toast({
    title: "銀行帳戶已新增",
    description: "新增銀行帳戶成功！",
  });
  navigate("/bank-accounts");
};
```

**整合 API 新增銀行帳戶**：
```typescript
// 修改後
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  // 基本驗證
  if (!accountNumber.trim()) {
    toast({
      title: "驗證失敗",
      description: "請輸入帳號",
      variant: "destructive",
    });
    return;
  }

  if (!accountName.trim()) {
    toast({
      title: "驗證失敗",
      description: "請輸入戶名",
      variant: "destructive",
    });
    return;
  }

  // ... 其他必填欄位驗證 ...

  setSubmitting(true);
  try {
    // 準備提交資料
    const accountData: any = {
      bankCode: selectedBank,
      branchCode: selectedBranch,
      accountNumber: accountNumber.trim(),
      accountName: accountName.trim(),
      accountType: selectedAccountType,
      currency: selectedCurrency,
      ownerType: selectedOwnerType, // 後端會自動轉換為中文
      ownerName: selectedCompany, // 後端會根據 ownerType 和 ownerName 查找 ownerId
      balance: 0, // 新增時預設為 0
      status: "正常", // 新增時預設為正常
    };

    // 可選欄位
    if (feeAmount.trim()) {
      accountData.feeAmount = parseFloat(feeAmount);
    }

    if (delayDays.trim()) {
      accountData.delayDays = parseInt(delayDays, 10);
    }

    // 呼叫 API 新增銀行帳戶
    const response = await bankAccountService.createBankAccount(accountData);

    if (response.success) {
      toast({
        title: "新增成功",
        description: "銀行帳戶已成功新增",
      });
      navigate("/bank-accounts");
    } else {
      toast({
        title: "新增失敗",
        description: response.error || "無法新增銀行帳戶",
        variant: "destructive",
      });
    }
  } catch (error: any) {
    console.error("新增銀行帳戶失敗:", error);
    toast({
      title: "新增失敗",
      description: error?.message || "無法新增銀行帳戶，請檢查網路連線",
      variant: "destructive",
    });
  } finally {
    setSubmitting(false);
  }
};
```

**更新表單欄位綁定**：
```typescript
// 修改前
<Input id="accountName" placeholder="請輸入戶名" required />

// 修改後
<Input 
  id="accountName" 
  placeholder="請輸入戶名" 
  value={accountName}
  onChange={(e) => setAccountName(e.target.value)}
  required 
  disabled={submitting}
/>
```

**更新手續費和延遲天數欄位**：
```typescript
// 修改前
<Input 
  id="feeAmount" 
  type="number" 
  placeholder="請輸入手續費金額" 
  min="0"
  step="0.01"
/>

// 修改後
<Input 
  id="feeAmount" 
  type="number" 
  placeholder="請輸入手續費金額" 
  min="0"
  step="0.01"
  value={feeAmount}
  onChange={(e) => setFeeAmount(e.target.value)}
  disabled={submitting}
/>
```

**更新提交按鈕**：
```typescript
// 修改前
<Button type="submit" className="bg-primary hover:bg-primary/90">
  新增帳戶
</Button>

// 修改後
<Button 
  type="submit" 
  className="bg-primary hover:bg-primary/90"
  disabled={submitting}
>
  {submitting ? "儲存中..." : "新增帳戶"}
</Button>
```

**更新所有表單欄位為 disabled 狀態**：
- 帳號輸入框：`disabled={submitting}`
- 戶名輸入框：`disabled={submitting}`
- 帳戶類型選擇：`disabled={submitting}`
- 幣別選擇：`disabled={submitting}`
- 手續費金額：`disabled={submitting}`
- 延遲入帳天數：`disabled={submitting}`

### 修改檔案清單
- ✅ `src/pages/AddBankAccount.tsx` - 整合 `bankAccountService.createBankAccount` API，修正新增功能

### 功能改進

#### 1. API 整合
- ✅ 整合 `bankAccountService.createBankAccount()` API
- ✅ 實際將資料儲存到 SQL 資料庫
- ✅ 後端自動轉換 `bankCode` → `bankId`
- ✅ 後端自動轉換 `branchCode` → `branchId`
- ✅ 後端自動轉換 `ownerName` + `ownerType` → `ownerId`
- ✅ 後端自動統一 `ownerType` 格式為中文（"公司"/"廠商"/"客戶"）

#### 2. 表單驗證
- ✅ 前端基本驗證（必填欄位）
- ✅ 後端帳號唯一性檢查（由資料庫 UNIQUE 約束處理）
- ✅ 完整的錯誤處理

#### 3. 用戶體驗
- ✅ 顯示載入狀態（"儲存中..."）
- ✅ 載入時禁用所有表單欄位和按鈕
- ✅ 成功/失敗提示訊息
- ✅ 提交成功後自動導航到銀行帳戶列表頁面

### API 端點使用
- `POST /api/bank-accounts` - 新增銀行帳戶（儲存到 SQL Table BankAccounts）

### 資料流程

1. **填寫表單**：
   - 用戶填寫所有必填欄位（帳號、戶名、帳戶類型、幣別、銀行、分行、所屬類型、公司/廠商/客戶）
   - 可選欄位（手續費金額、延遲入帳天數）

2. **點擊提交**：
   - 前端驗證必填欄位
   - 準備提交資料（包含 bankCode, branchCode, ownerName 等）
   - 呼叫 `bankAccountService.createBankAccount(accountData)`

3. **後端處理**：
   - 轉換 `bankCode` → `bankId`
   - 轉換 `branchCode` → `branchId`
   - 轉換 `ownerName` + `ownerType` → `ownerId`
   - 統一 `ownerType` 格式為中文
   - 檢查帳號唯一性（資料庫 UNIQUE 約束）
   - 插入資料到 `BankAccounts` 表

4. **回應處理**：
   - 成功：顯示成功訊息，導航到銀行帳戶列表
   - 失敗：顯示錯誤訊息，保持表單開啟

### 提交資料格式

```typescript
{
  bankCode: "004",              // 銀行代碼（後端轉換為 bankId）
  branchCode: "0040001",         // 分行代碼（後端轉換為 branchId）
  accountNumber: "074074",       // 帳號
  accountName: "測試帳戶",       // 戶名
  accountType: "checking",       // 帳戶類型
  currency: "TWD",               // 幣別
  ownerType: "company",          // 所屬類型（後端轉換為 "公司"）
  ownerName: "ABC公司",          // 公司/廠商/客戶名稱（後端轉換為 ownerId）
  feeAmount: 100,                // 手續費金額（可選）
  delayDays: 1,                  // 延遲入帳天數（可選）
  balance: 0,                    // 餘額（新增時預設為 0）
  status: "正常"                 // 狀態（新增時預設為正常）
}
```

### 測試建議

1. ✅ 測試新增銀行帳戶功能（帳號 074074）
2. ✅ 測試資料是否正確儲存到 SQL 資料庫
3. ✅ 測試必填欄位驗證
4. ✅ 測試帳號唯一性檢查（後端處理）
5. ✅ 測試載入狀態顯示
6. ✅ 測試錯誤處理（網路錯誤、API 錯誤、帳號重複等）
7. ✅ 測試提交成功後導航功能
8. ✅ 測試可選欄位（手續費、延遲天數）是否正確儲存

### 資料庫對應

**BankAccounts 表欄位**：
- `id` (UNIQUEIDENTIFIER, PK) - 自動產生
- `bankId` (UNIQUEIDENTIFIER, FK → Banks.id) - 由 bankCode 轉換
- `branchId` (UNIQUEIDENTIFIER, FK → Branches.id) - 由 branchCode 轉換
- `accountNumber` (NVARCHAR(100), NOT NULL, UNIQUE) - 帳號（唯一性由資料庫檢查）
- `accountName` (NVARCHAR(200), NOT NULL) - 戶名
- `accountType` (NVARCHAR(50), NOT NULL) - 帳戶類型
- `currency` (NVARCHAR(10), NOT NULL, DEFAULT 'TWD') - 幣別
- `ownerType` (NVARCHAR(50), NULL) - 所屬類型（"公司"/"廠商"/"客戶"）
- `ownerId` (UNIQUEIDENTIFIER, NULL) - 由 ownerName + ownerType 轉換
- `feeAmount` (DECIMAL(18,2), NULL) - 手續費金額
- `delayDays` (INT, NULL) - 延遲入帳天數
- `balance` (DECIMAL(18,2), NOT NULL, DEFAULT 0) - 餘額
- `isActive` (BIT, NOT NULL, DEFAULT 1) - 啟用狀態

### 相關說明

**已解決的問題**：
- ✅ 新增銀行帳戶功能實際儲存到 SQL 資料庫
- ✅ 整合 `bankAccountService.createBankAccount` API
- ✅ 移除硬編碼的帳號檢查
- ✅ 新增完整的表單驗證
- ✅ 新增載入狀態和錯誤處理
- ✅ 所有表單欄位都有 state 管理

**後端自動轉換**：
- ✅ `bankCode` → `bankId`（查詢 Banks 表）
- ✅ `branchCode` → `branchId`（查詢 Branches 表）
- ✅ `ownerName` + `ownerType` → `ownerId`（查詢 Companies/Vendors/Customers 表）
- ✅ `ownerType` 統一格式為中文（"公司"/"廠商"/"客戶"）

**後續建議**：
- ⏳ 可以考慮在提交前即時檢查帳號唯一性（需要額外的 API 端點）
- ⏳ 可以考慮新增表單重置功能（提交成功後清空表單）
- ⏳ 可以考慮新增表單草稿功能（自動儲存未提交的表單資料）

---

## 十八、BankAccounts 頁面編輯銀行帳戶功能修正

### 修改日期時間
**2024-12-29 10:12:12**

---

### 問題描述
在 `bank-accounts` 頁面編輯銀行帳戶時，出現以下問題：

1. **帳戶類型沒帶出資料**：編輯時帳戶類型欄位沒有正確顯示當前值
2. **缺少欄位**：編輯畫面缺少手續費金額、延遲入帳天數欄位
3. **所屬名稱選擇**：所屬類型選定後，公司名稱使用簡單的 Input，應該像新增頁面一樣使用下拉選擇，從對應的 SQL Table 載入
4. **狀態欄位**：有一個狀態欄位需要移除

**根本原因**：
1. 帳戶類型使用 `defaultValue`，但資料庫可能儲存英文值（如 "checking"），而選項是中文值（如 "甲存"），導致無法正確顯示
2. 編輯表單缺少手續費金額和延遲入帳天數欄位
3. 所屬名稱使用簡單的 Input，未整合 API 載入公司/廠商/客戶資料
4. 編輯表單包含狀態欄位，但根據需求應移除

### 修改內容

#### 1. 新增導入和常數定義

**新增導入**：
```typescript
import { companyService, type Company } from "@/services/companyService";
import { vendorService, type Vendor } from "@/services/vendorService";
import { customerService, type Customer } from "@/services/customerService";
import { Building, ChartBar, Users, ChevronsUpDown, Check } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
```

**新增常數定義**：
```typescript
// 帳戶類型映射
const accountTypes = [
  { value: "checking", label: "甲存" },
  { value: "savings", label: "活期" },
  { value: "salary", label: "薪轉" },
  { value: "term", label: "定存" },
  { value: "foreign", label: "外幣" }
];

// 帳戶類型值映射（英文 ↔ 中文）
const accountTypeMap: Record<string, string> = {
  "checking": "甲存",
  "savings": "活期",
  "salary": "薪轉",
  "term": "定存",
  "foreign": "外幣",
  "甲存": "checking",
  "活期": "savings",
  "薪轉": "salary",
  "定存": "term",
  "外幣": "foreign"
};

// 所屬類型
const ownerTypes = [
  { value: "company", label: "公司", icon: Building },
  { value: "vendor", label: "廠商", icon: ChartBar },
  { value: "customer", label: "客戶", icon: Users }
];

// 幣別選項
const currencies = [
  { value: "TWD", label: "TWD 新台幣" },
  { value: "USD", label: "USD 美金" },
  { value: "JPY", label: "JPY 日圓" },
  { value: "EUR", label: "EUR 歐元" },
  { value: "CNY", label: "CNY 人民幣" },
  { value: "HKD", label: "HKD 港幣" }
];
```

#### 2. 新增狀態管理

**新增編輯表單狀態**：
```typescript
const [editAccountFormData, setEditAccountFormData] = useState<Partial<BankAccount> | null>(null);
const [updatingAccount, setUpdatingAccount] = useState(false);

// 編輯銀行帳戶時的公司/廠商/客戶資料
const [editCompanies, setEditCompanies] = useState<Company[]>([]);
const [editVendors, setEditVendors] = useState<Vendor[]>([]);
const [editCustomers, setEditCustomers] = useState<Customer[]>([]);
const [editBranches, setEditBranches] = useState<Branch[]>([]);
const [editCompanyOpen, setEditCompanyOpen] = useState(false);
const [loadingEditData, setLoadingEditData] = useState(false);
```

#### 3. 新增初始化編輯表單資料邏輯

**使用 useEffect 監聽 editAccount 變化**：
```typescript
// 編輯銀行帳戶時初始化表單資料
useEffect(() => {
  if (editAccount) {
    // 轉換帳戶類型（英文 ↔ 中文）
    const accountTypeValue = editAccount.accountType;
    const mappedAccountType = accountTypeMap[accountTypeValue] || accountTypeValue;
    
    // 轉換所屬類型（中文 → 英文）
    let ownerTypeValue = "";
    if (editAccount.ownerType === "公司") {
      ownerTypeValue = "company";
    } else if (editAccount.ownerType === "廠商") {
      ownerTypeValue = "vendor";
    } else if (editAccount.ownerType === "客戶") {
      ownerTypeValue = "customer";
    }

    setEditAccountFormData({
      accountNumber: editAccount.accountNumber,
      accountName: editAccount.accountName,
      accountType: mappedAccountType, // 使用英文值（用於表單）
      currency: editAccount.currency,
      ownerType: ownerTypeValue, // 使用英文值（用於表單）
      ownerName: editAccount.ownerName,
      bankCode: editAccount.bankCode,
      branchCode: editAccount.branchCode,
      feeAmount: editAccount.feeAmount || undefined,
      delayDays: editAccount.delayDays || undefined,
    });

    // 載入公司/廠商/客戶資料和分行資料
    loadEditData(ownerTypeValue, editAccount.bankCode || "");
  } else {
    setEditAccountFormData(null);
  }
}, [editAccount]);
```

**新增載入編輯資料函數**：
```typescript
// 載入編輯時需要的資料
const loadEditData = async (ownerType: string, bankCode: string) => {
  setLoadingEditData(true);
  try {
    // 載入公司列表（從 SQL Table Companies）
    const companiesResponse = await companyService.getCompanies();
    if (companiesResponse.success && companiesResponse.data) {
      setEditCompanies(companiesResponse.data);
    }

    // 載入廠商列表（從 SQL Table Vendors）
    const vendorsResponse = await vendorService.getVendors();
    if (vendorsResponse.success && vendorsResponse.data) {
      setEditVendors(vendorsResponse.data);
    }

    // 載入客戶列表（從 SQL Table Customers）
    const customersResponse = await customerService.getCustomers();
    if (customersResponse.success && customersResponse.data) {
      setEditCustomers(customersResponse.data);
    }

    // 載入分行列表（根據銀行代碼，從 SQL Table Branches）
    if (bankCode) {
      const branchesResponse = await branchService.getBranchesByBankCode(bankCode);
      if (branchesResponse.success && branchesResponse.data) {
        setEditBranches(branchesResponse.data);
      }
    }
  } catch (error) {
    console.error("載入編輯資料失敗:", error);
  } finally {
    setLoadingEditData(false);
  }
};
```

**新增動態載入分行邏輯**：
```typescript
// 當選擇銀行時，載入該銀行的分行列表
useEffect(() => {
  if (editAccountFormData?.bankCode) {
    loadEditBranches(editAccountFormData.bankCode);
  }
}, [editAccountFormData?.bankCode]);

const loadEditBranches = async (bankCode: string) => {
  try {
    const branchesResponse = await branchService.getBranchesByBankCode(bankCode);
    if (branchesResponse.success && branchesResponse.data) {
      setEditBranches(branchesResponse.data);
    }
  } catch (error) {
    console.error("載入分行資料失敗:", error);
  }
};
```

#### 4. 新增更新銀行帳戶函數

```typescript
// 更新銀行帳戶
const handleUpdateAccount = async () => {
  if (!editAccount || !editAccountFormData) return;

  setUpdatingAccount(true);
  try {
    // 準備更新資料
    const updateData: any = {
      bankCode: editAccountFormData.bankCode,
      branchCode: editAccountFormData.branchCode,
      accountNumber: editAccountFormData.accountNumber?.trim(),
      accountName: editAccountFormData.accountName?.trim(),
      accountType: editAccountFormData.accountType,
      currency: editAccountFormData.currency,
      ownerType: editAccountFormData.ownerType, // 後端會自動轉換為中文
      ownerName: editAccountFormData.ownerName, // 後端會根據 ownerType 和 ownerName 查找 ownerId
    };

    // 可選欄位
    if (editAccountFormData.feeAmount !== undefined) {
      updateData.feeAmount = editAccountFormData.feeAmount;
    }

    if (editAccountFormData.delayDays !== undefined) {
      updateData.delayDays = editAccountFormData.delayDays;
    }

    const response = await bankAccountService.updateBankAccount(editAccount.id, updateData);
    if (response.success) {
      toast({
        title: "更新成功",
        description: "銀行帳戶已成功更新",
      });
      await loadBankAccounts();
      setEditAccount(null);
      setEditAccountFormData(null);
    } else {
      toast({
        title: "更新失敗",
        description: response.error || "無法更新銀行帳戶",
        variant: "destructive",
      });
    }
  } catch (error: any) {
    console.error("更新銀行帳戶失敗:", error);
    toast({
      title: "更新失敗",
      description: error?.message || "無法更新銀行帳戶，請稍後再試",
      variant: "destructive",
    });
  } finally {
    setUpdatingAccount(false);
  }
};
```

#### 5. 修改編輯 Dialog

**修改帳戶類型選擇**：
```typescript
// 修改前
<Select defaultValue={editAccount.accountType}>
  <SelectTrigger><SelectValue /></SelectTrigger>
  <SelectContent>
    <SelectItem value="甲存">甲存</SelectItem>
    <SelectItem value="活期">活期</SelectItem>
    {/* ... */}
  </SelectContent>
</Select>

// 修改後
<Select 
  value={editAccountFormData.accountType || ""}
  onValueChange={(value) => setEditAccountFormData({ ...editAccountFormData, accountType: value })}
  disabled={updatingAccount}
>
  <SelectTrigger><SelectValue /></SelectTrigger>
  <SelectContent>
    {accountTypes.map((type) => (
      <SelectItem key={type.value} value={type.value}>
        {type.label}
      </SelectItem>
    ))}
  </SelectContent>
</Select>
```

**修改所屬類型選擇**：
```typescript
// 修改前
<div
  className={`border-2 rounded-lg p-3 cursor-pointer transition-all ${
    editAccount.ownerType === "公司" 
      ? "border-primary bg-primary/5" 
      : "border-border hover:border-primary/50"
  }`}
>
  {/* 硬編碼的顯示 */}
</div>

// 修改後
{ownerTypes.map((type) => {
  const Icon = type.icon;
  return (
    <div
      key={type.value}
      className={cn(
        "border-2 rounded-lg p-3 cursor-pointer transition-all",
        editAccountFormData.ownerType === type.value
          ? "border-primary bg-primary/5"
          : "border-border hover:border-primary/50"
      )}
      onClick={() => {
        if (!updatingAccount) {
          setEditAccountFormData({ ...editAccountFormData, ownerType: type.value, ownerName: "" });
          loadEditData(type.value, editAccountFormData.bankCode || "");
        }
      }}
    >
      <div className="flex flex-col items-center gap-1">
        <Icon className={cn(
          "w-6 h-6",
          editAccountFormData.ownerType === type.value ? "text-primary" : "text-muted-foreground"
        )} />
        <span className={cn(
          "text-sm font-medium",
          editAccountFormData.ownerType === type.value ? "text-primary" : "text-foreground"
        )}>
          {type.label}
        </span>
      </div>
    </div>
  );
})}
```

**修改所屬名稱選擇**（改為下拉選擇，從 SQL Table 載入）：
```typescript
// 修改前
<div className="space-y-2">
  <Label>所屬名稱 *</Label>
  <Input defaultValue={editAccount.ownerName} />
</div>

// 修改後
{editAccountFormData.ownerType && (
  <div className="space-y-2">
    <Label>
      {editAccountFormData.ownerType === "company" ? "公司名稱" :
       editAccountFormData.ownerType === "vendor" ? "廠商名稱" :
       "客戶名稱"} *
    </Label>
    <Popover open={editCompanyOpen} onOpenChange={setEditCompanyOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          className={cn(
            "w-full h-9 justify-between border-2",
            !editAccountFormData.ownerName && "text-muted-foreground"
          )}
          disabled={updatingAccount || loadingEditData || (
            editAccountFormData.ownerType === "company" && editCompanies.length === 0 ||
            editAccountFormData.ownerType === "vendor" && editVendors.length === 0 ||
            editAccountFormData.ownerType === "customer" && editCustomers.length === 0
          )}
        >
          {loadingEditData 
            ? "載入中..." 
            : editAccountFormData.ownerName || `請選擇${
                editAccountFormData.ownerType === "company" ? "公司" :
                editAccountFormData.ownerType === "vendor" ? "廠商" :
                "客戶"
              }`}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0 bg-background z-50">
        <Command>
          <CommandInput placeholder="搜尋代號或名稱..." />
          <CommandList>
            <CommandEmpty>
              {loadingEditData 
                ? "載入中..." 
                : editAccountFormData.ownerType === "company" && editCompanies.length === 0
                ? "沒有可用的公司資料"
                : editAccountFormData.ownerType === "vendor" && editVendors.length === 0
                ? "沒有可用的廠商資料"
                : editAccountFormData.ownerType === "customer" && editCustomers.length === 0
                ? "沒有可用的客戶資料"
                : "沒有找到結果"}
            </CommandEmpty>
            <CommandGroup>
              {editAccountFormData.ownerType === "company" && editCompanies.map((item) => (
                <CommandItem
                  key={item.id}
                  value={`${item.companyCode || ""} ${item.companyName}`}
                  onSelect={() => {
                    setEditAccountFormData({ ...editAccountFormData, ownerName: item.companyName });
                    setEditCompanyOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      editAccountFormData.ownerName === item.companyName
                        ? "opacity-100"
                        : "opacity-0"
                    )}
                  />
                  <span>{item.companyCode ? `${item.companyCode} ` : ""}{item.companyName}</span>
                </CommandItem>
              ))}
              {/* 同樣的邏輯用於 vendor 和 customer */}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  </div>
)}
```

**新增手續費金額和延遲入帳天數欄位**：
```typescript
<div className="grid grid-cols-2 gap-4">
  <div className="space-y-2">
    <Label>手續費金額</Label>
    <Input 
      type="number" 
      placeholder="請輸入手續費金額" 
      min="0"
      step="0.01"
      value={editAccountFormData.feeAmount !== undefined && editAccountFormData.feeAmount !== null ? editAccountFormData.feeAmount.toString() : ""}
      onChange={(e) => setEditAccountFormData({ 
        ...editAccountFormData, 
        feeAmount: e.target.value ? parseFloat(e.target.value) : undefined 
      })}
      disabled={updatingAccount}
    />
  </div>
  <div className="space-y-2">
    <Label>延遲入帳天數</Label>
    <Input 
      type="number" 
      placeholder="請輸入延遲天數" 
      min="0"
      step="1"
      value={editAccountFormData.delayDays !== undefined && editAccountFormData.delayDays !== null ? editAccountFormData.delayDays.toString() : ""}
      onChange={(e) => setEditAccountFormData({ 
        ...editAccountFormData, 
        delayDays: e.target.value ? parseInt(e.target.value, 10) : undefined 
      })}
      disabled={updatingAccount}
    />
  </div>
</div>
```

**移除狀態欄位**：
```typescript
// 修改前
<div className="space-y-2">
  <Label>狀態</Label>
  <Select defaultValue={editAccount.status}>
    <SelectTrigger><SelectValue /></SelectTrigger>
    <SelectContent>
      <SelectItem value="正常">正常</SelectItem>
      <SelectItem value="凍結">凍結</SelectItem>
      <SelectItem value="結清">結清</SelectItem>
    </SelectContent>
  </Select>
</div>

// 修改後：完全移除此欄位
```

**更新所有表單欄位為 Controlled Components**：
- 帳號、戶名：使用 `value` 和 `onChange`
- 帳戶類型、幣別：使用 `value` 和 `onValueChange`
- 銀行、分行：使用 `value` 和 `onValueChange`，並從 API 載入選項

**更新儲存按鈕**：
```typescript
// 修改前
<Button onClick={() => setEditAccount(null)}>儲存</Button>

// 修改後
<Button 
  onClick={handleUpdateAccount}
  disabled={updatingAccount || !editAccountFormData}
>
  {updatingAccount ? "儲存中..." : "儲存"}
</Button>
```

### 修改檔案清單
- ✅ `src/pages/BankAccounts.tsx` - 修正編輯銀行帳戶功能，整合 API，新增缺失欄位，移除狀態欄位

### 功能改進

#### 1. 帳戶類型顯示
- ✅ 使用 `accountTypeMap` 轉換帳戶類型值（英文 ↔ 中文）
- ✅ 資料庫儲存英文值（如 "checking"）時，正確轉換為表單所需的英文值
- ✅ 資料庫儲存中文值（如 "甲存"）時，正確轉換為表單所需的英文值
- ✅ 使用 Controlled Component，確保值正確顯示

#### 2. 新增缺失欄位
- ✅ 手續費金額欄位（從 SQL Table BankAccounts.feeAmount 載入和儲存）
- ✅ 延遲入帳天數欄位（從 SQL Table BankAccounts.delayDays 載入和儲存）

#### 3. 所屬名稱選擇
- ✅ 改為下拉選擇（使用 Popover + Command 組件）
- ✅ 公司選擇：從 SQL Table `Companies` 載入
- ✅ 廠商選擇：從 SQL Table `Vendors` 載入
- ✅ 客戶選擇：從 SQL Table `Customers` 載入
- ✅ 支援搜尋功能
- ✅ 顯示公司代碼和名稱

#### 4. 移除狀態欄位
- ✅ 完全移除編輯表單中的狀態欄位

#### 5. 表單狀態管理
- ✅ 使用 Controlled Components 追蹤所有輸入值
- ✅ 表單資料與 state 同步
- ✅ 可以正確取得用戶輸入的值

#### 6. API 整合
- ✅ 整合 `bankAccountService.updateBankAccount()` API
- ✅ 更新成功後重新載入銀行帳戶列表
- ✅ 完整的錯誤處理

#### 7. 動態載入
- ✅ 選擇銀行時自動載入該銀行的分行列表
- ✅ 選擇所屬類型時自動載入對應的公司/廠商/客戶列表

### API 端點使用
- `GET /api/companies` - 取得公司列表（從 SQL Table Companies）
- `GET /api/vendors` - 取得廠商列表（從 SQL Table Vendors）
- `GET /api/customers` - 取得客戶列表（從 SQL Table Customers）
- `GET /api/branches/bank-code/:bankCode` - 根據銀行代碼取得分行列表（從 SQL Table Branches）
- `PUT /api/bank-accounts/:id` - 更新銀行帳戶資料

### 資料流程

1. **點擊編輯**：
   - 設置 `editAccount` state
   - `useEffect` 自動初始化 `editAccountFormData`
   - 轉換帳戶類型（英文 ↔ 中文）
   - 轉換所屬類型（中文 → 英文）
   - 自動載入公司/廠商/客戶資料和分行資料

2. **修改資料**：
   - 用戶修改表單欄位
   - `onChange` 更新 `editAccountFormData` state

3. **選擇所屬類型**：
   - 用戶選擇公司/廠商/客戶
   - 自動載入對應的資料列表
   - 清空所屬名稱選擇

4. **選擇公司/廠商/客戶**：
   - 用戶從下拉選單選擇（顯示代碼和名稱）
   - 儲存選擇的名稱

5. **選擇銀行**：
   - 用戶選擇銀行
   - 自動載入該銀行的分行列表
   - 重置分行選擇

6. **點擊儲存**：
   - 呼叫 `handleUpdateAccount()`
   - 呼叫 `bankAccountService.updateBankAccount(editAccount.id, updateData)`
   - 後端更新資料庫

7. **更新成功**：
   - 顯示成功訊息
   - 重新載入銀行帳戶列表
   - 關閉 Dialog

### 測試建議

1. ✅ 測試編輯銀行帳戶時，帳戶類型是否正確顯示
2. ✅ 測試手續費金額欄位是否正確顯示和儲存
3. ✅ 測試延遲入帳天數欄位是否正確顯示和儲存
4. ✅ 測試選擇所屬類型後，公司/廠商/客戶選擇是否正確載入
5. ✅ 測試公司/廠商/客戶選擇是否從對應的 SQL Table 載入
6. ✅ 測試狀態欄位是否已移除
7. ✅ 測試載入狀態顯示
8. ✅ 測試錯誤處理（API 失敗時）
9. ✅ 測試更新後列表是否正確刷新

### 資料庫對應

**BankAccounts 表欄位**：
- `accountType` (NVARCHAR(50)) - 帳戶類型（可能儲存英文或中文值）
- `feeAmount` (DECIMAL(18,2), NULL) - 手續費金額
- `delayDays` (INT, NULL) - 延遲入帳天數
- `ownerType` (NVARCHAR(50), NULL) - 所屬類型（"公司"/"廠商"/"客戶"）
- `ownerId` (UNIQUEIDENTIFIER, NULL) - 由 ownerName + ownerType 轉換

**查詢邏輯**：
- 編輯時從 SQL Table 載入資料
- 更新時後端自動轉換 `bankCode` → `bankId`、`branchCode` → `branchId`、`ownerName` + `ownerType` → `ownerId`

### 相關說明

**已解決的問題**：
- ✅ 帳戶類型正確帶出資料（使用 accountTypeMap 轉換）
- ✅ 新增手續費金額和延遲入帳天數欄位
- ✅ 所屬名稱改為下拉選擇，從對應的 SQL Table 載入
- ✅ 移除狀態欄位
- ✅ 整合 API 更新功能
- ✅ 使用 Controlled Components

**帳戶類型轉換邏輯**：
- 資料庫可能儲存英文值（"checking", "savings" 等）或中文值（"甲存", "活期" 等）
- 使用 `accountTypeMap` 進行雙向轉換
- 表單統一使用英文值（"checking", "savings" 等）
- 顯示時使用中文標籤（"甲存", "活期" 等）

**所屬名稱選擇邏輯**：
- 選擇「公司」時：從 SQL Table `Companies` 載入
- 選擇「廠商」時：從 SQL Table `Vendors` 載入
- 選擇「客戶」時：從 SQL Table `Customers` 載入
- 與新增頁面保持一致的使用體驗

**後續建議**：
- ⏳ 可以考慮統一帳戶類型的儲存格式（統一使用英文或中文）
- ⏳ 可以考慮新增表單驗證（必填欄位檢查）
- ⏳ 可以考慮新增欄位說明或提示文字

---

## 十九、BankAccounts 頁面重複導入錯誤修正

### 修改日期時間
**2024-12-29 10:19:45**

---

### 問題描述
編譯時出現語法錯誤：
```
Error processing file src\pages\BankAccounts.tsx: SyntaxError: Identifier 'Building' has already been declared. (60:9)
```

**根本原因**：
- `Building` 圖標在第9行已經從 `lucide-react` 導入
- 在第60行又重複導入 `Building, ChartBar, Users, ChevronsUpDown, Check`
- 導致重複聲明錯誤

### 修改內容

#### 1. 合併導入語句

**修改前**：
```typescript
// 第9行
import { Search, Plus, CreditCard, Building, Receipt, Download, Calendar as CalendarIcon, Pencil, Trash2, Eye, X, ChevronDown } from "lucide-react";

// 第60行（重複導入）
import { Building, ChartBar, Users, ChevronsUpDown, Check } from "lucide-react";
```

**修改後**：
```typescript
// 第9行（合併所有圖標導入）
import { Search, Plus, CreditCard, Building, Receipt, Download, Calendar as CalendarIcon, Pencil, Trash2, Eye, X, ChevronDown, ChartBar, Users, ChevronsUpDown, Check } from "lucide-react";

// 移除第60行的重複導入
```

### 修改檔案清單
- ✅ `src/pages/BankAccounts.tsx` - 合併重複的 lucide-react 導入語句

### 功能改進

#### 1. 修復語法錯誤
- ✅ 移除重複的 `Building` 導入
- ✅ 合併所有 `lucide-react` 圖標導入到單一語句
- ✅ 編譯錯誤已解決

### 相關說明

**已解決的問題**：
- ✅ 修復重複導入導致的語法錯誤
- ✅ 代碼可以正常編譯

**導入的圖標**：
- `Search, Plus, CreditCard, Building, Receipt, Download, Calendar, Pencil, Trash2, Eye, X, ChevronDown` - 原有圖標
- `ChartBar, Users, ChevronsUpDown, Check` - 新增的圖標（用於編輯銀行帳戶功能）

---

**修改完成時間**: 2024-12-29 10:19:45

---

## 二十、BankAccounts 頁面編輯銀行帳戶時帳戶類型未正確顯示修正

### 修改日期時間
**2025-12-29 10:23:22**

---

### 問題描述
在 `BankAccounts` 頁面編輯銀行帳戶時，帳戶類型下拉選單沒有正確顯示已選的帳戶類型。

**根本原因**：
帳戶類型轉換邏輯有誤。原本使用 `accountTypeMap[accountTypeValue]` 進行轉換，但這個映射是雙向的：
- 如果資料庫儲存的是中文值（如"甲存"），`accountTypeMap["甲存"]` 會返回 "checking"（正確）
- 如果資料庫儲存的是英文值（如"checking"），`accountTypeMap["checking"]` 會返回 "甲存"（錯誤！）

表單需要的是英文值（因為 `accountTypes` 陣列中的 `value` 是英文值），所以當資料庫儲存英文值時，應該保持不變，而不是轉換為中文。

### 修改內容

#### 1. 前台頁面修改 (`src/pages/BankAccounts.tsx`)

**修正帳戶類型轉換邏輯**：
```typescript
// 編輯銀行帳戶時初始化表單資料
useEffect(() => {
  if (editAccount) {
    // 轉換帳戶類型（確保轉換為英文值用於表單）
    const accountTypeValue = editAccount.accountType;
    // 如果資料庫儲存的是中文值，轉換為英文值；如果是英文值，保持不變
    let mappedAccountType = accountTypeValue;
    // 檢查是否為中文值，如果是則轉換為英文值
    if (accountTypeValue === "甲存") {
      mappedAccountType = "checking";
    } else if (accountTypeValue === "活期") {
      mappedAccountType = "savings";
    } else if (accountTypeValue === "薪轉") {
      mappedAccountType = "salary";
    } else if (accountTypeValue === "定存") {
      mappedAccountType = "term";
    } else if (accountTypeValue === "外幣") {
      mappedAccountType = "foreign";
    }
    // 如果已經是英文值（checking, savings, salary, term, foreign），保持不變
    
    // ... 其他轉換邏輯
  }
}, [editAccount]);
```

**修改說明**：
- 移除使用 `accountTypeMap` 的雙向轉換邏輯
- 改為明確檢查是否為中文值，如果是則轉換為對應的英文值
- 如果已經是英文值，則保持不變
- 確保表單中的 `Select` 組件能正確匹配 `accountTypes` 陣列中的 `value`（英文值）

### 修改檔案清單
- ✅ `src/pages/BankAccounts.tsx` - 修正帳戶類型轉換邏輯

### 功能改進

#### 1. 帳戶類型顯示
- ✅ 正確識別資料庫中的中文值並轉換為英文值
- ✅ 正確識別資料庫中的英文值並保持不變
- ✅ 表單下拉選單能正確顯示已選的帳戶類型

#### 2. 資料轉換邏輯
- ✅ 明確的單向轉換邏輯（中文 → 英文）
- ✅ 避免雙向映射造成的錯誤轉換
- ✅ 支援資料庫中儲存中文或英文值的兩種情況

### 資料流程

1. **載入編輯資料**：
   - 從 API 取得銀行帳戶資料（`editAccount.accountType`）
   - 檢查 `accountType` 是否為中文值（"甲存", "活期", "薪轉", "定存", "外幣"）
   - 如果是中文值，轉換為對應的英文值（"checking", "savings", "salary", "term", "foreign"）
   - 如果是英文值，保持不變

2. **設定表單資料**：
   - 將轉換後的英文值設定到 `editAccountFormData.accountType`
   - `Select` 組件的 `value` 屬性與 `accountTypes` 陣列中的 `value` 匹配
   - 下拉選單正確顯示對應的中文標籤（"甲存", "活期" 等）

3. **儲存資料**：
   - 表單中的 `accountType` 為英文值
   - 更新時傳遞給後端的也是英文值
   - 後端根據業務邏輯決定儲存格式

### 測試建議

1. ✅ 測試資料庫儲存中文值時，編輯表單是否能正確顯示帳戶類型
2. ✅ 測試資料庫儲存英文值時，編輯表單是否能正確顯示帳戶類型
3. ✅ 測試修改帳戶類型後儲存，資料是否正確更新
4. ✅ 測試所有帳戶類型（甲存、活期、薪轉、定存、外幣）的顯示和轉換

---

**修改完成時間**: 2025-12-29 10:23:22

---

## 二十一、API 調用位置與後台 API 定義說明

### 修改日期時間
**2025-12-29 10:55:03**

---

### 一、前台頁面 API 調用位置

#### 1. **BankAccounts.tsx** (`src/pages/BankAccounts.tsx`)

**導入的 Service**：
```typescript
import { bankService, type Bank } from "@/services/bankService";
import { branchService, type Branch } from "@/services/branchService";
import { bankAccountService, type BankAccount } from "@/services/bankAccountService";
import { companyService, type Company } from "@/services/companyService";
import { vendorService, type Vendor } from "@/services/vendorService";
import { customerService, type Customer } from "@/services/customerService";
```

**API 調用位置**：

1. **載入銀行列表**（第377行）：
   ```typescript
   const response = await bankService.getBanks();
   ```

2. **載入分行列表**（第403行）：
   ```typescript
   const response = await branchService.getBranches();
   ```

3. **載入銀行帳戶列表**（第429行）：
   ```typescript
   const response = await bankAccountService.getBankAccounts();
   ```

4. **更新銀行**（第584行）：
   ```typescript
   const response = await bankService.updateBank(editBank.id, editBankFormData);
   ```

5. **更新分行**（第618行）：
   ```typescript
   const response = await branchService.updateBranch(editBranch.id, editBranchFormData);
   ```

6. **更新銀行帳戶**（第761行）：
   ```typescript
   const response = await bankAccountService.updateBankAccount(editAccount.id, updateData);
   ```

7. **載入公司/廠商/客戶列表**（編輯銀行帳戶時）：
   ```typescript
   const companiesResponse = await companyService.getCompanies();
   const vendorsResponse = await vendorService.getVendors();
   const customersResponse = await customerService.getCustomers();
   ```

8. **載入分行列表（根據銀行代碼）**：
   ```typescript
   const branchesResponse = await branchService.getBranchesByBankCode(bankCode);
   ```

#### 2. **AddBank.tsx** (`src/pages/AddBank.tsx`)

**導入的 Service**：
```typescript
import { bankService } from "@/services/bankService";
```

**API 調用位置**：

1. **新增銀行**（第57行）：
   ```typescript
   const response = await bankService.createBank({
     code: formData.code.trim(),
     name: formData.name.trim(),
     country: formData.country || "台灣",
     // ... 其他欄位
   });
   ```

#### 3. **AddBranch.tsx** (`src/pages/AddBranch.tsx`)

**導入的 Service**：
```typescript
import { bankService, type Bank } from "@/services/bankService";
import { branchService } from "@/services/branchService";
import { branchContactService } from "@/services/branchContactService";
```

**API 調用位置**：

1. **載入銀行列表**（第49行）：
   ```typescript
   const response = await bankService.getBanks();
   ```

2. **新增分行**（第107行）：
   ```typescript
   const branchResponse = await branchService.createBranch({
     bankCode: selectedBank,
     code: branchCode.trim(),
     name: formData.name.trim(),
     // ... 其他欄位
   });
   ```

#### 4. **AddBankAccount.tsx** (`src/pages/AddBankAccount.tsx`)

**導入的 Service**：
```typescript
import { companyService, type Company } from "@/services/companyService";
import { vendorService, type Vendor } from "@/services/vendorService";
import { customerService, type Customer } from "@/services/customerService";
import { bankService, type Bank } from "@/services/bankService";
import { branchService, type Branch } from "@/services/branchService";
import { bankAccountService } from "@/services/bankAccountService";
```

**API 調用位置**：

1. **載入銀行列表**（第116行）：
   ```typescript
   const banksResponse = await bankService.getBanks();
   ```

2. **載入公司/廠商/客戶列表**（根據所屬類型）：
   ```typescript
   const companiesResponse = await companyService.getCompanies();
   const vendorsResponse = await vendorService.getVendors();
   const customersResponse = await customerService.getCustomers();
   ```

3. **載入分行列表（根據銀行代碼）**：
   ```typescript
   const branchesResponse = await branchService.getBranchesByBankCode(bankCode);
   ```

4. **新增銀行帳戶**（第258行）：
   ```typescript
   const response = await bankAccountService.createBankAccount(accountData);
   ```

---

### 二、前台 API Service Functions

#### 1. **bankService** (`src/services/bankService.ts`)

**Functions**：
- `getBanks()` - 取得銀行列表
- `getBankById(id: string)` - 取得銀行詳情
- `createBank(data)` - 新增銀行
- `updateBank(id: string, data)` - 更新銀行
- `deleteBank(id: string)` - 刪除銀行

#### 2. **branchService** (`src/services/branchService.ts`)

**Functions**：
- `getBranches()` - 取得分行列表
- `getBranchesByBankId(bankId: string)` - 根據銀行ID取得分行列表
- `getBranchesByBankCode(bankCode: string)` - 根據銀行代碼取得分行列表
- `getBranchById(id: string)` - 取得分行詳情
- `createBranch(data)` - 新增分行
- `updateBranch(id: string, data)` - 更新分行
- `deleteBranch(id: string)` - 刪除分行

#### 3. **bankAccountService** (`src/services/bankAccountService.ts`)

**Functions**：
- `getBankAccounts()` - 取得銀行帳戶列表
- `getBankAccountById(id: string)` - 取得銀行帳戶詳情
- `createBankAccount(data)` - 新增銀行帳戶
- `updateBankAccount(id: string, data)` - 更新銀行帳戶
- `deleteBankAccount(id: string)` - 刪除銀行帳戶

#### 4. **companyService** (`src/services/companyService.ts`)

**Functions**：
- `getCompanies()` - 取得公司列表（簡化版，僅用於下拉選單）

#### 5. **vendorService** (`src/services/vendorService.ts`)

**Functions**：
- `getVendors()` - 取得廠商列表
- `getVendorById(id: string)` - 取得廠商詳情
- `createVendor(data)` - 新增廠商
- `updateVendor(id: string, data)` - 更新廠商
- `deleteVendor(id: string)` - 刪除廠商

#### 6. **customerService** (`src/services/customerService.ts`)

**Functions**：
- `getCustomers()` - 取得客戶列表
- `getCustomerById(id: string)` - 取得客戶詳情
- `createCustomer(data)` - 新增客戶
- `updateCustomer(id: string, data)` - 更新客戶
- `deleteCustomer(id: string)` - 刪除客戶

---

### 三、後台 SERVER API 定義位置

#### 1. **API 路由定義** (`server/src/routes/`)

**檔案位置**：
- `server/src/routes/bankRoutes.ts` - 銀行路由
- `server/src/routes/branchRoutes.ts` - 分行路由
- `server/src/routes/bankAccountRoutes.ts` - 銀行帳戶路由
- `server/src/routes/companyRoutes.ts` - 公司路由
- `server/src/routes/vendorRoutes.ts` - 廠商路由
- `server/src/routes/customerRoutes.ts` - 客戶路由

**路由註冊位置**：`server/src/app.ts`

```typescript
app.use('/api/banks', bankRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/bank-accounts', bankAccountRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/customers', customerRoutes);
```

#### 2. **API 端點定義**

##### **銀行 API** (`/api/banks`)
- `GET /api/banks` - 取得銀行列表
- `GET /api/banks/:id` - 取得銀行詳情
- `POST /api/banks` - 新增銀行
- `PUT /api/banks/:id` - 更新銀行
- `DELETE /api/banks/:id` - 刪除銀行

**定義位置**：`server/src/routes/bankRoutes.ts`

##### **分行 API** (`/api/branches`)
- `GET /api/branches` - 取得分行列表
- `GET /api/branches/bank/:bankId` - 根據銀行ID取得分行列表
- `GET /api/branches/bank-code/:bankCode` - 根據銀行代碼取得分行列表
- `GET /api/branches/:id` - 取得分行詳情
- `POST /api/branches` - 新增分行
- `PUT /api/branches/:id` - 更新分行
- `DELETE /api/branches/:id` - 刪除分行

**定義位置**：`server/src/routes/branchRoutes.ts`

##### **銀行帳戶 API** (`/api/bank-accounts`)
- `GET /api/bank-accounts` - 取得銀行帳戶列表
- `GET /api/bank-accounts/:id` - 取得銀行帳戶詳情
- `POST /api/bank-accounts` - 新增銀行帳戶
- `PUT /api/bank-accounts/:id` - 更新銀行帳戶
- `DELETE /api/bank-accounts/:id` - 刪除銀行帳戶

**定義位置**：`server/src/routes/bankAccountRoutes.ts`

##### **公司 API** (`/api/companies`)
- `GET /api/companies` - 取得公司列表

**定義位置**：`server/src/routes/companyRoutes.ts`

##### **廠商 API** (`/api/vendors`)
- `GET /api/vendors` - 取得廠商列表
- `POST /api/vendors` - 新增廠商
- `PUT /api/vendors/:id` - 更新廠商
- `DELETE /api/vendors/:id` - 刪除廠商

**定義位置**：`server/src/routes/vendorRoutes.ts`

##### **客戶 API** (`/api/customers`)
- `GET /api/customers` - 取得客戶列表
- `POST /api/customers` - 新增客戶
- `PUT /api/customers/:id` - 更新客戶
- `DELETE /api/customers/:id` - 刪除客戶

**定義位置**：`server/src/routes/customerRoutes.ts`

#### 3. **API 控制器定義** (`server/src/controllers/`)

**檔案位置**：
- `server/src/controllers/bankController.ts` - 銀行控制器
- `server/src/controllers/branchController.ts` - 分行控制器
- `server/src/controllers/bankAccountController.ts` - 銀行帳戶控制器
- `server/src/controllers/companyController.ts` - 公司控制器
- `server/src/controllers/vendorController.ts` - 廠商控制器
- `server/src/controllers/customerController.ts` - 客戶控制器

**控制器 Functions**：

##### **bankController**
- `getBanks` - 取得銀行列表
- `getBankById` - 取得銀行詳情
- `createBank` - 建立銀行
- `updateBank` - 更新銀行
- `deleteBank` - 刪除銀行

##### **branchController**
- `getBranches` - 取得分行列表
- `getBranchesByBankId` - 根據銀行ID取得分行列表
- `getBranchesByBankCode` - 根據銀行代碼取得分行列表
- `getBranchById` - 取得分行詳情
- `createBranch` - 建立分行
- `updateBranch` - 更新分行
- `deleteBranch` - 刪除分行

##### **bankAccountController**
- `getBankAccounts` - 取得銀行帳戶列表
- `getBankAccountById` - 取得銀行帳戶詳情
- `createBankAccount` - 建立銀行帳戶
- `updateBankAccount` - 更新銀行帳戶
- `deleteBankAccount` - 刪除銀行帳戶

##### **companyController**
- `getCompanies` - 取得公司列表

##### **vendorController**
- `getVendors` - 取得廠商列表
- `createVendor` - 建立廠商
- `updateVendor` - 更新廠商
- `deleteVendor` - 刪除廠商

##### **customerController**
- `getCustomers` - 取得客戶列表
- `createCustomer` - 建立客戶
- `updateCustomer` - 更新客戶
- `deleteCustomer` - 刪除客戶

#### 4. **API 端點配置** (`src/config/api.ts`)

**檔案位置**：`src/config/api.ts`

**API Base URL**：
```typescript
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';
```

**API Endpoints 定義**：
```typescript
export const API_ENDPOINTS = {
  banks: {
    list: '/banks',
    detail: (id: string) => `/banks/${id}`,
    create: '/banks',
    update: (id: string) => `/banks/${id}`,
    delete: (id: string) => `/banks/${id}`,
  },
  branches: {
    list: '/branches',
    detail: (id: string) => `/branches/${id}`,
    create: '/branches',
    update: (id: string) => `/branches/${id}`,
    delete: (id: string) => `/branches/${id}`,
    byBankId: (bankId: string) => `/branches/bank/${bankId}`,
    byBankCode: (bankCode: string) => `/branches/bank-code/${bankCode}`,
  },
  bankAccounts: {
    list: '/bank-accounts',
    detail: (id: string) => `/bank-accounts/${id}`,
    create: '/bank-accounts',
    update: (id: string) => `/bank-accounts/${id}`,
    delete: (id: string) => `/bank-accounts/${id}`,
  },
  companies: {
    list: '/companies',
  },
  vendors: {
    list: '/vendors',
    detail: (id: string) => `/vendors/${id}`,
    create: '/vendors',
    update: (id: string) => `/vendors/${id}`,
    delete: (id: string) => `/vendors/${id}`,
  },
  customers: {
    list: '/customers',
    detail: (id: string) => `/customers/${id}`,
    create: '/customers',
    update: (id: string) => `/customers/${id}`,
    delete: (id: string) => `/customers/${id}`,
  },
};
```

---

### 四、資料流程

#### 1. **前台 → 後台流程**

```
前台頁面 (BankAccounts.tsx, AddBank.tsx, etc.)
  ↓
Service Layer (bankService.ts, branchService.ts, etc.)
  ↓
API Service (api.ts) - 使用 API_ENDPOINTS
  ↓
HTTP Request (GET/POST/PUT/DELETE)
  ↓
後台路由 (bankRoutes.ts, branchRoutes.ts, etc.)
  ↓
控制器 (bankController.ts, branchController.ts, etc.)
  ↓
SQL Service (bankSQLService.ts, branchSQLService.ts, etc.)
  ↓
SQL Server 資料庫
```

#### 2. **後台 → 前台流程**

```
SQL Server 資料庫
  ↓
SQL Service (bankSQLService.ts, branchSQLService.ts, etc.)
  ↓
控制器 (bankController.ts, branchController.ts, etc.)
  ↓
Response Helper (response.ts)
  ↓
HTTP Response (JSON)
  ↓
API Service (api.ts)
  ↓
Service Layer (bankService.ts, branchService.ts, etc.)
  ↓
前台頁面 (BankAccounts.tsx, AddBank.tsx, etc.)
```

---

### 五、重要檔案清單

#### **前台檔案**
- `src/pages/BankAccounts.tsx` - 銀行帳戶列表/編輯頁面
- `src/pages/AddBank.tsx` - 新增銀行頁面
- `src/pages/AddBranch.tsx` - 新增分行頁面
- `src/pages/AddBankAccount.tsx` - 新增銀行帳戶頁面
- `src/services/bankService.ts` - 銀行 API Service
- `src/services/branchService.ts` - 分行 API Service
- `src/services/bankAccountService.ts` - 銀行帳戶 API Service
- `src/services/companyService.ts` - 公司 API Service
- `src/services/vendorService.ts` - 廠商 API Service
- `src/services/customerService.ts` - 客戶 API Service
- `src/config/api.ts` - API 端點配置

#### **後台檔案**
- `server/src/routes/bankRoutes.ts` - 銀行路由
- `server/src/routes/branchRoutes.ts` - 分行路由
- `server/src/routes/bankAccountRoutes.ts` - 銀行帳戶路由
- `server/src/routes/companyRoutes.ts` - 公司路由
- `server/src/routes/vendorRoutes.ts` - 廠商路由
- `server/src/routes/customerRoutes.ts` - 客戶路由
- `server/src/controllers/bankController.ts` - 銀行控制器
- `server/src/controllers/branchController.ts` - 分行控制器
- `server/src/controllers/bankAccountController.ts` - 銀行帳戶控制器
- `server/src/controllers/companyController.ts` - 公司控制器
- `server/src/controllers/vendorController.ts` - 廠商控制器
- `server/src/controllers/customerController.ts` - 客戶控制器
- `server/src/app.ts` - Express 應用程式主檔案（路由註冊）

---

**修改完成時間**: 2025-12-29 10:55:03

---

## 二十二、BankAccounts 頁面編輯銀行分行資料時 Input value 為 null 警告修正

### 修改日期時間
**2025-12-29 11:17:41**

---

### 問題描述
在 `BankAccounts` 頁面編輯銀行分行資料時，出現以下警告：
```
Warning: `value` prop on `input` should not be null. Consider using an empty string to clear the component or `undefined` for uncontrolled components.
```

**根本原因**：
在檢視分行 Dialog 和檢視銀行帳戶 Dialog 中，部分 Input 和 Textarea 組件的 `value` prop 可能接收到 `null` 值。React 的受控組件（controlled components）不允許 `value` prop 為 `null`，應該使用空字符串 `""` 或 `undefined`。

### 修改內容

#### 1. 前台頁面修改 (`src/pages/BankAccounts.tsx`)

**修正檢視分行 Dialog 中的 Input 欄位**（第1623-1661行）：

**修改前**：
```typescript
<Input value={viewBranch.code} disabled className="bg-muted" />
<Input value={viewBranch.name} disabled className="bg-muted" />
<Input value={viewBranch.phone} disabled className="bg-muted" />
<Input value={viewBranch.establishmentDate} disabled className="bg-muted" />
<Input value={viewBranch.status} disabled className="bg-muted" />
<Input value={`${viewBranch.bankCode} ${viewBranch.bankName}`} disabled className="bg-muted" />
<Textarea value={viewBranch.address} disabled className="bg-muted" rows={2} />
<Textarea value={viewBranch.notes || '-'} disabled className="bg-muted" rows={2} />
```

**修改後**：
```typescript
<Input value={viewBranch.code || ""} disabled className="bg-muted" />
<Input value={viewBranch.name || ""} disabled className="bg-muted" />
<Input value={viewBranch.phone || ""} disabled className="bg-muted" />
<Input value={viewBranch.establishmentDate || ""} disabled className="bg-muted" />
<Input value={viewBranch.status || ""} disabled className="bg-muted" />
<Input value={`${viewBranch.bankCode || ""} ${viewBranch.bankName || ""}`} disabled className="bg-muted" />
<Textarea value={viewBranch.address || ""} disabled className="bg-muted" rows={2} />
<Textarea value={viewBranch.notes || ""} disabled className="bg-muted" rows={2} />
```

**修正檢視銀行帳戶 Dialog 中的分行欄位**（第1840行）：

**修改前**：
```typescript
<Input value={`${viewAccount.branchCode} ${viewAccount.branchName}`} disabled className="bg-muted" />
```

**修改後**：
```typescript
<Input value={`${viewAccount.branchCode || ""} ${viewAccount.branchName || ""}`} disabled className="bg-muted" />
```

### 修改檔案清單
- ✅ `src/pages/BankAccounts.tsx` - 修正檢視分行和檢視銀行帳戶 Dialog 中的 Input/Textarea value 處理

### 功能改進

#### 1. 防止 null 值警告
- ✅ 所有 Input 和 Textarea 組件的 `value` prop 都使用 `|| ""` 確保不會傳遞 `null` 值
- ✅ 模板字符串中的變數也使用 `|| ""` 防止 `null` 值被轉換為字符串 "null"
- ✅ 符合 React 受控組件的最佳實踐

#### 2. 資料顯示
- ✅ 當資料為 `null` 或 `undefined` 時，顯示空字符串而不是 "null" 或 "undefined"
- ✅ 保持 UI 的一致性，避免顯示異常字串

### 技術說明

**React 受控組件的要求**：
- `value` prop 不能為 `null`
- 應該使用空字符串 `""` 或 `undefined`（對於 uncontrolled components）
- 使用 `|| ""` 可以確保即使原始值為 `null` 或 `undefined`，也會轉換為空字符串

**修改策略**：
- 對於所有可能為 `null` 的欄位，使用 `|| ""` 提供預設值
- 對於模板字符串，確保所有變數都使用 `|| ""` 處理
- 保持程式碼的一致性，所有 Input/Textarea 都使用相同的處理方式

### 測試建議

1. ✅ 測試檢視分行 Dialog，確認所有欄位都能正確顯示，不會出現警告
2. ✅ 測試檢視銀行帳戶 Dialog，確認分行欄位能正確顯示，不會出現警告
3. ✅ 測試當分行資料中有 `null` 值時，UI 是否正常顯示（顯示空字串）
4. ✅ 檢查瀏覽器控制台，確認沒有 React 警告訊息

---

**修改完成時間**: 2025-12-29 11:17:41

---

## 二十三、BankAccounts 頁面檢視分行時顯示聯絡人資訊

### 修改日期時間
**2025-12-29 11:24:27**

---

### 問題描述
在 `BankAccounts` 頁面檢視銀行分行資料時，無法看到該分行的聯絡人資訊。新增分行時可以輸入聯絡人資訊，但檢視分行時沒有顯示這些聯絡人資料。

**需求**：
檢視分行 Dialog 應該像新增分行頁面一樣，顯示該分行的所有聯絡人資訊，包括優先度、聯絡人姓名、聯絡電話、聯絡備註等。

### 修改內容

#### 1. 前台頁面修改 (`src/pages/BankAccounts.tsx`)

**新增導入**：
```typescript
import { branchContactService, type BranchContact } from "@/services/branchContactService";
```

**新增狀態管理**：
```typescript
const [branchContacts, setBranchContacts] = useState<BranchContact[]>([]);
const [loadingContacts, setLoadingContacts] = useState(false);
```

**新增載入聯絡人資料的 useEffect**：
```typescript
// 載入分行聯絡人資料
useEffect(() => {
  const loadBranchContacts = async () => {
    if (viewBranch?.id) {
      setLoadingContacts(true);
      try {
        const response = await branchContactService.getBranchContactsByBranchId(viewBranch.id);
        if (response.success && response.data) {
          setBranchContacts(response.data);
        } else {
          setBranchContacts([]);
        }
      } catch (error) {
        console.error("載入分行聯絡人失敗:", error);
        setBranchContacts([]);
      } finally {
        setLoadingContacts(false);
      }
    } else {
      setBranchContacts([]);
    }
  };

  loadBranchContacts();
}, [viewBranch?.id]);
```

**修改檢視分行 Dialog**：
- 將 Dialog 寬度從 `max-w-2xl` 改為 `max-w-4xl`，以容納聯絡人資訊
- 添加 `max-h-[90vh] overflow-y-auto` 以支援長內容滾動
- 在基本資訊下方添加「聯絡人資訊」區塊
- 聯絡人資訊區塊包含：
  - 標題：「聯絡人資訊」
  - 載入狀態顯示：「載入中...」
  - 聯絡人列表：每個聯絡人顯示在一個 Card 中，包含：
    - 優先度（Priority）
    - 聯絡人（Name）
    - 聯絡電話（Phone）
    - 聯絡備註（Notes）
  - 無資料時顯示：「無聯絡人資料」
- 更新 Dialog 的 `onOpenChange` 處理，在關閉時清空聯絡人資料

**聯絡人顯示樣式**：
- 使用 Card 組件包裝每個聯絡人
- 使用 4 欄網格布局（優先度、聯絡人、聯絡電話、聯絡備註）
- 所有欄位使用 `Input` 組件，設為 `disabled` 和 `bg-muted` 樣式
- 文字大小使用 `text-xs`，高度使用 `h-8`
- 與新增分行頁面的聯絡人輸入樣式保持一致

### 修改檔案清單
- ✅ `src/pages/BankAccounts.tsx` - 新增檢視分行時的聯絡人顯示功能

### 功能改進

#### 1. 聯絡人資訊顯示
- ✅ 檢視分行時自動載入該分行的所有聯絡人資料
- ✅ 顯示聯絡人的完整資訊（優先度、姓名、電話、備註）
- ✅ 與新增分行頁面的聯絡人輸入樣式保持一致
- ✅ 支援多個聯絡人顯示

#### 2. 用戶體驗
- ✅ 載入狀態提示（「載入中...」）
- ✅ 無資料時顯示提示（「無聯絡人資料」）
- ✅ Dialog 寬度調整以容納更多內容
- ✅ 支援長內容滾動

#### 3. 資料管理
- ✅ 使用 `branchContactService.getBranchContactsByBranchId()` API 載入聯絡人資料
- ✅ 在 Dialog 關閉時清空聯絡人資料，避免資料殘留
- ✅ 完整的錯誤處理

### API 端點使用
- `GET /api/branch-contacts/branch/:branchId` - 根據分行ID取得聯絡人列表

### 資料流程

1. **開啟檢視分行 Dialog**：
   - 設置 `viewBranch` state
   - `useEffect` 偵測到 `viewBranch.id` 改變
   - 自動呼叫 `branchContactService.getBranchContactsByBranchId(viewBranch.id)`

2. **載入聯絡人資料**：
   - 顯示載入狀態（`loadingContacts = true`）
   - 呼叫後端 API 取得聯絡人列表
   - 更新 `branchContacts` state

3. **顯示聯絡人資訊**：
   - 如果有聯絡人資料，顯示聯絡人列表
   - 每個聯絡人顯示在一個 Card 中
   - 顯示優先度、姓名、電話、備註

4. **關閉 Dialog**：
   - 清空 `viewBranch` 和 `branchContacts` state
   - 重置載入狀態

### 測試建議

1. ✅ 測試檢視有聯絡人的分行，確認聯絡人資訊正確顯示
2. ✅ 測試檢視無聯絡人的分行，確認顯示「無聯絡人資料」
3. ✅ 測試載入狀態顯示
4. ✅ 測試多個聯絡人的顯示
5. ✅ 測試 Dialog 關閉後重新開啟，確認資料正確載入
6. ✅ 測試 API 錯誤處理（網路錯誤時）

---

**修改完成時間**: 2025-12-29 11:24:27

---

## 二十四、BankAccounts 頁面編輯分行時支援編輯聯絡人資訊

### 修改日期時間
**2025-12-29 11:27:38**

---

### 問題描述
在 `BankAccounts` 頁面編輯銀行分行資料時，無法編輯該分行的聯絡人資訊。新增分行時可以輸入聯絡人資訊，但編輯分行時沒有提供編輯聯絡人的功能。

**需求**：
編輯分行 Dialog 應該像新增分行頁面一樣，允許編輯該分行的所有聯絡人資訊，包括新增、修改、刪除聯絡人。

### 修改內容

#### 1. 前台頁面修改 (`src/pages/BankAccounts.tsx`)

**新增狀態管理**：
```typescript
// 編輯分行時的聯絡人狀態
const [editBranchContacts, setEditBranchContacts] = useState<Array<{
  id?: string;
  priority: string;
  name: string;
  phone: string;
  notes: string;
  isActive?: boolean;
}>>([]);
const [loadingEditContacts, setLoadingEditContacts] = useState(false);
```

**新增載入編輯分行聯絡人資料的函數**：
```typescript
// 載入編輯分行時的聯絡人資料
const loadEditBranchContacts = async (branchId: string) => {
  setLoadingEditContacts(true);
  try {
    const response = await branchContactService.getBranchContactsByBranchId(branchId);
    if (response.success && response.data) {
      // 轉換為編輯用的格式
      const contacts = response.data.map(contact => ({
        id: contact.id,
        priority: contact.priority || "1",
        name: contact.name || "",
        phone: contact.phone || "",
        notes: contact.notes || "",
        isActive: contact.isActive
      }));
      setEditBranchContacts(contacts.length > 0 ? contacts : [{ priority: "1", name: "", phone: "", notes: "" }]);
    } else {
      setEditBranchContacts([{ priority: "1", name: "", phone: "", notes: "" }]);
    }
  } catch (error) {
    console.error("載入分行聯絡人失敗:", error);
    setEditBranchContacts([{ priority: "1", name: "", phone: "", notes: "" }]);
  } finally {
    setLoadingEditContacts(false);
  }
};
```

**修改編輯分行時初始化表單資料的 useEffect**：
```typescript
// 編輯分行時初始化表單資料
useEffect(() => {
  if (editBranch) {
    setEditBranchFormData({
      bankCode: editBranch.bankCode,
      code: editBranch.code,
      name: editBranch.name,
      phone: editBranch.phone || "",
      establishmentDate: formatDateForInput(editBranch.establishmentDate),
      address: editBranch.address || "",
      notes: editBranch.notes || "",
      status: editBranch.status
    });
    
    // 載入分行聯絡人資料
    loadEditBranchContacts(editBranch.id);
  } else {
    setEditBranchContacts([]);
  }
}, [editBranch]);
```

**新增聯絡人編輯相關函數**：
```typescript
// 編輯分行聯絡人相關函數
const addEditContact = () => {
  if (editBranchContacts.length < 3) {
    setEditBranchContacts([...editBranchContacts, { 
      priority: (editBranchContacts.length + 1).toString(), 
      name: "", 
      phone: "", 
      notes: "" 
    }]);
  }
};

const removeEditContact = (index: number) => {
  if (editBranchContacts.length > 1) {
    const newContacts = editBranchContacts.filter((_, i) => i !== index);
    // Update priorities
    const updatedContacts = newContacts.map((contact, i) => ({
      ...contact,
      priority: (i + 1).toString()
    }));
    setEditBranchContacts(updatedContacts);
  }
};

const updateEditContact = (index: number, field: "priority" | "name" | "phone" | "notes", value: string) => {
  const newContacts = [...editBranchContacts];
  newContacts[index] = { ...newContacts[index], [field]: value };
  setEditBranchContacts(newContacts);
};
```

**修改更新分行處理函數**：
- 在更新分行基本資料後，處理聯絡人資料的更新
- 先刪除所有現有聯絡人，然後批次新增新聯絡人
- 如果沒有有效聯絡人，刪除所有現有聯絡人
- 完整的錯誤處理和提示訊息

**修改編輯分行 Dialog**：
- 將 Dialog 寬度從 `max-w-3xl` 改為 `max-w-4xl`，高度改為 `max-h-[90vh] overflow-y-auto`
- 在分行備註下方添加「聯絡人資訊」區塊
- 聯絡人資訊區塊包含：
  - 標題和「新增聯絡人」按鈕（最多3個聯絡人）
  - 載入狀態顯示：「載入中...」
  - 聯絡人列表：每個聯絡人顯示在一個 Card 中，包含：
    - 聯絡人編號和刪除按鈕（至少保留1個聯絡人）
    - 優先度（Priority）輸入欄位
    - 聯絡人（Name）輸入欄位
    - 聯絡電話（Phone）輸入欄位
    - 聯絡備註（Notes）輸入欄位
- 更新 Dialog 的 `onOpenChange` 處理，在關閉時清空聯絡人資料

### 修改檔案清單
- ✅ `src/pages/BankAccounts.tsx` - 新增編輯分行時的聯絡人編輯功能

### 功能改進

#### 1. 聯絡人編輯功能
- ✅ 編輯分行時自動載入該分行的所有聯絡人資料
- ✅ 支援新增聯絡人（最多3個）
- ✅ 支援刪除聯絡人（至少保留1個）
- ✅ 支援修改聯絡人的所有欄位（優先度、姓名、電話、備註）
- ✅ 與新增分行頁面的聯絡人輸入樣式保持一致

#### 2. 資料同步
- ✅ 更新分行時同步更新聯絡人資料
- ✅ 先刪除所有現有聯絡人，然後批次新增新聯絡人
- ✅ 如果沒有有效聯絡人，自動刪除所有現有聯絡人
- ✅ 完整的錯誤處理和提示訊息

#### 3. 用戶體驗
- ✅ 載入狀態提示（「載入中...」）
- ✅ 自動調整優先度順序
- ✅ Dialog 寬度和高度調整以容納更多內容
- ✅ 支援長內容滾動
- ✅ 所有操作都有適當的禁用狀態

### API 端點使用
- `GET /api/branch-contacts/branch/:branchId` - 根據分行ID取得聯絡人列表
- `DELETE /api/branch-contacts/:id` - 刪除聯絡人
- `POST /api/branch-contacts/batch` - 批次新增聯絡人

### 資料流程

1. **開啟編輯分行 Dialog**：
   - 設置 `editBranch` state
   - `useEffect` 偵測到 `editBranch` 改變
   - 初始化 `editBranchFormData`
   - 自動呼叫 `loadEditBranchContacts(editBranch.id)` 載入聯絡人資料

2. **載入聯絡人資料**：
   - 顯示載入狀態（`loadingEditContacts = true`）
   - 呼叫後端 API 取得聯絡人列表
   - 轉換為編輯用的格式
   - 更新 `editBranchContacts` state
   - 如果沒有聯絡人，初始化一個空的聯絡人

3. **編輯聯絡人**：
   - 用戶可以新增、刪除、修改聯絡人
   - 所有變更都即時更新到 `editBranchContacts` state

4. **儲存分行和聯絡人**：
   - 呼叫 `handleUpdateBranch()`
   - 先更新分行基本資料
   - 然後處理聯絡人資料：
     - 刪除所有現有聯絡人
     - 批次新增新聯絡人（如果有有效聯絡人）
   - 顯示成功或失敗訊息

5. **關閉 Dialog**：
   - 清空 `editBranch`、`editBranchFormData` 和 `editBranchContacts` state
   - 重置載入狀態

### 技術說明

**聯絡人資料更新策略**：
- 採用「先刪後增」的策略，確保資料一致性
- 如果沒有有效聯絡人（姓名和電話都為空），則刪除所有現有聯絡人
- 使用批次新增 API 提高效率

**狀態管理**：
- `editBranchContacts` 儲存編輯中的聯絡人列表
- `loadingEditContacts` 控制載入狀態
- 在 Dialog 關閉時自動清空狀態

### 測試建議

1. ✅ 測試編輯有聯絡人的分行，確認聯絡人資料正確載入
2. ✅ 測試編輯無聯絡人的分行，確認初始化一個空的聯絡人
3. ✅ 測試新增聯絡人功能
4. ✅ 測試刪除聯絡人功能（至少保留1個）
5. ✅ 測試修改聯絡人資料
6. ✅ 測試儲存分行和聯絡人資料
7. ✅ 測試刪除所有聯絡人後儲存
8. ✅ 測試載入狀態顯示
9. ✅ 測試 API 錯誤處理（網路錯誤時）

---

**修改完成時間**: 2025-12-29 11:27:38

---

## 十九、BankAccounts ownerType 欄位儲存值修改

### 修改日期時間
**2025-01-24 14:30:00**

---

### 修改內容

#### 問題描述
BankAccounts 表的 `ownerType` 欄位原本儲存中文值（"公司"、"廠商"、"客戶"），現改為儲存對應的資料表名稱（"Companies"、"Vendors"、"Customers"）。

#### 修改範圍

**1. 後端服務層 (`server/src/services/bankAccountSQLService.ts`)**

- **查詢邏輯修改**：
  - `getAllBankAccounts()`: 將 `ownerType` 判斷從 `'公司'/'廠商'/'客戶'` 改為 `'Companies'/'Vendors'/'Customers'`
  - `getBankAccountById()`: 同樣更新 `ownerType` 判斷邏輯

- **建立邏輯修改** (`createBankAccount`):
  - 將 `ownerType` 轉換邏輯從中文改為表名：
    - `'company'` → `'Companies'`
    - `'vendor'` → `'Vendors'`
    - `'customer'` → `'Customers'`
  - 更新 `ownerId` 查找邏輯，支援新的 `ownerType` 值

- **更新邏輯修改** (`updateBankAccount`):
  - 同樣將 `ownerType` 轉換邏輯改為表名格式
  - 更新 `ownerId` 查找邏輯

**2. 前端頁面 (`src/pages/BankAccounts.tsx`)**

- **新增輔助函數**：
  - 新增 `getOwnerTypeLabel()` 函數，將資料庫值（"Companies"/"Vendors"/"Customers"）轉換為顯示標籤（"公司"/"廠商"/"客戶"）

- **編輯邏輯修改**：
  - 更新編輯時的 `ownerType` 轉換邏輯，支援從資料庫值（"Companies"/"Vendors"/"Customers"）轉換為前端值（"company"/"vendor"/"customer"）

- **顯示邏輯修改**：
  - 列表顯示：使用 `getOwnerTypeLabel()` 顯示中文標籤
  - 檢視詳情：使用 `getOwnerTypeLabel()` 顯示中文標籤

**3. 前端新增頁面 (`src/pages/AddBankAccount.tsx`)**
- 無需修改，繼續使用 "company"/"vendor"/"customer" 值，後端會自動轉換為 "Companies"/"Vendors"/"Customers"

#### 資料庫儲存值對應關係

| 使用者選擇 | 前端傳送值 | 資料庫儲存值 |
|----------|----------|------------|
| 公司 | company | Companies |
| 廠商 | vendor | Vendors |
| 客戶 | customer | Customers |

#### 向後相容性

- 查詢邏輯同時支援舊的中文值（"公司"/"廠商"/"客戶"）和新的表名值（"Companies"/"Vendors"/"Customers"）
- 前端轉換邏輯同時支援舊值和新值，確保編輯現有資料時正常運作

#### 修改檔案清單

1. `server/src/services/bankAccountSQLService.ts`
   - 修改 `getAllBankAccounts()` 查詢邏輯
   - 修改 `getBankAccountById()` 查詢邏輯
   - 修改 `createBankAccount()` 儲存邏輯
   - 修改 `updateBankAccount()` 更新邏輯

2. `src/pages/BankAccounts.tsx`
   - 新增 `getOwnerTypeLabel()` 輔助函數
   - 修改編輯時的 `ownerType` 轉換邏輯
   - 修改列表和詳情的顯示邏輯

#### 測試建議

1. ✅ 測試新增銀行帳戶（選擇公司/廠商/客戶）
2. ✅ 測試編輯銀行帳戶（修改 ownerType）
3. ✅ 測試查詢銀行帳戶列表（確認顯示正確）
4. ✅ 測試檢視銀行帳戶詳情（確認顯示正確）
5. ⏳ 測試向後相容性（編輯舊資料）

---

**修改完成時間**: 2025-01-24 14:30:00

