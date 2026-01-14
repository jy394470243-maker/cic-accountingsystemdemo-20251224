# 片語模組核對報告 (Phrases Module Audit Report)

**核對日期時間：** 2025-12-27 14:48:11

## 1. 資料庫結構與前台對應分析

### Phrases Table (MSSQL) vs. Frontend UI / Interface

| 資料庫欄位 (schema_all.sql) | 前台欄位 (Phrases.tsx / phraseService.ts) | 狀態 | 說明 |
| :--- | :--- | :--- | :--- |
| `id` (UNIQUEIDENTIFIER) | `id` (string) | ✅ 匹配 | 唯一識別碼 |
| `code` (NVARCHAR(50)) | `code` (string) | ✅ 匹配 | 片語代號 (系統自動產生) |
| `content` (NVARCHAR(500)) | `content` (string) | ✅ 匹配 | 片語內容 |
| `accountCode` (NVARCHAR(50))| `accountCode` (string) | ✅ 匹配 | 適用科目代碼 (FE 使用 "general" 代表通用) |
| `accountName` (NVARCHAR(200))| `accountName` (string) | ✅ 匹配 | 適用科目名稱 |
| `createdAt` (DATETIME2) | `createdAt` (string) | ✅ 匹配 | 建立時間 |
| `updatedAt` (DATETIME2) | - | ✅ 正常 | 系統更新時間 (前台介面未顯示，但 DB 已定義) |

## 2. 解析與建议 (Analysis & Suggestions)

### 2.1 栏位缺失建議 (Missing Columns Suggestions)
為了保持系統一致性與管理便利性，建議增加以下欄位：

1.  **`isActive` (BIT, Default 1)**: 
    - **原因**: 系統中其他表格（如 `AccountSubjects`, `Banks`, `Projects`, `Users`）均有此欄位。增加此欄位可允許停用片語而不刪除，有利於歷史傳票資料的完整性。
2.  **`createdBy` / `updatedBy` (NVARCHAR(100))**:
    - **原因**: 用於追蹤是哪位管理員新增或修改了此片語，強化系統稽核功能。
3.  **`isSystem` (BIT, Default 0)**:
    - **原因**: 若未來有預設不可刪除的系統片語，可用此欄位區分。

### 2.2 業務邏輯核對 (Business Logic Validation)
- **通用片語 (General Phrases)**: 前台 UI 使用 `accountCode: "general"` 來代表通用片語。目前 SQL `accountCode` 欄位為 `NVARCHAR(50) NULL`，可完美相容此邏輯。
- **科目名稱冗餘**: `accountName` 儲存在 `Phrases` 表中屬於資料去正規化。雖然可以減少 Join 次數，但若 `AccountSubjects` 特點名稱更新，`Phrases` 表中的名稱需同步更新，或在查詢時以 `accountCode` 關聯獲取最新名稱。目前 UI 實作方式是直接儲存字串，與 Schema 結構一致。

## 3. 結論
目前 `Phrases` table 的結構足以支援現有前台 UI 的所有功能。欄位定義正確且能與 Service 層 interface 完美對應。建議執行上述 `isActive` 等欄位的補充以提升系統管理的一致性。

---

## 2025-12-27 14:54:27 - 系統整合與後端實補 (System Integration & Backend Implementation)

### 1. 前台修改 (Frontend Changes)
*   **API 整合**: `Phrases.tsx` 已從使用模擬資料 (`initialPhrases`) 改為透過 `phraseService` 調用後端 API。
*   **名稱對應**: 確保留前端 `Phrase` 介面欄位與 MSSQL `Phrases` table 完美契合：
    *   `id` (UUID)
    *   `code` (片語代號)
    *   `content` (內容)
    *   `accountCode` (科目代碼)
    *   `accountName` (科目名稱)
*   **載入狀態**: 新增 `isLoading` 狀態與 `Loader2` 載入動畫。

### 2. 後端實補 (Backend Implementation)
*   **Service 層**: 建立 `server/src/services/phraseSQLService.ts`，負責 CRUD SQL 語法：
    *   `getAllPhrases()`: 排序輸出所有片語。
    *   `createPhrase()`: 使用 `crypto.randomUUID()` 產生 ID 並插入資料。
    *   `updatePhrase()`: 更新內容與關聯科目，自動更新 `updatedAt`。
    *   `deletePhrase()`: 執行刪除作業。
*   **Controller 層**: 建立 `server/src/controllers/phraseController.ts`，處理 Express 請求與回應格式。
*   **Route 層**: 建立 `server/src/routes/phraseRoutes.ts` 並註冊於 `server/src/app.ts` (`/api/phrases`)。

### 3. 檢查清單 (Verification Checklist)
- [x] 資料庫欄位名稱與前台 Interface 一致
- [x] 後端提供對應的 API Endpoints
- [x] 前台具備載入狀態與錯誤提示
- [x] CRUD 功能已導向後端 SQL 服務

---

## 2025-12-27 15:03:50 - 修正新增片語報錯 (Bug Fix: Add Phrase Error)

### 1. 問題解析 (Problem Analysis)
*   **錯誤訊息**: `Phrases.tsx:162 Uncaught TypeError: Cannot read properties of undefined (reading 'replace')`
*   **原因**: 在點擊「新增」呼叫 `generatePhraseCode()` 時，系統會遍歷現有的 `phrases` 列表以計算下一個序號。若後端回傳的資料中 `code` 欄位缺失、為空或格式不符，呼叫 `.replace()` 就會拋出異常。這通常發生在資料庫中有異常資料或 API 欄位對應不完全時。

### 2. 修正方案 (Solution)
*   **防禦性編程**: 修訂 `generatePhraseCode` 函式。
    *   新增 `phrases` 陣列長度檢查。
    *   在 `reduce` 過程加入 `!phrase.code` 與 `typeof phrase.code !== 'string'` 的檢查。
    *   改用正則表達式 `match(/\d+/)` 提取數字，不再依賴特定的 `replace('PHR', '')` 字符串替換，提升容錯率。

### 3. 修改代碼 (Code Changes)
```typescript
  const generatePhraseCode = () => {
    if (!phrases || phrases.length === 0) return "PHR001";
    const maxCode = phrases.reduce((max, phrase) => {
      if (!phrase || !phrase.code || typeof phrase.code !== 'string') return max;
      const match = phrase.code.match(/\d+/);
      const num = match ? parseInt(match[0], 10) : 0;
      return num > max ? num : max;
    }, 0);
    return `PHR${String(maxCode + 1).padStart(3, '0')}`;
  };
```

---

## 2025-12-27 15:13:58 - 修正新增後顯示不全問題 (Bug Fix: Incomplete Data after Creation)

### 1. 問題解析 (Problem Analysis)
*   **現象**: 新增片語後，列表雖然出現新行，但「片語代號」等欄位遺失，必須手動刷新頁面才能完整顯示。
*   **原因**: 
    *   後端 `phraseSQLService.createPhrase` 原先僅回傳 `{ id }`。
    *   前端 `Phrases.tsx` 在收到回應後，直接將 `response.data` (即僅含 ID 的物件) 加入到當前的 `phrases` 狀態陣列中。
    *   導致前台 React 渲染時，由於新物件缺乏 `code`, `content` 等屬性，表格欄位呈現空白。

### 2. 修正方案 (Solution)
*   **後端調整**: 修改 `server/src/services/phraseSQLService.ts`。
    *   實作 `getPhraseById(id)` 方法。
    *   在 `createPhrase` 與 `updatePhrase` 執行完 SQL 指令後，調用 `getPhraseById` 重新從資料庫讀取**完整的物件** (包含由 SQL Server 生成的 `createdAt` 與 `updatedAt`) 並回傳。
*   **前端同步**: 由於後端現在回傳完整物件，前端原有的 `setPhrases([...phrases, response.data])` 將能正確渲染所有欄位。

### 3. 修改代碼 (Changes)
**後端 Service**:
```typescript
async createPhrase(data: any) {
    const id = crypto.randomUUID();
    // ... INSERT ...
    return await this.getPhraseById(id); // 回傳完整物件
}
```

---

## 2025-12-27 21:03:00 - API 實作位置與定義說明 (API Implementation & Definitions)

### 1. 前台 API 調用 (Frontend API Calls)

*   **主要位置**: `src/services/phraseService.ts`
*   **Endpoint 定義**: `src/config/api.ts` (搜尋 `phrases` 物件)

**API Functions:**
| Function | Method | Endpoint | 說明 |
| :--- | :--- | :--- | :--- |
| `getPhrases()` | `GET` | `/api/phrases` | 取得所有片語列表 |
| `getPhraseById(id)` | `GET` | `/api/phrases/:id` | 取得單一片語詳情 |
| `createPhrase(data)` | `POST` | `/api/phrases` | 新增片語 |
| `updatePhrase(id, data)` | `PUT` | `/api/phrases/:id` | 更新片語 |
| `deletePhrase(id)` | `DELETE`| `/api/phrases/:id` | 刪除片語 |

### 2. 後台 API 定義 (Backend API Definitions)

*   **路由定義 (Route)**: `server/src/routes/phraseRoutes.ts`
*   **控制器 (Controller)**: `server/src/controllers/phraseController.ts`
*   **資料庫服務 (SQL Service)**: `server/src/services/phraseSQLService.ts`
*   **API 註冊**: 在 `server/src/app.ts` 中使用 `app.use('/api/phrases', phraseRoutes)` 掛載。

### 3. 呼叫流程 (Call Flow)
1. `Phrases.tsx` (Page) 調用 `phraseService.xxxx()`
2. `phraseService` 透過 `axios` 發送請求至後端 `/api/phrases`
3. `phraseRoutes.ts` 接收請求並派發至 `phraseController`
4. `phraseController` 呼叫 `phraseSQLService` 執行 MSSQL 指令
5. 結果依序回傳至前端 UI 更新狀態。

---

## 2025-12-24 - 片語類型改為從 AccountSubjects 資料庫載入 (Load AccountSubjects from Database)

**日期時間：** 2025-12-24

### 1. 問題描述 (Problem Description)
*   **需求**: 新增片語時，片語類型選單除「通用類型」外，應從 AccountSubjects 資料庫動態載入，而非使用硬編碼的資料。
*   **現況**: `Phrases.tsx` 使用硬編碼的 `accountSubjects` 陣列，僅包含 6 筆固定的會計科目資料，無法反映資料庫中實際的科目資料。

### 2. 修改內容 (Changes Made)

#### 2.1 前台修改 (Frontend Changes)
*   **匯入 AccountService**: 
    *   新增 `import { accountService, AccountSubject } from "@/services/accountService";`
*   **移除硬編碼資料**: 
    *   刪除原本硬編碼的 `accountSubjects` 陣列（包含 1101、1102、1144、2141、4101、5101 等 6 筆固定資料）
*   **新增狀態管理**:
    *   新增 `const [accountSubjects, setAccountSubjects] = useState<AccountSubject[]>([]);`
    *   新增 `const [loadingAccounts, setLoadingAccounts] = useState(false);`
*   **新增載入函數**:
    *   實作 `loadAccountSubjects()` 函數，透過 `accountService.getAccountSubjects()` 取得資料
    *   將樹狀結構的會計科目資料轉換為平鋪列表（遞迴展開 `children` 屬性）
    *   過濾僅保留啟用的科目 (`isActive !== false`) 且具有 `fullcode` 的科目
*   **更新元件生命週期**:
    *   在 `useEffect` 中同時呼叫 `fetchPhrases()` 和 `loadAccountSubjects()`
*   **更新科目查詢函數**:
    *   修改 `getAccountName()` 函數，支援 `fullcode` 和 `code` 兩種欄位的查詢
    *   從 `accountSubjects.find(a => a.code === code)` 改為 `accountSubjects.find(a => a.fullcode === code || a.code === code)`
*   **更新下拉選單**:
    *   修改新增和編輯對話框中的「片語類型」Select 元件
    *   使用 `account.fullcode || account.code` 作為 `key` 和 `value`
    *   顯示格式改為 `{account.fullcode || account.code} - {account.name}`

### 3. 程式碼變更 (Code Changes)

**新增狀態與載入函數**:
```typescript
const [accountSubjects, setAccountSubjects] = useState<AccountSubject[]>([]);
const [loadingAccounts, setLoadingAccounts] = useState(false);

useEffect(() => {
  fetchPhrases();
  loadAccountSubjects();
}, []);

const loadAccountSubjects = async () => {
  try {
    setLoadingAccounts(true);
    const response = await accountService.getAccountSubjects();
    if (response.success && response.data) {
      // 將樹狀結構轉換為平鋪列表（遞迴展開）
      const flattenAccounts = (accounts: AccountSubject[]): AccountSubject[] => {
        const result: AccountSubject[] = [];
        accounts.forEach(account => {
          if (account.id && account.fullcode && account.isActive !== false) {
            result.push(account);
          }
          // 如果有 children 屬性（樹狀結構）
          if ((account as any).children && (account as any).children.length > 0) {
            result.push(...flattenAccounts((account as any).children));
          }
        });
        return result;
      };
      const flatAccounts = flattenAccounts(response.data);
      setAccountSubjects(flatAccounts);
    }
  } catch (error) {
    toast({
      title: "載入會計科目失敗",
      description: "無法載入會計科目列表",
      variant: "destructive",
    });
  } finally {
    setLoadingAccounts(false);
  }
};
```

**更新 getAccountName 函數**:
```typescript
const getAccountName = (code: string) => {
  return accountSubjects.find(a => a.fullcode === code || a.code === code)?.name || "";
};
```

**更新 Select 下拉選單**:
```typescript
<SelectContent className="bg-background z-50">
  <SelectItem value="general">通用片語</SelectItem>
  {accountSubjects.map((account) => (
    <SelectItem key={account.fullcode || account.code} value={account.fullcode || account.code}>
      {account.fullcode || account.code} - {account.name}
    </SelectItem>
  ))}
</SelectContent>
```

### 4. 影響範圍 (Impact)
*   **資料一致性**: 片語類型選單現在會自動反映資料庫中 AccountSubjects 表的實際資料
*   **維護性**: 不再需要手動更新硬編碼的科目列表，新增或修改會計科目時，片語頁面會自動取得最新資料
*   **使用者體驗**: 使用者可以在片語類型中選擇資料庫中的所有啟用會計科目，而非僅限於固定的 6 個選項

### 5. 檢查清單 (Verification Checklist)
- [x] 移除硬編碼的 accountSubjects 陣列
- [x] 新增從 API 載入 AccountSubjects 的功能
- [x] 更新片語類型下拉選單使用動態載入的資料
- [x] 更新 getAccountName 函數支援 fullcode 查詢
- [x] 新增錯誤處理機制（載入失敗時顯示 toast 訊息）
- [x] 過濾僅顯示啟用的會計科目

---

## API 調用位置與定義

### 前台頁面 API 調用位置

#### Phrases.tsx (`src/pages/Phrases.tsx`)

**檔案位置**: `src/pages/Phrases.tsx`

**調用的 API 函數**:

| API 函數 | 作用 | 調用位置 | 行號 |
|---------|------|---------|------|
| `phraseService.getPhrases()` | 取得片語列表 | `fetchPhrases()` | 160 |
| `phraseService.createPhrase()` | 新增片語 | `handleSaveAdd()` | 385 |
| `phraseService.updatePhrase()` | 更新片語 | `handleSaveEdit()` | 434 |
| `phraseService.deletePhrase()` | 刪除片語 | `confirmDelete()` | 303 |
| `accountService.getAccountSubjects()` | 取得會計科目列表 | `loadAccountSubjects()` | 127 |

### 前台 API Service 定義

#### phraseService.ts

**檔案位置**: `src/services/phraseService.ts`

**API 函數列表**:

| 函數名稱 | 作用 | HTTP 方法 | API 端點 |
|---------|------|-----------|----------|
| `getPhrases()` | 取得片語列表 | GET | `/api/phrases` |
| `getPhraseById(id)` | 取得片語詳情 | GET | `/api/phrases/:id` |
| `createPhrase(data)` | 新增片語 | POST | `/api/phrases` |
| `updatePhrase(id, data)` | 更新片語 | PUT | `/api/phrases/:id` |
| `deletePhrase(id)` | 刪除片語 | DELETE | `/api/phrases/:id` |

**API 端點定義**: `src/config/api.ts` (第 153-160 行)

#### accountService.ts

**檔案位置**: `src/services/accountService.ts`

**API 函數列表**:

| 函數名稱 | 作用 | HTTP 方法 | API 端點 |
|---------|------|-----------|----------|
| `getAccountSubjects()` | 取得會計科目列表 | GET | `/api/accounts` |

**API 端點定義**: `src/config/api.ts` (第 34-41 行)

### 後台 SERVER API 定義

#### 路由定義

**檔案位置**: `server/src/routes/phraseRoutes.ts`

**路由列表**:

| HTTP 方法 | 路徑 | 控制器函數 | 作用 |
|-----------|------|-----------|------|
| GET | `/` | `getPhrases` | 取得片語列表 |
| POST | `/` | `createPhrase` | 新增片語 |
| PUT | `/:id` | `updatePhrase` | 更新片語 |
| DELETE | `/:id` | `deletePhrase` | 刪除片語 |

**路由註冊**: `server/src/app.ts` (註冊 `/api/phrases` 路由)

#### 控制器定義

**檔案位置**: `server/src/controllers/phraseController.ts`

**控制器函數列表**:

| 函數名稱 | 作用 | 調用的服務函數 |
|---------|------|---------------|
| `getPhrases` | 取得片語列表 | `phraseSQLService.getAllPhrases()` |
| `createPhrase` | 新增片語 | `phraseSQLService.createPhrase(data)` |
| `updatePhrase` | 更新片語 | `phraseSQLService.updatePhrase(id, data)` |
| `deletePhrase` | 刪除片語 | `phraseSQLService.deletePhrase(id)` |

#### 服務層定義

**檔案位置**: `server/src/services/phraseSQLService.ts`

**服務函數列表**:

| 函數名稱 | 作用 | 資料庫操作 |
|---------|------|-----------|
| `getAllPhrases()` | 取得所有片語 | SELECT Phrases |
| `getPhraseById(id)` | 取得單一片語 | SELECT Phrases WHERE id |
| `createPhrase(data)` | 建立新片語 | INSERT Phrases |
| `updatePhrase(id, data)` | 更新片語 | UPDATE Phrases |
| `deletePhrase(id)` | 刪除片語 | DELETE Phrases |

---

## 修改片語類型選擇為查詢方式

**日期**: 2026-01-09  
**時間**: 15:30:14

### 問題描述
在片語管理頁面，新增片語時的片語類型選擇是直接下拉選擇（連動SQL科目+通用片語）。現在要改成不要直接下拉選擇，希望上面有一個查詢欄，可用科目代號或科目名稱查詢，類似 add-voucher 查科目的方式。查詢後內容要一直保留通用片語。

### 解決方案
將片語類型選擇從下拉選單（Select）改為 Popover + Command 組件，實現類似 add-voucher 頁面的科目查詢功能。通用片語選項始終顯示在查詢結果中。

### 修改內容

#### 1. 導入必要的組件 (`src/pages/Phrases.tsx`)

**修改位置**: 第 1-14 行

**新增導入**:
```typescript
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { ChevronsUpDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";
```

#### 2. 添加查詢狀態變數 (`src/pages/Phrases.tsx`)

**修改位置**: 第 107-108 行

**新增狀態**:
```typescript
const [accountSearchOpen, setAccountSearchOpen] = useState(false);
const [accountSearchQuery, setAccountSearchQuery] = useState("");
```

#### 3. 修改新增對話框的片語類型選擇 (`src/pages/Phrases.tsx`)

**修改位置**: 第 786-805 行

**修改前**:
```typescript
<div className="space-y-2">
  <Label className="text-sm">片語類型 <span className="text-destructive">*</span></Label>
  <Select
    value={formAccountCode}
    onValueChange={setFormAccountCode}
  >
    <SelectTrigger className="border-2">
      <SelectValue placeholder="請選擇片語類型" />
    </SelectTrigger>
    <SelectContent className="bg-background z-50">
      <SelectItem value="general">通用片語</SelectItem>
      {accountSubjects.map((account) => (
        <SelectItem key={account.fullcode || account.code} value={account.fullcode || account.code}>
          {account.fullcode || account.code} - {account.name}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
</div>
```

**修改後**:
```typescript
<div className="space-y-2">
  <Label className="text-sm">片語類型 <span className="text-destructive">*</span></Label>
  <Popover open={accountSearchOpen} onOpenChange={setAccountSearchOpen}>
    <PopoverTrigger asChild>
      <Button
        variant="outline"
        role="combobox"
        className={cn(
          "w-full justify-between",
          !formAccountCode && "text-muted-foreground"
        )}
      >
        {formAccountCode === "general" 
          ? "通用片語"
          : formAccountCode 
            ? `${formAccountCode} - ${getAccountName(formAccountCode)}`
            : "請選擇片語類型"}
        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </Button>
    </PopoverTrigger>
    <PopoverContent className="w-[400px] p-0">
      <Command>
        <CommandInput 
          placeholder="搜尋科目代號或名稱..." 
          value={accountSearchQuery}
          onValueChange={setAccountSearchQuery}
        />
        <CommandList>
          <CommandEmpty>沒有找到科目</CommandEmpty>
          <CommandGroup>
            {/* 通用片語選項，始終顯示 */}
            <CommandItem
              value="general 通用片語"
              onSelect={() => {
                setFormAccountCode("general");
                setAccountSearchOpen(false);
                setAccountSearchQuery("");
              }}
            >
              <Check
                className={cn(
                  "mr-2 h-4 w-4",
                  formAccountCode === "general" ? "opacity-100" : "opacity-0"
                )}
              />
              通用片語
            </CommandItem>
            {/* 科目選項，根據查詢過濾 */}
            {accountSubjects
              .filter((account) => {
                if (!accountSearchQuery) return true;
                const query = accountSearchQuery.toLowerCase();
                return (
                  (account.fullcode || account.code || "").toLowerCase().includes(query) ||
                  (account.name || "").toLowerCase().includes(query)
                );
              })
              .map((account) => (
                <CommandItem
                  key={account.fullcode || account.code}
                  value={`${account.fullcode || account.code} ${account.name}`}
                  onSelect={() => {
                    setFormAccountCode(account.fullcode || account.code || "");
                    setAccountSearchOpen(false);
                    setAccountSearchQuery("");
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      formAccountCode === (account.fullcode || account.code) ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {account.fullcode || account.code} - {account.name}
                </CommandItem>
              ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </PopoverContent>
  </Popover>
</div>
```

#### 4. 修改編輯對話框的片語類型選擇 (`src/pages/Phrases.tsx`)

**修改位置**: 第 838-857 行

**修改方式**: 與新增對話框相同，將 Select 組件改為 Popover + Command 組件。

#### 5. 修改 handleAdd 和 handleEdit 函數 (`src/pages/Phrases.tsx`)

**修改位置**: 第 280-285 行和第 287-293 行

**新增重置查詢狀態**:
```typescript
const handleAdd = () => {
  setFormCode(generatePhraseCode());
  setFormContent("");
  setFormAccountCode("");
  setAccountSearchOpen(false);
  setAccountSearchQuery("");
  setAddDialogOpen(true);
};

const handleEdit = (phrase: Phrase) => {
  setSelectedPhrase(phrase);
  setFormCode(phrase.code);
  setFormContent(phrase.content);
  setFormAccountCode(phrase.accountCode);
  setAccountSearchOpen(false);
  setAccountSearchQuery("");
  setEditDialogOpen(true);
};
```

### 修改說明
1. **查詢功能**: 使用 CommandInput 實現科目代號或名稱的即時搜尋
2. **通用片語保留**: 通用片語選項始終顯示在查詢結果的第一項，不受查詢條件影響
3. **過濾邏輯**: 科目選項根據查詢條件過濾，支援科目代號和科目名稱的模糊搜尋
4. **狀態管理**: 選擇後自動關閉 Popover 並清空查詢條件，確保下次打開時顯示完整列表

### 修改結果
- ✅ 片語類型選擇改為查詢方式，類似 add-voucher 頁面的科目查詢
- ✅ 支援科目代號和科目名稱的即時搜尋
- ✅ 通用片語選項始終顯示在查詢結果中
- ✅ 新增和編輯對話框都使用相同的查詢方式
- ✅ 用戶體驗更佳，特別是在科目數量較多時
- ✅ 無 lint 錯誤

---

## 2025-12-27 - 新增分頁控制功能 (Add Pagination Controls)

**日期時間：** 2025-12-27

### 1. 問題描述 (Problem Description)
*   **需求**: 根據「每頁多少筆」的選項，顯示上下頁按鈕及頁數按鈕，並將分頁控制置中顯示。
*   **現況**: `Phrases.tsx` 已有 `perPage` 狀態，但缺少分頁控制 UI（上下頁按鈕和頁數按鈕）。

### 2. 修改內容 (Changes Made)

#### 2.1 導入圖標 (`src/pages/Phrases.tsx`)
**修改位置**: 第 12 行

**新增導入**:
```typescript
import { Eye, Pencil, Trash2, Plus, Download, ArrowUpDown, ArrowUp, ArrowDown, X, Loader2, ChevronsUpDown, Check, ChevronLeft, ChevronRight } from "lucide-react";
```

#### 2.2 新增分頁狀態 (`src/pages/Phrases.tsx`)
**修改位置**: 第 101-102 行

**新增狀態**:
```typescript
const [perPage, setPerPage] = useState("10");
const [currentPage, setCurrentPage] = useState(1);
```

#### 2.3 新增分頁計算邏輯 (`src/pages/Phrases.tsx`)
**修改位置**: 第 263-264 行之後

**新增邏輯**:
```typescript
// 分頁計算邏輯
const itemsPerPage = parseInt(perPage, 10);
const totalPages = Math.ceil(filteredPhrases.length / itemsPerPage);
const startIndex = (currentPage - 1) * itemsPerPage;
const endIndex = startIndex + itemsPerPage;
const paginatedPhrases = filteredPhrases.slice(startIndex, endIndex);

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

#### 2.4 修改表格渲染 (`src/pages/Phrases.tsx`)
**修改位置**: 第 688 行

**修改前**:
```typescript
filteredPhrases.map((phrase) => (
```

**修改後**:
```typescript
paginatedPhrases.map((phrase) => (
```

#### 2.5 新增分頁控制 UI (`src/pages/Phrases.tsx`)
**修改位置**: 第 724 行之後（表格結束後）

**新增 UI**:
```typescript
{/* 分頁控制 */}
{!isLoading && filteredPhrases.length > 0 && (
  <div className="px-6 pb-6 border-t mt-4">
    <div className="flex flex-col items-center gap-3 pt-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span>
          顯示第 {startIndex + 1} - {Math.min(endIndex, filteredPhrases.length)} 筆，共 {filteredPhrases.length} 筆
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
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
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
1. **分頁計算**: 根據 `perPage` 選項和 `filteredPhrases` 的長度計算總頁數和當前頁的資料範圍
2. **上下頁按鈕**: 提供「上一頁」和「下一頁」按鈕，在第一頁和最後一頁時自動禁用
3. **頁數按鈕**: 顯示所有頁數的按鈕，當前頁以不同樣式（default）顯示，其他頁以 outline 樣式顯示
4. **頁數資訊**: 顯示「第 X 頁，共 Y 頁」的資訊
5. **資料範圍顯示**: 顯示「顯示第 X - Y 筆，共 Z 筆」的資訊
6. **置中顯示**: 使用 `flex flex-col items-center` 將分頁控制置中顯示
7. **自動調整**: 當每頁筆數改變時自動重置到第一頁，當過濾結果改變導致當前頁超出總頁數時自動調整

### 4. 修改結果 (Modification Results)
- ✅ 新增分頁狀態管理（currentPage）
- ✅ 實作分頁計算邏輯（itemsPerPage, totalPages, startIndex, endIndex, paginatedPhrases）
- ✅ 新增上下頁按鈕（上一頁、下一頁）
- ✅ 新增頁數按鈕（顯示所有頁數，當前頁高亮）
- ✅ 分頁控制置中顯示
- ✅ 顯示資料範圍和頁數資訊
- ✅ 當每頁筆數改變時自動重置到第一頁
- ✅ 當過濾結果改變時自動調整當前頁
- ✅ 無 lint 錯誤

---

## 2025-12-27 - 移除頁數按鈕中的第一頁按鈕 (Remove Page 1 Button)

**日期時間：** 2025-12-27

### 1. 修改內容 (Changes Made)

#### 修改分頁控制 UI (`src/pages/Phrases.tsx`)
**修改位置**: 第 783-795 行

**修改前**:
```typescript
<div className="flex items-center gap-1">
  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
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
```

**修改後**:
```typescript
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
```

### 2. 功能說明 (Feature Description)
- 移除頁數按鈕中的第一頁（頁數 1）按鈕
- 保留其他頁數按鈕（2, 3, 4...）
- 使用者仍可透過「上一頁」按鈕回到第一頁，或透過「第 X 頁，共 Y 頁」資訊了解當前頁數

### 3. 修改結果 (Modification Results)
- ✅ 移除頁數按鈕中的第一頁（頁數 1）
- ✅ 保留其他頁數按鈕
- ✅ 無 lint 錯誤