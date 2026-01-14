# 任務管理說明

## 檔案說明

### PRD.json
產品需求文檔（Product Requirements Document），包含完整的專案需求、架構設計、API規格等。

### TASKS.json
任務列表，包含所有需要完成的任務，每個任務都可以標記完成狀態。

## 任務狀態

每個任務有以下狀態：
- `pending`: 待處理（尚未開始）
- `inProgress`: 進行中（正在處理）
- `completed`: 已完成
- `cancelled`: 已取消

## 如何更新任務狀態

### 方法一：手動編輯 TASKS.json

找到對應的任務，修改 `status` 欄位：

```json
{
  "id": "T001",
  "title": "建立後端專案目錄結構",
  "status": "completed",  // 修改這裡：pending -> inProgress -> completed
  ...
}
```

### 方法二：使用腳本更新

可以使用 `update-task.cjs` 腳本來更新任務狀態：

```bash
# 查看狀態摘要
node update-task.cjs summary

# 更新任務狀態
node update-task.cjs T001 completed
node update-task.cjs T001 inProgress

# 列出所有任務
node update-task.cjs list

# 列出特定狀態的任務
node update-task.cjs list completed
node update-task.cjs list pending
```

## 任務結構說明

每個任務包含以下欄位：
- `id`: 任務唯一識別碼（如 T001）
- `category`: 任務分類
- `title`: 任務標題
- `description`: 任務描述
- `priority`: 優先級（high/medium/low）
- `status`: 狀態（pending/inProgress/completed/cancelled）
- `estimatedHours`: 預計工時
- `dependencies`: 依賴的其他任務ID列表
- `files`: 此任務會創建或修改的檔案列表

## 任務分類

任務分為以下幾類：
1. **專案初始化**: 建立專案結構和配置文件
2. **資料庫**: 設計和建立資料庫結構
3. **配置管理**: 建立配置檔案系統
4. **基礎設施**: 建立後端基礎架構
5. **資料模型**: 建立資料模型和Repository
6. **API實作**: 實作具體的API端點
7. **報表功能**: 實作報表相關功能
8. **檔案上傳**: 實作檔案上傳功能
9. **路由整合**: 整合所有路由
10. **測試與驗證**: 測試API功能
11. **文檔**: 編寫文檔

## 建議執行順序

根據任務的 `dependencies` 欄位，建議按以下順序執行：

1. **階段一：專案初始化與資料庫設計**
   - T001: 建立後端專案目錄結構
   - T002: 建立後端package.json與TypeScript配置
   - T003: 設計完整資料庫結構
   - T004: 建立資料庫初始化SQL腳本
   - T005: 建立資料庫索引與約束SQL腳本

2. **階段二：基礎設施**
   - T006: 建立資料庫配置檔案系統
   - T007: 建立資料庫連線管理模組
   - T008: 建立Express應用程式主檔案
   - T009: 建立API回應格式標準化中間件

3. **階段三：資料模型與API實作**
   - 按模組順序實作：會計科目 → 銀行 → 銀行帳戶 → 專案 → 廠商 → 客戶 → 傳票 → 支票 → 其他

4. **階段四：整合與測試**
   - T036: 整合所有API路由
   - T037: 測試所有API端點
   - T038-T040: 編寫文檔

## 查看任務狀態

可以使用以下 Node.js 腳本來查看任務狀態摘要：

```javascript
const fs = require('fs');
const tasks = JSON.parse(fs.readFileSync('TASKS.json', 'utf8'));

console.log('任務狀態摘要：');
console.log(`總數: ${tasks.statusSummary.total}`);
console.log(`待處理: ${tasks.statusSummary.pending}`);
console.log(`進行中: ${tasks.statusSummary.inProgress}`);
console.log(`已完成: ${tasks.statusSummary.completed}`);
console.log(`已取消: ${tasks.statusSummary.cancelled}`);
```

