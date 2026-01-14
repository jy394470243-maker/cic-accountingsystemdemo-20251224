# Projects Module Audit Report

## 2025-12-27 15:25

### 前台 UI 與資料庫 Schema 核對結果

針對 `table projects` 與前台頁面 `Projects.tsx` 及 `AddProject.tsx` 進行欄位核對，結果如下：

#### 1. 欄位對應清單

| SQL 欄位名稱 | UI 欄位名稱 | 狀態 | 說明 |
| :--- | :--- | :--- | :--- |
| `id` | `id` | ✅ 對應 | UNIQUEIDENTIFIER / string |
| `code` | `code` / `projectCode` | ✅ 對應 | 專案代號 |
| `name` | `name` / `projectName` | ✅ 對應 | 專案名稱 |
| `company` | `company` | ✅ 對應 | 關連廠商或客戶名稱 |
| `status` | `status` | ✅ 對應 | 規劃中、進行中、已結案、已暫停 |
| `startDate` | `startDate` | ✅ 對應 | DATE / string (yyyy-MM-dd) |
| `endDate` | `endDate` | ✅ 對應 | DATE / string (yyyy-MM-dd) |
| `projectManager` | `projectManager` | ✅ 對應 | 專案負責人 |
| `accountingManager`| `accountingManager`| ✅ 對應 | 會計負責人 (會計人員) |
| `accountingSupervisor`| `accountingSupervisor`| ✅ 對應 | 會計主管 |
| `payer` | `payer` | ✅ 對應 | 付款人員 |
| `payee` | `payee` | ✅ 對應 | 收款人員 |
| `collectionStaff` | `collectionStaff` | ✅ 對應 | 收納人員 |
| **`description`** | - | ❌ **缺少** | SQL 有 `description` (NVARCHAR(1000))，但 UI 無對應輸入框 |
| `isActive` | - | ✅ 對應 | 系統邏輯欄位，預設為 1 |
| `createdAt` | - | ✅ 對應 | 系統自動產生 |
| `updatedAt` | - | ✅ 對應 | 系統自動產生 |

#### 2. 發現問題與解析

*   **UI 缺失 `description` 欄位**：
    *   在 `schema_all.sql` 中定義了 `description` [NVARCHAR](1000)，用於存儲專案描述或備註。
    *   目前前台 `Projects.tsx` (列表、編輯對話框、檢視對話框) 與 `AddProject.tsx` (新增頁面) 均未提供此欄位的顯示或輸入介面。
    *   **建議**：在新增與編輯頁面底部增加一個 `Textarea` 輸入框供使用者填寫專案備註。

*   **人員欄位命名**：
    *   UI 標籤與 SQL 欄位名一致，但在業務邏輯上，這些目前都是以字串名稱存儲。未來若需關聯員工表 (Users)，建議將資料類型更改為 `UNIQUEIDENTIFIER` 並建立外鍵關係。

*   **狀態清單一致性**：
    *   UI 的 `ProjectStatus` 定義為 `"規劃中" | "進行中" | "已結案" | "已暫停"`，這與 SQL 的預設值與長度對應良好。

---
報告人: Antigravity
檢查時間: 2025-12-27 15:25

## 2025-12-27 15:45

### 人員選擇欄位串接 Users 資料表

針對專案模組中所有涉及人員選擇的下拉選單 (Personnel Selection) 進行了更新，具體變更如下：

#### 1. 串接範圍
*   **新增專案頁面 (`AddProject.tsx`)**:
    *   專案負責人 (`projectManager`)
    *   會計主管 (`accountingSupervisor`)
    *   會計人員 (`accountingManager`)
    *   收納人員 (`collectionStaff`)
    *   收款人員 (`payee`)
    *   付款人員 (`payer`)
*   **專案管理頁面 (`Projects.tsx` 編輯對話框)**:
    *   同步更新上述所有人員欄位。

#### 2. 技術變更
*   **移除 Mock 資料**: 完全移除了預定義在前端的 `staffOptions` 陣列。
*   **即時獲取資料**: 引入 `userService.ts`，在頁面初始化時透過 `userService.getUsers()` 從後端 SQL Server 獲取 `Users` 資料表。
*   **資料對應**: 下拉選單顯示為 `姓名 (工號)`，存儲值為使用者姓名 (`username`)，以維持現有 `Projects` 資料表結構。

#### 3. 待改進建議
*   **外鍵關聯**: 目前專案表仍存儲「人員姓名」(String)。為確保資料一致性，建議未來將 `Projects` 表的相關欄位改為存儲 `UserID` (UNIQUEIDENTIFIER)，並透過 JOIN 查詢姓名，避免因使用者改名導致資料不一致。

---
報告人: Antigravity
檢查時間: 2025-12-27 15:45

## 2025-12-27 15:58

### 公司選擇欄位串接 Customers 資料表

針對專案模組中所有涉及公司選擇的下拉選單 (Company Selection) 進行了更新，具體變更如下：

#### 1. 串接範圍
*   **新增專案頁面 (`AddProject.tsx`)**:
    *   公司 (`company`)
*   **專案管理頁面 (`Projects.tsx` 編輯對話框)**:
    *   公司 (`company`)

#### 2. 技術變更
*   **移除 Mock 資料**: 完全移除了預定義在前端的 `companyOptions` 陣列。
*   **即時獲取資料**: 引入 `customerService.ts`，在頁面初始化時透過 `customerService.getCustomers()` 從後端 SQL Server 獲取 `Customers` 資料表。
*   **資料對應**: 下拉選單顯示為 `公司名稱 (公司代號)`，存儲值為公司名稱 (`companyName`)，以維持現有 `Projects` 資料表結構。

#### 3. 待改進建議
*   **外鍵關聯**: 目前專案表存儲的是「公司名稱」(String)。建議未來改為存儲 `CustomerID` (UNIQUEIDENTIFIER)，並透過 JOIN 查詢名稱，以支援公司更名或代號變更。

---
報告人: Antigravity
檢查時間: 2025-12-27 15:58

## 2025-12-27 20:53

### 專案模組 API 架構紀錄

針對專案模組的前後台 API 定義位置及其功能進行整理如下：

#### 1. 前台頁面 API 呼叫 (Frontend)
*   **定義位置**: `src/services/projectService.ts`
*   **主要功能 (API Functions)**:
    *   `getProjects()`: 取得所有專案列表。
    *   `getProjectById(id)`: 取得特定專案的詳細資訊。
    *   `createProject(data)`: 建立新專案。
    *   `updateProject(id, data)`: 更新現有專案資訊。
    *   `deleteProject(id)`: 刪除專案。
*   **端點配置**: 路徑定義於 `src/config/api.ts` 的 `API_ENDPOINTS.projects` 中。

#### 2. 後台 API 定義 (Backend Server)
*   **路由定義 (Routes)**: 
    *   位置: `server/src/routes/projectRoutes.ts`
    *   掛載點: 在 `server/src/app.ts` 中掛載於 `/api/projects` 路徑下。
*   **邏輯控制 (Controller)**:
    *   位置: `server/src/controllers/projectController.ts`
    *   負責處理 HTTP 請求、呼叫 Service 並回傳標準化格式 (`ResponseHelper`)。
*   **資料庫服務 (SQL Service)**:
    *   位置: `server/src/services/projectSQLService.ts`
    *   負責直接與 MSSQL 資料庫交互，執行 CRUD 語法（使用 `executeQuery` 與 `executeCommand`）。
*   **資料模型 (Model/Interface)**:
    *   位置: `server/src/models/SQLProject.ts` (後端資料模型定義)。

---
報告人: Antigravity
檢查時間: 2025-12-27 20:53

## 2026-01-08 09:07

### 修正檢視對話框日期格式

針對專案檢視對話框中的日期顯示格式進行修正，具體變更如下：

#### 1. 問題描述
*   在 `Projects.tsx` 的檢視對話框中，專案日期欄位 (`startDate` 和 `endDate`) 顯示時包含時間資訊（如 `2024-01-01T00:00:00.000Z`）。
*   使用者只需要顯示年月日格式（YYYY-MM-DD），不需要時間部分。

#### 2. 修正內容
*   **新增 `formatDateOnly` 函數**：
    *   參考 `Vouchers.tsx` 的實作，在 `Projects.tsx` 中新增日期格式化函數。
    *   函數功能：將包含時間的日期字串轉換為只顯示年月日的格式（YYYY-MM-DD）。
    *   處理邏輯：
        *   如果是 ISO 格式（包含 'T'），只取日期部分
        *   如果已經是 YYYY-MM-DD 格式，直接返回
        *   嘗試解析為日期後格式化為 YYYY-MM-DD
*   **更新檢視對話框**：
    *   在專案日期顯示欄位（第 1176 行）中，將 `${viewingProject.startDate} - ${viewingProject.endDate}` 改為使用 `formatDateOnly` 函數格式化後顯示。
    *   修正後：`${formatDateOnly(viewingProject.startDate)} - ${formatDateOnly(viewingProject.endDate)}`

#### 3. 影響範圍
*   僅影響檢視對話框中的日期顯示，不影響編輯對話框或資料庫存儲格式。

---

報告人: Antigravity
檢查時間: 2026-01-08 09:07

---

## API 調用位置與定義

### 前台頁面 API 調用位置

#### Projects.tsx (`src/pages/Projects.tsx`)

**檔案位置**: `src/pages/Projects.tsx`

**調用的 API 函數**:

| API 函數 | 作用 | 調用位置 | 行號 |
|---------|------|---------|------|
| `projectService.getProjects()` | 取得專案列表 | `fetchData()` | 93 |
| `projectService.updateProject()` | 更新專案 | `handleSaveEdit()` | 279 |
| `projectService.deleteProject()` | 刪除專案 | `handleDelete()` | 224 |
| `userService.getUsers()` | 取得使用者列表 | `fetchData()` | 94 |
| `customerService.getCustomers()` | 取得客戶列表 | `fetchData()` | 95 |

### 前台 API Service 定義

#### projectService.ts

**檔案位置**: `src/services/projectService.ts`

**API 函數列表**:

| 函數名稱 | 作用 | HTTP 方法 | API 端點 |
|---------|------|-----------|----------|
| `getProjects()` | 取得專案列表 | GET | `/api/projects` |
| `getProjectById(id)` | 取得專案詳情 | GET | `/api/projects/:id` |
| `createProject(data)` | 新增專案 | POST | `/api/projects` |
| `updateProject(id, data)` | 更新專案 | PUT | `/api/projects/:id` |
| `deleteProject(id)` | 刪除專案 | DELETE | `/api/projects/:id` |

**API 端點定義**: `src/config/api.ts` (第 122-129 行)

#### userService.ts

**檔案位置**: `src/services/userService.ts`

**API 函數列表**:

| 函數名稱 | 作用 | HTTP 方法 | API 端點 |
|---------|------|-----------|----------|
| `getUsers()` | 取得使用者列表 | GET | `/api/users` |

**API 端點定義**: `src/config/api.ts` (第 197-207 行)

#### customerService.ts

**檔案位置**: `src/services/customerService.ts`

**API 函數列表**:

| 函數名稱 | 作用 | HTTP 方法 | API 端點 |
|---------|------|-----------|----------|
| `getCustomers()` | 取得客戶列表 | GET | `/api/customers` |

**API 端點定義**: `src/config/api.ts` (第 171-178 行)

### 後台 SERVER API 定義

#### 路由定義

**檔案位置**: `server/src/routes/projectRoutes.ts`

**路由列表**:

| HTTP 方法 | 路徑 | 控制器函數 | 作用 |
|-----------|------|-----------|------|
| GET | `/` | `getProjects` | 取得專案列表 |
| GET | `/:id` | `getProjectById` | 取得專案詳情 |
| POST | `/` | `createProject` | 新增專案 |
| PUT | `/:id` | `updateProject` | 更新專案 |
| DELETE | `/:id` | `deleteProject` | 刪除專案 |

**路由註冊**: `server/src/app.ts` (註冊 `/api/projects` 路由)

#### 控制器定義

**檔案位置**: `server/src/controllers/projectController.ts`

**控制器函數列表**:

| 函數名稱 | 作用 | 調用的服務函數 |
|---------|------|---------------|
| `getProjects` | 取得專案列表 | `projectSQLService.getAllProjects()` |
| `getProjectById` | 取得專案詳情 | `projectSQLService.getProjectById(id)` |
| `createProject` | 新增專案 | `projectSQLService.createProject(data)` |
| `updateProject` | 更新專案 | `projectSQLService.updateProject(id, data)` |
| `deleteProject` | 刪除專案 | `projectSQLService.deleteProject(id)` |

#### 服務層定義

**檔案位置**: `server/src/services/projectSQLService.ts`

**服務函數列表**:

| 函數名稱 | 作用 | 資料庫操作 |
|---------|------|-----------|
| `getAllProjects()` | 取得所有專案 | SELECT Projects |
| `getProjectById(id)` | 取得單一專案 | SELECT Projects WHERE id |
| `createProject(data)` | 建立新專案 | INSERT Projects |
| `updateProject(id, data)` | 更新專案 | UPDATE Projects |
| `deleteProject(id)` | 刪除專案 | DELETE Projects |

---

## 2025-12-27 - 新增分頁控制功能 (Add Pagination Controls)

**日期時間：** 2025-12-27

### 1. 問題描述 (Problem Description)
*   **需求**: 根據「每頁多少筆」的選項，顯示上下頁按鈕及頁數按鈕，並將分頁控制置中顯示。
*   **現況**: `Projects.tsx` 已有 `perPage` 狀態，但缺少分頁控制 UI（上下頁按鈕和頁數按鈕）。

### 2. 修改內容 (Changes Made)

#### 2.1 導入圖標 (`src/pages/Projects.tsx`)
**修改位置**: 第 3 行

**新增導入**:
```typescript
import { Pencil, Trash2, Plus, X, ArrowUpDown, ArrowUp, ArrowDown, ChevronsUpDown, Check, Calendar as CalendarIcon, Download, Eye, ChevronLeft, ChevronRight } from "lucide-react";
```

#### 2.2 新增分頁狀態 (`src/pages/Projects.tsx`)
**修改位置**: 第 175-176 行

**新增狀態**:
```typescript
const [perPage, setPerPage] = useState("10");
const [currentPage, setCurrentPage] = useState(1);
```

#### 2.3 新增分頁計算邏輯 (`src/pages/Projects.tsx`)
**修改位置**: 第 220-221 行之後

**新增邏輯**:
```typescript
// 分頁計算邏輯
const itemsPerPage = parseInt(perPage, 10);
const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
const startIndex = (currentPage - 1) * itemsPerPage;
const endIndex = startIndex + itemsPerPage;
const paginatedProjects = filteredProjects.slice(startIndex, endIndex);

// 當每頁筆數改變時，重置到第一頁
useEffect(() => {
  setCurrentPage(1);
}, [perPage]);

// 當過濾結果改變導致當前頁超出總頁數時，自動調整
useEffect(() => {
  if (totalPages > 0 && currentPage > totalPages) {
    setCurrentPage(totalPages);
  }
}, [totalPages, currentPage]);

// 分頁控制函數
const handlePreviousPage = () => {
  if (currentPage > 1) {
    setCurrentPage(currentPage - 1);
  }
};

const handleNextPage = () => {
  if (currentPage < totalPages) {
    setCurrentPage(currentPage + 1);
  }
};

const handlePageClick = (page: number) => {
  if (page >= 1 && page <= totalPages) {
    setCurrentPage(page);
  }
};
```

#### 2.4 修改表格渲染 (`src/pages/Projects.tsx`)
**修改位置**: 第 576 行

**修改前**:
```typescript
filteredProjects.map((project) => (
```

**修改後**:
```typescript
paginatedProjects.map((project) => (
```

#### 2.5 新增分頁控制 UI (`src/pages/Projects.tsx`)
**修改位置**: 第 654 行之後（表格結束後）

**新增 UI**:
```typescript
{/* 分頁控制 */}
{!isLoading && filteredProjects.length > 0 && (
  <div className="px-6 pb-6 border-t mt-4">
    <div className="flex flex-col items-center gap-3 pt-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span>
          顯示第 {startIndex + 1} - {Math.min(endIndex, filteredProjects.length)} 筆，共 {filteredProjects.length} 筆
        </span>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handlePreviousPage}
          disabled={currentPage === 1}
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          上一頁
        </Button>
        <div className="flex items-center gap-1">
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((page) => page !== 1)
            .map((page) => (
              <Button
                key={page}
                variant={currentPage === page ? "default" : "outline"}
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => handlePageClick(page)}
              >
                {page}
              </Button>
            ))}
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span>第</span>
          <span className="font-medium">{currentPage}</span>
          <span>頁，共</span>
          <span className="font-medium">{totalPages}</span>
          <span>頁</span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleNextPage}
          disabled={currentPage === totalPages}
        >
          下一頁
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  </div>
)}
```

### 3. 功能說明 (Feature Description)
1. **分頁計算**: 根據 `perPage` 選項和 `filteredProjects` 的長度計算總頁數和當前頁的資料範圍
2. **上下頁按鈕**: 提供「上一頁」和「下一頁」按鈕，在第一頁和最後一頁時自動禁用
3. **頁數按鈕**: 顯示所有頁數的按鈕（排除頁數 1），當前頁以不同樣式（default）顯示，其他頁以 outline 樣式顯示
4. **頁數資訊**: 顯示「第 X 頁，共 Y 頁」的資訊
5. **資料範圍顯示**: 顯示「顯示第 X - Y 筆，共 Z 筆」的資訊
6. **置中顯示**: 使用 `flex flex-col items-center` 將分頁控制置中顯示
7. **自動調整**: 當每頁筆數改變時自動重置到第一頁，當過濾結果改變導致當前頁超出總頁數時自動調整

### 4. 修改結果 (Modification Results)
- ✅ 新增分頁狀態管理（currentPage）
- ✅ 實作分頁計算邏輯（itemsPerPage, totalPages, startIndex, endIndex, paginatedProjects）
- ✅ 新增上下頁按鈕（上一頁、下一頁）
- ✅ 新增頁數按鈕（顯示所有頁數，排除頁數 1，當前頁高亮）
- ✅ 分頁控制置中顯示
- ✅ 顯示資料範圍和頁數資訊
- ✅ 當每頁筆數改變時自動重置到第一頁
- ✅ 當過濾結果改變時自動調整當前頁
- ✅ 無 lint 錯誤