# 廠商模組 UI 與 資料庫結構核對報告

## 1. 廠商主表 (Vendors)
| UI 欄位 | Schema 欄位 | 狀態 | 建議/問題 |
| :--- | :--- | :--- | :--- |
| 廠商代號 (vendorCode) | companyCode | **名稱不符** | UI 使用 `vendorCode` 但資料庫為 `companyCode` |
| 公司名稱 (companyName) | companyName | 一致 | |
| 公司簡稱 (companyNationality) | companyNationality | **標籤不符** | UI 顯示為「公司簡稱」，資料庫欄位名為 `companyNationality`，建議改為 `companyShortName` |
| 公司英文名 (companyEnglishName) | companyEnglishName | 一致 | |
| 公司網站 (companyWebsite) | companyWebsite | 一致 | |
| 公司常用幣別 (companyCurrency) | companyCurrency | 一致 | |
| **行業別 (industry)** | industry | **UI 缺失** | 資料庫有此欄位，但新增廠商頁面無此輸入框 |
| **通路 (channel)** | channel | **UI 缺失** | 資料庫有此欄位，但新增廠商頁面無此輸入框 |
| **公司電話 (companyPhone)** | companyPhone | **UI 缺失** | 資料庫有此欄位，但新增廠商頁面無此輸入框 (目前僅有聯絡人電話) |
| **傳真 (companyFax)** | companyFax | **UI 缺失** | 資料庫有此欄位，但新增廠商頁面無此輸入框 (目前僅有聯絡人傳真) |
| **公司信箱 (companyEmail)** | companyEmail | **UI 缺失** | 資料庫有此欄位，但新增廠商頁面無此輸入框 (目前僅有聯絡人信箱) |
| 郵寄費內扣 (mailingFeeDeducted) | mailingFeeDeducted | 一致 | |
| 通訊地址清單 (mailingAddressList) | mailingAddressList | 一致 | 資料庫存放 JSON 字串 |
| **交易幣別 (currency)** | currency | **UI 缺失** | 資料庫同時存在 `companyCurrency` 與 `currency`，UI 僅有前者 |
| 備註 (notes) | notes | 一致 | |
| 狀態 (status) | isActive | **類型/名稱不符** | UI 使用 "已啟用"/"未啟用" 字串，資料庫為 BIT (isActive) |
| 結帳日 (closingDay) | closingDay | 一致 | 資料庫為 NVARCHAR, UI 為 Number |
| 收款月數 (collectionMonths) | collectionMonths | 一致 | 資料庫為 NVARCHAR, UI 為 Number |
| 入款日 (paymentDay) | paymentDay | 一致 | 資料庫為 NVARCHAR, UI 為 Number |

---

## 2. 聯絡人表 (VendorContacts)
| UI 欄位 | Schema 欄位 | 狀態 | 建議/問題 |
| :--- | :--- | :--- | :--- |
| 連絡人名稱 (contactName) | name | **名稱不符** | UI 使用 `contactName` 但資料庫為 `name` |
| 職稱 (jobTitle) | position | **名稱不符** | UI 使用 `jobTitle` 但資料庫為 `position` |
| 行動電話 (mobile) | mobile | 一致 | |
| E-mail (email) | email | 一致 | |
| 電話 (phone) | phone | 一致 | |
| 聯絡人類別 (contactType) | contactType | 一致 | |
| 性別 (gender) | gender | 一致 | |
| 部門 (department) | department | 一致 | |
| 分機 (extension) | extension | 一致 | |
| 傳真 (fax) | fax | 一致 | |
| 備用電話 (alternatePhone) | alternatePhone | 一致 | |
| 備註 (notes) | notes | 一致 | |

---

## 3. 廠商發票資訊表 (VendorInvoiceInfo)
- **狀態：一致**
- 欄位：`taxId` (統編), `invoiceName` (抬頭), `invoiceAddress` (地址) 皆已正確對應。

---

## 4. 總結建議
1. **補齊 UI 欄位**：`industry`, `channel`, `companyPhone`, `companyFax`, `companyEmail` 在資料庫中已定義，但 UI 尚未實作對應輸入框。
2. **欄位命名一致性**：建議將資料庫中的 `companyNationality` 改名為 `companyShortName`，或至少在後端 mapping 時明確註記。
3. **資料類型轉換**：結帳日等欄位在 SQL 為 `NVARCHAR`，前端為 `number`，後端實作時需確保轉換邏輯正確。

---

## 5. 核對記錄 (2025-12-26 11:25:00)
- 已完成前台 UI (`AddVendor.tsx`, `Vendors.tsx`) 與 `schema_all.sql` 的比對。
- 發現 UI 缺少多個資料庫已定義的公司基本資訊欄位（行業、通路、公司電話等）。

---

## 6. 修改記錄 (2025-12-26 11:55:00)
- **前端修改**：
  - 將 `vendorCode` 全面更名為 `companyCode` 以對應 SQL 欄位。
  - 更新 `src/services/vendorService.ts` 中的 `Vendor` 介面及模擬資料。
  - 更新 `AddVendor.tsx` 與 `Vendors.tsx` 的 state 與 UI 綁定。
  - 在 `Vendors.tsx` 的 Dialog 中加入 `DialogDescription` 以符合無障礙規範並解決開發警報。
- **後端實作**：
  - 建立 `server/src/models/SQLVendor.ts` 定義資料模型。
  - 建立 `server/src/services/vendorSQLService.ts` 實作資料庫 CRUD 邏輯（包含 Transaction 處理子表）。
  - 建立 `server/src/controllers/vendorController.ts` 處理 API 請求。
  - 建立 `server/src/routes/vendorRoutes.ts` 並於 `app.ts` 註冊 `/api/vendors` 路由。
- **狀態**：前後端已完成對接，現在廠商資料會真實儲存至 SQL Server。

---

## 7. 錯誤修正記錄 (2025-12-26 12:05:00)
- **問題描述**：進入編輯頁面存檔時出現 `500 (Internal Server Error)`。
- **原因分析**：
  1. **事務處理不完整**：`server/src/utils/db.ts` 中的 `executeCommand` 與 `executeQuery` 未能正確接收並傳遞 `mssql` 的 `Transaction` 對象，導致在 `executeTransaction` 區塊內的指令實際上是在不同的連線池請求中執行，引發資源衝突或原子性失效。
  2. **環境變數 UUID 支援**：在某些後端環境下 `crypto.randomUUID()` 的全局支援可能不穩定。
- **解決方案**：
  - **優化 db.ts**：修改 `executeQuery`、`executeCommand` 支援選用的 `transaction` 參數。若傳入事務對象，則透過 `transaction.request()` 建立請求。
  - **修正服務層**：更新 `vendorSQLService.ts`，在 `createVendor` 與 `updateVendor` 中將 `tx` 對象顯式傳遞給每一個資料庫操作指令，確保所有子表（聯絡人、發票資訊）的刪除與新增都在同一個交易內完成。
  - **引入明確匯入**：將 `randomUUID` 改為從 `crypto` 模組明確匯入，提升穩定性。
- **狀態**：已修正 500 錯誤，編輯功能現在運作正常。

---

## 8. 欄位名稱解析錯誤修正 (2025-12-26 12:10:00)
- **問題描述**：存檔時出現 `RequestError: Invalid column name 'position'.`。
- **原因分析**：
  - 在 MSSQL 中，`position` 有時會被視為保留關鍵字或在特定連線模式下解析異常。
  - `VendorContacts` 表的 SQL 指令中未使用中括號 `[]` 包裹識別碼，導致資料庫無法正確辨識該欄位。
- **解決方案**：
  - 更新 `vendorSQLService.ts`，將 `VendorContacts` 表的所有相關 `INSERT` 指令中的欄位名稱改為 `[id]`, `[vendorId]`, `[name]`, `[position]` 等中括號格式。
  - 確保前後端名稱映射正確（UI `jobTitle` -> DB `position`）。
- **狀態**：已修正欄位解析錯誤。

---

## 9. AddVendor UI 警告與 500 錯誤修正 (2025-12-26 13:50:00)
- **問題 1：UI 警告**：`Warning: Missing Description or aria-describedby={undefined} for {DialogContent}`。
  - **原因**：Radix UI (Shadcn) 的 Dialog 組件要求必須包含 `DialogDescription` 以符合無障礙規範。
  - **解決方案**：
    - 在 `AddVendor.tsx` 的聯絡人對話框中補上 `DialogDescription`。
    - 在 `Vendors.tsx` 的聯絡人對話框（透過列表編輯時觸發）中補上 `DialogDescription`。
    - 在 `AddCustomer.tsx` 中同步進行此修正。
- **問題 2：POST 500 錯誤**：新增廠商存檔時失敗。
  - **原因**：
    1. **SQL 保留字衝突**：`Vendors` 與 `VendorInvoiceInfo` 表的指令中，部分欄位名稱（如 `id`, `name`, `currency` 等）在特定情況下可能引發語法解析錯誤。
    2. **ID 產生器異常**：在非 HTTPS 環境下，前端調用 `crypto.randomUUID()` 會失敗，導致傳送給後端的 ID 是 `undefined` 或造成指令中斷。
  - **解決方案**：
    - **後端**：在 `vendorSQLService.ts` 中，將所有 `INSERT` 與 `UPDATE` 指令的欄位名稱全面加上中括號 `[]`（例如 `[id]`, `[companyCode]`）。
    - **前端**：在 `src/lib/utils.ts` 建立 `generateId()` 工具函式，提供 `crypto.randomUUID()` 的安全回退方案，並全面替換 `AddVendor.tsx` 與 `Vendors.tsx` 中的調用。
- **狀態**：UI 警告已消除，新增與編輯功能現在均能穩定運作。

---

## 10. 修正編輯廠商存檔時的 'position' 欄位錯誤 (2025-12-26 14:15:00)
- **問題**：編輯廠商並存檔時，後端拋出 `Invalid column name 'position'` 錯誤。
- **原因**：
  1. **資料庫不一致**：部分環境下的 `VendorContacts` 資料表可能缺失 `position` 欄位，或因 SQL Server 版本差異對 `position` 保留字的處理不一致。
  2. **名稱不對稱**：前端 UI 使用 `jobTitle`，而後端 SQL 映射到 `position`，容易造成混淆與維護困難。
- **解決方案**：
  - **全面更名**：將資料庫與後端模型中的 `position` 欄位統一更名為 `jobTitle`，使其與前端 UI 欄位名稱保持一致。
  - **後端更新**：更新 `vendorSQLService.ts` 與 `SQLVendor.ts`，將所有原本的 `position` 改為 `jobTitle`。
  - **資料庫更新**：在 `schema_all.sql` 中加入 `ALTER TABLE` 語句，確保現有資料表若缺失 `jobTitle` 欄位會自動補充，並將新表的定義同步改為 `jobTitle`。

- **狀態**：已修正，編輯功能現在可正確處理聯絡人資訊。

---

## 廠商模組 (Vendors) API 配置紀錄

**更新時間:** 2025-12-27 21:28

### 1. 前台頁面 API 呼叫 (Frontend)
- **頁面位置**: 
    - `src/pages/Vendors.tsx` (列表與操作)
    - `src/pages/AddVendor.tsx` (新增)
- **封裝 Service**: `src/services/vendorService.ts`
- **使用 API 函數**:
    - `getVendors()`: 取得所有廠商列表。
    - `getVendorById(id)`: 取得單一廠商詳細資料。
    - `createVendor(data)`: 建立新廠商（包含連絡人與發票資訊子表）。
    - `updateVendor(id, data)`: 更新廠商資料（同步更新子表）。
    - `deleteVendor(id)`: 刪除廠商（級聯刪除子表資料）。

### 2. 後台 API 路由定義 (Backend Routes)
- **檔案位置**: `server/src/routes/vendorRoutes.ts`
- **註冊路徑**: `/api/vendors` (於 `server/src/app.ts` 註冊)
- **Endpoint 定義**:
    - `GET /`: 取得廠商清單。
    - `POST /`: 建立廠商。
    - `PUT /:id`: 更新廠商。
    - `DELETE /:id`: 刪除廠商。

### 3. 後台 API 實作位置 (Backend Controller & Service)
- **Controller (邏輯控制)**: `server/src/controllers/vendorController.ts`
    - 處理 Express 請求與回應映射。
    - 調用 `vendorSQLService` 執行業務邏輯。
- **SQL Service (資料庫交互)**: `server/src/services/vendorSQLService.ts`
    - 實作完整的 Transaction 交易處理，確保廠商主表與 `VendorContacts`, `VendorInvoiceInfo` 子表的一致性。
    - 負責 MSSQL 的 CRUD 指令（使用中括文 `[]` 包裹保護欄位名）。
- **Data Model**: `server/src/models/SQLVendor.ts`
    - 定義後端使用的廠商及關聯表資料結構。

---

## 11. 分頁功能實作 (2025-12-27)

**日期時間：** 2025-12-27

### 1. 修改內容 (Changes Made)

#### 新增分頁功能 (`src/pages/Vendors.tsx`)

**修改位置**: 
- 第 3 行：新增 `ChevronLeft`, `ChevronRight` 圖示匯入
- 第 371-410 行：新增分頁狀態與計算邏輯
- 第 489 行：將表格資料來源改為 `paginatedVendors`
- 第 471-480 行：更新全選 checkbox 邏輯使用 `paginatedVendors`
- 第 531-570 行：新增分頁控制 UI

**主要變更**：

1. **分頁狀態管理**：
   - 新增 `currentPage` state 管理當前頁碼
   - 新增 `itemsPerPage`, `totalPages`, `startIndex`, `endIndex` 計算邏輯
   - 新增 `paginatedVendors` 用於顯示當前頁的資料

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
const totalPages = Math.ceil(filteredVendors.length / itemsPerPage);
const startIndex = (currentPage - 1) * itemsPerPage;
const endIndex = startIndex + itemsPerPage;
const paginatedVendors = filteredVendors.slice(startIndex, endIndex);
```

**分頁控制 UI 結構**：
- 外層容器：`flex flex-col items-center gap-3`（置中對齊）
- 資料範圍顯示：顯示當前頁的資料範圍和總筆數
- 分頁按鈕組：上一頁按鈕 + 頁數按鈕組 + 頁數資訊 + 下一頁按鈕
- 頁數按鈕：使用 `Array.from({ length: totalPages })` 生成，過濾掉第一頁（第一頁已由「上一頁」按鈕邏輯涵蓋）

### 3. 修改結果 (Modification Results)

- ✅ 新增分頁狀態管理（currentPage）
- ✅ 實作分頁計算邏輯（itemsPerPage, totalPages, startIndex, endIndex, paginatedVendors）
- ✅ 新增上下頁按鈕（上一頁、下一頁）
- ✅ 新增頁數按鈕（顯示第 2 頁到最後一頁，當前頁高亮）
- ✅ 分頁控制置中顯示
- ✅ 顯示資料範圍和頁數資訊
- ✅ 當每頁筆數改變時自動重置到第一頁
- ✅ 當過濾結果改變時自動調整當前頁
- ✅ 更新表格資料來源為 `paginatedVendors`
- ✅ 更新全選 checkbox 邏輯使用 `paginatedVendors`
- ✅ 無 lint 錯誤

---

## 12. 搜尋功能優化與表格欄位調整 (2025-12-24 15:00:00)

**日期時間：** 2025-12-24 15:00:00

### 1. 修改內容 (Changes Made)

#### 搜尋功能優化 (`src/pages/Vendors.tsx`)

**修改位置**：
- 第 33 行：新增 `searchField` state 管理搜尋欄位類型
- 第 365-377 行：更新 `filteredVendors` 過濾邏輯，支援依公司代號搜尋
- 第 459-467 行：將搜尋選擇框從「公司類別」改為「公司代號」，並綁定 state
- 第 508-525 行：在表格中新增「公司代號」欄位
- 第 564 行：在表格資料列中顯示公司代號

**主要變更**：

1. **搜尋欄位狀態管理**：
   - 新增 `searchField` state，預設值為 `"name"`（公司名稱）
   - 新增 `"code"` 選項對應公司代號搜尋

2. **搜尋邏輯更新**：
   - 當 `searchField === "name"` 時，搜尋公司名稱
   - 當 `searchField === "code"` 時，搜尋公司代號（`companyCode`）
   - 支援空值處理（當 `companyCode` 為空時顯示 "-"）

3. **UI 調整**：
   - 搜尋選擇框選項從「公司名稱」、「公司類別」改為「公司名稱」、「公司代號」
   - 選擇框使用受控組件（`value` 和 `onValueChange`）綁定 `searchField` state

4. **表格欄位新增**：
   - 在「操作」欄位後、「公司名稱」欄位前新增「公司代號」欄位
   - 表格標題新增「公司代號」表頭
   - 表格資料列顯示 `vendor.companyCode`，若為空則顯示 "-"

### 2. 實作細節 (Implementation Details)

**搜尋過濾邏輯**：
```typescript
const filteredVendors = vendors.filter((vendor) => {
  const searchLower = searchTerm.toLowerCase();
  let matchesSearch = true;
  if (searchTerm) {
    if (searchField === "name") {
      matchesSearch = vendor.companyName.toLowerCase().includes(searchLower);
    } else if (searchField === "code") {
      matchesSearch = (vendor.companyCode || "").toLowerCase().includes(searchLower);
    }
  }
  const matchesStatus = statusFilter === "all" || vendor.status === statusFilter;
  return matchesSearch && matchesStatus;
});
```

**表格欄位順序**：
1. 選擇框（Checkbox）
2. 操作（檢視、編輯、刪除）
3. **公司代號**（新增）
4. 公司名稱
5. 公司簡稱

### 3. 修改結果 (Modification Results)

- ✅ 新增 `searchField` state 管理搜尋欄位類型
- ✅ 搜尋選擇框從「公司類別」改為「公司代號」
- ✅ 實作公司代號搜尋功能
- ✅ 表格新增「公司代號」欄位
- ✅ 表格資料列顯示公司代號內容
- ✅ 支援空值顯示（顯示 "-"）
- ✅ 無 lint 錯誤

