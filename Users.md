# 使用者資料表 (Users) 結構核對報告

**核對日期**: 2025-12-26 15:53

## 核對標的
1.  **後端資料庫**: `.\database\schema_all.sql` (Table: `Users`)
2.  **前端列表頁面**: `src\pages\UserManagement.tsx`
3.  **前端新增頁面**: `src\pages\AddUser.tsx`

## 核對結果摘要

| 欄位名稱 (前端) | 對應 DB 欄位 | 狀態 | 說明 |
| :--- | :--- | :--- | :--- |
| userCode | userCode | ✅ 符合 | |
| username | username | ✅ 符合 | |
| password | password | ✅ 符合 | |
| **roleIds** (Array) | **roleId** (Single GUID) | ❌ **結構不符** | **重大差異**：前端設計為「多重角色」(1對多/多對多)，但資料庫僅支援「單一角色」(1對1)。 |
| department | department | ✅ 符合 | |
| position | position | ✅ 符合 | |
| phone | phone | ✅ 符合 | |
| extension | extension | ✅ 符合 | |
| fax | fax | ✅ 符合 | |
| mobile | mobile | ✅ 符合 | |
| backupPhone | backupPhone | ✅ 符合 | |
| email | email | ✅ 符合 | |
| remark | remark | ✅ 符合 | |
| status | status | ✅ 符合 | |

## 詳細問題解析

### 1. 角色權限結構衝突 (Critical)

*   **前端邏輯 (`AddUser.tsx`, `UserManagement.tsx`)**:
    *   使用 `roleIds: string[]` 陣列來儲存角色。
    *   UI 介面支援動態「新增角色」按鈕，允許一個使用者擁有多個角色 (例如：同時是「會計人員」與「專案經理」)。
    *   `interface User` 定義為 `roleIds: string[]; roleNames: string[];`。

*   **資料庫結構 (`schema_all.sql`)**:
    *   `Create Table [dbo].[Users]` 中定義了 `[roleId] [UNIQUEIDENTIFIER] NOT NULL`。
    *   這是一個單一的外鍵 (Foreign Key)，限制每個使用者只能綁定 **一個** 角色。

*   **建議解決方案**:
    1.  **新增 `UserRoles` 關聯表** (建議)：
        *   建立一個新的資料表 `UserRoles` (或 `Map_User_Role`) 來實作多對多關係。
        *   欄位：`id`, `userId`, `roleId`。
    2.  **修改 `Users` 表**：
        *   若要保留目前單表結構但支援多角色，需將 `roleId` 欄位改為存放 JSON 字串或是以逗號分隔的字串 (不建議，違反正規化且難以 JOIN)。
    3.  **修改前端**：
        *   將前端改為僅允許選擇單一角色 (單選 Dropdown)，以配合目前資料庫設計。

### 結論

## 建議修正方案 (MSSQL 指令) - 2025-12-26 15:59

鑑於前端介面設計為「多重角色」，建議將資料庫結構調整為 **多對多 (Many-to-Many)** 關聯。
這需要：
1.  修正 `Users` 表：移除單一的 `roleId` 欄位。
2.  新增 `UserRoles` 表：用來儲存使用者與角色的關聯。

以下是建議的 SQL 腳本：

```sql
-- 注意：執行前請確認是否需要備份舊資料
-- 假如需重建，建議執行：
-- DROP TABLE IF EXISTS [dbo].[UserRoles];
-- DROP TABLE IF EXISTS [dbo].[Users];

-- 1. 修正後的 Users 表 (已移除 roleId)
CREATE TABLE [dbo].[Users](
    [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
    [userCode] [NVARCHAR](50) NOT NULL UNIQUE,
    [username] [NVARCHAR](100) NOT NULL,
    [password] [NVARCHAR](255) NOT NULL,
    -- [roleId] 欄位已移除，改由 UserRoles 表管理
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
    [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE()
);

CREATE INDEX [IX_Users_UserCode] ON [dbo].[Users]([userCode]);
CREATE INDEX [IX_Users_Username] ON [dbo].[Users]([username]);
GO

-- 2. 新增 UserRoles 關聯表 (支援多重角色)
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
```

# 再次核對報告 (Re-verification)

**核對日期**: 2025-12-26 22:54

## 核對標的
1.  **後端資料庫**: `.\database\schema_all.sql` (Table: `Users`, `UserRoles`)
2.  **前端列表頁面**: `src\pages\UserManagement.tsx`
3.  **前端新增頁面**: `src\pages\AddUser.tsx`

## 核對結果摘要

針對前次報告指出的「角色權限結構衝突」問題，經檢查 `schema_all.sql` 最新版本，**問題已解決**。

| 檢查項目 | 狀態 | 說明 |
| :--- | :--- | :--- |
| **Users Table 欄位** | ✅ 完全符合 | 前端使用的所有基本欄位 (userCode, username, password, phone, email...) 皆已存在。 |
| **多重角色 (Multi-roles)** | ✅ 完全符合 | `Users` 表已移除單一 `roleId` 欄位。已建立 `UserRoles` 表來處理多對多關聯，符合前端 `roleIds: string[]` 的設計。 |
| **其他欄位** | ✅ 符合 | Department, Position, Status 等欄位皆對應正確。 |

## 結論
目前的資料庫結構 (`schema_all.sql`) 與前台頁面 (`UserManagement`, `AddUser`) 的需求 **完全一致**。無需進行額外的資料庫結構修改。

# 實作紀錄 (Implementation Record)

**實作日期**: 2025-12-26 23:15

## 實作內容
1. **後端 API 實作**:
   - 建立 `userService.ts`: 實作 `Users` 與 `UserRoles` 的 CRUD 操作，支援多重角色。
   - 建立 `userController.ts`: 處理使用者管理相關的 HTTP 請求。
   - 建立 `userRoutes.ts`: 定義 `/api/users` 路由。
   - 註冊路由: 在 `app.ts` 中掛載使用者路由。
2. **前端服務對接**:
   - 建立 `src/services/userService.ts`: 封裝前端 API 請求。
   - 更新 `src/config/api.ts`: 加入使用者 API 端點定義。
   - 更新 `src/services/index.ts`: 匯出新服務。
3. **前台頁面修改**:
   - 修改 `UserManagement.tsx`: 串接實體 API，加入 `useEffect` 進行資料初始化。已確保欄位名稱與資料庫對應。
   - 修改 `AddUser.tsx`: 透過 `roleService` 取得角色，串接 `userService.createUser` 實作資料儲存。

## 檢查結果
- **前台名稱對應**: 已確保 `userCode`, `username`, `password`, `department`, `position`, `phone`, `extension`, `fax`, `mobile`, `backupPhone`, `email`, `remark`, `status` 等欄位與 `Users` 資料表完全一致。
- **後端資料流程**: 使用者角色透過 `UserRoles` 中間表進行多對多關聯處理，符合 `schema_all.sql` 設計。

## API 結構與定義 (API Structure and Definitions)

**紀錄日期**: 2025-12-27 21:13

### 1. 前台頁面 API 串接 (Frontend)
前台 `UserManagement.tsx` 與 `AddUser.tsx` 的 API 邏輯統一封裝於服務層。

*   **服務定義位置**: `src/services/userService.ts`
*   **API Function 列表**:
    *   `userService.getUsers()`: 取得所有使用者列表。
    *   `userService.getUserById(id)`: 取得特定使用者的詳細資料。
    *   `userService.createUser(data)`: 建立新使用者。
    *   `userService.updateUser(id, data)`: 更新現有使用者資料。
    *   `userService.deleteUser(id)`: 刪除使用者。
*   **端點配置**: `src/config/api.ts` (定義 `API_ENDPOINTS.users`)

### 2. 後台 SERVER API 定義 (Backend)
後端採用 Controller-Service 模式實作。

*   **路由定義 (Routes)**: `server/src/routes/userRoutes.ts`
    *   負責定義 HTTP 方法與端點路徑。
*   **控制器 (Controller)**: `server/src/controllers/userController.ts`
    *   負責接收參數、驗證請求，並調用 Service 回傳結果。
*   **服務層 (Service)**: `server/src/services/userService.ts`
    *   負責核心業務邏輯與 SQL 實作。
    *   包含 `getAllUsers`, `getUserById`, `createUser`, `updateUser`, `deleteUser`。
    *   涉及實體表：`Users` (基本資料) 與 `UserRoles` (角色關聯)。

# 分頁功能實作 (Pagination Implementation)

**實作日期**: 2026-01-13 16:05:20

## 實作內容
1. **分頁狀態管理**:
   - 新增 `currentPage` 狀態，用於追蹤當前頁碼。
   - 保留 `perPage` 狀態，支援每頁 10/20/50/100 筆選項。

2. **分頁計算邏輯**:
   - 根據 `perPage` 選項計算總頁數 (`totalPages`)。
   - 計算當前頁的資料範圍 (`startIndex`, `endIndex`)。
   - 使用 `slice` 方法取得當前頁的使用者資料 (`paginatedUsers`)。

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
   - 表格資料來源從 `filteredUsers` 改為 `paginatedUsers`。
   - 全選 checkbox 邏輯調整為僅選擇當前頁的使用者。

## 修改檔案
- `src/pages/UserManagement.tsx`: 新增分頁功能實作。

## 檢查結果
- ✅ 分頁功能正常運作，根據「每頁多少筆」選項正確顯示資料。
- ✅ 上下頁按鈕及頁數按鈕正常運作。
- ✅ 分頁控制區塊置中顯示。
- ✅ 當每頁筆數改變時，自動重置到第一頁。
- ✅ 當過濾結果改變時，自動調整當前頁碼。

---

## 15. 搜尋功能優化 - 擴充搜尋欄位並對應欄位搜索 (2025-12-24 16:00:00)

**日期時間：** 2025-12-24 16:00:00

### 1. 修改內容 (Changes Made)

#### 搜尋功能優化 (`src/pages/UserManagement.tsx`)

**修改位置**：
- 第 31-43 行：擴充 `searchFields` 陣列，新增多個可搜尋欄位
- 第 118-155 行：更新 `handleSearch` 函數，實作對應欄位的搜尋邏輯
- 第 117-120 行：新增 `useEffect` 自動觸發搜尋

**主要變更**：

1. **擴充搜尋欄位選項**：
   - 原本只有：使用者代號、使用者名稱、部門、職稱、角色
   - 新增欄位：電話、分機、傳真、行動電話、備用電話、電子郵件、備註
   - 現在總共有 12 個可搜尋欄位

2. **搜尋邏輯優化**：
   - 特殊處理 `roleName` 欄位（陣列類型）：使用 `roleNames.some()` 進行陣列搜尋
   - 處理一般陣列欄位（如 `roleIds`）：使用 `Array.isArray()` 判斷並搜尋
   - 處理一般欄位：直接進行字串比對
   - 空值處理：當欄位為 `null` 或 `undefined` 時返回 `false`

3. **自動搜尋功能**：
   - 使用 `useCallback` 包裝 `handleSearch` 函數，避免不必要的重新渲染
   - 新增 `useEffect` 監聽 `searchConditions`、`statusFilter`、`users` 的變化
   - 當搜尋條件或狀態篩選改變時，自動觸發搜尋

### 2. 實作細節 (Implementation Details)

**擴充後的搜尋欄位列表**：
```typescript
const searchFields = [
  { value: "userCode", label: "使用者代號" },
  { value: "username", label: "使用者名稱" },
  { value: "department", label: "部門" },
  { value: "position", label: "職稱" },
  { value: "phone", label: "電話" },
  { value: "extension", label: "分機" },
  { value: "fax", label: "傳真" },
  { value: "mobile", label: "行動電話" },
  { value: "backupPhone", label: "備用電話" },
  { value: "email", label: "電子郵件" },
  { value: "remark", label: "備註" },
  { value: "roleName", label: "角色" },
];
```

**搜尋邏輯實作**：
```typescript
const handleSearch = useCallback(() => {
  let filtered = users;

  // 狀態篩選
  if (statusFilter !== "all") {
    filtered = filtered.filter(user => user.status === statusFilter);
  }

  // 搜尋條件篩選
  searchConditions.forEach(condition => {
    if (condition.value.trim()) {
      filtered = filtered.filter(user => {
        const searchValue = condition.value.toLowerCase();
        
        // 特殊處理 roleName（陣列欄位）
        if (condition.field === "roleName") {
          return user.roleNames?.some(roleName => 
            roleName.toLowerCase().includes(searchValue)
          ) || false;
        }
        
        // 一般欄位搜尋
        const fieldValue = user[condition.field as keyof User];
        if (fieldValue === null || fieldValue === undefined) {
          return false;
        }
        
        // 處理陣列欄位（如 roleIds）
        if (Array.isArray(fieldValue)) {
          return fieldValue.some(item => 
            item.toString().toLowerCase().includes(searchValue)
          );
        }
        
        return fieldValue.toString().toLowerCase().includes(searchValue);
      });
    }
  });

  setFilteredUsers(filtered);
}, [users, statusFilter, searchConditions]);
```

### 3. 修改結果 (Modification Results)

- ✅ 擴充搜尋欄位選項，從 5 個增加到 12 個
- ✅ 新增電話、分機、傳真、行動電話、備用電話、電子郵件、備註等搜尋欄位
- ✅ 實作對應欄位的搜尋邏輯，正確處理不同資料類型
- ✅ 特殊處理陣列欄位（roleName、roleIds）的搜尋
- ✅ 新增自動搜尋功能，搜尋條件改變時自動觸發
- ✅ 使用 `useCallback` 優化效能，避免不必要的重新渲染
- ✅ 無 lint 錯誤

---

## 16. 搜尋欄位精簡 - 保留核心搜尋欄位 (2025-12-24 16:15:00)

**日期時間：** 2025-12-24 16:15:00

### 1. 修改內容 (Changes Made)

#### 搜尋欄位精簡 (`src/pages/UserManagement.tsx`)

**修改位置**：
- 第 31-37 行：精簡 `searchFields` 陣列，只保留核心搜尋欄位

**主要變更**：

1. **搜尋欄位精簡**：
   - 移除欄位：電話、分機、傳真、行動電話、備用電話、電子郵件、備註
   - 保留欄位：使用者代號、使用者名稱、部門、職稱、角色
   - 從 12 個欄位減少到 5 個核心欄位

2. **保留的搜尋欄位**：
   - `userCode` - 使用者代號
   - `username` - 使用者名稱
   - `department` - 部門
   - `position` - 職稱
   - `roleName` - 角色

### 2. 實作細節 (Implementation Details)

**精簡後的搜尋欄位列表**：
```typescript
const searchFields = [
  { value: "userCode", label: "使用者代號" },
  { value: "username", label: "使用者名稱" },
  { value: "department", label: "部門" },
  { value: "position", label: "職稱" },
  { value: "roleName", label: "角色" },
];
```

### 3. 修改結果 (Modification Results)

- ✅ 精簡搜尋欄位選項，從 12 個減少到 5 個
- ✅ 只保留核心搜尋欄位：使用者代號、使用者名稱、部門、職稱、角色
- ✅ 移除次要搜尋欄位：電話、分機、傳真、行動電話、備用電話、電子郵件、備註
- ✅ 搜尋邏輯保持不變，仍支援對應欄位的搜尋
- ✅ 無 lint 錯誤