# 客戶模組 UI 與 資料庫結構核對報告

## 1. 客戶主表 (Customers)
| UI 欄位 | Schema 欄位 | 狀態 | 建議/問題 |
| :--- | :--- | :--- | :--- |
| 客戶代號 (customerCode) | companyCode | **名稱不符** | UI 使用 `customerCode` 但資料庫為 `companyCode` |
| 公司名稱 (companyName) | companyName | 一致 | |
| 公司簡稱 (companyNationality) | companyNationality | 一致 | 欄位名稱 `companyNationality` 通常指國籍，建議改為 `companyShortName` 或維持一致 |
| 公司英文名 (companyEnglishName) | companyEnglishName | 一致 | |
| 公司網站 (companyWebsite) | companyWebsite | 一致 | |
| 公司常用幣別 (companyCurrency) | companyCurrency | 一致 | |
| 行業別 (industry) | industry | 一致 | |
| 通路 (channel) | channel | 一致 | |
| 公司電話 (companyPhone) | companyPhone | 一致 | |
| 傳真 (companyFax) | companyFax | 一致 | |
| 公司信箱 (companyEmail) | companyEmail | 一致 | |
| 郵寄費內扣 (mailingFeeDeducted) | mailingFeeDeducted | 一致 | |
| 通訊地址清單 (mailingAddressList) | mailingAddressList | 一致 | |
| 備註 (notes) | notes | 一致 | |
| 狀態 (status) | isActive | **類型/名稱不符** | UI 使用 "已啟用"/"未啟用" 字串，資料庫為 BIT (isActive) |
| **結帳日 (closingDay)** | (缺失) | **資料庫缺少欄位** | 需新增 `closingDay` (INT) |
| **收款月數 (collectionMonths)** | (缺失) | **資料庫缺少欄位** | 需新增 `collectionMonths` (INT) |
| **入款日 (paymentDay)** | (缺失) | **資料庫缺少欄位** | 需新增 `paymentDay` (INT) |

---

## 2. 聯絡人表 (CustomerContacts)
| UI 欄位 | Schema 欄位 | 狀態 | 建議/問題 |
| :--- | :--- | :--- | :--- |
| 連絡人名稱 (contactName) | name | **名稱不符** | UI 使用 `contactName` 但資料庫為 `name` |
| 職稱 (jobTitle) | position | **名稱不符** | UI 使用 `jobTitle` 但資料庫為 `position` |
| 行動電話 (mobile) | mobile | 一致 | |
| E-mail (email) | email | 一致 | |
| 電話 (phone) | phone | 一致 | |
| **聯絡人類別 (contactType)** | (缺失) | **資料庫缺少欄位** | 需新增 `contactType` (NVARCHAR) |
| **性別 (gender)** | (缺失) | **資料庫缺少欄位** | 需新增 `gender` (NVARCHAR) |
| **部門 (department)** | (缺失) | **資料庫缺少欄位** | 需新增 `department` (NVARCHAR) |
| **分機 (extension)** | (缺失) | **資料庫缺少欄位** | 需新增 `extension` (NVARCHAR) |
| **傳真 (fax)** | (缺失) | **資料庫缺少欄位** | 需新增 `fax` (NVARCHAR) |
| **備用電話 (alternatePhone)** | (缺失) | **資料庫缺少欄位** | 需新增 `alternatePhone` (NVARCHAR) |
| **備註 (notes)** | (缺失) | **資料庫缺少欄位** | 需新增 `notes` (NVARCHAR) |

---

## 3. 客戶發票資訊表 (CustomerInvoiceInfo)
- **狀態：一致**
- 欄位：`taxId` (統編), `invoiceName` (抬頭), `invoiceAddress` (地址) 皆已正確對應。

---

## 4. 總結建議
1. **Customers 表**：需補充付款條件相關欄位 (`closingDay`, `collectionMonths`, `paymentDay`)。
2. **CustomerContacts 表**：資料庫結構過於精簡，UI 上的多個詳細資訊（類別、性別、部門、分機等）皆無對應欄位，需進行擴增。
3. **一致性調整**：建議統一 UI 與資料庫的欄位命名（如 `customerCode` vs `companyCode`），以減少開發時的轉換成本。

---

## 5. 核對更新 (2025-12-26 10:21:25)
使用者已更新 `schema_all.sql`，補足了大部分缺失欄位。

### 更新後的 Customers 表
- **結帳日 (closingDay)**: 已新增 (NVARCHAR) - **已解決**
- **收款月數 (collectionMonths)**: 已新增 (NVARCHAR) - **已解決**
- **入款日 (paymentDay)**: 已新增 (NVARCHAR) - **已解決**
- *註：資料庫使用 NVARCHAR(10)，UI 傳入為數字，存取時需注意類型轉換。*

### 更新後的 CustomerContacts 表
- **聯絡人類別 (contactType)**: 已新增 - **已解決**
- **性別 (gender)**: 已新增 - **已解決**
- **部門 (department)**: 已新增 - **已解決**
- **分機 (extension)**: 已新增 - **已解決**
- **傳真 (fax)**: 已新增 - **已解決**
- **備用電話 (alternatePhone)**: 已新增 - **已解決**
- **備註 (notes)**: 已新增 - **已解決**

### 剩餘不一致 (待決定是否調整)
1. **命名差異**：
   - UI `customerCode` 對應 SQL `companyCode`
   - UI `contactName` 對應 SQL `name`
   - UI `jobTitle` 對應 SQL `position`
2. **狀態欄位**：
   - UI `status` ("已啟用"/"未啟用") 對應 SQL `isActive` (BIT)

---

## 6. 前後台同步更新 (2025-12-26 10:26:16)
已完成前後台名稱對應與 Server 功能調整，使其能正確認接 `Customers` Table。

### 前台調整 (`src/pages/AddCustomer.tsx`, `Customers.tsx`, `customerService.ts`)
1. **名稱對應**：
   - 將 UI 狀態與輸入框從 `customerCode` 改為 `companyCode` 以對應 SQL 欄位。
   - `closingDay`, `collectionMonths`, `paymentDay` 的處理從 `number` 改為 `string` (對應 SQL `NVARCHAR`)。
2. **類型定義**：
   - 更新 `Customer` 介面，統一使用 SQL 欄位名稱。

### 後台調整 (`server/src/...`)
1. **Model 定義**：新增 `SQLCustomer.ts` 定義資料庫原始結構。
2. **Service 實作**：
   - 新增 `customerSQLService.ts`，負責將 SQL 的 `isActive` (bit) 轉換為前端的 `status` (string)，並處理 JSON 轉換。
   - 實作了包含「主表、聯絡人、發票資訊」的 Transaction 寫入邏輯。
3. **Controller 與 Route**：建立 `customerController.ts` 並於 `app.ts` 註冊路由 `/api/customers`。

### 欄位對應邏輯 (Mapping)
| 前台欄位 | SQL 欄位 | 轉換處理 |
| :--- | :--- | :--- |
| `companyCode` | `companyCode` | 直接對應 (已更名) |
| `status` | `isActive` | `status === '已啟用' ? 1 : 0` |
| `contactName` | `name` | (聯絡人表) 對應轉換 |
| `jobTitle` | `position` | (聯絡人表) 對應轉換 |
| `mailingAddressList` | `mailingAddressList` | `JSON.parse` / `JSON.stringify` |

---

## 7. 錯誤修復：Customers 頁面不顯示 (2025-12-26 10:45:00)
修正了前台頁面出現 `Uncaught TypeError: customers.filter is not a function` 的錯誤。

### 錯誤原因
1. **重複包裝 (Double Nesting)**：後端使用了 `ResponseHelper` 回傳 `{ success, data }` 格式，而前台 `apiService.ts` 又將此結果包裝在另一個 `data` 屬性中，導致 `response.data` 變成了一個物件而非預期的陣列。
2. **控制器未標準化**：原先的 `customerController.ts` 手動構建回應格式，未完全遵照專案要求的 `ResponseHelper` 標準。

### 解決方案
1. **修正 `src/services/api.ts`**：增加智慧偵測邏輯。若後端回傳的資料已經包含 `success` 屬性（符合 `ApiResponse` 格式），則直接返回該物件，避免重複包裝。
2. **標準化後端控制器**：
   - 引入並使用 `ResponseHelper` 統一處理成功 (200) 與建立成功 (201) 的回應。
   - 使用 `asyncHandler` 包裝非同步函數，簡化程式碼並統一錯誤捕獲邏輯（由 `server/src/middleware/errorHandler.ts` 統一處理）。

---

## 8. 錯誤修復：修改客戶時出現 404 Not Found (2025-12-26 10:55:00)
修正了前台編輯客戶並按確認後，發送 `PUT` 請求至 `/api/customers/:id` 卻回傳 404 的問題。

### 錯誤原因
*   **路由未定義**：目前的 `customerRoutes.ts` 僅定義了 `GET /` (讀取) 與 `POST /` (新增)，未定義 `PUT /:id` (更新) 與 `DELETE /:id` (刪除) 的路徑。
*   **功能缺失**：後端 `customerSQLService` 與 `customerController` 尚未實作更新與刪除的邏輯。

### 解決方案
1.  **實作 Service 邏輯**：在 `customerSQLService.ts` 中新增 `updateCustomer` 與 `deleteCustomer` 方法。
    *   `updateCustomer` 採用 Transaction 處理，更新主表後，針對聯絡人與發票資訊使用「先刪後增」策略，確保資料同步。
    *   `deleteCustomer` 則利用 SQL 的 `ON DELETE CASCADE` 約束，僅需刪除主表即可自動連動刪除關聯資料。
2.  **新增 Controller 處理器**：在 `customerController.ts` 加入對應的路由處理函數。
3.  **完善路由配置**：在 `customerRoutes.ts` 中註冊 `router.put('/:id', ...)` 與 `router.delete('/:id', ...)`，確保 API 能正確路由到對應的功能。

---

## 9. 修正：Radix UI Accessibility 警告 (2025-12-26 11:00:00)
修正了前台開啟編輯對話框時，控制台出現 `Warning: Missing Description or aria-describedby={undefined} for {DialogContent}` 的警告。

### 錯誤原因
在使用 Radix UI (或是 shadcn/ui) 的 `Dialog` 組件時，規範要求每個 `DialogContent` 必須包含一個 `DialogDescription` 作為輔助說明，以符合網頁無障礙設計 (Accessibility) 標準。

### 解決方案
在 `src/pages/Customers.tsx` 的編修對話框中，於 `DialogHeader` 內補上 `DialogDescription` 組件，並提供簡短的文字說明。這不僅消除了警告，也提升了系統的 UI 品質與規範一致性。

---

## 10. 修正：DialogDescription 未定義錯誤 (2025-12-26 11:10:00)
修正了前台頁面出現 `Uncaught ReferenceError: DialogDescription is not defined` 的編譯/執行錯誤。

### 錯誤原因
雖然在代碼中加入了 `<DialogDescription>`，但在檔案頂部的 `import` 宣告中漏掉了該組件的匯入，導致 JavaScript 找不到組件定義。

### 解決方案
在 `src/pages/Customers.tsx` 的匯入區段，將 `DialogDescription` 加入從 `@/components/ui/dialog` 的解構匯入清單中：
```typescript
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
```
這解決了未定義錯誤，並使頁面回復正常顯示。

---

## 11. 全面修正：Dialog Accessibility 警告 (2025-12-26 11:15:00)
修正了新增聯絡人及批次調整狀態時，控制台再次出現 `Missing Description` 警告的問題。

### 錯誤原因
頁面中存在多個 `Dialog` 實例（客戶編修、聯絡人編修、批次調整）。先前僅修正了主要的客戶編修對話框，剩餘的對話框仍缺少 `DialogDescription`。

### 解決方案
在 `src/pages/Customers.tsx` 中，對所有的 `Dialog` 組件進行全面掃描，並在各自的 `DialogHeader` 下補齊 `DialogDescription`：
1.  **聯絡人對話框**：加入關於編輯聯絡資訊的描述。
2.  **批次調整對話框**：加入關於統一調整狀態的描述。


此舉確保了整個頁面所有彈出視窗皆符合網頁無障礙設計規範，消除了所有控制台警告。

---

## 客戶模組 (Customers) API 配置紀錄

**更新時間:** 2025-12-27 21:32

### 1. 前台頁面 API 呼叫 (Frontend)
- **頁面位置**: 
    - `src/pages/Customers.tsx` (列表與操作)
    - `src/pages/AddCustomer.tsx` (新增)
- **封裝 Service**: `src/services/customerService.ts`
- **使用 API 函數**:
    - `getCustomers()`: 取得所有客戶列表（失敗時會回退至模擬資料）。
    - `getCustomerById(id)`: 取得單一客戶詳細資料。
    - `createCustomer(data)`: 建立新客戶（包含連絡人與發票資訊子表）。
    - `updateCustomer(id, data)`: 更新客戶資料（同步更新子表）。
    - `deleteCustomer(id)`: 刪除客戶。

### 2. 後台 API 路由定義 (Backend Routes)
- **檔案位置**: `server/src/routes/customerRoutes.ts`
- **註冊路徑**: `/api/customers` (於 `server/src/app.ts` 註冊)
- **Endpoint 定義**:
    - `GET /`: 取得客戶清單。
    - `POST /`: 建立客戶。
    - `PUT /:id`: 更新客戶。
    - `DELETE /:id`: 刪除客戶。

### 3. 後台 API 實作位置 (Backend Controller & Service)
- **Controller (邏輯控制)**: `server/src/controllers/customerController.ts`
    - 處理 Express 請求與回應映射。
    - 調用 `customerSQLService` 執行業務邏輯。
- **SQL Service (資料庫交互)**: `server/src/services/customerSQLService.ts`
    - 負責 MSSQL 資料表 (`Customers`, `CustomerContacts`, `CustomerInvoiceInfo`) 的 CRUD樣。
    - 包含對 `isActive` 狀態與 `mailingAddressList` JSON 格式的轉換處理。
    - 使用 Transaction 確保主子表異動的原子性。
- **Data Model**: `server/src/models/SQLCustomer.ts`
    - 定義與 SQL Server 欄位完全對應的資料模型。

---

## 12. 分頁功能實作 (2025-12-27)

**日期時間：** 2025-12-27

### 1. 修改內容 (Changes Made)

#### 新增分頁功能 (`src/pages/Customers.tsx`)

**修改位置**: 
- 第 3 行：新增 `ChevronLeft`, `ChevronRight` 圖示匯入
- 第 340-410 行：新增分頁狀態與計算邏輯
- 第 412 行：將表格資料來源改為 `paginatedCustomers`
- 第 403-404 行：更新全選 checkbox 邏輯使用 `paginatedCustomers`
- 第 430-470 行：新增分頁控制 UI

**主要變更**：

1. **分頁狀態管理**：
   - 新增 `currentPage` state 管理當前頁碼
   - 新增 `itemsPerPage`, `totalPages`, `startIndex`, `endIndex` 計算邏輯
   - 新增 `paginatedCustomers` 用於顯示當前頁的資料

2. **分頁控制函數**：
   - `handlePreviousPage()`: 上一頁功能
   - `handleNextPage()`: 下一頁功能
   - `handlePageClick(page)`: 點擊頁數按鈕跳轉

3. **自動調整邏輯**：
   - 當 `perPage` 改變時自動重置到第一頁
   - 當過濾結果改變導致當前頁超出總頁數時自動調整

4. **分頁 UI 元件**：
   - 上一頁/下一頁按鈕（使用 `ChevronLeft`/`ChevronRight` 圖示）
   - 頁數按鈕（顯示第 2 頁到最後一頁，當前頁以 `default` 樣式高亮）
   - 頁數資訊顯示（「第 X 頁，共 Y 頁」）
   - 資料範圍顯示（「顯示第 X - Y 筆，共 Z 筆」）
   - 所有分頁控制元件使用 `flex flex-col items-center` 置中顯示

### 2. 實作細節 (Implementation Details)

**分頁計算邏輯**：
```typescript
const itemsPerPage = parseInt(perPage, 10);
const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);
const startIndex = (currentPage - 1) * itemsPerPage;
const endIndex = startIndex + itemsPerPage;
const paginatedCustomers = filteredCustomers.slice(startIndex, endIndex);
```

**分頁控制 UI 結構**：
- 外層容器：`flex flex-col items-center gap-3`（置中對齊）
- 資料範圍顯示：顯示當前頁的資料範圍和總筆數
- 分頁按鈕組：上一頁按鈕 + 頁數按鈕組 + 頁數資訊 + 下一頁按鈕
- 頁數按鈕：使用 `Array.from({ length: totalPages })` 生成，過濾掉第一頁（第一頁已由「上一頁」按鈕邏輯涵蓋）

### 3. 修改結果 (Modification Results)

- ✅ 新增分頁狀態管理（currentPage）
- ✅ 實作分頁計算邏輯（itemsPerPage, totalPages, startIndex, endIndex, paginatedCustomers）
- ✅ 新增上下頁按鈕（上一頁、下一頁）
- ✅ 新增頁數按鈕（顯示第 2 頁到最後一頁，當前頁高亮）
- ✅ 分頁控制置中顯示
- ✅ 顯示資料範圍和頁數資訊
- ✅ 當每頁筆數改變時自動重置到第一頁
- ✅ 當過濾結果改變時自動調整當前頁
- ✅ 更新表格資料來源為 `paginatedCustomers`
- ✅ 更新全選 checkbox 邏輯使用 `paginatedCustomers`
- ✅ 無 lint 錯誤

---

## 13. 移除頁數按鈕中的第 2 頁 (2025-12-27)

**日期時間：** 2025-12-27

### 1. 修改內容 (Changes Made)

#### 修改分頁控制 UI (`src/pages/Customers.tsx`)

**修改位置**: 第 490 行

**修改前**:
```typescript
.filter((page) => page !== 1)
```

**修改後**:
```typescript
.filter((page) => page > 2)
```

### 2. 修改說明

- 原本的過濾條件 `page !== 1` 會顯示第 2 頁到最後一頁的按鈕
- 修改為 `page > 2` 後，只會顯示第 3 頁及之後的頁數按鈕
- 第 1 頁和第 2 頁的按鈕都不會顯示，只能透過「上一頁」和「下一頁」按鈕來切換

### 3. 修改結果

- ✅ 已移除第 2 頁的頁數按鈕
- ✅ 現在只顯示第 3 頁及之後的頁數按鈕
- ✅ 無 lint 錯誤

---

## 14. 搜尋功能優化與表格欄位調整 (2025-12-24 15:30:00)

**日期時間：** 2025-12-24 15:30:00

### 1. 修改內容 (Changes Made)

#### 搜尋功能優化 (`src/pages/Customers.tsx`)

**修改位置**：
- 第 33 行：新增 `searchField` state 管理搜尋欄位類型
- 第 334-348 行：更新 `filteredCustomers` 過濾邏輯，支援依公司代號和行業別搜尋
- 第 402-408 行：搜尋選擇框新增「公司代號」選項，將「公司類別」改為「行業別」，並綁定 state
- 第 442-448 行：在表格中新增「公司代號」和「行業別」欄位
- 第 461-463 行：在表格資料列中顯示公司代號和行業別

**主要變更**：

1. **搜尋欄位狀態管理**：
   - 新增 `searchField` state，預設值為 `"name"`（公司名稱）
   - 新增 `"code"` 選項對應公司代號搜尋
   - 新增 `"industry"` 選項對應行業別搜尋（對應 DB 的 `industry` 欄位）

2. **搜尋邏輯更新**：
   - 當 `searchField === "name"` 時，搜尋公司名稱
   - 當 `searchField === "code"` 時，搜尋公司代號（`companyCode`）
   - 當 `searchField === "industry"` 時，搜尋行業別（`industry`）
   - 支援空值處理（當欄位為空時顯示 "-"）

3. **UI 調整**：
   - 搜尋選擇框選項從「公司名稱」、「公司類別」改為「公司名稱」、「公司代號」、「行業別」
   - 選擇框使用受控組件（`value` 和 `onValueChange`）綁定 `searchField` state

4. **表格欄位新增**：
   - 在「操作」欄位後、「公司名稱」欄位前新增「公司代號」欄位
   - 在「公司簡稱」欄位後新增「行業別」欄位
   - 表格標題新增「公司代號」和「行業別」表頭
   - 表格資料列顯示 `customer.companyCode` 和 `customer.industry`，若為空則顯示 "-"

### 2. 實作細節 (Implementation Details)

**搜尋過濾邏輯**：
```typescript
const filteredCustomers = customers.filter((customer) => {
  const searchLower = searchTerm.toLowerCase();
  let matchesSearch = true;
  if (searchTerm) {
    if (searchField === "name") {
      matchesSearch = customer.companyName.toLowerCase().includes(searchLower);
    } else if (searchField === "code") {
      matchesSearch = (customer.companyCode || "").toLowerCase().includes(searchLower);
    } else if (searchField === "industry") {
      matchesSearch = (customer.industry || "").toLowerCase().includes(searchLower);
    }
  }
  const matchesStatus = statusFilter === "all" || customer.status === statusFilter;
  return matchesSearch && matchesStatus;
});
```

**表格欄位順序**：
1. 選擇框（Checkbox）
2. 操作（檢視、編輯、刪除）
3. **公司代號**（新增）
4. 公司名稱
5. 公司簡稱
6. **行業別**（新增）

### 3. 修改結果 (Modification Results)

- ✅ 新增 `searchField` state 管理搜尋欄位類型
- ✅ 搜尋選擇框新增「公司代號」選項
- ✅ 搜尋選擇框將「公司類別」改為「行業別」（對應 DB 的 `industry` 欄位）
- ✅ 實作公司代號搜尋功能
- ✅ 實作行業別搜尋功能
- ✅ 表格新增「公司代號」欄位
- ✅ 表格新增「行業別」欄位
- ✅ 表格資料列顯示公司代號和行業別內容
- ✅ 支援空值顯示（顯示 "-"）
- ✅ 無 lint 錯誤

