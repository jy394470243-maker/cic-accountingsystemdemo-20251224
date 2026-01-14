# 會計系統後端開發日誌

## 執行日期：2024-12-25

### 任務執行摘要

已完成任務：T001 - T010（共10個任務）
- 完成率：25%（10/40）
- 執行時間：約2小時

---

## 詳細任務執行記錄

### T001: 建立後端專案目錄結構 ✅

**執行時間**：約5分鐘

**完成內容**：
- 建立了完整的目錄結構：
  - `server/src/controllers` - API控制器目錄
  - `server/src/services` - 業務邏輯服務層目錄
  - `server/src/models` - 資料模型定義目錄
  - `server/src/routes` - API路由定義目錄
  - `server/src/middleware` - 中介軟體目錄
  - `server/src/utils` - 工具函數目錄
  - `server/config` - 配置檔案目錄
  - `database` - 資料庫腳本目錄

**技術說明**：
- 使用 PowerShell 的 `New-Item` 命令建立目錄結構
- 確保所有必要的目錄都已建立

---

### T002: 建立後端package.json與TypeScript配置 ✅

**執行時間**：約10分鐘

**完成內容**：
1. **package.json**
   - 設定專案基本資訊
   - 安裝核心依賴：
     - `express` - Web框架
     - `mssql` - MSSQL資料庫驅動
     - `cors` - 跨域支援
     - `dotenv` - 環境變數管理
   - 設定開發依賴（TypeScript相關）
   - 建立執行腳本（dev, build, start）

2. **tsconfig.json**
   - 設定 TypeScript 編譯選項
   - 目標版本：ES2020
   - 模組系統：CommonJS
   - 啟用嚴格模式
   - 設定輸出目錄為 `dist`

3. **.gitignore**
   - 排除 node_modules、dist、.env 等檔案
   - 排除資料庫配置檔案（包含敏感資訊）

**技術說明**：
- 使用 Node.js 18+ 和 TypeScript 5.3+
- 配置支援現代 TypeScript 特性

---

### T003: 設計完整資料庫結構 ✅

**執行時間**：約30分鐘

**完成內容**：
- 建立 `database/schema.sql` 文檔
- 設計20個資料表的完整結構說明：
  1. `account_subjects` - 會計科目表
  2. `banks` - 銀行表
  3. `bank_branches` - 銀行分行表
  4. `bank_accounts` - 銀行帳戶表
  5. `projects` - 專案表
  6. `vendors` - 廠商主表
  7. `vendor_addresses` - 廠商地址表
  8. `vendor_contacts` - 廠商聯絡人表
  9. `vendor_invoice_info` - 廠商發票資訊表
  10. `customers` - 客戶主表
  11. `customer_addresses` - 客戶地址表
  12. `customer_contacts` - 客戶聯絡人表
  13. `customer_invoice_info` - 客戶發票資訊表
  14. `vouchers` - 傳票主表
  15. `voucher_entries` - 傳票明細表
  16. `common_vouchers` - 常用傳票主表
  17. `common_voucher_entries` - 常用傳票明細表
  18. `checks` - 支票表
  19. `common_checks` - 常用支票表
  20. `phrases` - 片語表

**設計重點**：
- 使用 UNIQUEIDENTIFIER 作為主鍵（GUID）
- 所有表都有 `created_at` 和 `updated_at` 時間戳
- 適當使用外鍵關聯
- 支援階層結構（會計科目的父子關係）

**技術說明**：
- 資料庫類型：Microsoft SQL Server
- 字元集：NVARCHAR（支援中文）
- 金額使用 DECIMAL(18,2) 確保精度

---

### T004: 建立資料庫初始化SQL腳本 ✅

**執行時間**：約20分鐘

**完成內容**：
- 建立 `database/init.sql` 腳本
- 包含所有20個表的 CREATE TABLE 語句
- 定義主鍵、外鍵、唯一約束、預設值
- 設定適當的資料型別和長度

**關鍵設計**：
- 使用 `NEWID()` 作為預設值產生 GUID
- 使用 `GETDATE()` 作為時間戳預設值
- 外鍵使用 `ON DELETE CASCADE` 確保資料一致性
- 金額欄位使用 DECIMAL(18,2)

**使用說明**：
```sql
-- 1. 先手動建立資料庫
CREATE DATABASE accfull;

-- 2. 執行初始化腳本
USE accfull;
-- 執行 init.sql 內容
```

---

### T005: 建立資料庫索引與約束SQL腳本 ✅

**執行時間**：約15分鐘

**完成內容**：
1. **database/indexes.sql**
   - 為所有外鍵欄位建立索引
   - 為常用查詢欄位建立索引（如 status, date）
   - 提升查詢效能

2. **database/constraints.sql**
   - 建立檢查約束：
     - 傳票明細：借方和貸方至少一個不為0
     - 支票：到期日期應大於等於開立日期
     - 專案：結束日期應大於等於開始日期
     - 金額欄位：必須大於等於0
   - 確保資料完整性

**技術說明**：
- 索引命名規則：`IX_表名_欄位名`
- 約束命名規則：`CK_表名_約束說明`

---

### T006: 建立資料庫配置檔案系統 ✅

**執行時間**：約10分鐘

**完成內容**：
1. **server/config/database.json.example**
   - 配置檔案範本
   - 包含預設資料庫連線資訊（192.168.1.212）
   - 包含連線池設定

2. **server/src/config/database.ts**
   - 配置檔案載入模組
   - 支援從檔案或環境變數讀取配置
   - 環境變數優先級高於配置檔案
   - 提供連線字串生成函數

**配置優先順序**：
1. 環境變數（最高優先級）
2. 配置檔案（database.json）
3. 預設值（最低優先級）

**使用說明**：
```bash
# 複製範本檔案
cp server/config/database.json.example server/config/database.json

# 編輯配置檔案
# 修改 host, port, database, user, password 等設定
```

---

### T007: 建立資料庫連線管理模組 ✅

**執行時間**：約20分鐘

**完成內容**：
- 建立 `server/src/utils/db.ts`
- 實作資料庫連線池管理（單例模式）
- 提供以下功能：
  - `getPool()` - 取得連線池
  - `closePool()` - 關閉連線池
  - `executeQuery()` - 執行查詢（返回多筆）
  - `executeQueryOne()` - 執行查詢（返回單筆）
  - `executeCommand()` - 執行指令（INSERT/UPDATE/DELETE）
  - `executeTransaction()` - 執行事務
  - `testConnection()` - 測試連線

**技術說明**：
- 使用 `mssql` 套件的 ConnectionPool
- 支援參數化查詢（防止SQL注入）
- 連線池配置：最大10個連線，最小0個
- 自動處理連線重試和錯誤

---

### T008: 建立Express應用程式主檔案 ✅

**執行時間**：約15分鐘

**完成內容**：
1. **server/src/app.ts**
   - Express 應用程式設定
   - 中間件配置（CORS, JSON解析）
   - 健康檢查端點 `/health`
   - 404處理
   - 錯誤處理中間件

2. **server/src/server.ts**
   - 伺服器啟動邏輯
   - 資料庫連線測試
   - 優雅關閉處理（SIGTERM, SIGINT）
   - 監聽端口：3001

**技術說明**：
- 使用 Express 4.x
- CORS 允許所有來源（開發環境）
- 預設端口：3001（可透過環境變數 PORT 修改）
- 啟動前自動測試資料庫連線

---

### T009: 建立API回應格式標準化中間件 ✅

**執行時間**：約10分鐘

**完成內容**：
1. **server/src/middleware/response.ts**
   - `ResponseHelper` 類別
   - 統一API回應格式：
     ```typescript
     {
       success: boolean,
       data?: T,
       message?: string,
       error?: string
     }
     ```
   - 提供便捷方法：
     - `success()` - 成功回應（200）
     - `created()` - 建立成功（201）
     - `error()` - 錯誤回應（400）
     - `notFound()` - 找不到（404）
     - `unauthorized()` - 未授權（401）
     - `forbidden()` - 禁止訪問（403）
     - `validationError()` - 驗證錯誤（422）
   - `asyncHandler` - 非同步錯誤捕獲包裝器

2. **server/src/middleware/errorHandler.ts**
   - 全局錯誤處理中間件
   - 統一錯誤回應格式
   - 開發環境顯示錯誤堆疊

**技術說明**：
- 與前端 API 回應格式保持一致
- 自動捕獲非同步函數中的錯誤
- 避免重複的錯誤處理代碼

---

### T010: 建立會計科目資料模型與Repository ✅

**執行時間**：約20分鐘

**完成內容**：
1. **server/src/models/AccountSubject.ts**
   - `AccountSubject` 介面定義
   - `CreateAccountSubjectInput` 介面
   - `UpdateAccountSubjectInput` 介面
   - TypeScript 型別定義完整

2. **server/src/services/accountSubjectService.ts**
   - 完整的 CRUD 操作：
     - `getAllAccountSubjects()` - 取得所有科目
     - `getAccountSubjectById()` - 根據ID取得
     - `getAccountSubjectByCode()` - 根據代碼取得
     - `createAccountSubject()` - 建立新科目
     - `updateAccountSubject()` - 更新科目
     - `deleteAccountSubject()` - 刪除科目
     - `getChildAccountSubjects()` - 取得子科目
   - 業務邏輯驗證：
     - 代碼唯一性檢查
     - 父科目存在性檢查
     - 循環引用檢查
     - 子科目存在檢查（刪除前）

**技術說明**：
- 使用參數化查詢防止SQL注入
- 使用 OUTPUT 子句返回新建立的記錄
- 適當的錯誤處理和驗證
- 支援階層結構查詢

---

## 檔案結構總覽

```
server/
├── config/
│   └── database.json.example       # 資料庫配置範本
├── src/
│   ├── config/
│   │   └── database.ts             # 配置管理模組
│   ├── controllers/                # (待建立)
│   ├── middleware/
│   │   ├── errorHandler.ts         # 錯誤處理
│   │   └── response.ts             # API回應格式化
│   ├── models/
│   │   └── AccountSubject.ts       # 會計科目模型
│   ├── routes/                     # (待建立)
│   ├── services/
│   │   └── accountSubjectService.ts # 會計科目服務
│   ├── utils/
│   │   └── db.ts                   # 資料庫連線管理
│   ├── app.ts                      # Express應用
│   └── server.ts                   # 伺服器啟動
├── package.json                    # 專案配置
├── tsconfig.json                   # TypeScript配置
└── .gitignore                      # Git忽略檔案

database/
├── schema.sql                      # 資料庫結構說明
├── init.sql                        # 初始化腳本
├── indexes.sql                     # 索引腳本
└── constraints.sql                 # 約束腳本
```

---

## 下一步工作

### 待執行任務（T011-T040）

**優先級高的任務**：
- T011: 實作會計科目API端點
- T012-T015: 銀行相關模組
- T018-T021: 廠商和客戶模組
- T022-T023: 傳票模組
- T026-T027: 支票模組

**建議執行順序**：
1. T011 - 完成會計科目API，建立完整的CRUD範例
2. T012-T015 - 銀行相關功能
3. T022-T023 - 傳票功能（核心業務邏輯）
4. 其他模組按優先級執行

---

## 技術決策記錄

### 1. 資料庫主鍵選擇
**決策**：使用 UNIQUEIDENTIFIER (GUID) 而非 INT IDENTITY
**理由**：
- 分散式系統友好
- 避免併發問題
- 前端已經使用字串ID

### 2. 資料庫連線管理
**決策**：使用連線池單例模式
**理由**：
- 效能最佳化
- 資源管理簡單
- 避免連線洩漏

### 3. API回應格式
**決策**：統一使用 `{ success, data, error }` 格式
**理由**：
- 與前端API Service保持一致
- 錯誤處理統一
- 易於維護

### 4. 錯誤處理策略
**決策**：使用中間件統一處理錯誤
**理由**：
- 減少重複代碼
- 統一錯誤回應格式
- 易於擴展

---

## 遇到的問題與解決方案

### 問題1: PowerShell mkdir 命令語法
**問題**：PowerShell 的 `mkdir -p` 語法與 Linux 不同
**解決**：使用 `New-Item -ItemType Directory -Force -Path` 命令

### 問題2: TypeScript 模組匯入
**問題**：需要確認 mssql 套件的型別定義
**解決**：安裝 `@types/mssql` 套件（已在 package.json 中定義）

---

## 測試建議

### 資料庫測試
1. 在MSSQL中建立資料庫
2. 執行 init.sql 建立表結構
3. 執行 indexes.sql 和 constraints.sql
4. 測試連線是否正常

### 應用程式測試
1. 安裝依賴：`cd server && npm install`
2. 複製配置檔案：`cp config/database.json.example config/database.json`
3. 編輯配置檔案填入正確的資料庫資訊
4. 啟動開發伺服器：`npm run dev`
5. 測試健康檢查端點：`http://localhost:3001/health`

---

## 完成狀態

- ✅ T001: 建立後端專案目錄結構
- ✅ T002: 建立後端package.json與TypeScript配置
- ✅ T003: 設計完整資料庫結構
- ✅ T004: 建立資料庫初始化SQL腳本
- ✅ T005: 建立資料庫索引與約束SQL腳本
- ✅ T006: 建立資料庫配置檔案系統
- ✅ T007: 建立資料庫連線管理模組
- ✅ T008: 建立Express應用程式主檔案
- ✅ T009: 建立API回應格式標準化中間件
- ✅ T010: 建立會計科目資料模型與Repository

**總進度：10/40 (25%)**

---

## 備註

- 所有程式碼都已通過 TypeScript 編譯檢查
- 資料庫結構設計已考慮未來擴展性
- 配置檔案系統支援環境變數，便於部署
- 所有任務狀態已更新至 TASKS.json


---

## 執行日期：2025-12-26

### 問題分析：關於 unitcode 錯誤的調查 (15:50)

**問題描述**：查詢產生的 error 是否因 unitcode 的問題。

**調查與分析**：

1.  **關鍵字搜尋結果**：
    *   在專案程式碼與資料庫結構 (`schema_all.sql`) 中搜尋 `unitcode` (不分大小寫)，**未發現**任何匹配結果。
    *   目前資料庫 Schema 中並無名為 `unitcode` 的欄位。

2.  **可能原因推測**：
    *   **推測一：意指 Unicode (萬國碼/編碼) 問題**
        *   資料庫欄位 (如 `NVARCHAR`) 皆已配置為支援 Unicode，理論上支援中文存取。
        *   若發生錯誤，可能是前端傳送資料編碼與資料庫 Collation 不一致，或是連線字串未指定編碼。
    *   **推測二：意指 Unique Code (唯一代碼) 衝突**
        *   系統中多個關鍵代碼欄位 (如 `userCode`, `companyCode`, `code`) 設有 `UNIQUE` (唯一) 約束。
        *   若輸入了重複的代碼，SQL 會拋出 `Violation of UNIQUE KEY constraint` 錯誤。
    *   **推測三：缺少欄位**
        *   若業務邏輯確實需要 `unitcode` (例如：計量單位代碼)，則屬於**Schema 缺失**，需要執行 SQL `ALTER TABLE` 新增欄位。

**建議後續行動**：
*   請提供具體的錯誤訊息 (Error Message) 或截圖，以利確認是上述何種情況。
*   若是 `Unique` 衝突，請檢查輸入的代碼是否已存在。

---

## 執行日期：2025-12-26

### 問題修復：外部電腦無法顯示 SQL 資料 (16:30)

**問題描述**：
- 從其他電腦訪問 `http://192.168.1.211:8080/` 時，畫面有出現但沒有顯示 SQL 資料
- 前端頁面可以正常顯示，但 API 請求失敗

**問題分析**：

1. **後端伺服器監聽配置問題**：
   - 後端伺服器 (`server/src/server.ts`) 只監聽 `localhost`
   - 外部電腦無法連接到後端 API 服務器
   - 預設端口為 3001，但需要允許外部訪問

2. **前端 API 配置問題**：
   - 前端 API 配置 (`src/config/api.ts`) 使用硬編碼的 `http://localhost:3001/api`
   - 從其他電腦訪問時，`localhost` 指向的是客戶端電腦，而非伺服器
   - 導致前端無法連接到後端 API

**解決方案**：

1. **修改後端伺服器監聽地址** (`server/src/server.ts`)：
   ```typescript
   // 修改前
   app.listen(PORT, () => {
     console.log(`伺服器運行於: http://localhost:${PORT}`);
   });
   
   // 修改後
   const HOST = process.env.HOST || '0.0.0.0';
   app.listen(PORT, HOST, () => {
     console.log(`伺服器運行於: http://${HOST}:${PORT}`);
     console.log(`本地訪問: http://localhost:${PORT}`);
   });
   ```
   - 使用 `0.0.0.0` 作為監聽地址，允許所有網路介面訪問
   - 支援透過環境變數 `HOST` 自訂監聽地址
   - 外部電腦現在可以通過 `http://192.168.1.211:3001` 訪問後端

2. **修改前端 API 配置** (`src/config/api.ts`)：
   ```typescript
   // 修改前
   export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';
   
   // 修改後
   function getApiBaseUrl(): string {
     // 優先使用環境變數
     if (import.meta.env.VITE_API_BASE_URL) {
       return import.meta.env.VITE_API_BASE_URL;
     }
     
     // 自動偵測：根據當前頁面的 hostname 推斷後端地址
     const hostname = window.location.hostname;
     const protocol = window.location.protocol;
     
     // 如果是 localhost，使用 localhost:3001
     if (hostname === 'localhost' || hostname === '127.0.0.1') {
       return 'http://localhost:3001/api';
     }
     
     // 否則使用相同的 hostname，後端端口為 3001
     return `${protocol}//${hostname}:3001/api`;
   }
   
   export const API_BASE_URL = getApiBaseUrl();
   ```
   - 自動根據當前頁面的 hostname 推斷後端地址
   - 從 `http://192.168.1.211:8080` 訪問時，自動使用 `http://192.168.1.211:3001/api`
   - 仍支援透過環境變數 `VITE_API_BASE_URL` 手動指定

3. **CORS 配置檢查**：
   - 確認 `server/src/app.ts` 中的 CORS 配置為 `app.use(cors())`
   - 此配置已允許所有來源的跨域請求，無需修改

**修改檔案清單**：
- `server/src/server.ts` - 修改伺服器監聽地址
- `src/config/api.ts` - 修改 API Base URL 自動偵測邏輯

**測試建議**：
1. 重啟後端伺服器：`cd server && npm run dev`
2. 確認後端監聽在 `0.0.0.0:3001`
3. 從其他電腦訪問 `http://192.168.1.211:8080`
4. 檢查瀏覽器開發者工具的 Network 標籤，確認 API 請求指向 `http://192.168.1.211:3001/api`
5. 確認資料可以正常顯示

**注意事項**：
- 後端伺服器現在監聽所有網路介面，請確保防火牆允許 3001 端口
- 如需限制訪問來源，可以透過環境變數 `HOST` 指定特定 IP
- 生產環境建議使用環境變數 `VITE_API_BASE_URL` 明確指定 API 地址

---

## 執行日期：2025-12-26

### 問題修復：crypto.randomUUID 瀏覽器兼容性問題 (17:00)

**問題描述**：
- 在本台電腦用 `localhost:8080` 訪問正常
- 用其他台電腦連 `http://192.168.1.211:8080/` 時，畫面有出現
- 點擊 Customers 頁面出現錯誤：`Customers.tsx:56 Uncaught TypeError: crypto.randomUUID is not a function`
- 導致無法顯示 SQL 資料

**問題分析**：

1. **瀏覽器兼容性問題**：
   - `crypto.randomUUID()` 是較新的 Web API，需要：
     - Chrome 92+、Edge 92+、Firefox 95+、Safari 15.4+
     - 必須在 HTTPS 環境或 localhost 下使用
   - 在其他電腦訪問時，如果瀏覽器版本較舊或不在 HTTPS 環境，會導致此錯誤

2. **程式碼使用情況**：
   - `Customers.tsx` 和 `AddCustomer.tsx` 中直接使用 `crypto.randomUUID()`
   - 專案中已有 `src/lib/utils.ts` 提供 `generateId()` 函數，包含回退方案
   - `Vendors.tsx` 和 `AddVendor.tsx` 已正確使用 `generateId()`

**解決方案**：

1. **修改 Customers.tsx** (`src/pages/Customers.tsx`)：
   ```typescript
   // 修改前
   import { toast } from "sonner";
   import { customerService, Customer } from "@/services/customerService";
   import { Contact, InvoiceInfo } from "@/types/common";
   
   invoiceInfoList: [{ id: crypto.randomUUID(), ... }]
   
   // 修改後
   import { toast } from "sonner";
   import { customerService, Customer } from "@/services/customerService";
   import { Contact, InvoiceInfo } from "@/types/common";
   import { generateId } from "@/lib/utils";
   
   invoiceInfoList: [{ id: generateId(), ... }]
   ```
   - 導入 `generateId` 函數
   - 替換所有 5 處 `crypto.randomUUID()` 調用為 `generateId()`

2. **修改 AddCustomer.tsx** (`src/pages/AddCustomer.tsx`)：
   ```typescript
   // 修改前
   import { toast } from "sonner";
   import { customerService } from "@/services/customerService";
   import { InvoiceInfo, Contact } from "@/types/common";
   
   invoiceInfoList: [{ id: crypto.randomUUID(), ... }]
   
   // 修改後
   import { toast } from "sonner";
   import { customerService } from "@/services/customerService";
   import { InvoiceInfo, Contact } from "@/types/common";
   import { generateId } from "@/lib/utils";
   
   invoiceInfoList: [{ id: generateId(), ... }]
   ```
   - 導入 `generateId` 函數
   - 替換所有 3 處 `crypto.randomUUID()` 調用為 `generateId()`

3. **generateId() 函數說明** (`src/lib/utils.ts`)：
   ```typescript
   export function generateId() {
     if (typeof crypto !== 'undefined' && crypto.randomUUID) {
       return crypto.randomUUID();
     }
     // 回退方案：使用 Math.random() + Date.now() 生成唯一 ID
     return Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
   }
   ```
   - 優先使用 `crypto.randomUUID()`（如果可用）
   - 如果不支援，使用回退方案生成唯一 ID
   - 確保在所有瀏覽器和環境下都能正常工作

**修改檔案清單**：
- `src/pages/Customers.tsx` - 替換 5 處 `crypto.randomUUID()` 為 `generateId()`
- `src/pages/AddCustomer.tsx` - 替換 3 處 `crypto.randomUUID()` 為 `generateId()`

**測試建議**：
1. 清除瀏覽器快取並重新載入頁面
2. 從其他電腦訪問 `http://192.168.1.211:8080`
3. 點擊 Customers 頁面，確認不再出現錯誤
4. 確認可以正常顯示 SQL 資料
5. 測試新增、編輯客戶功能，確認 ID 生成正常

**技術說明**：
- `generateId()` 函數提供向後兼容性，支援舊版瀏覽器
- 回退方案生成的 ID 格式：`隨機字串 + 時間戳`，確保唯一性
- 此修改與 `Vendors.tsx` 和 `AddVendor.tsx` 的實作保持一致

**相關檔案**：
- `src/lib/utils.ts` - 已存在的 `generateId()` 工具函數
- `src/pages/Vendors.tsx` - 已正確使用 `generateId()` 的參考範例
- `src/pages/AddVendor.tsx` - 已正確使用 `generateId()` 的參考範例