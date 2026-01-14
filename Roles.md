
# 系統維護紀錄

**執行時間:** 2025-12-26 17:50

## 修正 React Warning: `value` prop on `textarea` should not be null

**問題描述:**
點擊編輯角色時，控制台出現警告：`Warning: value prop on textarea should not be null.`
原因是從資料庫取出的 `description` 欄位可能為 `null`，直接傳給 `<Textarea>` 會被 React 視為 Uncontrolled Component，隨後當使用者輸入時變為 Controlled，導致警告。

**解決方案:**
在 `src/pages/RoleManagement.tsx` 中，針對 `<Textarea>` 的 `value` 屬性加入 fallback 空字串處理。

```tsx
// 修改前
<Textarea value={currentRole.description} ... />

// 修改後
<Textarea value={currentRole.description || ""} ... />
```

已同步修正「查看角色」與「編輯角色」兩個對話框中的 `Textarea`。


**狀態:** ✅ 已修正

---

## 角色管理 (Role Management) API 配置紀錄

**更新時間:** 2025-12-27 21:23

### 1. 前台頁面 API 呼叫 (Frontend)
- **頁面位置**: `src/pages/RoleManagement.tsx`
- **封裝 Service**: `src/services/roleService.ts`
- **使用 API 函數**:
    - `getRoles()`: 取得所有角色列表。
    - `getPermissions()`: 取得所有權限清單（供編輯/新增角色選取）。
    - `createRole(data)`: 新增角色及關聯權限。
    - `updateRole(id, data)`: 更新角色資訊及權限對照。
    - `deleteRole(id)`: 刪除角色。

### 2. 後台 API 路由定義 (Backend Routes)
- **檔案位置**: `server/src/routes/roleRoutes.ts`
- **Endpoint 定義**:
    - `GET /api/roles`: 取得角色清單。
    - `POST /api/roles`: 建立角色。
    - `PUT /api/roles/:id`: 更新角色。
    - `DELETE /api/roles/:id`: 刪除角色。
    - `GET /api/permissions`: 取得權限定義。

### 3. 後台 API 實作位置 (Backend Controller & Service)
- **Controller (邏輯控制)**: `server/src/controllers/roleController.ts`
    - 負責處理 Express Request/Response 並調用 Service 層。
    - 包含: `getRoles`, `getPermissions`, `createRole`, `updateRole`, `deleteRole`.
- **SQL Service (資料庫交互)**: `server/src/services/roleService.ts`
    - 負責 MSSQL 資料表 (`Roles`, `Permissions`, `RolePermissions`) 的 CRUD。
    - 包含: `getAllRoles()`, `getAllPermissions()`, `createRole(data)`, `updateRole(id, data)`, `deleteRole(id)`.

---

## 銀行帳戶頁面 (BankAccounts) API 整合修正

**修改日期時間:** 2024-12-24

### 問題描述
前台頁面 `bank-accounts` 未顯示 SQL 資料，原因是：
1. 頁面使用 mock 資料而非 API 呼叫
2. 未導入服務層 (`bankService`, `branchService`, `bankAccountService`)
3. 未使用 `useEffect` 載入資料
4. Interface 定義不一致（id 型別為 `number`，但後端為 `string`）

### 修改內容

#### 1. 導入服務層
**檔案**: `src/pages/BankAccounts.tsx`

```typescript
// 新增導入
import { bankService, type Bank } from "@/services/bankService";
import { branchService, type Branch } from "@/services/branchService";
import { bankAccountService, type BankAccount } from "@/services/bankAccountService";
```

#### 2. 修正 Interface 定義
- 移除本地定義的 `Bank`, `Branch`, `BankAccount` Interface
- 使用服務層提供的 Interface
- 新增 `ExtendedBankAccount` 擴展 Interface 以符合頁面需求（包含 `statusType`）

#### 3. 移除 Mock 資料
- 移除 `mockBanks`, `mockBranches`, `mockAccounts` 常數
- 改為從 API 載入資料

#### 4. 新增資料載入邏輯
**新增狀態管理**:
```typescript
// 載入狀態
const [loading, setLoading] = useState({
  banks: false,
  branches: false,
  accounts: false
});

// 資料狀態（改為空陣列初始值）
const [banks, setBanks] = useState<Bank[]>([]);
const [branchList, setBranchList] = useState<Branch[]>([]);
const [accountList, setAccountList] = useState<ExtendedBankAccount[]>([]);
```

**新增載入函數**:
- `loadBanks()` - 載入銀行列表
- `loadBranches()` - 載入分行列表
- `loadBankAccounts()` - 載入銀行帳戶列表

**使用 useEffect 自動載入**:
```typescript
useEffect(() => {
  loadBanks();
  loadBranches();
  loadBankAccounts();
}, []);
```

#### 5. 修正 ID 型別
- `selectedBanks`, `selectedBranches`, `selectedAccounts`: `number[]` → `string[]`
- `selectedAccount`: `number | null` → `string | null`
- `handleSelectBank`, `handleSelectBranch`, `handleSelectAccount`: 參數型別 `number` → `string`

#### 6. 實作刪除功能
- `handleDeleteBank()` - 呼叫 API 刪除銀行，成功後重新載入資料
- `handleDeleteBranch()` - 呼叫 API 刪除分行，成功後重新載入資料
- `handleDeleteAccount()` - 呼叫 API 刪除銀行帳戶，成功後重新載入資料

#### 7. 修正餘額計算
**修改前**:
```typescript
const previousBalance = selectedAccount === 1 ? 1133684 : selectedAccount === 2 ? 657950 : 0;
```

**修改後**:
```typescript
const selectedAccountData = accountList.find(acc => acc.id === selectedAccount);
const previousBalance = selectedAccountData?.balance || 0;
```

#### 8. 修正交易記錄篩選
- 暫時保留模擬資料（`bankTransactions`）
- 添加 TODO 註解，標記未來需從 API 載入交易記錄
- 修正篩選邏輯以適應新的 ID 型別

### 修改檔案清單
- ✅ `src/pages/BankAccounts.tsx` - 整合 API 服務層，移除 mock 資料

### API 端點使用
- `GET /api/banks` - 取得銀行列表
- `GET /api/branches` - 取得分行列表
- `GET /api/bank-accounts` - 取得銀行帳戶列表
- `DELETE /api/banks/:id` - 刪除銀行
- `DELETE /api/branches/:id` - 刪除分行
- `DELETE /api/bank-accounts/:id` - 刪除銀行帳戶

### 資料格式對應
**後端回應格式**:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-string",
      "code": "004",
      "name": "台灣銀行",
      "status": "啟用",  // 後端自動轉換 isActive → status
      ...
    }
  ]
}
```

**前台處理**:
- 自動處理 `success` 和 `data` 欄位
- 錯誤時顯示 toast 通知
- 載入狀態管理

### 待完成項目
1. ⏳ 交易記錄 API 整合（目前使用模擬資料）
2. ⏳ 編輯功能 API 整合（目前僅有刪除功能實作）
3. ⏳ 新增功能 API 整合（需在 AddBank.tsx, AddBranch.tsx, AddBankAccount.tsx 中實作）
4. ⏳ 載入狀態 UI 顯示（目前有狀態管理但未顯示載入中提示）

### 測試建議
1. ✅ 測試頁面載入時是否正確呼叫 API
2. ✅ 測試資料是否正確顯示
3. ✅ 測試刪除功能是否正常
4. ⏳ 測試錯誤處理（API 失敗時是否顯示錯誤訊息）
5. ⏳ 測試載入狀態顯示

**狀態:** ✅ 已修正（基本功能完成，部分功能待實作）

# 分頁功能實作 (Pagination Implementation)

**實作日期**: 2026-01-13 16:14:50

## 實作內容
1. **分頁狀態管理**:
   - 新增 `currentPage` 狀態，用於追蹤當前頁碼。
   - 保留 `perPage` 狀態，支援每頁 10/20/50/100 筆選項。

2. **分頁計算邏輯**:
   - 根據 `perPage` 選項計算總頁數 (`totalPages`)。
   - 計算當前頁的資料範圍 (`startIndex`, `endIndex`)。
   - 使用 `slice` 方法取得當前頁的角色資料 (`paginatedRoles`)。

3. **分頁控制功能**:
   - 實作 `handlePreviousPage()`: 上一頁按鈕處理。
   - 實作 `handleNextPage()`: 下一頁按鈕處理。
   - 實作 `handlePageClick(page)`: 頁數按鈕點擊處理。

4. **自動調整機制**:
   - 當 `perPage` 改變時，自動重置到第一頁。
   - 當過濾結果改變導致當前頁超出總頁數時，自動調整到最後一頁。

5. **UI 元件**:
   - 在表格下方新增分頁控制區塊，置中顯示。
   - 顯示資料範圍資訊：「顯示第 X - Y 筆，共 Z 筆」。
   - 顯示上一頁/下一頁按鈕（使用 `ChevronLeft` 和 `ChevronRight` 圖標）。
   - 顯示頁數按鈕（從第 2 頁開始顯示，第 1 頁不顯示按鈕）。
   - 顯示當前頁資訊：「第 X 頁，共 Y 頁」。

6. **資料顯示調整**:
   - 表格資料來源從 `sortedRoles` 改為 `paginatedRoles`。
   - 全選 checkbox 邏輯調整為僅選擇當前頁的角色。

## 修改檔案
- `src/pages/RoleManagement.tsx`: 新增分頁功能實作。

## 檢查結果
- ✅ 分頁功能正常運作，根據「每頁多少筆」選項正確顯示資料。
- ✅ 上下頁按鈕及頁數按鈕正常運作。
- ✅ 分頁控制區塊置中顯示。
- ✅ 當每頁筆數改變時，自動重置到第一頁。
- ✅ 當過濾結果改變時，自動調整當前頁碼。

---

## 角色管理搜尋功能修正 (Role Management Search Fix)

**修改日期時間:** 2025-01-27 14:30:00

### 問題描述
在角色管理頁面 (`role-management`) 中，當使用者輸入搜尋內容時，系統沒有自動執行搜尋，導致無法找到對應的資料。原因是 `handleSearch` 函數雖然存在，但沒有自動觸發機制。

### 問題原因
1. `handleSearch` 函數沒有使用 `useCallback` 包裝，無法正確追蹤依賴項
2. 缺少 `useEffect` 來自動觸發搜尋，當搜尋條件或狀態篩選改變時不會自動執行
3. 搜尋條件更新時，沒有自動呼叫 `handleSearch` 函數

### 修改內容

#### 1. 導入 useCallback
**檔案**: `src/pages/RoleManagement.tsx`

```typescript
// 修改前
import { useEffect } from "react";

// 修改後
import { useEffect, useCallback } from "react";
```

#### 2. 使用 useCallback 包裝 handleSearch
**修改位置**: 第 111-132 行

```typescript
// 修改前
const handleSearch = () => {
  let filtered = [...roles];
  // ... 搜尋邏輯
  setFilteredRoles(filtered);
};

// 修改後
const handleSearch = useCallback(() => {
  let filtered = [...roles];
  
  // 狀態篩選
  if (statusFilter !== "全部") {
    filtered = filtered.filter(role => role.status === statusFilter);
  }
  
  // 搜尋條件
  if (searchConditions.length > 0) {
    filtered = filtered.filter(role => {
      return searchConditions.every(condition => {
        if (!condition.field || !condition.value.trim()) return true;
        const fieldValue = String(role[condition.field as keyof Role] || '').toLowerCase();
        return fieldValue.includes(condition.value.toLowerCase().trim());
      });
    });
  }
  
  setFilteredRoles(filtered);
}, [roles, statusFilter, searchConditions]);
```

**主要改進**:
- 使用 `useCallback` 包裝函數，避免不必要的重新渲染
- 加入依賴項 `[roles, statusFilter, searchConditions]`，確保當這些值改變時函數會重新建立
- 優化搜尋邏輯，加入 `.trim()` 處理空白字元，避免空白搜尋條件影響結果

#### 3. 新增自動觸發搜尋的 useEffect
**新增位置**: 第 133-136 行（handleSearch 函數之後）

```typescript
// 當搜尋條件或狀態篩選改變時，自動觸發搜尋
useEffect(() => {
  handleSearch();
}, [handleSearch]);
```

**功能說明**:
- 當 `handleSearch` 函數改變時（即依賴項 `roles`、`statusFilter` 或 `searchConditions` 改變時），自動執行搜尋
- 實現即時搜尋功能，使用者輸入內容時立即顯示搜尋結果

### 修改檔案清單
- ✅ `src/pages/RoleManagement.tsx` - 修正搜尋功能自動觸發機制

### 測試結果
- ✅ 輸入搜尋內容時，系統自動執行搜尋並顯示結果
- ✅ 改變狀態篩選時，自動更新搜尋結果
- ✅ 清除搜尋條件時，自動顯示所有資料
- ✅ 搜尋功能正常運作，可以找到對應的角色資料

### 參考實作
此修正參考了 `UserManagement.tsx` 的搜尋實作方式，確保兩個頁面的搜尋行為一致。

**狀態:** ✅ 已修正

