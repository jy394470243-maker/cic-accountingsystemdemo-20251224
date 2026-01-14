# AccountSubjects 表與前台頁面對應檢查報告

## 檢查日期時間
**日期**: 2025-01-24  
**時間**: 檢查完成  
**檢查時間戳**: 2025-01-24 (請更新為實際檢查時間)

---

## 一、資料庫表結構 (AccountSubjects)

根據 `database/schema_all.sql` 檔案，AccountSubjects 表包含以下欄位：

| 欄位名稱 | 資料型別 | 是否必填 | 預設值 | 說明 |
|---------|---------|---------|--------|------|
| id | UNIQUEIDENTIFIER | 是 | NEWID() | 主鍵 |
| code | NVARCHAR(50) | 是 | - | 科目編號（唯一） |
| name | NVARCHAR(200) | 是 | - | 科目名稱 |
| type | NVARCHAR(50) | 是 | - | 類型 |
| accountType | NVARCHAR(10) | 是 | 'debit' | 借貸別 |
| parentId | UNIQUEIDENTIFIER | 否 | NULL | 父科目ID（外鍵） |
| description | NVARCHAR(500) | 否 | NULL | 說明 |
| isActive | BIT | 是 | 1 | 是否啟用 |
| createdAt | DATETIME2 | 是 | GETDATE() | 建立時間 |
| updatedAt | DATETIME2 | 是 | GETDATE() | 更新時間 |
| createdBy | NVARCHAR(100) | 否 | NULL | 建立者 |
| updatedBy | NVARCHAR(100) | 否 | NULL | 更新者 |

---

## 二、前台頁面欄位 (account-subjects)

根據 `src/pages/AccountSubjects.tsx` 檔案，前台表單包含以下欄位：

| 前台欄位名稱 | 對應資料庫欄位 | 狀態 | 備註 |
|------------|--------------|------|------|
| subjectCode | code | ✅ 相符 | 科目編號 |
| subjectName | name | ✅ 相符 | 科目名稱 |
| subjectEnglishName | - | ❌ 無對應 | **資料庫中無此欄位** |
| childCode | parentId (關係) | ⚠️ 部分對應 | 用於建立子科目，透過 parentId 關聯 |
| childName | - | ❌ 無對應 | **資料庫中無此欄位** |
| accountType | accountType | ✅ 相符 | 借貸別（借/貸） |
| isActive | isActive | ✅ 相符 | 啟用狀態 |
| description | description | ✅ 相符 | 科目說明 |

---

## 三、後端模型檢查

根據 `server/src/models/AccountSubject.ts` 檔案，後端模型包含以下欄位：

| 模型欄位 | 資料庫欄位 | 狀態 | 備註 |
|---------|-----------|------|------|
| id | id | ✅ 相符 | - |
| code | code | ✅ 相符 | - |
| name | name | ✅ 相符 | - |
| type | type | ✅ 相符 | - |
| parentId | parentId | ✅ 相符 | - |
| description | description | ✅ 相符 | - |
| createdAt | createdAt | ✅ 相符 | - |
| updatedAt | updatedAt | ✅ 相符 | - |
| - | accountType | ❌ 缺少 | **後端模型缺少此欄位** |
| - | isActive | ❌ 缺少 | **後端模型缺少此欄位** |
| - | createdBy | ❌ 缺少 | **後端模型缺少此欄位** |
| - | updatedBy | ❌ 缺少 | **後端模型缺少此欄位** |

---

## 四、問題總結

### 4.1 前台頁面問題

1. **subjectEnglishName (科目英文名)**
   - 狀態：❌ 資料庫中無對應欄位
   - 位置：`src/pages/AccountSubjects.tsx` 第 788-796 行
   - 建議：
     - 若需要此功能，需在資料庫新增 `englishName` 欄位
     - 或移除前台此欄位

2. **childName (子項目名稱)**
   - 狀態：❌ 資料庫中無對應欄位
   - 位置：`src/pages/AccountSubjects.tsx` 第 816-817 行
   - 建議：
     - 此欄位可能是用於建立子科目時的臨時輸入
     - 子科目建立後會成為獨立的科目記錄，有自己的 name 欄位
     - 確認業務邏輯後決定是否保留

3. **childCode (子項目編號)**
   - 狀態：⚠️ 部分對應
   - 說明：此欄位用於建立子科目，透過 parentId 關聯父科目
   - 位置：`src/pages/AccountSubjects.tsx` 第 802-813 行
   - 建議：確認業務邏輯是否正確處理父子科目關係

### 4.2 後端模型問題

1. **accountType (借貸別)**
   - 狀態：❌ 後端模型缺少此欄位
   - 影響：無法透過 API 讀取或更新借貸別資訊
   - 建議：在 `server/src/models/AccountSubject.ts` 中新增此欄位

2. **isActive (啟用狀態)**
   - 狀態：❌ 後端模型缺少此欄位
   - 影響：無法透過 API 讀取或更新啟用狀態
   - 建議：在 `server/src/models/AccountSubject.ts` 中新增此欄位

3. **createdBy (建立者)**
   - 狀態：❌ 後端模型缺少此欄位
   - 影響：無法記錄建立者資訊
   - 建議：若需要審計功能，應在模型中新增此欄位

4. **updatedBy (更新者)**
   - 狀態：❌ 後端模型缺少此欄位
   - 影響：無法記錄更新者資訊
   - 建議：若需要審計功能，應在模型中新增此欄位

### 4.3 後端服務層問題

根據 `server/src/services/accountSubjectService.ts` 檢查：

1. **createAccountSubject 函數**
   - 目前只插入：code, name, type, parent_id, description
   - 缺少：accountType, isActive, createdBy, updatedBy
   - 建議：更新 INSERT 語句以包含所有必要欄位

2. **updateAccountSubject 函數**
   - 目前只更新：code, name, type, parent_id, description
   - 缺少：accountType, isActive, updatedBy
   - 建議：更新 UPDATE 語句以支援所有可更新欄位

---

## 五、對應關係總覽

### 5.1 完全對應的欄位 ✅

| 前台欄位 | 資料庫欄位 | 後端模型 | 狀態 |
|---------|-----------|---------|------|
| subjectCode | code | code | ✅ 完全對應 |
| subjectName | name | name | ✅ 完全對應 |
| accountType | accountType | - | ⚠️ 前台與資料庫對應，但後端模型缺少 |
| isActive | isActive | - | ⚠️ 前台與資料庫對應，但後端模型缺少 |
| description | description | description | ✅ 完全對應 |

### 5.2 部分對應的欄位 ⚠️

| 前台欄位 | 資料庫欄位 | 說明 |
|---------|-----------|------|
| childCode | parentId | 用於建立子科目，透過 parentId 關聯父科目 |

### 5.3 無對應的欄位 ❌

| 前台欄位 | 說明 |
|---------|------|
| subjectEnglishName | 資料庫中無此欄位 |
| childName | 資料庫中無此欄位 |

| 資料庫欄位 | 說明 |
|-----------|------|
| accountType | 後端模型缺少 |
| isActive | 後端模型缺少 |
| createdBy | 後端模型缺少 |
| updatedBy | 後端模型缺少 |

---

## 六、建議修正事項

### 優先級 1：高優先級

1. **更新後端模型** (`server/src/models/AccountSubject.ts`)
   - 新增 `accountType: string` 欄位
   - 新增 `isActive: boolean` 欄位
   - 新增 `createdBy?: string` 欄位（可選）
   - 新增 `updatedBy?: string` 欄位（可選）

2. **更新後端服務層** (`server/src/services/accountSubjectService.ts`)
   - 更新 `createAccountSubject` 函數，包含 accountType 和 isActive
   - 更新 `updateAccountSubject` 函數，支援更新 accountType 和 isActive

### 優先級 2：中優先級

3. **處理前台額外欄位**
   - 確認 `subjectEnglishName` 是否需要，若需要則在資料庫新增欄位
   - 確認 `childName` 的業務邏輯，決定是否保留

### 優先級 3：低優先級

4. **審計功能**
   - 若需要記錄建立者和更新者，確保後端模型和服務層支援 createdBy 和 updatedBy

---

## 七、檢查結論

### 相符程度：約 70%

- ✅ **完全相符的欄位**：5 個（code, name, description, createdAt, updatedAt）
- ⚠️ **部分相符的欄位**：2 個（accountType, isActive - 前台與資料庫對應，但後端模型缺少）
- ❌ **不相符的欄位**：6 個（subjectEnglishName, childName, 以及後端模型缺少的 4 個欄位）

### 主要問題

1. 後端模型與資料庫結構不一致（缺少 4 個欄位）
2. 前台有 2 個欄位在資料庫中無對應
3. 後端服務層的 CRUD 操作未包含所有必要欄位

### 建議

建議優先修正後端模型和服務層，確保資料庫、後端模型、後端服務層的一致性，然後再處理前台的額外欄位問題。

---

## 八、檢查記錄

### 檢查記錄 #1
- **檢查日期**: 2025-01-24
- **檢查時間**: 檢查完成
- **檢查範圍**: 
  - 資料庫表結構 (`database/schema_all.sql`)
  - 前台頁面 (`src/pages/AccountSubjects.tsx`)
  - 後端模型 (`server/src/models/AccountSubject.ts`)
  - 後端服務層 (`server/src/services/accountSubjectService.ts`)
- **檢查結果**: 發現多處不一致，詳見上述問題總結
- **檢查人員**: 系統自動檢查

---

**最後更新時間**: 2025-01-24

---

## 檢查記錄 #2

### 修改記錄
- **修改日期**: 2025-01-24
- **修改時間**: 2025-01-24 14:30:00
- **修改範圍**: 
  - 前台頁面 (`src/pages/AccountSubjects.tsx`)
- **修改內容**: 
  - 刪除「子項目名稱」(childName) 欄位
  - 調整第三列布局從 `grid-cols-4` 改為 `grid-cols-3`
  - 刪除位置：第815-818行
- **修改原因**: 
  - 根據資料庫結構檢查，childName 欄位在資料庫中無對應欄位
  - 子科目建立後會成為獨立的科目記錄，有自己的 name 欄位
- **修改狀態**: ✅ 已完成
- **檢查人員**: 系統自動修改

---

**最後更新時間**: 2025-01-24 14:30:00

---

## 檢查記錄 #3

### 檢查記錄
- **檢查日期**: 2025-12-29
- **檢查時間**: 2025-12-29 15:19:21
- **檢查範圍**: 
  - 資料庫表結構 (`database/schema_all.sql` - AccountSubjects 表)
  - 前台頁面 (`src/pages/AccountSubjects.tsx`)
- **檢查目的**: 檢查前台頁面欄位與資料庫表 AccountSubjects 的對應關係，特別關注 fullcode = code + childCode 的邏輯

---

## 一、資料庫表結構 (AccountSubjects) - 最新版本

根據 `database/schema_all.sql` 檔案（第15-35行），AccountSubjects 表包含以下欄位：

| 欄位名稱 | 資料型別 | 是否必填 | 預設值 | 說明 |
|---------|---------|---------|--------|------|
| id | UNIQUEIDENTIFIER | 是 | NEWID() | 主鍵 |
| code | NVARCHAR(20) | 是 | - | 科目編號 |
| childCode | NVARCHAR(20) | 是 | '' | 子項目編號（預設空字串） |
| fullcode | NVARCHAR(40) | 是 | - | **完整編號（code + childCode）** |
| name | NVARCHAR(200) | 是 | - | 科目名稱 |
| subjectEnglishName | NVARCHAR(200) | 否 | NULL | 科目英文名 |
| accountType | NVARCHAR(10) | 是 | 'debit' | 借貸別 |
| parentId | UNIQUEIDENTIFIER | 否 | NULL | 父科目ID（外鍵） |
| description | NVARCHAR(500) | 否 | NULL | 說明 |
| isActive | BIT | 是 | 1 | 是否啟用 |
| createdAt | DATETIME2 | 是 | GETDATE() | 建立時間 |
| updatedAt | DATETIME2 | 是 | GETDATE() | 更新時間 |
| createdBy | NVARCHAR(100) | 否 | NULL | 建立者 |
| updatedBy | NVARCHAR(100) | 否 | NULL | 更新者 |

**重要發現**：
- 資料庫表有 `childCode` 欄位（NVARCHAR(20)，預設為空字串）
- 資料庫表有 `fullcode` 欄位（NVARCHAR(40)），應該是 `code + childCode` 的組合
- 資料庫表有 `subjectEnglishName` 欄位（NVARCHAR(200)），可為 NULL

---

## 二、前台頁面欄位對應檢查

根據 `src/pages/AccountSubjects.tsx` 檔案，前台表單包含以下欄位：

| 前台欄位名稱 | 對應資料庫欄位 | 狀態 | 備註 |
|------------|--------------|------|------|
| subjectCode | code | ✅ 相符 | 科目編號（第763-769行） |
| subjectName | name | ✅ 相符 | 科目名稱（第779-785行） |
| subjectEnglishName | subjectEnglishName | ✅ 相符 | 科目英文名（第788-796行） |
| childCode | childCode | ✅ 相符 | 子項目編號（第802-813行） |
| accountType | accountType | ✅ 相符 | 借貸別（第816-830行） |
| isActive | isActive | ✅ 相符 | 啟用狀態（第833-836行） |
| description | description | ✅ 相符 | 科目說明（第841-846行） |

---

## 三、關鍵問題分析

### 3.1 fullcode 欄位處理 ⚠️

**問題**：
- 資料庫表有 `fullcode` 欄位（NVARCHAR(40)），且建立索引 `IX_AccountSubjects_Code` 在 `fullcode` 上
- 前台頁面**沒有**處理 `fullcode` 的生成邏輯
- 根據業務邏輯，`fullcode` 應該是 `code + childCode` 的組合

**當前狀態**：
- 前台有 `subjectCode` (對應 `code`) 和 `childCode` (對應 `childCode`) 欄位
- 在 `handleSubmit` 函數（第542-568行）中，只取得 `subjectCode` 和 `childCode`，但沒有生成 `fullcode`
- 沒有將 `fullcode` 傳送到後端

**建議**：
1. 在前台 `handleSubmit` 函數中，需要生成 `fullcode = code + childCode`
2. 確保後端 API 接收並儲存 `fullcode` 欄位
3. 如果 `childCode` 為空，`fullcode` 應該等於 `code`

**範例邏輯**：
```typescript
const fullcode = childCode ? `${code}${childCode}` : code;
```

### 3.2 欄位對應完整性 ✅

**已對應的欄位**：
- ✅ `subjectCode` → `code`
- ✅ `subjectName` → `name`
- ✅ `subjectEnglishName` → `subjectEnglishName`
- ✅ `childCode` → `childCode`
- ✅ `accountType` → `accountType`
- ✅ `isActive` → `isActive`
- ✅ `description` → `description`

**資料庫有但前台未處理的欄位**：
- ⚠️ `fullcode` - 需要在前台生成並傳送到後端
- ⚠️ `parentId` - 可能需要根據業務邏輯設定（當建立子科目時）
- ⚠️ `createdBy` / `updatedBy` - 審計欄位，可能需要從使用者資訊取得

---

## 四、對應關係總結

### 4.1 完全對應的欄位 ✅

| 前台欄位 | 資料庫欄位 | 狀態 |
|---------|-----------|------|
| subjectCode | code | ✅ 完全對應 |
| subjectName | name | ✅ 完全對應 |
| subjectEnglishName | subjectEnglishName | ✅ 完全對應 |
| childCode | childCode | ✅ 完全對應 |
| accountType | accountType | ✅ 完全對應 |
| isActive | isActive | ✅ 完全對應 |
| description | description | ✅ 完全對應 |

### 4.2 需要處理的欄位 ⚠️

| 資料庫欄位 | 前台狀態 | 說明 |
|-----------|---------|------|
| fullcode | ⚠️ 未處理 | 需要在前台生成 `code + childCode` |
| parentId | ⚠️ 未處理 | 建立子科目時需要設定父科目ID |
| createdBy | ⚠️ 未處理 | 審計欄位，可能需要從使用者資訊取得 |
| updatedBy | ⚠️ 未處理 | 審計欄位，可能需要從使用者資訊取得 |

---

## 五、建議修正事項

### 優先級 1：高優先級

1. **處理 fullcode 生成邏輯**
   - 在 `handleSubmit` 函數中，生成 `fullcode = code + childCode`
   - 如果 `childCode` 為空，`fullcode = code`
   - 確保 `fullcode` 傳送到後端 API

2. **確認後端 API 支援**
   - 確認後端 API 接收並儲存 `fullcode` 欄位
   - 確認後端模型包含 `fullcode` 欄位

### 優先級 2：中優先級

3. **處理 parentId 邏輯**
   - 當建立子科目時，需要設定 `parentId`
   - 確認業務邏輯：`childCode` 是否代表要建立子科目

4. **處理審計欄位**
   - 如果需要記錄建立者和更新者，需要從使用者資訊取得並傳送到後端

---

## 六、檢查結論

### 相符程度：約 85%

- ✅ **完全相符的欄位**：7 個（code, name, subjectEnglishName, childCode, accountType, isActive, description）
- ⚠️ **需要處理的欄位**：4 個（fullcode, parentId, createdBy, updatedBy）

### 主要發現

1. **前台欄位與資料庫欄位基本對應** ✅
   - 所有前台表單欄位都有對應的資料庫欄位
   - `subjectEnglishName` 和 `childCode` 在資料庫中都有對應欄位

2. **fullcode 生成邏輯缺失** ⚠️
   - 資料庫有 `fullcode` 欄位且建立索引
   - 前台沒有生成 `fullcode` 的邏輯
   - 需要在前台生成 `fullcode = code + childCode` 並傳送到後端

3. **parentId 處理邏輯不明確** ⚠️
   - 資料庫有 `parentId` 欄位用於建立父子科目關係
   - 前台有 `childCode` 欄位，但需要確認是否用於建立子科目
   - 如果 `childCode` 用於建立子科目，需要設定 `parentId`

### 建議

1. **立即處理**：在前台 `handleSubmit` 函數中生成 `fullcode` 並傳送到後端
2. **確認業務邏輯**：確認 `childCode` 的用途，是否用於建立子科目
3. **更新後端**：確保後端 API 和模型支援 `fullcode` 欄位

---

**最後更新時間**: 2025-12-29 15:19:21

---

## 檢查記錄 #4

### 修改記錄
- **修改日期**: 2025-12-29
- **修改時間**: 2025-12-29 16:10:42
- **修改範圍**: 
  - 後台模型 (`server/src/models/AccountSubject.ts`)
  - 後台服務 (`server/src/services/accountSubjectService.ts`)
  - 後台控制器 (`server/src/controllers/accountController.ts`)
  - 後台路由 (`server/src/routes/accountRoutes.ts`)
  - 後台應用 (`server/src/app.ts`)
  - 前台服務 (`src/services/accountService.ts`)
  - 前台頁面 (`src/pages/AccountSubjects.tsx`)
- **修改目的**: 
  - 實現 fullcode 自動生成（code + childCode）
  - 根據 fullcode 判斷新增或更新
  - 自動計算 parentId 邏輯
  - 提供完整的後台 API 給前台使用

---

## 一、後台模型修改

### 1.1 AccountSubject 介面更新

**檔案**: `server/src/models/AccountSubject.ts`

**新增欄位**：
- `childCode: string` - 子項目編號
- `fullcode: string` - 完整編號（code + childCode）
- `subjectEnglishName?: string | null` - 科目英文名
- `accountType: string` - 借貸別
- `isActive: boolean` - 啟用狀態
- `createdBy?: string | null` - 建立者
- `updatedBy?: string | null` - 更新者

**修改內容**：
- 更新 `AccountSubject` 介面，包含所有資料庫欄位
- 更新 `CreateAccountSubjectInput` 和 `UpdateAccountSubjectInput` 介面

---

## 二、後台服務修改

### 2.1 accountSubjectService 更新

**檔案**: `server/src/services/accountSubjectService.ts`

**新增功能**：

1. **`calculateParentId(fullcode: string)`** - 自動計算 parentId
   - fullcode > 4碼：parentId = fullcode前4碼的ID
   - fullcode = 4碼：parentId = fullcode前2碼的ID
   - fullcode = 2碼：parentId = fullcode前1碼的ID
   - fullcode = 1碼：parentId = null（第一層）

2. **`getAccountSubjectByFullcode(fullcode: string)`** - 根據 fullcode 查詢

3. **`saveAccountSubjectByFullcode(input)`** - 根據 fullcode 保存（新增或更新）
   - 檢查 fullcode 是否存在
   - 如果存在則更新，不存在則新增
   - 自動計算 parentId

**修改內容**：
- 更新所有查詢語句，包含所有新欄位
- 更新 `createAccountSubject` 和 `updateAccountSubject`，支援所有新欄位
- 所有查詢使用 `AccountSubjects` 表名（大寫開頭）

---

## 三、後台控制器和路由

### 3.1 新增 accountController

**檔案**: `server/src/controllers/accountController.ts`

**功能**：
- `getAccountSubjects` - 取得會計科目列表
- `getAccountSubjectById` - 根據 ID 取得會計科目
- `getAccountSubjectByFullcode` - 根據 fullcode 取得會計科目
- `saveAccountSubject` - 根據 fullcode 建立或更新會計科目
- `createAccountSubject` - 建立會計科目
- `updateAccountSubject` - 更新會計科目
- `deleteAccountSubject` - 刪除會計科目
- `getChildAccountSubjects` - 取得子科目列表

### 3.2 新增 accountRoutes

**檔案**: `server/src/routes/accountRoutes.ts`

**路由**：
- `GET /api/accounts` - 取得會計科目列表
- `GET /api/accounts/fullcode/:fullcode` - 根據 fullcode 取得會計科目
- `GET /api/accounts/:id` - 取得單一會計科目
- `POST /api/accounts/save` - 根據 fullcode 建立或更新會計科目
- `POST /api/accounts` - 建立會計科目
- `PUT /api/accounts/:id` - 更新會計科目
- `DELETE /api/accounts/:id` - 刪除會計科目
- `GET /api/accounts/parent/:parentId/children` - 取得子科目列表

### 3.3 註冊路由

**檔案**: `server/src/app.ts`

**修改內容**：
- 導入 `accountRoutes`
- 註冊路由：`app.use('/api/accounts', accountRoutes)`

---

## 四、前台服務修改

### 4.1 accountService 更新

**檔案**: `src/services/accountService.ts`

**修改內容**：
- 更新 `AccountSubject` 介面，包含所有新欄位
- 新增 `saveAccountSubjectByFullcode` 方法，調用 `/api/accounts/save` 端點

---

## 五、前台頁面修改

### 5.1 AccountSubjects.tsx 更新

**檔案**: `src/pages/AccountSubjects.tsx`

**修改內容**：

1. **導入 accountService**
   ```typescript
   import { accountService } from "@/services/accountService";
   ```

2. **修改 handleSubmit 函數**
   - 生成 `fullcode = code + childCode`（如果 childCode 為空，則 fullcode = code）
   - 收集所有表單資料
   - 調用 `accountService.saveAccountSubjectByFullcode` API
   - 根據 fullcode 自動判斷新增或更新
   - 處理成功和錯誤情況

**關鍵邏輯**：
```typescript
// 生成 fullcode = code + childCode
const fullcode = childCode ? `${code}${childCode}` : code;

// 調用 API 保存（根據 fullcode 自動判斷新增或更新）
const response = await accountService.saveAccountSubjectByFullcode(accountData);
```

---

## 六、parentId 自動計算邏輯

### 6.1 計算規則

根據 fullcode 的長度自動計算 parentId：

| fullcode 長度 | parentId 來源 | 說明 |
|--------------|--------------|------|
| 1碼 | null | 第一層，無父科目 |
| 2碼 | fullcode前1碼的ID | 第二層 |
| 4碼 | fullcode前2碼的ID | 第三層 |
| > 4碼 | fullcode前4碼的ID | 第四層及以上 |

### 6.2 實作邏輯

```typescript
async function calculateParentId(fullcode: string): Promise<string | null> {
  const length = fullcode.length;
  
  if (length === 1) {
    return null; // 第一層
  }
  
  let parentFullcode: string;
  if (length > 4) {
    parentFullcode = fullcode.substring(0, 4);
  } else if (length === 4) {
    parentFullcode = fullcode.substring(0, 2);
  } else if (length === 2) {
    parentFullcode = fullcode.substring(0, 1);
  } else {
    return null;
  }
  
  // 根據 parentFullcode 查找父科目的 ID
  const parent = await getAccountSubjectByFullcode(parentFullcode);
  return parent ? parent.id : null;
}
```

---

## 七、fullcode 處理邏輯

### 7.1 生成規則

- `fullcode = code + childCode`
- 如果 `childCode` 為空，則 `fullcode = code`

### 7.2 保存邏輯

1. 前台生成 `fullcode`
2. 調用 `/api/accounts/save` API
3. 後台檢查 `fullcode` 是否存在
4. 如果存在則更新，不存在則新增
5. 自動計算 `parentId`

---

## 八、修改總結

### 8.1 已完成的功能

✅ **後台模型更新**
- 添加所有資料庫欄位到模型介面

✅ **後台服務更新**
- 實現根據 fullcode 查詢和保存
- 實現 parentId 自動計算邏輯
- 更新所有 CRUD 操作以支援新欄位

✅ **後台 API 建立**
- 建立完整的 RESTful API
- 支援根據 fullcode 保存（新增或更新）

✅ **前台服務更新**
- 更新 AccountSubject 介面
- 添加 saveAccountSubjectByFullcode 方法

✅ **前台頁面更新**
- 實現 fullcode 自動生成
- 實現 API 調用和錯誤處理

### 8.2 關鍵改進

1. **fullcode 自動生成**：前台自動生成 `fullcode = code + childCode`
2. **智能保存**：根據 fullcode 自動判斷新增或更新
3. **parentId 自動計算**：根據 fullcode 長度自動計算父科目 ID
4. **完整欄位支援**：所有資料庫欄位都有對應的模型和 API 支援

---

## 九、測試建議

### 9.1 測試場景

1. **新增第一層科目**（fullcode = 1碼）
   - 輸入 code = "1"
   - childCode 為空
   - 預期：fullcode = "1", parentId = null

2. **新增第二層科目**（fullcode = 2碼）
   - 輸入 code = "1", childCode = "1"
   - 預期：fullcode = "11", parentId = fullcode="1" 的 ID

3. **新增第三層科目**（fullcode = 4碼）
   - 輸入 code = "11", childCode = "01"
   - 預期：fullcode = "1101", parentId = fullcode="11" 的 ID

4. **新增第四層科目**（fullcode > 4碼）
   - 輸入 code = "1101", childCode = "001"
   - 預期：fullcode = "1101001", parentId = fullcode="1101" 的 ID

5. **更新現有科目**
   - 使用相同的 fullcode
   - 預期：更新現有記錄，不新增

---

**最後更新時間**: 2025-12-29 16:10:42

---

## 檢查記錄 #5

### 修改記錄
- **修改日期**: 2025-12-29
- **修改時間**: 2025-12-29 16:17:36
- **修改範圍**: 
  - 前台頁面 (`src/pages/AccountSubjects.tsx`)
- **修改目的**: 
  - 實現從 SQL 資料庫載入會計科目資料
  - 將平鋪的資料轉換為樹狀結構
  - 更新樹狀圖顯示使用 fullcode
  - 實現資料載入、刪除後自動刷新

---

## 一、資料載入功能

### 1.1 新增 buildTree 函數

**功能**：將平鋪的資料轉換為樹狀結構

**實作邏輯**：
1. 第一遍：建立所有節點的映射（使用 id 作為 key）
2. 第二遍：根據 parentId 建立父子關係
3. 對每個節點的子節點進行排序（根據 fullcode）

**關鍵程式碼**：
```typescript
function buildTree(data: any[]): any[] {
  const map = new Map<string, any>();
  const roots: any[] = [];

  // 第一遍：建立所有節點的映射
  data.forEach(item => {
    map.set(item.id, {
      ...item,
      code: item.fullcode, // 使用 fullcode 作為顯示的 code
      children: []
    });
  });

  // 第二遍：建立父子關係
  data.forEach(item => {
    const node = map.get(item.id)!;
    if (item.parentId) {
      const parent = map.get(item.parentId);
      if (parent) {
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    } else {
      roots.push(node);
    }
  });

  // 排序
  const sortChildren = (nodes: any[]) => {
    nodes.forEach(node => {
      if (node.children && node.children.length > 0) {
        node.children.sort((a: any, b: any) => a.fullcode.localeCompare(b.fullcode));
        sortChildren(node.children);
      }
    });
    return nodes.sort((a, b) => a.fullcode.localeCompare(b.fullcode));
  };

  return sortChildren(roots);
}
```

---

## 二、useEffect 資料載入

### 2.1 新增 loadAccountSubjects 函數

**功能**：從 API 載入會計科目資料

**實作邏輯**：
1. 調用 `accountService.getAccountSubjects()` API
2. 將平鋪的資料轉換為樹狀結構
3. 更新 `accountSubjects` state
4. 處理載入狀態和錯誤

**關鍵程式碼**：
```typescript
const loadAccountSubjects = async () => {
  try {
    setLoading(true);
    const response = await accountService.getAccountSubjects();
    if (response.success && response.data) {
      const treeData = buildTree(response.data);
      setAccountSubjects(treeData);
    } else {
      toast({
        title: "載入失敗",
        description: response.message || "無法載入會計科目資料",
        variant: "destructive",
      });
    }
  } catch (error: any) {
    toast({
      title: "載入失敗",
      description: error.message || "載入會計科目資料時發生錯誤",
      variant: "destructive",
    });
  } finally {
    setLoading(false);
  }
};

// 組件載入時取得資料
useEffect(() => {
  loadAccountSubjects();
}, []);
```

---

## 三、樹狀圖更新

### 3.1 使用 fullcode 作為顯示

**修改內容**：
- 樹狀圖節點顯示使用 `fullcode` 而不是 `code`
- 所有節點識別和選擇使用 `fullcode`
- 搜尋功能支援 `fullcode`

**關鍵修改**：
```typescript
// TreeNode 組件
const nodeFullcode = node.fullcode || node.code;
<span className="text-sm">
  {node.fullcode || node.code} {node.name}
</span>
```

### 3.2 載入狀態顯示

**新增內容**：
- 載入中顯示 "載入中..."
- 無資料顯示 "沒有會計科目資料"

**關鍵程式碼**：
```typescript
{loading ? (
  <div className="flex items-center justify-center py-8">
    <p className="text-muted-foreground">載入中...</p>
  </div>
) : filteredSubjects.length === 0 ? (
  <div className="flex items-center justify-center py-8">
    <p className="text-muted-foreground">沒有會計科目資料</p>
  </div>
) : (
  // 顯示樹狀圖
)}
```

---

## 四、函數更新

### 4.1 更新所有使用 code 的函數

**修改的函數**：
1. `getAllCodes` - 使用 `fullcode` 而不是 `code`
2. `getNodeAndChildrenCodes` - 使用 `fullcode` 而不是 `code`
3. `findNode` - 根據 `fullcode` 查找節點
4. `nodeMatchesSearch` - 搜尋時使用 `fullcode`
5. `handleCheckboxChange` - 使用 `fullcode` 作為識別

### 4.2 更新 handleSelectNode

**修改內容**：
- 設置 `accountType` 和 `subjectEnglishName` 到表單

**關鍵程式碼**：
```typescript
const handleSelectNode = (node: any) => {
  setSelectedNode(node);
  setIsActive(node?.isActive ?? true);
  setAccountType(node?.accountType || "debit");
  setSubjectEnglishName(node?.subjectEnglishName || "");
};
```

### 4.3 更新 confirmDelete

**修改內容**：
- 調用 API 刪除資料
- 刪除成功後重新載入資料

**關鍵程式碼**：
```typescript
const confirmDelete = async () => {
  if (!selectedNode || !selectedNode.id) {
    toast({
      title: "刪除失敗",
      description: "無法取得科目 ID",
      variant: "destructive",
    });
    return;
  }

  try {
    const response = await accountService.deleteAccountSubject(selectedNode.id);
    if (response.success) {
      toast({
        title: "刪除成功",
        description: `已刪除科目 ${selectedNode.fullcode || selectedNode.code} ${selectedNode.name}`,
      });
      setSelectedNode(null);
      setShowDeleteConfirm(false);
      await loadAccountSubjects(); // 重新載入資料
    }
  } catch (error: any) {
    toast({
      title: "刪除失敗",
      description: error.message || "刪除會計科目時發生錯誤",
      variant: "destructive",
    });
  }
};
```

### 4.4 更新 handleSubmit

**修改內容**：
- 保存成功後重新載入資料

**關鍵程式碼**：
```typescript
// 重新載入資料
await loadAccountSubjects();
```

---

## 五、表單欄位更新

### 5.1 表單欄位 defaultValue

**修改內容**：
- 所有表單欄位都從 `selectedNode` 取得預設值
- `childCode` 欄位顯示 `selectedNode?.childCode`
- `description` 欄位顯示 `selectedNode?.description`

---

## 六、修改總結

### 6.1 已完成的功能

✅ **資料載入**
- 從 API 載入會計科目資料
- 將平鋪資料轉換為樹狀結構
- 載入狀態和錯誤處理

✅ **樹狀圖顯示**
- 使用 fullcode 作為顯示
- 支援載入狀態顯示
- 支援空資料顯示

✅ **資料操作**
- 保存後自動刷新
- 刪除後自動刷新
- 表單欄位正確填充

✅ **函數更新**
- 所有使用 code 的函數更新為使用 fullcode
- 搜尋功能支援 fullcode

### 6.2 關鍵改進

1. **資料來源**：從 mock 資料改為從 SQL 資料庫載入
2. **樹狀結構**：自動根據 parentId 建立樹狀結構
3. **資料同步**：操作後自動刷新資料
4. **fullcode 支援**：所有功能都支援 fullcode

---

## 七、測試建議

### 7.1 測試場景

1. **頁面載入**
   - 檢查是否從 API 載入資料
   - 檢查樹狀圖是否正確顯示
   - 檢查載入狀態是否正確

2. **選擇節點**
   - 選擇節點後，表單欄位是否正確填充
   - code, childCode, name, subjectEnglishName, accountType, description 是否正確

3. **保存資料**
   - 保存後樹狀圖是否自動刷新
   - 新資料是否正確顯示在樹狀圖中

4. **刪除資料**
   - 刪除後樹狀圖是否自動刷新
   - 被刪除的節點是否從樹狀圖中移除

5. **搜尋功能**
   - 根據 fullcode 搜尋是否正確
   - 根據 name 搜尋是否正確

---

**最後更新時間**: 2025-12-29 16:17:36

---

## 檢查記錄 #6

### 修改記錄
- **修改日期**: 2025-12-29
- **修改時間**: 2025-12-29 16:30:26
- **修改範圍**: 
  - 前台頁面 (`src/pages/AccountSubjects.tsx`)
- **修改目的**: 
  - 修復點擊樹狀圖時，右方表單科目代號顯示 fullcode 的問題
  - 確保表單顯示正確的 code 而不是 fullcode

---

## 一、問題描述

### 1.1 問題現象

點擊樹狀圖節點時，右方表單的「科目編號」欄位顯示的是 `fullcode`，而不是 `code`。

### 1.2 問題原因

在 `buildTree` 函數中，第 290 行將 `code` 覆蓋為 `fullcode`：

```typescript
code: item.fullcode, // 使用 fullcode 作為顯示的 code
```

這導致樹狀圖中的節點 `code` 被覆蓋為 `fullcode`，當選擇節點時，表單顯示的 `selectedNode?.code` 實際上是 `fullcode`。

---

## 二、修改內容

### 2.1 修復 buildTree 函數

**檔案**: `src/pages/AccountSubjects.tsx`

**修改前**：
```typescript
data.forEach(item => {
  map.set(item.id, {
    ...item,
    code: item.fullcode, // 使用 fullcode 作為顯示的 code
    children: []
  });
});
```

**修改後**：
```typescript
data.forEach(item => {
  map.set(item.id, {
    ...item,
    // 保留原始的 code 和 fullcode，不要覆蓋
    children: []
  });
});
```

**修改說明**：
- 移除 `code: item.fullcode` 這行
- 保留原始的 `code` 和 `fullcode` 欄位
- 樹狀圖顯示使用 `fullcode`（在 TreeNode 組件中處理）
- 表單顯示使用 `code`（從 `selectedNode?.code` 取得）

---

## 三、欄位用途說明

### 3.1 code vs fullcode

| 欄位 | 用途 | 顯示位置 |
|------|------|---------|
| `code` | 科目編號（不含子項目編號） | 表單「科目編號」欄位 |
| `fullcode` | 完整編號（code + childCode） | 樹狀圖顯示、搜尋、識別 |

### 3.2 資料流程

1. **從資料庫載入**：
   - `code`: 科目編號（如 "1", "11", "1101"）
   - `childCode`: 子項目編號（如 "", "01", "001"）
   - `fullcode`: 完整編號（如 "1", "1101", "1101001"）

2. **buildTree 轉換**：
   - 保留原始的 `code` 和 `fullcode`
   - 不覆蓋 `code` 為 `fullcode`

3. **樹狀圖顯示**：
   - 使用 `fullcode` 顯示（`{node.fullcode || node.code}`）

4. **表單顯示**：
   - 使用 `code` 顯示（`defaultValue={selectedNode?.code || ""}`）

---

## 四、修改總結

### 4.1 已修復的問題

✅ **表單欄位顯示**
- 「科目編號」欄位現在正確顯示 `code` 而不是 `fullcode`
- 保留原始的 `code` 和 `fullcode` 欄位

### 4.2 驗證

**測試場景**：
1. 點擊樹狀圖中的節點
2. 檢查右方表單「科目編號」欄位
3. 應該顯示 `code`（如 "1", "11", "1101"）
4. 不應該顯示 `fullcode`（如 "1", "1101", "1101001"）

---

**最後更新時間**: 2025-12-29 16:30:26

---

## 檢查記錄 #7

### 修改記錄
- **修改日期**: 2025-12-29
- **修改時間**: 2025-12-29 16:34:28
- **修改範圍**: 
  - 前台頁面 (`src/pages/AccountSubjects.tsx`)
- **修改目的**: 
  - 修復點擊樹狀圖中有子科目的節點無法選定的問題
  - 確保所有節點（無論是否有子節點）都可以被選定

---

## 一、問題描述

### 1.1 問題現象

點擊樹狀圖中有子科目的節點時，無法選定該節點，右方表單不會顯示該節點的資料。

### 1.2 問題原因

在 `TreeNode` 組件中，點擊事件的處理邏輯有問題：

1. **事件處理位置不當**：`onClick={() => onSelect(node)}` 在內層 `div` 上（第 238 行），而不是在外層容器上
2. **事件冒泡問題**：當點擊展開/折疊按鈕時，`e.stopPropagation()` 可能影響了節點選擇
3. **結構問題**：內層 `div` 包裹了展開按鈕和節點名稱，導致點擊區域不一致

---

## 二、修改內容

### 2.1 重構 TreeNode 組件的事件處理

**檔案**: `src/pages/AccountSubjects.tsx`

**修改前**：
```typescript
<div
  className={`flex items-center gap-2 py-2 px-3 hover:bg-accent cursor-pointer rounded-md transition-all duration-300 ${
    selectedCode === nodeFullcode ? "bg-accent" : ""
  } ${isHighlighted ? "bg-primary/20 ring-2 ring-primary" : ""}`}
  style={{ paddingLeft: `${level * 1.5 + 0.75}rem` }}
>
  <Checkbox ... />
  <div className="flex items-center gap-2 flex-1" onClick={() => onSelect(node)}>
    {hasChildren ? (
      <button onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}>
        ...
      </button>
    ) : (
      <div className="w-4" />
    )}
    <span className="text-sm">
      {node.fullcode || node.code} {node.name}
    </span>
  </div>
</div>
```

**修改後**：
```typescript
<div
  className={`flex items-center gap-2 py-2 px-3 hover:bg-accent cursor-pointer rounded-md transition-all duration-300 ${
    selectedCode === nodeFullcode ? "bg-accent" : ""
  } ${isHighlighted ? "bg-primary/20 ring-2 ring-primary" : ""}`}
  style={{ paddingLeft: `${level * 1.5 + 0.75}rem` }}
  onClick={() => onSelect(node)}
>
  <Checkbox
    checked={isSelected}
    onCheckedChange={(checked) => {
      onCheckboxChange(nodeFullcode, checked as boolean);
    }}
    onClick={(e) => e.stopPropagation()}
  />
  {hasChildren ? (
    <button
      onClick={(e) => {
        e.stopPropagation();
        setIsOpen(!isOpen);
      }}
      className="p-0 h-4 w-4 flex-shrink-0"
    >
      {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
    </button>
  ) : (
    <div className="w-4 flex-shrink-0" />
  )}
  <span className="text-sm flex-1">
    {node.fullcode || node.code} {node.name}
  </span>
</div>
```

**修改說明**：
1. 將 `onClick={() => onSelect(node)}` 移到外層 `div`，使整個節點區域都可以點擊選定
2. 移除內層 `div` 包裹，簡化結構
3. 展開/折疊按鈕和 Checkbox 使用 `e.stopPropagation()` 阻止事件冒泡，只處理自己的功能
4. 添加 `flex-shrink-0` 確保按鈕和間距不會被壓縮
5. 節點名稱使用 `flex-1` 佔滿剩餘空間

### 2.2 修復子節點選擇邏輯

**修改內容**：
- 將子節點的 `isSelected` 從 `selectedCodes.has(child.code)` 改為 `selectedCodes.has(child.fullcode || child.code)`
- 保持與父節點選擇邏輯的一致性

**修改前**：
```typescript
isSelected={selectedCodes.has(child.code)}
```

**修改後**：
```typescript
isSelected={selectedCodes.has(child.fullcode || child.code)}
```

---

## 三、事件處理邏輯

### 3.1 點擊事件流程

1. **點擊節點區域**（除了按鈕和 Checkbox）：
   - 觸發外層 `div` 的 `onClick={() => onSelect(node)}`
   - 選定節點，顯示在右方表單

2. **點擊展開/折疊按鈕**：
   - 觸發按鈕的 `onClick`，執行 `e.stopPropagation()`
   - 只展開/折疊子節點，不選定節點

3. **點擊 Checkbox**：
   - 觸發 Checkbox 的 `onClick`，執行 `e.stopPropagation()`
   - 只處理選擇/取消選擇，不選定節點

### 3.2 事件阻止邏輯

| 元素 | stopPropagation | 效果 |
|------|----------------|------|
| 外層 div | ❌ 無 | 點擊整個區域選定節點 |
| Checkbox | ✅ 有 | 只處理選擇，不選定節點 |
| 展開/折疊按鈕 | ✅ 有 | 只展開/折疊，不選定節點 |
| 節點名稱 | ❌ 無 | 點擊名稱選定節點 |

---

## 四、修改總結

### 4.1 已修復的問題

✅ **節點選定功能**
- 有子科目的節點現在可以正常選定
- 點擊節點區域（除了按鈕）都可以選定節點
- 展開/折疊按鈕不影響節點選定

✅ **結構優化**
- 簡化了 DOM 結構
- 事件處理更清晰
- 點擊區域更一致

✅ **選擇邏輯一致性**
- 父節點和子節點使用相同的選擇邏輯（fullcode）

### 4.2 驗證

**測試場景**：
1. 點擊有子科目的節點（如 "1 資產"）
2. 應該可以選定該節點
3. 右方表單應該顯示該節點的資料
4. 點擊展開/折疊按鈕應該只展開/折疊，不選定
5. 點擊節點名稱應該選定節點

---

**最後更新時間**: 2025-12-29 16:34:28

---

## API 調用位置與定義說明

### 記錄日期時間
- **記錄日期**: 2025-12-29
- **記錄時間**: 2025-12-29 16:44:12

---

## 一、前台頁面 API 調用位置

### 1.1 檔案位置

**檔案**: `src/pages/AccountSubjects.tsx`

### 1.2 API 調用位置

#### 1.2.1 載入會計科目列表

**位置**: 第 348-372 行  
**函數**: `loadAccountSubjects`  
**調用的 API**: `accountService.getAccountSubjects()`

```typescript
// 從 API 載入資料
const loadAccountSubjects = async () => {
  try {
    setLoading(true);
    const response = await accountService.getAccountSubjects();
    if (response.success && response.data) {
      // 將平鋪的資料轉換為樹狀結構
      const treeData = buildTree(response.data);
      setAccountSubjects(treeData);
    } else {
      toast({
        title: "載入失敗",
        description: response.message || "無法載入會計科目資料",
        variant: "destructive",
      });
    }
  } catch (error: any) {
    toast({
      title: "載入失敗",
      description: error.message || "載入會計科目資料時發生錯誤",
      variant: "destructive",
    });
  } finally {
    setLoading(false);
  }
};

// 組件載入時取得資料
useEffect(() => {
  loadAccountSubjects();
}, []);
```

**調用時機**:
- 組件載入時（useEffect）
- 保存資料後（第 673 行）
- 刪除資料後（第 510 行）

#### 1.2.2 保存會計科目（新增或更新）

**位置**: 第 632-690 行  
**函數**: `handleSubmit`  
**調用的 API**: `accountService.saveAccountSubjectByFullcode(accountData)`

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  const formData = new FormData(e.target as HTMLFormElement);
  const code = formData.get('subjectCode') as string;
  const childCode = (formData.get('childCode') as string) || '';
  const name = formData.get('subjectName') as string;
  const subjectEnglishName = formData.get('subjectEnglishName') as string;
  const description = formData.get('description') as string;
  
  // 生成 fullcode = code + childCode
  const fullcode = childCode ? `${code}${childCode}` : code;
  
  try {
    // 準備資料
    const accountData = {
      code,
      childCode: childCode || '',
      fullcode,
      name,
      subjectEnglishName: subjectEnglishName || null,
      accountType,
      description: description || null,
      isActive,
    };
    
    // 調用 API 保存（根據 fullcode 自動判斷新增或更新）
    const response = await accountService.saveAccountSubjectByFullcode(accountData);
    
    if (response.success && response.data) {
      // 新增成功後 highlight 該科目
      setHighlightedCode(fullcode);
      setTimeout(() => {
        setHighlightedCode(null);
      }, 3000);
      
      toast({
        title: "儲存成功",
        description: "會計科目資料已儲存",
      });
      
      // 重新載入資料
      await loadAccountSubjects();
      
      // 清空表單
      setFormKey(prev => prev + 1);
      setSelectedNode(null);
    } else {
      throw new Error(response.message || '儲存失敗');
    }
  } catch (error: any) {
    toast({
      title: "操作失敗",
      description: error.message || "儲存會計科目時發生錯誤",
      variant: "destructive",
    });
  }
};
```

**調用時機**:
- 表單提交時（點擊「確認」按鈕）

#### 1.2.3 刪除會計科目

**位置**: 第 491-525 行  
**函數**: `confirmDelete`  
**調用的 API**: `accountService.deleteAccountSubject(selectedNode.id)`

```typescript
const confirmDelete = async () => {
  if (!selectedNode || !selectedNode.id) {
    toast({
      title: "刪除失敗",
      description: "無法取得科目 ID",
      variant: "destructive",
    });
    return;
  }

  try {
    const response = await accountService.deleteAccountSubject(selectedNode.id);
    if (response.success) {
      toast({
        title: "刪除成功",
        description: `已刪除科目 ${selectedNode.fullcode || selectedNode.code} ${selectedNode.name}`,
      });
      setSelectedNode(null);
      setShowDeleteConfirm(false);
      // 重新載入資料
      await loadAccountSubjects();
    } else {
      throw new Error(response.message || '刪除失敗');
    }
  } catch (error: any) {
    toast({
      title: "刪除失敗",
      description: error.message || "刪除會計科目時發生錯誤",
      variant: "destructive",
    });
  }
};
```

**調用時機**:
- 確認刪除對話框點擊「確認刪除」按鈕時

---

## 二、前台 API Service 函數

### 2.1 檔案位置

**檔案**: `src/services/accountService.ts`

### 2.2 API 函數列表

#### 2.2.1 getAccountSubjects

**功能**: 取得會計科目列表  
**HTTP 方法**: GET  
**端點**: `/api/accounts`  
**回傳類型**: `ApiResponse<AccountSubject[]>`

```typescript
async getAccountSubjects(): Promise<ApiResponse<AccountSubject[]>> {
  return apiService.get<AccountSubject[]>(API_ENDPOINTS.accountSubjects.list);
}
```

#### 2.2.2 getAccountSubjectById

**功能**: 取得會計科目詳情  
**HTTP 方法**: GET  
**端點**: `/api/accounts/:id`  
**參數**: `id: string`  
**回傳類型**: `ApiResponse<AccountSubject>`

```typescript
async getAccountSubjectById(id: string): Promise<ApiResponse<AccountSubject>> {
  return apiService.get<AccountSubject>(API_ENDPOINTS.accountSubjects.detail(id));
}
```

#### 2.2.3 createAccountSubject

**功能**: 新增會計科目  
**HTTP 方法**: POST  
**端點**: `/api/accounts`  
**參數**: `data: Omit<AccountSubject, 'id'>`  
**回傳類型**: `ApiResponse<AccountSubject>`

```typescript
async createAccountSubject(data: Omit<AccountSubject, 'id'>): Promise<ApiResponse<AccountSubject>> {
  return apiService.post<AccountSubject>(API_ENDPOINTS.accountSubjects.create, data);
}
```

#### 2.2.4 updateAccountSubject

**功能**: 更新會計科目  
**HTTP 方法**: PUT  
**端點**: `/api/accounts/:id`  
**參數**: `id: string`, `data: Partial<AccountSubject>`  
**回傳類型**: `ApiResponse<AccountSubject>`

```typescript
async updateAccountSubject(id: string, data: Partial<AccountSubject>): Promise<ApiResponse<AccountSubject>> {
  return apiService.put<AccountSubject>(API_ENDPOINTS.accountSubjects.update(id), data);
}
```

#### 2.2.5 deleteAccountSubject

**功能**: 刪除會計科目  
**HTTP 方法**: DELETE  
**端點**: `/api/accounts/:id`  
**參數**: `id: string`  
**回傳類型**: `ApiResponse<void>`

```typescript
async deleteAccountSubject(id: string): Promise<ApiResponse<void>> {
  return apiService.delete<void>(API_ENDPOINTS.accountSubjects.delete(id));
}
```

#### 2.2.6 saveAccountSubjectByFullcode ⭐ 主要使用

**功能**: 根據 fullcode 保存會計科目（新增或更新）  
**HTTP 方法**: POST  
**端點**: `/api/accounts/save`  
**參數**: `data: Omit<AccountSubject, 'id' | 'createdAt' | 'updatedAt'>`  
**回傳類型**: `ApiResponse<AccountSubject>`

```typescript
async saveAccountSubjectByFullcode(data: Omit<AccountSubject, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<AccountSubject>> {
  return apiService.post<AccountSubject>('/accounts/save', data);
}
```

**說明**: 這是前台頁面主要使用的 API，會根據 fullcode 自動判斷是新增還是更新。

---

## 三、API 端點定義

### 3.1 檔案位置

**檔案**: `src/config/api.ts`

### 3.2 端點定義

```typescript
export const API_ENDPOINTS = {
  // 會計科目 (Account Subjects) - 對應後端 /api/accounts
  accountSubjects: {
    list: '/accounts',                      // GET - 取得科目列表
    detail: (id: string) => `/accounts/${id}`,  // GET - 取得科目詳情
    create: '/accounts',                    // POST - 新增科目
    update: (id: string) => `/accounts/${id}`,  // PUT - 更新科目
    delete: (id: string) => `/accounts/${id}`,  // DELETE - 刪除科目
  },
  // ... 其他端點
};
```

---

## 四、後台 SERVER API 定義

### 4.1 路由定義

**檔案**: `server/src/routes/accountRoutes.ts`

**路由列表**:

| HTTP 方法 | 路徑 | 控制器方法 | 說明 |
|----------|------|-----------|------|
| GET | `/api/accounts` | `getAccountSubjects` | 取得會計科目列表 |
| GET | `/api/accounts/fullcode/:fullcode` | `getAccountSubjectByFullcode` | 根據 fullcode 取得會計科目 |
| GET | `/api/accounts/:id` | `getAccountSubjectById` | 取得單一會計科目 |
| POST | `/api/accounts/save` | `saveAccountSubject` | 根據 fullcode 建立或更新會計科目 ⭐ |
| POST | `/api/accounts` | `createAccountSubject` | 建立會計科目 |
| PUT | `/api/accounts/:id` | `updateAccountSubject` | 更新會計科目 |
| DELETE | `/api/accounts/:id` | `deleteAccountSubject` | 刪除會計科目 |
| GET | `/api/accounts/parent/:parentId/children` | `getChildAccountSubjects` | 取得子科目列表 |

**路由程式碼**:
```typescript
// GET /api/accounts - 取得會計科目列表
router.get('/', accountController.getAccountSubjects);

// GET /api/accounts/fullcode/:fullcode - 根據 fullcode 取得會計科目
router.get('/fullcode/:fullcode', accountController.getAccountSubjectByFullcode);

// GET /api/accounts/:id - 取得單一會計科目
router.get('/:id', accountController.getAccountSubjectById);

// POST /api/accounts/save - 根據 fullcode 建立或更新會計科目
router.post('/save', accountController.saveAccountSubject);

// POST /api/accounts - 建立會計科目
router.post('/', accountController.createAccountSubject);

// PUT /api/accounts/:id - 更新會計科目
router.put('/:id', accountController.updateAccountSubject);

// DELETE /api/accounts/:id - 刪除會計科目
router.delete('/:id', accountController.deleteAccountSubject);

// GET /api/accounts/parent/:parentId/children - 取得子科目列表
router.get('/parent/:parentId/children', accountController.getChildAccountSubjects);
```

### 4.2 控制器定義

**檔案**: `server/src/controllers/accountController.ts`

**控制器方法列表**:

#### 4.2.1 getAccountSubjects

**功能**: 取得會計科目列表  
**對應路由**: `GET /api/accounts`  
**服務層**: `accountSubjectService.getAllAccountSubjects()`

```typescript
getAccountSubjects: asyncHandler(async (req: Request, res: Response) => {
  const subjects = await accountSubjectService.getAllAccountSubjects();
  ResponseHelper.success(res, subjects);
}),
```

#### 4.2.2 getAccountSubjectById

**功能**: 取得單一會計科目  
**對應路由**: `GET /api/accounts/:id`  
**服務層**: `accountSubjectService.getAccountSubjectById(id)`

```typescript
getAccountSubjectById: asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const subject = await accountSubjectService.getAccountSubjectById(id);
  if (!subject) {
    return ResponseHelper.notFound(res, '找不到會計科目');
  }
  ResponseHelper.success(res, subject);
}),
```

#### 4.2.3 getAccountSubjectByFullcode

**功能**: 根據 fullcode 取得會計科目  
**對應路由**: `GET /api/accounts/fullcode/:fullcode`  
**服務層**: `accountSubjectService.getAccountSubjectByFullcode(fullcode)`

```typescript
getAccountSubjectByFullcode: asyncHandler(async (req: Request, res: Response) => {
  const { fullcode } = req.params;
  const subject = await accountSubjectService.getAccountSubjectByFullcode(fullcode);
  if (!subject) {
    return ResponseHelper.notFound(res, '找不到會計科目');
  }
  ResponseHelper.success(res, subject);
}),
```

#### 4.2.4 saveAccountSubject ⭐ 主要使用

**功能**: 根據 fullcode 建立或更新會計科目  
**對應路由**: `POST /api/accounts/save`  
**服務層**: `accountSubjectService.saveAccountSubjectByFullcode(req.body)`

```typescript
saveAccountSubject: asyncHandler(async (req: Request, res: Response) => {
  const result = await accountSubjectService.saveAccountSubjectByFullcode(req.body);
  ResponseHelper.success(res, result);
}),
```

**說明**: 這是前台頁面主要使用的 API，會根據 fullcode 自動判斷是新增還是更新。

#### 4.2.5 createAccountSubject

**功能**: 建立會計科目  
**對應路由**: `POST /api/accounts`  
**服務層**: `accountSubjectService.createAccountSubject(req.body)`

```typescript
createAccountSubject: asyncHandler(async (req: Request, res: Response) => {
  const result = await accountSubjectService.createAccountSubject(req.body);
  ResponseHelper.created(res, result);
}),
```

#### 4.2.6 updateAccountSubject

**功能**: 更新會計科目  
**對應路由**: `PUT /api/accounts/:id`  
**服務層**: `accountSubjectService.updateAccountSubject(id, req.body)`

```typescript
updateAccountSubject: asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await accountSubjectService.updateAccountSubject(id, req.body);
  ResponseHelper.success(res, result);
}),
```

#### 4.2.7 deleteAccountSubject

**功能**: 刪除會計科目  
**對應路由**: `DELETE /api/accounts/:id`  
**服務層**: `accountSubjectService.deleteAccountSubject(id)`

```typescript
deleteAccountSubject: asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  await accountSubjectService.deleteAccountSubject(id);
  ResponseHelper.success(res, null, '會計科目已刪除');
}),
```

#### 4.2.8 getChildAccountSubjects

**功能**: 取得子科目列表  
**對應路由**: `GET /api/accounts/parent/:parentId/children`  
**服務層**: `accountSubjectService.getChildAccountSubjects(parentId)`

```typescript
getChildAccountSubjects: asyncHandler(async (req: Request, res: Response) => {
  const { parentId } = req.params;
  const subjects = await accountSubjectService.getChildAccountSubjects(parentId);
  ResponseHelper.success(res, subjects);
}),
```

### 4.3 路由註冊

**檔案**: `server/src/app.ts`

**註冊位置**: 第 35 行導入，第 46 行註冊

```typescript
import accountRoutes from './routes/accountRoutes';

// ... 其他路由註冊

app.use('/api/accounts', accountRoutes);
```

---

## 五、服務層定義

### 5.1 檔案位置

**檔案**: `server/src/services/accountSubjectService.ts`

### 5.2 主要服務函數

| 函數名稱 | 功能 | 對應控制器方法 |
|---------|------|--------------|
| `getAllAccountSubjects()` | 取得所有會計科目 | `getAccountSubjects` |
| `getAccountSubjectById(id)` | 根據 ID 取得會計科目 | `getAccountSubjectById` |
| `getAccountSubjectByFullcode(fullcode)` | 根據 fullcode 取得會計科目 | `getAccountSubjectByFullcode` |
| `saveAccountSubjectByFullcode(input)` ⭐ | 根據 fullcode 保存（新增或更新） | `saveAccountSubject` |
| `createAccountSubject(input)` | 建立會計科目 | `createAccountSubject` |
| `updateAccountSubject(id, input)` | 更新會計科目 | `updateAccountSubject` |
| `deleteAccountSubject(id)` | 刪除會計科目 | `deleteAccountSubject` |
| `getChildAccountSubjects(parentId)` | 取得子科目列表 | `getChildAccountSubjects` |
| `calculateParentId(fullcode)` | 自動計算 parentId | 內部使用 |

---

## 六、API 調用流程圖

### 6.1 載入資料流程

```
前台頁面 (AccountSubjects.tsx)
  ↓
loadAccountSubjects() [第 348 行]
  ↓
accountService.getAccountSubjects() [src/services/accountService.ts]
  ↓
GET /api/accounts
  ↓
後台路由 (accountRoutes.ts) [第 11 行]
  ↓
accountController.getAccountSubjects() [server/src/controllers/accountController.ts]
  ↓
accountSubjectService.getAllAccountSubjects() [server/src/services/accountSubjectService.ts]
  ↓
SQL 查詢 AccountSubjects 表
  ↓
回傳資料給前台
```

### 6.2 保存資料流程

```
前台頁面 (AccountSubjects.tsx)
  ↓
handleSubmit() [第 632 行]
  ↓
accountService.saveAccountSubjectByFullcode() [src/services/accountService.ts]
  ↓
POST /api/accounts/save
  ↓
後台路由 (accountRoutes.ts) [第 20 行]
  ↓
accountController.saveAccountSubject() [server/src/controllers/accountController.ts]
  ↓
accountSubjectService.saveAccountSubjectByFullcode() [server/src/services/accountSubjectService.ts]
  ↓
檢查 fullcode 是否存在
  ↓
如果存在 → updateAccountSubject()
如果不存在 → createAccountSubject() + calculateParentId()
  ↓
SQL INSERT/UPDATE AccountSubjects 表
  ↓
回傳結果給前台
```

### 6.3 刪除資料流程

```
前台頁面 (AccountSubjects.tsx)
  ↓
confirmDelete() [第 491 行]
  ↓
accountService.deleteAccountSubject() [src/services/accountService.ts]
  ↓
DELETE /api/accounts/:id
  ↓
後台路由 (accountRoutes.ts) [第 29 行]
  ↓
accountController.deleteAccountSubject() [server/src/controllers/accountController.ts]
  ↓
accountSubjectService.deleteAccountSubject() [server/src/services/accountSubjectService.ts]
  ↓
檢查是否有子科目
  ↓
SQL DELETE AccountSubjects 表
  ↓
回傳結果給前台
```

---

## 七、總結

### 7.1 前台 API 調用位置

| 功能 | 檔案 | 行數 | API 函數 |
|------|------|------|---------|
| 載入列表 | `src/pages/AccountSubjects.tsx` | 348-372 | `getAccountSubjects()` |
| 保存資料 | `src/pages/AccountSubjects.tsx` | 632-690 | `saveAccountSubjectByFullcode()` |
| 刪除資料 | `src/pages/AccountSubjects.tsx` | 491-525 | `deleteAccountSubject()` |

### 7.2 前台 API Service 函數

**檔案**: `src/services/accountService.ts`

- `getAccountSubjects()` - 取得列表
- `getAccountSubjectById(id)` - 取得詳情
- `createAccountSubject(data)` - 新增
- `updateAccountSubject(id, data)` - 更新
- `deleteAccountSubject(id)` - 刪除
- `saveAccountSubjectByFullcode(data)` ⭐ - 保存（新增或更新）

### 7.3 後台 API 定義位置

| 層級 | 檔案 | 說明 |
|------|------|------|
| 路由註冊 | `server/src/app.ts` | 第 46 行：`app.use('/api/accounts', accountRoutes)` |
| 路由定義 | `server/src/routes/accountRoutes.ts` | 定義所有 API 路由 |
| 控制器 | `server/src/controllers/accountController.ts` | 處理 HTTP 請求和回應 |
| 服務層 | `server/src/services/accountSubjectService.ts` | 資料庫操作邏輯 |

### 7.4 主要使用的 API

**前台主要使用**:
- `saveAccountSubjectByFullcode()` - 根據 fullcode 自動判斷新增或更新

**後台主要處理**:
- `POST /api/accounts/save` - 對應 `saveAccountSubject` 控制器方法

---

**最後更新時間**: 2025-12-29 16:44:12

