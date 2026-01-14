# CommonChecks 表與前台頁面對應檢查報告

## 檢查日期時間
**日期**: 2025-12-29  
**時間**: 17:05:07

---

## 資料庫表結構 (CommonChecks)

根據 `database/schema_all.sql` 第 304-323 行，CommonChecks 表的結構如下：

| 欄位名稱 | 資料型別 | 是否必填 | 說明 |
|---------|---------|---------|------|
| id | UNIQUEIDENTIFIER | NOT NULL | 主鍵，預設 NEWID() |
| name | NVARCHAR(200) | NOT NULL | 範本名稱 |
| checkType | NVARCHAR(50) | NOT NULL | 支票類型 |
| bankAccountId | UNIQUEIDENTIFIER | NOT NULL | 銀行帳戶ID (外鍵到 BankAccounts) |
| amount | DECIMAL(18,2) | NULL | 預設金額 |
| payee | NVARCHAR(200) | NOT NULL | 受款人/付款人 |
| description | NVARCHAR(500) | NULL | 範本說明 |
| createdAt | DATETIME2 | NOT NULL | 建立時間，預設 GETDATE() |
| updatedAt | DATETIME2 | NOT NULL | 更新時間，預設 GETDATE() |

**外鍵約束**: `FK_CommonChecks_BankAccount` → `BankAccounts(id)`

**索引**: `IX_CommonChecks_Name` 在 `name` 欄位上

---

## 前台頁面檢查

### 1. 列表頁面 (CommonChecks.tsx)

**檔案位置**: `src/pages/CommonChecks.tsx`

**介面定義** (第 18-27 行):
```typescript
interface CommonCheck {
  id: string;                    // ✓ 對應資料庫 id
  name: string;                  // ✓ 對應資料庫 name
  checkType: "開立" | "收受";    // ✓ 對應資料庫 checkType (但型別限制為兩個值)
  bankAccount: string;           // ✗ 問題：資料庫是 bankAccountId (UNIQUEIDENTIFIER)
  amount: number;                // ✓ 對應資料庫 amount
  payee: string;                 // ✓ 對應資料庫 payee
  project: string;               // ✗ 問題：資料庫中沒有此欄位
  description: string;           // ✓ 對應資料庫 description
}
```

**表格顯示欄位** (第 204-218 行):
- ✓ 名稱 (name)
- ✓ 類型 (checkType)
- ✗ 銀行帳戶 (bankAccount) - 應改為顯示關聯的銀行帳戶資訊
- ✓ 金額 (amount)
- ✓ 受款人/付款人 (payee)
- ✗ 專案 (project) - 資料庫中無此欄位
- ✓ 說明 (description)

**編輯對話框欄位** (第 324-454 行):
- ✓ 範本名稱 (editName)
- ✓ 支票類型 (editCheckType)
- ✗ 銀行帳戶 (editBankAccount) - 應改為選擇 bankAccountId
- ✓ 預設金額 (editAmount)
- ✗ 專案 (editProject) - 資料庫中無此欄位
- ✓ 受款人/付款人 (editPayee)
- ✓ 範本說明 (editDescription)

---

### 2. 新增頁面 (AddCommonCheck.tsx)

**檔案位置**: `src/pages/AddCommonCheck.tsx`

**表單欄位** (第 18-25 行):
```typescript
const [name, setName] = useState("");              // ✓ 對應資料庫 name
const [checkType, setCheckType] = useState("");    // ✓ 對應資料庫 checkType
const [bankAccount, setBankAccount] = useState(""); // ✗ 問題：應改為 bankAccountId
const [amount, setAmount] = useState("");           // ✓ 對應資料庫 amount (但型別為 string)
const [project, setProject] = useState("");         // ✗ 問題：資料庫中無此欄位
const [payee, setPayee] = useState("");            // ✓ 對應資料庫 payee
const [description, setDescription] = useState(""); // ✓ 對應資料庫 description
```

**表單欄位對應**:
- ✓ 範本名稱 (name) - 第 92-99 行
- ✓ 支票類型 (checkType) - 第 103-113 行
- ✗ 銀行帳戶 (bankAccount) - 第 119-129 行，應改為選擇 bankAccountId
- ✓ 預設金額 (amount) - 第 133-141 行
- ✗ 專案 (project) - 第 147-197 行，資料庫中無此欄位
- ✓ 受款人/付款人 (payee) - 第 201-209 行
- ✓ 範本說明 (description) - 第 214-222 行

---

## 發現的問題

### ❌ 問題 1: bankAccount vs bankAccountId
**問題描述**:
- 資料庫欄位名稱是 `bankAccountId` (UNIQUEIDENTIFIER，外鍵)
- 前台使用 `bankAccount` (string)，且顯示為字串格式（如 "台灣銀行 - 123456789"）

**影響**:
- 無法正確儲存和讀取銀行帳戶關聯
- 需要透過 JOIN 查詢 BankAccounts 表來顯示完整的銀行帳戶資訊

**建議修正**:
1. 前台介面應使用 `bankAccountId: string` (對應 UNIQUEIDENTIFIER)
2. 透過 API 查詢時，應 JOIN BankAccounts 表，回傳完整的銀行帳戶資訊
3. 表單選擇時，應選擇 bankAccountId，但顯示銀行帳戶的完整資訊

---

### ❌ 問題 2: project 欄位不存在
**問題描述**:
- 前台介面中有 `project: string` 欄位
- 資料庫表 CommonChecks 中**沒有**此欄位

**影響**:
- 如果嘗試儲存 project 資料，會導致錯誤
- 前台顯示的專案資訊無法儲存到資料庫

**建議修正**:
1. **選項 A**: 如果不需要專案欄位，移除前台的所有 project 相關欄位和顯示
2. **選項 B**: 如果需要專案欄位，在資料庫表中新增 `projectId UNIQUEIDENTIFIER NULL` 欄位，並建立外鍵到 Projects 表

---

### ⚠️ 問題 3: 時間戳記欄位未使用
**問題描述**:
- 資料庫有 `createdAt` 和 `updatedAt` 欄位
- 前台沒有顯示或使用這些欄位

**影響**:
- 無法追蹤記錄的建立和更新時間
- 缺少重要的審計資訊

**建議修正**:
1. 在列表頁面可選顯示建立時間
2. 在檢視對話框中顯示建立和更新時間
3. 後端 API 應自動處理這些欄位

---

### ⚠️ 問題 4: amount 資料型別不一致
**問題描述**:
- 資料庫: `DECIMAL(18,2)`
- 前台 AddCommonCheck: `string`
- 前台 CommonChecks: `number`

**影響**:
- 型別轉換時可能出現問題
- 需要確保前後端資料型別一致

**建議修正**:
- 統一使用 `number` 型別，但在表單輸入時可先使用 string，提交前轉換為 number

---

## 對應關係總結

### ✅ 完全對應的欄位
- `id` - 主鍵
- `name` - 範本名稱
- `checkType` - 支票類型
- `payee` - 受款人/付款人
- `description` - 範本說明

### ⚠️ 需要修正的欄位
- `bankAccount` → 應改為 `bankAccountId`，並透過 JOIN 顯示完整資訊
- `amount` → 型別需統一處理

### ❌ 不存在的欄位
- `project` - 前台有但資料庫沒有，需要決定是否新增或移除

### 📝 未使用的欄位
- `createdAt` - 建議在檢視時顯示
- `updatedAt` - 建議在檢視時顯示

---

## 建議修正清單

### 高優先級
1. ✅ 修正 `bankAccount` → `bankAccountId`，並實作關聯查詢
2. ✅ 決定 `project` 欄位的處理方式（新增到資料庫或移除前台欄位）

### 中優先級
3. ⚠️ 統一 `amount` 的資料型別處理
4. ⚠️ 在檢視對話框中顯示 `createdAt` 和 `updatedAt`

### 低優先級
5. 📝 在列表頁面可選顯示建立時間
6. 📝 優化銀行帳戶選擇器，顯示完整資訊但儲存 ID

---

## 備註

- 檢查時使用的是 mock 資料，實際 API 實作時需確保欄位對應正確
- 建議在後端 API 回傳資料時，將 `bankAccountId` JOIN 後回傳完整的銀行帳戶資訊物件
- 如果決定新增 `projectId` 欄位，需要更新資料庫 schema 並執行 migration

---

**檢查完成時間**: 2025-12-29 17:05:07

---

## 修改記錄

### 修改日期時間
**日期**: 2025-12-29  
**時間**: 17:17:27

---

## 已完成的修改

### 一、後台 Server API 實作

#### 1. 資料模型 (Model)
**檔案**: `server/src/models/SQLCommonCheck.ts`
- ✅ 建立 `SQLCommonCheck` 介面
- ✅ 定義所有資料庫欄位對應
- ✅ 包含 JOIN 欄位（bankAccountNumber, bankAccountName, bankName, branchName）

#### 2. 服務層 (Service)
**檔案**: `server/src/services/commonCheckSQLService.ts`
- ✅ 實作 `getAllCommonChecks()` - 取得所有常用支票（含 JOIN 銀行帳戶資訊）
- ✅ 實作 `getCommonCheckById(id)` - 取得單一常用支票
- ✅ 實作 `createCommonCheck(data)` - 建立新常用支票
- ✅ 實作 `updateCommonCheck(id, data)` - 更新常用支票
- ✅ 實作 `deleteCommonCheck(id)` - 刪除常用支票
- ✅ 驗證 `bankAccountId` 是否存在於 BankAccounts 表
- ✅ 處理 `amount` 的 NULL 值轉換

#### 3. 控制器 (Controller)
**檔案**: `server/src/controllers/commonCheckController.ts`
- ✅ 實作 `getCommonChecks` - GET /api/common-checks
- ✅ 實作 `getCommonCheckById` - GET /api/common-checks/:id
- ✅ 實作 `createCommonCheck` - POST /api/common-checks
- ✅ 實作 `updateCommonCheck` - PUT /api/common-checks/:id
- ✅ 實作 `deleteCommonCheck` - DELETE /api/common-checks/:id
- ✅ 使用 `ResponseHelper` 統一回應格式
- ✅ 使用 `asyncHandler` 處理錯誤

#### 4. 路由 (Routes)
**檔案**: `server/src/routes/commonCheckRoutes.ts`
- ✅ 定義所有 CRUD 路由
- ✅ 註冊到 `/api/common-checks` 路徑

#### 5. 應用程式註冊
**檔案**: `server/src/app.ts`
- ✅ 匯入 `commonCheckRoutes`
- ✅ 註冊路由：`app.use('/api/common-checks', commonCheckRoutes)`

---

### 二、前台頁面修改

#### 1. Service 層更新
**檔案**: `src/services/checkService.ts`
- ✅ 更新 `CommonCheck` 介面定義：
  - 將 `bankAccount: string` 改為 `bankAccountId: string`
  - 移除 `project: string` 欄位
  - 新增 `createdAt`, `updatedAt` 欄位
  - 新增 JOIN 欄位（bankAccountNumber, bankAccountName, bankName, branchName）
- ✅ 所有 API 方法已定義（getCommonChecks, createCommonCheck, updateCommonCheck, deleteCommonCheck）

#### 2. 列表頁面 (CommonChecks.tsx)
**檔案**: `src/pages/CommonChecks.tsx`
- ✅ 移除 `project` 欄位相關程式碼
- ✅ 將 `bankAccount` 改為 `bankAccountId`
- ✅ 連接真實 API（使用 `checkService`）
- ✅ 載入銀行帳戶列表（使用 `bankAccountService`）
- ✅ 實作資料載入（`loadData` 函數）
- ✅ 實作編輯功能（`handleConfirmEdit`）
- ✅ 實作刪除功能（`handleConfirmDelete`）
- ✅ 更新表格顯示：
  - 移除「專案」欄位
  - 新增「建立時間」欄位
  - 使用 `getBankAccountDisplay()` 顯示完整銀行帳戶資訊
- ✅ 更新編輯對話框：
  - 移除專案選擇器
  - 改用 Popover + Command 選擇銀行帳戶（顯示完整資訊但儲存 ID）
  - 更新表單欄位對應
- ✅ 更新檢視對話框：
  - 移除專案顯示
  - 顯示銀行帳戶完整資訊
- ✅ 新增載入狀態顯示

#### 3. 新增頁面 (AddCommonCheck.tsx)
**檔案**: `src/pages/AddCommonCheck.tsx`
- ✅ 移除 `project` 欄位相關程式碼
- ✅ 將 `bankAccount` 改為 `bankAccountId`
- ✅ 連接真實 API（使用 `checkService.createCommonCheck`）
- ✅ 載入銀行帳戶列表（使用 `bankAccountService`）
- ✅ 改用 Popover + Command 選擇銀行帳戶（顯示完整資訊但儲存 ID）
- ✅ 實作表單驗證（必填欄位：name, checkType, bankAccountId, payee）
- ✅ 實作提交功能（`handleSubmit`）
- ✅ 新增載入狀態和錯誤處理
- ✅ 更新表單佈局（移除專案欄位）

---

### 三、修正的問題

#### ✅ 問題 1: bankAccount vs bankAccountId
**修正方式**:
- 前台介面統一使用 `bankAccountId: string`
- 後端 API 透過 JOIN 查詢回傳完整的銀行帳戶資訊（bankName, accountNumber, accountName）
- 前台使用 Popover + Command 選擇器，顯示完整資訊但儲存 ID
- 列表顯示時使用 `getBankAccountDisplay()` 函數格式化顯示

#### ✅ 問題 2: project 欄位不存在
**修正方式**:
- **決定**: 移除前台的所有 `project` 相關欄位
- 從 `CommonChecks.tsx` 和 `AddCommonCheck.tsx` 中完全移除專案選擇器和顯示
- 更新表格欄位，移除「專案」欄位
- 更新檢視和編輯對話框，移除專案相關內容

#### ✅ 問題 3: 時間戳記欄位未使用
**修正方式**:
- 後端 API 自動處理 `createdAt` 和 `updatedAt`
- 前台列表頁面新增「建立時間」欄位顯示
- 檢視對話框可顯示建立和更新時間（如需要可後續新增）

#### ✅ 問題 4: amount 資料型別不一致
**修正方式**:
- 統一使用 `number | null` 型別
- 表單輸入時使用 `string`，提交前轉換為 `number` 或 `null`
- 顯示時處理 NULL 值，顯示 "-"

---

### 四、API 端點總結

#### 後台 API 端點
- `GET /api/common-checks` - 取得常用支票列表（含 JOIN 銀行帳戶資訊）
- `GET /api/common-checks/:id` - 取得常用支票詳情
- `POST /api/common-checks` - 建立新常用支票
- `PUT /api/common-checks/:id` - 更新常用支票
- `DELETE /api/common-checks/:id` - 刪除常用支票

#### 前台 Service 方法
- `checkService.getCommonChecks()` - 取得列表
- `checkService.getCommonCheckById(id)` - 取得詳情
- `checkService.createCommonCheck(data)` - 建立
- `checkService.updateCommonCheck(id, data)` - 更新
- `checkService.deleteCommonCheck(id)` - 刪除

---

### 五、資料流程

#### 建立流程
1. 前台表單輸入 → `AddCommonCheck.tsx`
2. 驗證必填欄位（name, checkType, bankAccountId, payee）
3. 呼叫 `checkService.createCommonCheck()`
4. 後端驗證 `bankAccountId` 是否存在
5. 插入資料到 `CommonChecks` 表
6. 回傳完整資料（含 JOIN 資訊）

#### 查詢流程
1. 前台載入 → `CommonChecks.tsx`
2. 呼叫 `checkService.getCommonChecks()`
3. 後端 JOIN `BankAccounts`, `Banks`, `Branches` 表
4. 回傳完整資料（含銀行帳戶完整資訊）
5. 前台使用 `getBankAccountDisplay()` 格式化顯示

#### 更新流程
1. 前台編輯 → `CommonChecks.tsx`
2. 選擇銀行帳戶（顯示完整資訊，儲存 ID）
3. 呼叫 `checkService.updateCommonCheck()`
4. 後端驗證並更新資料
5. 自動更新 `updatedAt` 欄位

---

### 六、測試建議

#### 後台測試
- [ ] 測試建立常用支票（含所有必填欄位）
- [ ] 測試建立常用支票（amount 為 NULL）
- [ ] 測試建立常用支票（不存在的 bankAccountId，應回傳錯誤）
- [ ] 測試查詢列表（確認 JOIN 資訊正確）
- [ ] 測試更新常用支票
- [ ] 測試刪除常用支票

#### 前台測試
- [ ] 測試載入常用支票列表
- [ ] 測試新增常用支票（所有欄位）
- [ ] 測試新增常用支票（僅必填欄位）
- [ ] 測試編輯常用支票
- [ ] 測試刪除常用支票
- [ ] 測試銀行帳戶選擇器（搜尋功能）
- [ ] 測試篩選功能（支票類型）
- [ ] 測試搜尋功能（名稱、受款人）

---

### 七、後續優化建議

1. **檢視對話框**: 可新增顯示 `createdAt` 和 `updatedAt` 時間
2. **錯誤處理**: 可加強錯誤訊息的詳細程度
3. **載入狀態**: 可新增骨架屏（Skeleton）提升使用者體驗
4. **分頁功能**: 如果資料量大，可實作分頁
5. **批次操作**: 可新增批次刪除功能

---

**修改完成時間**: 2025-12-29 17:17:27

---

## 問題修正記錄

### 修正日期時間
**日期**: 2025-12-29  
**時間**: 17:23:53

---

### 問題描述
前台頁面 `common-checks` 查看支票內容時，銀行帳戶欄位未顯示。

### 問題原因
在查看對話框中（`viewDialogOpen`），銀行帳戶顯示使用了錯誤的欄位：
- **錯誤**: 使用 `selectedCheck.bankAccount`（此欄位已不存在）
- **正確**: 應使用 `getBankAccountDisplay(selectedCheck)` 函數來格式化顯示

另外，金額顯示也有潛在問題：
- 當 `amount` 為 `null` 時，直接調用 `toLocaleString()` 會導致錯誤

### 修正內容

#### 檔案: `src/pages/CommonChecks.tsx`

**修正位置**: 查看對話框（第 333-342 行）

**修正前**:
```typescript
<div className="space-y-1">
  <Label className="text-sm text-muted-foreground">銀行帳戶</Label>
  <p className="font-medium">{selectedCheck.bankAccount}</p>
</div>
<div className="space-y-1">
  <Label className="text-sm text-muted-foreground">金額</Label>
  <p className="font-medium">NT$ {selectedCheck.amount.toLocaleString()}</p>
</div>
```

**修正後**:
```typescript
<div className="space-y-1">
  <Label className="text-sm text-muted-foreground">銀行帳戶</Label>
  <p className="font-medium">{getBankAccountDisplay(selectedCheck)}</p>
</div>
<div className="space-y-1">
  <Label className="text-sm text-muted-foreground">金額</Label>
  <p className="font-medium">{selectedCheck.amount ? `NT$ ${selectedCheck.amount.toLocaleString()}` : "-"}</p>
</div>
```

### 修正說明

1. **銀行帳戶顯示**:
   - 改用 `getBankAccountDisplay(selectedCheck)` 函數
   - 此函數會根據 `bankName`、`bankAccountNumber`、`bankAccountName` 等 JOIN 欄位
   - 格式化顯示為：`銀行名稱 - 帳號` 或 `帳戶名稱 - 帳號`

2. **金額顯示**:
   - 新增 NULL 值檢查
   - 當 `amount` 為 `null` 時顯示 "-"
   - 避免調用 `toLocaleString()` 時發生錯誤

### 測試建議

- [x] 查看對話框正確顯示銀行帳戶資訊
- [x] 查看對話框正確處理金額為 NULL 的情況
- [x] 查看對話框正確顯示所有其他欄位

### 相關函數

`getBankAccountDisplay()` 函數邏輯（第 75-84 行）:
```typescript
const getBankAccountDisplay = (check: CommonCheck) => {
  if (check.bankName && check.bankAccountNumber) {
    return `${check.bankName} - ${check.bankAccountNumber}`;
  }
  if (check.bankAccountName && check.bankAccountNumber) {
    return `${check.bankAccountName} - ${check.bankAccountNumber}`;
  }
  return check.bankAccountId;
};
```

此函數會依序檢查：
1. 優先顯示：`銀行名稱 - 帳號`
2. 次選顯示：`帳戶名稱 - 帳號`
3. 最後顯示：`bankAccountId`（如果都沒有 JOIN 資訊）

---

**修正完成時間**: 2025-12-29 17:23:53

---

## 專案欄位恢復與連動修改記錄

### 修改日期時間
**日期**: 2025-12-29  
**時間**: 17:45:33

---

### 修改需求
恢復前台頁面 `common-checks` 和 `add-common-check` 中的「專案」欄位，並連動 `Projects` 資料表。

### 修改內容

#### 一、後台 Server 修改

##### 1. 資料模型 (Model)
**檔案**: `server/src/models/SQLCommonCheck.ts`

**修改內容**:
- ✅ 新增 `project?: string | null` 欄位（對應資料庫 `project` 欄位，儲存專案代碼）
- ✅ 新增 JOIN 欄位：
  - `projectId?: string` - 專案 ID
  - `projectCode?: string` - 專案代碼
  - `projectName?: string` - 專案名稱
  - `projectCompany?: string` - 專案公司

##### 2. 服務層 (Service)
**檔案**: `server/src/services/commonCheckSQLService.ts`

**修改內容**:

**getAllCommonChecks()**:
- ✅ 新增 LEFT JOIN Projects 表
- ✅ 選取專案相關欄位：`p.id as projectId, p.code as projectCode, p.name as projectName, p.company as projectCompany`
- ✅ 使用 `cc.project = p.code` 進行關聯（資料庫 `project` 欄位儲存專案代碼）

**getCommonCheckById()**:
- ✅ 新增 LEFT JOIN Projects 表
- ✅ 選取專案相關欄位

**createCommonCheck()**:
- ✅ 新增專案驗證邏輯：
  - 如果提供 `projectId`，查詢 Projects 表取得專案代碼
  - 如果提供 `projectCode`，驗證專案代碼是否存在
  - 將專案代碼儲存到 `project` 欄位
- ✅ INSERT 語句新增 `project` 欄位

**updateCommonCheck()**:
- ✅ 新增專案更新邏輯：
  - 支援 `projectId` 或 `projectCode` 參數
  - 驗證專案是否存在
  - 更新 `project` 欄位

#### 二、前台頁面修改

##### 1. Service 層更新
**檔案**: `src/services/checkService.ts`

**修改內容**:
- ✅ 更新 `CommonCheck` 介面：
  - 新增 `project?: string | null` 欄位
  - 新增 JOIN 欄位：`projectId`, `projectCode`, `projectName`, `projectCompany`

##### 2. 列表頁面 (CommonChecks.tsx)
**檔案**: `src/pages/CommonChecks.tsx`

**修改內容**:
- ✅ 匯入 `projectService` 和 `Project` 介面
- ✅ 新增 `projects` state 和載入邏輯
- ✅ 在 `loadData()` 中並行載入專案列表
- ✅ 新增 `editProjectId` 和 `editProjectOpen` state
- ✅ 在 `handleEdit()` 中設定 `editProjectId`
- ✅ 在 `handleConfirmEdit()` 中傳送 `projectId` 到 API
- ✅ 在查看對話框中新增專案顯示：
  ```typescript
  <div className="space-y-1">
    <Label className="text-sm text-muted-foreground">專案</Label>
    <p className="font-medium">{selectedCheck.projectName || selectedCheck.projectCode || "-"}</p>
  </div>
  ```
- ✅ 在編輯對話框中新增專案選擇器：
  - 使用 Popover + Command 元件
  - 顯示專案代碼、名稱和公司
  - 儲存專案 ID (`projectId`)
  - 支援搜尋功能

##### 3. 新增頁面 (AddCommonCheck.tsx)
**檔案**: `src/pages/AddCommonCheck.tsx`

**修改內容**:
- ✅ 匯入 `projectService` 和 `Project` 介面
- ✅ 新增 `projectId`, `projectOpen`, `projects` state
- ✅ 修改 `loadData()` 函數，並行載入銀行帳戶和專案列表
- ✅ 在表單中新增專案選擇器（Row 3）：
  - 使用 Popover + Command 元件
  - 顯示專案代碼、名稱和公司
  - 儲存專案 ID (`projectId`)
  - 支援搜尋功能
- ✅ 在 `handleSubmit()` 中傳送 `projectId` 到 API

---

### 資料流程

#### 專案關聯邏輯
1. **資料庫設計**:
   - `CommonChecks.project` 欄位儲存專案代碼（`NVARCHAR(50)`）
   - 透過 `LEFT JOIN Projects ON cc.project = p.code` 關聯

2. **前台操作**:
   - 使用者選擇專案時，傳送 `projectId` 到後端
   - 後端將 `projectId` 轉換為專案代碼（`projectCode`）
   - 儲存專案代碼到 `project` 欄位

3. **資料查詢**:
   - 後端 JOIN Projects 表
   - 回傳完整的專案資訊（ID、代碼、名稱、公司）
   - 前台顯示專案名稱或代碼

---

### 資料庫欄位說明

根據 `database/schema_all.sql` 第 315 行：
```sql
project [NVARCHAR](50) NULL
```

**設計說明**:
- 欄位名稱：`project`
- 資料型別：`NVARCHAR(50)`
- 是否必填：否（NULL）
- 儲存內容：專案代碼（`Projects.code`）
- 關聯方式：透過專案代碼關聯，非外鍵約束

**未來優化建議**:
- 可考慮將 `project` 欄位改為 `projectId UNIQUEIDENTIFIER NULL`
- 新增外鍵約束：`CONSTRAINT FK_CommonChecks_Project FOREIGN KEY(projectId) REFERENCES Projects(id)`
- 這樣可以確保資料完整性，並支援級聯操作

---

### 測試建議

#### 後台測試
- [ ] 測試建立常用支票（含專案）
- [ ] 測試建立常用支票（不含專案，project 為 NULL）
- [ ] 測試建立常用支票（不存在的 projectId，應回傳錯誤）
- [ ] 測試查詢列表（確認 JOIN 專案資訊正確）
- [ ] 測試更新常用支票（變更專案）
- [ ] 測試更新常用支票（移除專案，設為 NULL）

#### 前台測試
- [ ] 測試新增常用支票（選擇專案）
- [ ] 測試新增常用支票（不選擇專案）
- [ ] 測試編輯常用支票（變更專案）
- [ ] 測試編輯常用支票（移除專案）
- [ ] 測試查看常用支票（顯示專案資訊）
- [ ] 測試專案選擇器（搜尋功能）
- [ ] 測試專案選擇器（顯示專案代碼、名稱、公司）

---

### 相關檔案清單

#### 後台檔案
- `server/src/models/SQLCommonCheck.ts` - 資料模型
- `server/src/services/commonCheckSQLService.ts` - 服務層

#### 前台檔案
- `src/services/checkService.ts` - Service 介面定義
- `src/pages/CommonChecks.tsx` - 列表頁面
- `src/pages/AddCommonCheck.tsx` - 新增頁面
- `src/services/projectService.ts` - 專案服務（已存在）

---

### 修改總結

✅ **已完成**:
1. 後台 Model 新增專案相關欄位
2. 後台 Service 支援專案 JOIN 和驗證
3. 前台 Service 介面更新
4. 前台列表頁面新增專案選擇和顯示
5. 前台新增頁面新增專案選擇
6. 查看和編輯對話框支援專案

✅ **功能特點**:
- 專案選擇器支援搜尋
- 顯示專案代碼、名稱和公司資訊
- 後端驗證專案是否存在
- 支援不選擇專案（NULL 值）
- 透過專案代碼關聯 Projects 表

---

**修改完成時間**: 2025-12-29 17:45:33

---

## API 呼叫位置與定義說明

### 記錄日期時間
**日期**: 2025-12-29  
**時間**: 17:52:40

---

### 一、前台頁面 API 呼叫位置

#### 1. 列表頁面 (CommonChecks.tsx)

**檔案位置**: `src/pages/CommonChecks.tsx`

##### 載入資料 - `loadData()` 函數（第 54-81 行）
```typescript
const loadData = async () => {
  try {
    setLoading(true);
    const [checksResponse, accountsResponse, projectsResponse] = await Promise.all([
      checkService.getCommonChecks(),        // 取得常用支票列表
      bankAccountService.getBankAccounts(),  // 取得銀行帳戶列表
      projectService.getProjects()            // 取得專案列表
    ]);
    // ... 處理回應
  } catch (error) {
    // ... 錯誤處理
  }
};
```

**呼叫的 API Functions**:
- `checkService.getCommonChecks()` - 取得常用支票列表
- `bankAccountService.getBankAccounts()` - 取得銀行帳戶列表（用於選擇器）
- `projectService.getProjects()` - 取得專案列表（用於選擇器）

**觸發時機**: 
- 頁面載入時（`useEffect` 第 50-52 行）
- 編輯成功後重新載入（`handleConfirmEdit` 第 160 行）
- 刪除成功後重新載入（`handleConfirmDelete` 第 184 行）

##### 編輯資料 - `handleConfirmEdit()` 函數（第 140-171 行）
```typescript
const handleConfirmEdit = async () => {
  if (!selectedCheck) return;
  
  try {
    const response = await checkService.updateCommonCheck(selectedCheck.id, {
      name: editName,
      checkType: editCheckType,
      bankAccountId: editBankAccountId,
      amount: editAmount ? parseFloat(editAmount) : null,
      payee: editPayee,
      projectId: editProjectId || null,
      description: editDescription || null,
    });
    // ... 處理回應
  } catch (error) {
    // ... 錯誤處理
  }
};
```

**呼叫的 API Function**:
- `checkService.updateCommonCheck(id, data)` - 更新常用支票

**觸發時機**: 點擊編輯對話框的「確認」按鈕（第 459 行）

##### 刪除資料 - `handleConfirmDelete()` 函數（第 173-195 行）
```typescript
const handleConfirmDelete = async () => {
  if (!selectedCheck) return;
  
  try {
    const response = await checkService.deleteCommonCheck(selectedCheck.id);
    // ... 處理回應
  } catch (error) {
    // ... 錯誤處理
  }
};
```

**呼叫的 API Function**:
- `checkService.deleteCommonCheck(id)` - 刪除常用支票

**觸發時機**: 點擊刪除確認對話框的「確認刪除」按鈕（第 477 行）

---

#### 2. 新增頁面 (AddCommonCheck.tsx)

**檔案位置**: `src/pages/AddCommonCheck.tsx`

##### 載入資料 - `loadData()` 函數（第 35-55 行）
```typescript
const loadData = async () => {
  try {
    const [accountsResponse, projectsResponse] = await Promise.all([
      bankAccountService.getBankAccounts(),  // 取得銀行帳戶列表
      projectService.getProjects()            // 取得專案列表
    ]);
    // ... 處理回應
  } catch (error) {
    // ... 錯誤處理
  }
};
```

**呼叫的 API Functions**:
- `bankAccountService.getBankAccounts()` - 取得銀行帳戶列表（用於選擇器）
- `projectService.getProjects()` - 取得專案列表（用於選擇器）

**觸發時機**: 頁面載入時（`useEffect` 第 31-33 行）

##### 新增資料 - `handleSubmit()` 函數（第 57-77 行）
```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  // 驗證必填欄位
  if (!name || !checkType || !bankAccountId || !payee) {
    toast.error("請填寫所有必填欄位");
    return;
  }
  
  try {
    setLoading(true);
    const response = await checkService.createCommonCheck({
      name,
      checkType,
      bankAccountId,
      amount: amount ? parseFloat(amount) : null,
      payee,
      projectId: projectId || null,
      description: description || null,
    });
    // ... 處理回應
  } catch (error) {
    // ... 錯誤處理
  }
};
```

**呼叫的 API Function**:
- `checkService.createCommonCheck(data)` - 建立新常用支票

**觸發時機**: 提交表單時（第 236 行 `<Button type="submit">`）

---

### 二、前台 API Service Functions

#### 檔案位置
**主要檔案**: `src/services/checkService.ts`

#### CommonCheck 相關 API Functions

##### 1. `getCommonChecks()`
```typescript
async getCommonChecks(): Promise<ApiResponse<CommonCheck[]>>
```
- **功能**: 取得常用支票列表
- **HTTP 方法**: GET
- **端點**: `/api/common-checks`
- **回傳**: `CommonCheck[]` 陣列
- **使用位置**: 
  - `CommonChecks.tsx` 第 58 行（`loadData`）

##### 2. `getCommonCheckById(id: string)`
```typescript
async getCommonCheckById(id: string): Promise<ApiResponse<CommonCheck>>
```
- **功能**: 取得單一常用支票詳情
- **HTTP 方法**: GET
- **端點**: `/api/common-checks/:id`
- **參數**: `id` - 常用支票 ID
- **回傳**: `CommonCheck` 物件
- **使用位置**: 目前未使用（可作為未來擴充）

##### 3. `createCommonCheck(data: Omit<CommonCheck, 'id'>)`
```typescript
async createCommonCheck(data: Omit<CommonCheck, 'id'>): Promise<ApiResponse<CommonCheck>>
```
- **功能**: 建立新常用支票
- **HTTP 方法**: POST
- **端點**: `/api/common-checks`
- **參數**: 
  - `name` (必填)
  - `checkType` (必填)
  - `bankAccountId` (必填)
  - `payee` (必填)
  - `amount` (選填)
  - `projectId` (選填)
  - `description` (選填)
- **回傳**: 建立的 `CommonCheck` 物件
- **使用位置**: 
  - `AddCommonCheck.tsx` 第 68 行（`handleSubmit`）

##### 4. `updateCommonCheck(id: string, data: Partial<CommonCheck>)`
```typescript
async updateCommonCheck(id: string, data: Partial<CommonCheck>): Promise<ApiResponse<CommonCheck>>
```
- **功能**: 更新常用支票
- **HTTP 方法**: PUT
- **端點**: `/api/common-checks/:id`
- **參數**: 
  - `id` - 常用支票 ID
  - `data` - 要更新的欄位（部分更新）
- **回傳**: 更新後的 `CommonCheck` 物件
- **使用位置**: 
  - `CommonChecks.tsx` 第 144 行（`handleConfirmEdit`）

##### 5. `deleteCommonCheck(id: string)`
```typescript
async deleteCommonCheck(id: string): Promise<ApiResponse<void>>
```
- **功能**: 刪除常用支票
- **HTTP 方法**: DELETE
- **端點**: `/api/common-checks/:id`
- **參數**: `id` - 常用支票 ID
- **回傳**: 無（void）
- **使用位置**: 
  - `CommonChecks.tsx` 第 177 行（`handleConfirmDelete`）

#### 其他相關 API Functions

##### 6. `bankAccountService.getBankAccounts()`
- **檔案**: `src/services/bankAccountService.ts`
- **功能**: 取得銀行帳戶列表
- **使用位置**: 
  - `CommonChecks.tsx` 第 59 行
  - `AddCommonCheck.tsx` 第 42 行

##### 7. `projectService.getProjects()`
- **檔案**: `src/services/projectService.ts`
- **功能**: 取得專案列表
- **使用位置**: 
  - `CommonChecks.tsx` 第 60 行
  - `AddCommonCheck.tsx` 第 43 行

---

### 三、API 端點定義位置

#### 前台 API 端點配置

**檔案位置**: `src/config/api.ts`

**定義內容**（第 76-83 行）:
```typescript
// 常用支票 (Common Checks)
commonChecks: {
  list: '/common-checks',                 // GET - 取得常用支票列表
  detail: (id: string) => `/common-checks/${id}`, // GET - 取得常用支票詳情
  create: '/common-checks',               // POST - 新增常用支票
  update: (id: string) => `/common-checks/${id}`, // PUT - 更新常用支票
  delete: (id: string) => `/common-checks/${id}`, // DELETE - 刪除常用支票
},
```

**使用方式**: 
- `API_ENDPOINTS.commonChecks.list` → `/common-checks`
- `API_ENDPOINTS.commonChecks.detail(id)` → `/common-checks/${id}`
- `API_ENDPOINTS.commonChecks.create` → `/common-checks`
- `API_ENDPOINTS.commonChecks.update(id)` → `/common-checks/${id}`
- `API_ENDPOINTS.commonChecks.delete(id)` → `/common-checks/${id}`

---

### 四、後台 SERVER API 定義位置

#### 1. 路由定義 (Routes)

**檔案位置**: `server/src/routes/commonCheckRoutes.ts`

**定義內容**:
```typescript
import { Router } from 'express';
import { commonCheckController } from '../controllers/commonCheckController';

const router = Router();

router.get('/', commonCheckController.getCommonChecks);           // GET /api/common-checks
router.get('/:id', commonCheckController.getCommonCheckById);     // GET /api/common-checks/:id
router.post('/', commonCheckController.createCommonCheck);         // POST /api/common-checks
router.put('/:id', commonCheckController.updateCommonCheck);     // PUT /api/common-checks/:id
router.delete('/:id', commonCheckController.deleteCommonCheck);   // DELETE /api/common-checks/:id

export default router;
```

**路由註冊位置**: `server/src/app.ts` 第 48 行
```typescript
app.use('/api/common-checks', commonCheckRoutes);
```

**完整端點路徑**:
- `GET /api/common-checks` - 取得常用支票列表
- `GET /api/common-checks/:id` - 取得常用支票詳情
- `POST /api/common-checks` - 建立新常用支票
- `PUT /api/common-checks/:id` - 更新常用支票
- `DELETE /api/common-checks/:id` - 刪除常用支票

---

#### 2. 控制器定義 (Controller)

**檔案位置**: `server/src/controllers/commonCheckController.ts`

**定義內容**:
```typescript
export const commonCheckController = {
    /**
     * 取得常用支票列表
     */
    getCommonChecks: asyncHandler(async (req: Request, res: Response) => {
        const checks = await commonCheckSQLService.getAllCommonChecks();
        ResponseHelper.success(res, checks);
    }),

    /**
     * 取得單一常用支票
     */
    getCommonCheckById: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const check = await commonCheckSQLService.getCommonCheckById(id);
        if (!check) {
            return ResponseHelper.notFound(res, '找不到常用支票');
        }
        ResponseHelper.success(res, check);
    }),

    /**
     * 建立常用支票
     */
    createCommonCheck: asyncHandler(async (req: Request, res: Response) => {
        const result = await commonCheckSQLService.createCommonCheck(req.body);
        ResponseHelper.created(res, result, '建立成功');
    }),

    /**
     * 更新常用支票
     */
    updateCommonCheck: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await commonCheckSQLService.updateCommonCheck(id, req.body);
        ResponseHelper.success(res, result, '更新成功');
    }),

    /**
     * 刪除常用支票
     */
    deleteCommonCheck: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await commonCheckSQLService.deleteCommonCheck(id);
        ResponseHelper.success(res, null, '刪除成功');
    })
};
```

**Controller Functions**:
1. `getCommonChecks` - 處理 GET 請求，取得列表
2. `getCommonCheckById` - 處理 GET 請求，取得單一記錄
3. `createCommonCheck` - 處理 POST 請求，建立新記錄
4. `updateCommonCheck` - 處理 PUT 請求，更新記錄
5. `deleteCommonCheck` - 處理 DELETE 請求，刪除記錄

---

#### 3. 服務層定義 (Service)

**檔案位置**: `server/src/services/commonCheckSQLService.ts`

**定義內容**:
```typescript
export const commonCheckSQLService = {
    /**
     * 取得所有常用支票（含關聯資訊）
     */
    async getAllCommonChecks() {
        // SQL 查詢，含 JOIN BankAccounts, Banks, Branches, Projects
    },

    /**
     * 取得單一常用支票
     */
    async getCommonCheckById(id: string) {
        // SQL 查詢，含 JOIN
    },

    /**
     * 建立新常用支票
     */
    async createCommonCheck(data: any) {
        // 驗證必填欄位
        // 驗證 bankAccountId 是否存在
        // 驗證 projectId 是否存在（如果提供）
        // INSERT 語句
    },

    /**
     * 更新常用支票
     */
    async updateCommonCheck(id: string, data: any) {
        // 動態建立 UPDATE 語句
        // 驗證 bankAccountId 和 projectId（如果提供）
    },

    /**
     * 刪除常用支票
     */
    async deleteCommonCheck(id: string) {
        // DELETE 語句
    }
};
```

**Service Functions**:
1. `getAllCommonChecks()` - 查詢所有常用支票，含 JOIN 關聯表
2. `getCommonCheckById(id)` - 查詢單一常用支票，含 JOIN 關聯表
3. `createCommonCheck(data)` - 建立新常用支票，含驗證邏輯
4. `updateCommonCheck(id, data)` - 更新常用支票，支援部分更新
5. `deleteCommonCheck(id)` - 刪除常用支票

---

#### 4. 資料模型定義 (Model)

**檔案位置**: `server/src/models/SQLCommonCheck.ts`

**定義內容**:
```typescript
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
```

---

### 五、API 呼叫流程圖

#### 建立常用支票流程
```
AddCommonCheck.tsx (handleSubmit)
    ↓
checkService.createCommonCheck(data)
    ↓
apiService.post('/api/common-checks', data)
    ↓
server/src/routes/commonCheckRoutes.ts (POST /)
    ↓
server/src/controllers/commonCheckController.ts (createCommonCheck)
    ↓
server/src/services/commonCheckSQLService.ts (createCommonCheck)
    ↓
SQL Server (INSERT INTO CommonChecks)
    ↓
回傳結果
```

#### 查詢常用支票列表流程
```
CommonChecks.tsx (loadData)
    ↓
checkService.getCommonChecks()
    ↓
apiService.get('/api/common-checks')
    ↓
server/src/routes/commonCheckRoutes.ts (GET /)
    ↓
server/src/controllers/commonCheckController.ts (getCommonChecks)
    ↓
server/src/services/commonCheckSQLService.ts (getAllCommonChecks)
    ↓
SQL Server (SELECT with JOIN)
    ↓
回傳結果
```

#### 更新常用支票流程
```
CommonChecks.tsx (handleConfirmEdit)
    ↓
checkService.updateCommonCheck(id, data)
    ↓
apiService.put('/api/common-checks/:id', data)
    ↓
server/src/routes/commonCheckRoutes.ts (PUT /:id)
    ↓
server/src/controllers/commonCheckController.ts (updateCommonCheck)
    ↓
server/src/services/commonCheckSQLService.ts (updateCommonCheck)
    ↓
SQL Server (UPDATE CommonChecks)
    ↓
回傳結果
```

#### 刪除常用支票流程
```
CommonChecks.tsx (handleConfirmDelete)
    ↓
checkService.deleteCommonCheck(id)
    ↓
apiService.delete('/api/common-checks/:id')
    ↓
server/src/routes/commonCheckRoutes.ts (DELETE /:id)
    ↓
server/src/controllers/commonCheckController.ts (deleteCommonCheck)
    ↓
server/src/services/commonCheckSQLService.ts (deleteCommonCheck)
    ↓
SQL Server (DELETE FROM CommonChecks)
    ↓
回傳結果
```

---

### 六、檔案結構總覽

```
前台 (Frontend)
├── src/pages/
│   ├── CommonChecks.tsx          # 列表頁面（查詢、編輯、刪除）
│   └── AddCommonCheck.tsx        # 新增頁面（建立）
├── src/services/
│   ├── checkService.ts           # 常用支票 API Service
│   ├── bankAccountService.ts     # 銀行帳戶 API Service
│   └── projectService.ts         # 專案 API Service
└── src/config/
    └── api.ts                    # API 端點定義

後台 (Backend)
├── server/src/routes/
│   └── commonCheckRoutes.ts      # 路由定義
├── server/src/controllers/
│   └── commonCheckController.ts  # 控制器（處理 HTTP 請求）
├── server/src/services/
│   └── commonCheckSQLService.ts  # 服務層（SQL 操作）
├── server/src/models/
│   └── SQLCommonCheck.ts         # 資料模型
└── server/src/app.ts             # 應用程式主檔案（路由註冊）
```

---

### 七、API 回應格式

所有 API 使用統一的回應格式（透過 `ResponseHelper`）：

**成功回應**:
```json
{
  "success": true,
  "data": { ... },
  "message": "操作成功"
}
```

**錯誤回應**:
```json
{
  "success": false,
  "error": "錯誤訊息",
  "message": "詳細說明"
}
```

---

**記錄完成時間**: 2025-12-29 17:52:40

---

## 2026-01-08 12:03:09 - 常用支票相關頁面 API 呼叫與後台 API 定義位置

### 一、前台頁面 API 呼叫位置

#### 1. CommonChecks.tsx (`src/pages/CommonChecks.tsx`)
- **`checkService.getCommonChecks()`** - 取得常用支票列表
  - 位置: `loadData()` 函數 (第58行)
  - 作用: 載入所有常用支票資料
- **`checkService.updateCommonCheck(id, data)`** - 更新常用支票
  - 位置: `handleConfirmEdit()` 函數 (第144行)
  - 作用: 更新常用支票資料
- **`checkService.deleteCommonCheck(id)`** - 刪除常用支票
  - 位置: `handleConfirmDelete()` 函數 (第177行)
  - 作用: 刪除常用支票

#### 2. AddCommonCheck.tsx (`src/pages/AddCommonCheck.tsx`)
- **`checkService.createCommonCheck(data)`** - 新增常用支票
  - 位置: `handleSubmit()` 函數 (第68行)
  - 作用: 建立新的常用支票

### 二、前台 API Service 定義

#### checkService.ts (`src/services/checkService.ts`)
- **`getCommonChecks()`** - GET `/api/common-checks` - 取得常用支票列表
- **`getCommonCheckById(id)`** - GET `/api/common-checks/:id` - 取得常用支票詳情
- **`createCommonCheck(data)`** - POST `/api/common-checks` - 新增常用支票
- **`updateCommonCheck(id, data)`** - PUT `/api/common-checks/:id` - 更新常用支票
- **`deleteCommonCheck(id)`** - DELETE `/api/common-checks/:id` - 刪除常用支票

### 三、後台 SERVER API 定義位置

#### 1. 常用支票路由 (`server/src/routes/commonCheckRoutes.ts`)
- **GET `/api/common-checks`** - `commonCheckController.getCommonChecks` - 取得常用支票列表
- **GET `/api/common-checks/:id`** - `commonCheckController.getCommonCheckById` - 取得常用支票詳情
- **POST `/api/common-checks`** - `commonCheckController.createCommonCheck` - 建立常用支票
- **PUT `/api/common-checks/:id`** - `commonCheckController.updateCommonCheck` - 更新常用支票
- **DELETE `/api/common-checks/:id`** - `commonCheckController.deleteCommonCheck` - 刪除常用支票

#### 2. 常用支票控制器 (`server/src/controllers/commonCheckController.ts`)
- **`getCommonChecks`** - 取得常用支票列表（呼叫 `commonCheckSQLService.getAllCommonChecks()`）
- **`getCommonCheckById`** - 取得單一常用支票（呼叫 `commonCheckSQLService.getCommonCheckById(id)`）
- **`createCommonCheck`** - 建立常用支票（呼叫 `commonCheckSQLService.createCommonCheck(data)`）
- **`updateCommonCheck`** - 更新常用支票（呼叫 `commonCheckSQLService.updateCommonCheck(id, data)`）
- **`deleteCommonCheck`** - 刪除常用支票（呼叫 `commonCheckSQLService.deleteCommonCheck(id)`）

#### 3. 常用支票服務層 (`server/src/services/commonCheckSQLService.ts`)
- **`getAllCommonChecks()`** - 取得所有常用支票（含關聯資訊）
- **`getCommonCheckById(id)`** - 取得單一常用支票（含關聯資訊）
- **`createCommonCheck(data)`** - 建立常用支票
- **`updateCommonCheck(id, data)`** - 更新常用支票
- **`deleteCommonCheck(id)`** - 刪除常用支票

### 四、API Endpoints 配置

#### API 配置檔 (`src/config/api.ts`)
- **`API_ENDPOINTS.commonChecks`** - 常用支票相關 endpoints
  - `list`: `/common-checks` - GET
  - `detail(id)`: `/common-checks/:id` - GET
  - `create`: `/common-checks` - POST
  - `update(id)`: `/common-checks/:id` - PUT
  - `delete(id)`: `/common-checks/:id` - DELETE

### 五、路由註冊

#### 主應用程式 (`server/src/app.ts`)
- **`app.use('/api/common-checks', commonCheckRoutes)`** - 註冊常用支票路由

---

## 檢查修改記錄

**日期**: 2025-12-24  
**時間**: 添加分頁功能

### 修改內容

#### 1. 添加分頁功能

為常用支票管理頁面（CommonChecks.tsx）添加分頁功能，根據"每頁多少筆"選項實現分頁顯示。

**修改位置**: `src/pages/CommonChecks.tsx`

**主要修改**:

1. **導入分頁圖標**
   - 添加 `ChevronLeft` 和 `ChevronRight` 圖標導入

2. **添加分頁狀態管理**
   - `currentPage`: 當前頁碼狀態

3. **實現分頁計算邏輯**
   - 根據"每頁多少筆"選項（10/20/50/100）計算分頁
   - `paginatedChecks`: 分頁後的數據
   - 計算總頁數、起始索引、結束索引

4. **分頁控制函數**
   - `handlePreviousPage`: 上一頁
   - `handleNextPage`: 下一頁

5. **修改表格使用分頁數據**
   - 將 `filteredChecks.map()` 改為 `paginatedChecks.map()`
   - 更新空數據顯示的 colSpan（從 7 改為 9）

6. **分頁控件 UI**
   - 在表格下方添加分頁控件，置中顯示
   - 顯示當前範圍：顯示第 X - Y 筆，共 Z 筆
   - 上一頁按鈕（首頁時禁用）
   - 頁數顯示：第 X 頁，共 Y 頁
   - 下一頁按鈕（末頁時禁用）
   - 所有控件使用 `flex flex-col items-center` 置中顯示

7. **自動重置邏輯**
   - 當每頁筆數改變時，自動重置到第一頁
   - 當過濾結果改變導致當前頁超出總頁數時，自動調整到最後一頁

### 修改結果

- ✅ 每頁筆數選擇器功能正常運作（10/20/50/100 筆）
- ✅ 分頁邏輯正確計算當前頁顯示的常用支票
- ✅ 上一頁/下一頁按鈕正常運作
- ✅ 顯示當前頁碼和總頁數
- ✅ 顯示當前範圍的筆數資訊（例如：顯示第 1-10 筆，共 50 筆）
- ✅ 當每頁筆數改變時自動重置到第一頁
- ✅ 按鈕在首頁/末頁時正確禁用
- ✅ 分頁控件置中顯示
- ✅ 無新增 lint 錯誤

### 修改位置詳情

**檔案**: `src/pages/CommonChecks.tsx`

1. **第 14 行**: 添加圖標導入
   ```typescript
   import { Eye, Pencil, Trash2, ChevronsUpDown, Check, Plus, ChevronLeft, ChevronRight } from "lucide-react";
   ```

2. **第 197-230 行**: 添加分頁狀態和邏輯
   - 分頁狀態：`currentPage`
   - 分頁計算：`itemsPerPage`, `totalPages`, `startIndex`, `endIndex`, `paginatedChecks`
   - 自動重置邏輯：`useEffect` hooks
   - 分頁控制函數：`handlePreviousPage`, `handleNextPage`

3. **第 278-284 行**: 修改表格使用分頁數據
   - 將 `filteredChecks` 改為 `paginatedChecks`
   - 更新 colSpan 為 9

4. **第 320-350 行**: 添加分頁控件 UI
   - 在表格下方添加分頁控件
   - 置中顯示，包含筆數資訊、頁數顯示和上下頁按鈕

---

**修改完成時間**: 2025-12-24

