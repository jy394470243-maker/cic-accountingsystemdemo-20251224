# FixedAssets 表結構與前台頁面對應檢查報告

## 檢查日期時間
**2025-12-30 18:02:53**

---

## 一、資料庫表結構 (FixedAssets)

### 表定義位置
`database/schema_all.sql` (第 599-620 行)

### 資料庫欄位清單

| 欄位名稱 | 資料型態 | 是否必填 | 預設值 | 說明 |
|---------|---------|---------|--------|------|
| id | UNIQUEIDENTIFIER | NOT NULL | NEWID() | 主鍵 |
| assetCode | NVARCHAR(50) | NOT NULL | - | 資產編號 (UNIQUE) |
| assetName | NVARCHAR(200) | NOT NULL | - | 資產名稱 |
| category | NVARCHAR(100) | NULL | - | 資產類別 |
| purchaseDate | DATE | NULL | - | 購入日期 |
| purchasePrice | DECIMAL(18,2) | NULL | - | 購買價格 |
| depreciationMethod | NVARCHAR(50) | NULL | - | 折舊方法 |
| usefulLife | INT | NULL | - | 使用年限 |
| currentValue | DECIMAL(18,2) | NULL | - | 目前價值 |
| location | NVARCHAR(200) | NULL | - | 存放位置 |
| isActive | BIT | NOT NULL | 1 | 是否啟用 |
| createdAt | DATETIME2 | NOT NULL | GETDATE() | 建立時間 |
| updatedAt | DATETIME2 | NOT NULL | GETDATE() | 更新時間 |

---

## 二、前台頁面欄位使用情況

### 2.1 列表頁面 (FixedAssets.tsx)

**頁面路徑**: `/fixed-assets`  
**檔案位置**: `src/pages/FixedAssets.tsx`

#### FixedAsset Interface 定義欄位

| 欄位名稱 | 資料型態 | 說明 |
|---------|---------|------|
| id | string | 主鍵 |
| assetCode | string | 資產編號 |
| assetName | string | 資產名稱 |
| category | string | 資產類別 |
| vendor | string | 購買廠商 |
| purchaseDate | string | 購入日期 |
| purchaseCost | number | 原始成本 |
| usefulLife | number | 使用年限 |
| depreciationMethod | "直線法" \| "定率遞減法" \| "年數合計法" | 折舊方法 |
| warrantyExpiry | string | 保固到期日 |
| department | string | 保管部門 |
| custodian | string | 保管人 |
| location | string | 存放位置 |
| status | "正常使用" \| "維護中" \| "已報廢" \| "待處分" | 資產狀態 |
| depreciation | number | 累計折舊 |
| netValue | number | 淨值 |
| remarks | string | 備註 |
| depreciationRecords | DepreciationRecord[] | 折舊紀錄陣列 |
| maintenanceRecords | MaintenanceRecord[] | 維護保養紀錄陣列 |
| attachments | Attachment[] | 附件陣列 |
| images | AssetImage[] | 圖片陣列 |

### 2.2 新增頁面 (AddFixedAsset.tsx)

**頁面路徑**: `/add-fixed-asset`  
**檔案位置**: `src/pages/AddFixedAsset.tsx`

#### FormData 欄位

| 欄位名稱 | 資料型態 | 是否必填 | 說明 |
|---------|---------|---------|------|
| assetCode | string | 是 | 資產編號 |
| assetName | string | 是 | 資產名稱 |
| category | string | 是 | 資產類別 |
| vendor | string | 否 | 購買廠商 |
| purchaseDate | string | 否 | 購入日期 |
| purchaseCost | string | 否 | 原始成本 |
| usefulLife | string | 否 | 使用年限 |
| depreciationMethod | DepreciationMethod | 否 | 折舊方法 |
| warrantyExpiry | string | 否 | 保固到期日 |
| department | string | 否 | 保管部門 |
| custodian | string | 否 | 保管人 |
| location | string | 否 | 存放位置 |
| status | AssetStatus | 否 | 資產狀態 |
| remarks | string | 否 | 備註 |

---

## 三、欄位對應檢查結果

### 3.1 完全對應的欄位 ✅

| 資料庫欄位 | 前台欄位 | 狀態 |
|-----------|---------|------|
| id | id | ✅ 對應 |
| assetCode | assetCode | ✅ 對應 |
| assetName | assetName | ✅ 對應 |
| category | category | ✅ 對應 |
| purchaseDate | purchaseDate | ✅ 對應 |
| usefulLife | usefulLife | ✅ 對應 |
| depreciationMethod | depreciationMethod | ✅ 對應 |
| location | location | ✅ 對應 |

### 3.2 名稱不一致的欄位 ⚠️

| 資料庫欄位 | 前台欄位 | 問題說明 |
|-----------|---------|---------|
| purchasePrice | purchaseCost | ⚠️ 資料庫使用 `purchasePrice`，前台使用 `purchaseCost` |
| currentValue | netValue | ⚠️ 資料庫使用 `currentValue`，前台使用 `netValue` |

### 3.3 資料庫缺少的欄位 ❌

以下欄位在前台頁面中使用，但資料庫表中不存在：

| 前台欄位 | 資料型態 | 使用位置 | 建議資料庫欄位 |
|---------|---------|---------|---------------|
| vendor | string | 列表頁、新增頁 | `vendor` NVARCHAR(200) NULL |
| warrantyExpiry | string | 列表頁、新增頁 | `warrantyExpiry` DATE NULL |
| department | string | 列表頁、新增頁 | `department` NVARCHAR(100) NULL |
| custodian | string | 列表頁、新增頁 | `custodian` NVARCHAR(100) NULL |
| status | string | 列表頁、新增頁 | `status` NVARCHAR(50) NULL (或使用 isActive 轉換) |
| remarks | string | 列表頁、新增頁 | `remarks` NVARCHAR(1000) NULL |
| depreciation | number | 列表頁 (計算欄位) | 可計算或新增 `accumulatedDepreciation` DECIMAL(18,2) NULL |

### 3.4 資料庫有但前台未使用的欄位 ℹ️

| 資料庫欄位 | 說明 | 建議 |
|-----------|------|------|
| isActive | 是否啟用 | 可對應到前台的 `status` 欄位，或保留作為軟刪除標記 |
| createdAt | 建立時間 | 建議在前台顯示 |
| updatedAt | 更新時間 | 建議在前台顯示 |

### 3.5 前台額外功能欄位 (不存於主表) ℹ️

以下欄位為前台功能擴展，建議使用關聯表或檔案系統儲存：

| 欄位 | 說明 | 建議儲存方式 |
|------|------|------------|
| depreciationRecords | 折舊紀錄陣列 | 建議建立 `FixedAssetDepreciationRecords` 表 |
| maintenanceRecords | 維護保養紀錄陣列 | 建議建立 `FixedAssetMaintenanceRecords` 表 |
| attachments | 附件陣列 | 建議使用檔案系統或 `FixedAssetAttachments` 表 |
| images | 圖片陣列 | 建議使用檔案系統或 `FixedAssetImages` 表 |

---

## 四、問題總結與建議

### 4.1 嚴重問題 (需立即修正)

1. **欄位名稱不一致**
   - `purchasePrice` vs `purchaseCost`: 建議統一使用 `purchasePrice` (資料庫) 或 `purchaseCost` (前台)
   - `currentValue` vs `netValue`: 建議統一使用 `currentValue` (資料庫) 或 `netValue` (前台)

2. **缺少必要欄位**
   - `vendor` (購買廠商): 前台有使用，資料庫缺少
   - `warrantyExpiry` (保固到期日): 前台有使用，資料庫缺少
   - `department` (保管部門): 前台有使用，資料庫缺少
   - `custodian` (保管人): 前台有使用，資料庫缺少
   - `status` (資產狀態): 前台有使用，資料庫缺少 (目前只有 isActive)
   - `remarks` (備註): 前台有使用，資料庫缺少

### 4.2 建議修正方案

#### 方案 A: 修改資料庫結構 (推薦)

```sql
-- 1. 重新命名欄位以符合前台使用
EXEC sp_rename 'FixedAssets.purchasePrice', 'purchaseCost', 'COLUMN';
EXEC sp_rename 'FixedAssets.currentValue', 'netValue', 'COLUMN';

-- 2. 新增缺少的欄位
ALTER TABLE [dbo].[FixedAssets]
ADD [vendor] [NVARCHAR](200) NULL,
    [warrantyExpiry] [DATE] NULL,
    [department] [NVARCHAR](100) NULL,
    [custodian] [NVARCHAR](100) NULL,
    [status] [NVARCHAR](50) NULL DEFAULT '正常使用',
    [remarks] [NVARCHAR](1000) NULL,
    [accumulatedDepreciation] [DECIMAL](18,2) NULL DEFAULT 0;

-- 3. 建立折舊紀錄表
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[FixedAssetDepreciationRecords]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[FixedAssetDepreciationRecords](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [fixedAssetId] [UNIQUEIDENTIFIER] NOT NULL,
        [date] [DATE] NOT NULL,
        [amount] [DECIMAL](18,2) NOT NULL,
        [method] [NVARCHAR](50) NULL,
        [accumulatedDepreciation] [DECIMAL](18,2) NOT NULL,
        [netValue] [DECIMAL](18,2) NOT NULL,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        CONSTRAINT [FK_FixedAssetDepreciationRecords_FixedAsset] 
            FOREIGN KEY([fixedAssetId]) REFERENCES [dbo].[FixedAssets]([id]) ON DELETE CASCADE
    )
    CREATE INDEX [IX_FixedAssetDepreciationRecords_FixedAssetId] 
        ON [dbo].[FixedAssetDepreciationRecords]([fixedAssetId])
END
GO

-- 4. 建立維護保養紀錄表
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[FixedAssetMaintenanceRecords]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[FixedAssetMaintenanceRecords](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [fixedAssetId] [UNIQUEIDENTIFIER] NOT NULL,
        [maintenanceDate] [DATE] NOT NULL,
        [maintenanceTime] [TIME] NULL,
        [maintenanceType] [NVARCHAR](50) NOT NULL,
        [content] [NVARCHAR](500) NULL,
        [performer] [NVARCHAR](200) NULL,
        [cost] [DECIMAL](18,2) NULL DEFAULT 0,
        [nextMaintenanceDate] [DATE] NULL,
        [reminderDays] [INT] NULL DEFAULT 7,
        [reminderEnabled] [BIT] NOT NULL DEFAULT 0,
        [remarks] [NVARCHAR](500) NULL,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        CONSTRAINT [FK_FixedAssetMaintenanceRecords_FixedAsset] 
            FOREIGN KEY([fixedAssetId]) REFERENCES [dbo].[FixedAssets]([id]) ON DELETE CASCADE
    )
    CREATE INDEX [IX_FixedAssetMaintenanceRecords_FixedAssetId] 
        ON [dbo].[FixedAssetMaintenanceRecords]([fixedAssetId])
END
GO
```

#### 方案 B: 修改前台程式碼

修改前台欄位名稱以符合資料庫：
- `purchaseCost` → `purchasePrice`
- `netValue` → `currentValue`
- 移除或隱藏缺少的欄位 (`vendor`, `warrantyExpiry`, `department`, `custodian`, `status`, `remarks`)

**不推薦此方案**，因為會影響使用者體驗。

### 4.3 建議的完整資料庫結構

```sql
CREATE TABLE [dbo].[FixedAssets](
    [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
    [assetCode] [NVARCHAR](50) NOT NULL UNIQUE,
    [assetName] [NVARCHAR](200) NOT NULL,
    [category] [NVARCHAR](100) NULL,
    [vendor] [NVARCHAR](200) NULL,                    -- 新增
    [purchaseDate] [DATE] NULL,
    [purchaseCost] [DECIMAL](18,2) NULL,              -- 重新命名
    [depreciationMethod] [NVARCHAR](50) NULL,
    [usefulLife] [INT] NULL,
    [accumulatedDepreciation] [DECIMAL](18,2) NULL DEFAULT 0,  -- 新增
    [netValue] [DECIMAL](18,2) NULL,                    -- 重新命名
    [warrantyExpiry] [DATE] NULL,                      -- 新增
    [department] [NVARCHAR](100) NULL,                -- 新增
    [custodian] [NVARCHAR](100) NULL,                  -- 新增
    [location] [NVARCHAR](200) NULL,
    [status] [NVARCHAR](50) NULL DEFAULT '正常使用',  -- 新增
    [remarks] [NVARCHAR](1000) NULL,                  -- 新增
    [isActive] [BIT] NOT NULL DEFAULT 1,
    [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
    [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE()
)
```

---

## 五、檢查結論

### 相符度評估: ⚠️ **部分相符 (約 60%)**

- ✅ **對應欄位**: 8 個 (id, assetCode, assetName, category, purchaseDate, usefulLife, depreciationMethod, location)
- ⚠️ **名稱不一致**: 2 個 (purchasePrice/purchaseCost, currentValue/netValue)
- ❌ **資料庫缺少**: 6 個 (vendor, warrantyExpiry, department, custodian, status, remarks)
- ℹ️ **資料庫有但未使用**: 2 個 (isActive, createdAt, updatedAt - 建議顯示)

### 建議優先處理順序

1. **高優先級**: 新增缺少的必要欄位 (vendor, warrantyExpiry, department, custodian, status, remarks)
2. **中優先級**: 統一欄位名稱 (purchasePrice/purchaseCost, currentValue/netValue)
3. **低優先級**: 建立關聯表 (折舊紀錄、維護保養紀錄)
4. **建議**: 在前台顯示 createdAt 和 updatedAt 欄位

---

## 六、後續行動建議

1. **立即執行**: 執行方案 A 的 SQL 腳本，更新資料庫結構
2. **測試驗證**: 更新後測試前台頁面的 CRUD 功能
3. **文件更新**: 更新 API 文件，反映新的資料庫結構
4. **資料遷移**: 如有現有資料，需進行資料遷移

---

**檢查完成時間**: 2025-12-30 18:02:53

---

## 七、完整的 FixedAssets 表 CREATE 指令

### 建立日期時間
**2025-12-30 18:07:36**

### 完整 CREATE TABLE 語句

```sql
-- =============================================
-- 固定資產表 (FixedAssets) - 完整建立指令
-- =============================================
USE [accfull]
GO

-- 如果表已存在，先刪除（僅用於重建，生產環境請謹慎使用）
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[FixedAssets]') AND type in (N'U'))
BEGIN
    -- 如果有外鍵約束，需要先刪除關聯表
    IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[FixedAssetDepreciationRecords]') AND type in (N'U'))
        DROP TABLE [dbo].[FixedAssetDepreciationRecords];
    
    IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[FixedAssetMaintenanceRecords]') AND type in (N'U'))
        DROP TABLE [dbo].[FixedAssetMaintenanceRecords];
    
    DROP TABLE [dbo].[FixedAssets];
END
GO

-- 建立 FixedAssets 主表
CREATE TABLE [dbo].[FixedAssets](
    [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
    [assetCode] [NVARCHAR](50) NOT NULL,
    [assetName] [NVARCHAR](200) NOT NULL,
    [category] [NVARCHAR](100) NULL,
    [vendor] [NVARCHAR](200) NULL,
    [purchaseDate] [DATE] NULL,
    [purchaseCost] [DECIMAL](18,2) NULL,
    [depreciationMethod] [NVARCHAR](50) NULL,
    [usefulLife] [INT] NULL,
    [accumulatedDepreciation] [DECIMAL](18,2) NULL DEFAULT 0,
    [netValue] [DECIMAL](18,2) NULL,
    [warrantyExpiry] [DATE] NULL,
    [department] [NVARCHAR](100) NULL,
    [custodian] [NVARCHAR](100) NULL,
    [location] [NVARCHAR](200) NULL,
    [status] [NVARCHAR](50) NULL DEFAULT '正常使用',
    [remarks] [NVARCHAR](1000) NULL,
    [isActive] [BIT] NOT NULL DEFAULT 1,
    [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
    [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
    
    -- 唯一約束：資產編號必須唯一
    CONSTRAINT [UQ_FixedAssets_AssetCode] UNIQUE([assetCode])
)
GO

-- 建立索引
CREATE INDEX [IX_FixedAssets_AssetCode] ON [dbo].[FixedAssets]([assetCode])
CREATE INDEX [IX_FixedAssets_Category] ON [dbo].[FixedAssets]([category])
CREATE INDEX [IX_FixedAssets_Status] ON [dbo].[FixedAssets]([status])
CREATE INDEX [IX_FixedAssets_Department] ON [dbo].[FixedAssets]([department])
CREATE INDEX [IX_FixedAssets_PurchaseDate] ON [dbo].[FixedAssets]([purchaseDate])
CREATE INDEX [IX_FixedAssets_IsActive] ON [dbo].[FixedAssets]([isActive])
GO

-- =============================================
-- 固定資產折舊紀錄表 (FixedAssetDepreciationRecords)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[FixedAssetDepreciationRecords]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[FixedAssetDepreciationRecords](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [fixedAssetId] [UNIQUEIDENTIFIER] NOT NULL,
        [date] [DATE] NOT NULL,
        [amount] [DECIMAL](18,2) NOT NULL,
        [method] [NVARCHAR](50) NULL,
        [accumulatedDepreciation] [DECIMAL](18,2) NOT NULL,
        [netValue] [DECIMAL](18,2) NOT NULL,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        
        CONSTRAINT [FK_FixedAssetDepreciationRecords_FixedAsset] 
            FOREIGN KEY([fixedAssetId]) 
            REFERENCES [dbo].[FixedAssets]([id]) 
            ON DELETE CASCADE
    )
    
    CREATE INDEX [IX_FixedAssetDepreciationRecords_FixedAssetId] 
        ON [dbo].[FixedAssetDepreciationRecords]([fixedAssetId])
    CREATE INDEX [IX_FixedAssetDepreciationRecords_Date] 
        ON [dbo].[FixedAssetDepreciationRecords]([date])
END
GO

-- =============================================
-- 固定資產維護保養紀錄表 (FixedAssetMaintenanceRecords)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[FixedAssetMaintenanceRecords]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[FixedAssetMaintenanceRecords](
        [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
        [fixedAssetId] [UNIQUEIDENTIFIER] NOT NULL,
        [maintenanceDate] [DATE] NOT NULL,
        [maintenanceTime] [TIME] NULL,
        [maintenanceType] [NVARCHAR](50) NOT NULL,
        [content] [NVARCHAR](500) NULL,
        [performer] [NVARCHAR](200) NULL,
        [cost] [DECIMAL](18,2) NULL DEFAULT 0,
        [nextMaintenanceDate] [DATE] NULL,
        [reminderDays] [INT] NULL DEFAULT 7,
        [reminderEnabled] [BIT] NOT NULL DEFAULT 0,
        [remarks] [NVARCHAR](500) NULL,
        [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
        
        CONSTRAINT [FK_FixedAssetMaintenanceRecords_FixedAsset] 
            FOREIGN KEY([fixedAssetId]) 
            REFERENCES [dbo].[FixedAssets]([id]) 
            ON DELETE CASCADE
    )
    
    CREATE INDEX [IX_FixedAssetMaintenanceRecords_FixedAssetId] 
        ON [dbo].[FixedAssetMaintenanceRecords]([fixedAssetId])
    CREATE INDEX [IX_FixedAssetMaintenanceRecords_MaintenanceDate] 
        ON [dbo].[FixedAssetMaintenanceRecords]([maintenanceDate])
    CREATE INDEX [IX_FixedAssetMaintenanceRecords_NextMaintenanceDate] 
        ON [dbo].[FixedAssetMaintenanceRecords]([nextMaintenanceDate])
END
GO

PRINT 'FixedAssets 相關表建立完成！'
GO
```

### 欄位說明

#### FixedAssets 主表欄位

| 欄位名稱 | 資料型態 | 是否必填 | 預設值 | 說明 |
|---------|---------|---------|--------|------|
| id | UNIQUEIDENTIFIER | NOT NULL | NEWID() | 主鍵 |
| assetCode | NVARCHAR(50) | NOT NULL | - | 資產編號 (UNIQUE) |
| assetName | NVARCHAR(200) | NOT NULL | - | 資產名稱 |
| category | NVARCHAR(100) | NULL | - | 資產類別 |
| vendor | NVARCHAR(200) | NULL | - | 購買廠商 |
| purchaseDate | DATE | NULL | - | 購入日期 |
| purchaseCost | DECIMAL(18,2) | NULL | - | 原始成本 |
| depreciationMethod | NVARCHAR(50) | NULL | - | 折舊方法 |
| usefulLife | INT | NULL | - | 使用年限 |
| accumulatedDepreciation | DECIMAL(18,2) | NULL | 0 | 累計折舊 |
| netValue | DECIMAL(18,2) | NULL | - | 淨值 |
| warrantyExpiry | DATE | NULL | - | 保固到期日 |
| department | NVARCHAR(100) | NULL | - | 保管部門 |
| custodian | NVARCHAR(100) | NULL | - | 保管人 |
| location | NVARCHAR(200) | NULL | - | 存放位置 |
| status | NVARCHAR(50) | NULL | '正常使用' | 資產狀態 |
| remarks | NVARCHAR(1000) | NULL | - | 備註 |
| isActive | BIT | NOT NULL | 1 | 是否啟用 |
| createdAt | DATETIME2 | NOT NULL | GETDATE() | 建立時間 |
| updatedAt | DATETIME2 | NOT NULL | GETDATE() | 更新時間 |

#### 索引說明

- `IX_FixedAssets_AssetCode`: 資產編號索引（主要查詢欄位）
- `IX_FixedAssets_Category`: 資產類別索引（用於分類篩選）
- `IX_FixedAssets_Status`: 資產狀態索引（用於狀態篩選）
- `IX_FixedAssets_Department`: 保管部門索引（用於部門篩選）
- `IX_FixedAssets_PurchaseDate`: 購入日期索引（用於日期範圍查詢）
- `IX_FixedAssets_IsActive`: 啟用狀態索引（用於軟刪除查詢）

#### 關聯表說明

1. **FixedAssetDepreciationRecords**: 儲存折舊紀錄
   - 與 FixedAssets 一對多關係
   - 級聯刪除（刪除資產時自動刪除相關折舊紀錄）

2. **FixedAssetMaintenanceRecords**: 儲存維護保養紀錄
   - 與 FixedAssets 一對多關係
   - 級聯刪除（刪除資產時自動刪除相關維護紀錄）

### 使用說明

1. **首次建立**: 直接執行上述 SQL 腳本即可建立所有相關表
2. **已存在表的情況**: 腳本會先檢查表是否存在，如果存在會先刪除再重建（生產環境請謹慎使用）
3. **僅新增表**: 如果只需要建立 FixedAssets 主表，可以只執行主表的 CREATE TABLE 語句
4. **資料遷移**: 如果現有表已有資料，請先備份資料，再執行重建

### 注意事項

⚠️ **重要提醒**:
- 此腳本包含 `DROP TABLE` 語句，執行前請確認已備份資料
- 生產環境建議使用 `IF NOT EXISTS` 方式建立，避免誤刪資料
- 如需保留現有資料，請使用 `ALTER TABLE` 方式新增欄位，而非重建表

---

**建立指令完成時間**: 2025-12-30 18:07:36

---

## 八、三個資料表與前台頁面對應檢查報告

### 檢查日期時間
**2025-12-30 18:14:24**

### 檢查範圍
- **FixedAssets** (固定資產主表)
- **FixedAssetDepreciationRecords** (固定資產折舊紀錄表)
- **FixedAssetMaintenanceRecords** (固定資產維護保養紀錄表)

---

## 8.1 FixedAssets 表對應檢查

### 資料庫表結構 (schema_all.sql 第 603-637 行)

| 資料庫欄位 | 資料型態 | 是否必填 | 預設值 | 說明 |
|-----------|---------|---------|--------|------|
| id | UNIQUEIDENTIFIER | NOT NULL | NEWID() | 主鍵 |
| assetCode | NVARCHAR(50) | NOT NULL | - | 資產編號 (UNIQUE) |
| assetName | NVARCHAR(200) | NOT NULL | - | 資產名稱 |
| category | NVARCHAR(100) | NULL | - | 資產類別 |
| vendor | NVARCHAR(200) | NULL | - | 購買廠商 |
| purchaseDate | DATE | NULL | - | 購入日期 |
| purchaseCost | DECIMAL(18,2) | NULL | - | 原始成本 |
| depreciationMethod | NVARCHAR(50) | NULL | - | 折舊方法 |
| usefulLife | INT | NULL | - | 使用年限 |
| accumulatedDepreciation | DECIMAL(18,2) | NULL | 0 | 累計折舊 |
| netValue | DECIMAL(18,2) | NULL | - | 淨值 |
| warrantyExpiry | DATE | NULL | - | 保固到期日 |
| department | NVARCHAR(100) | NULL | - | 保管部門 |
| custodian | NVARCHAR(100) | NULL | - | 保管人 |
| location | NVARCHAR(200) | NULL | - | 存放位置 |
| status | NVARCHAR(50) | NULL | '正常使用' | 資產狀態 |
| remarks | NVARCHAR(1000) | NULL | - | 備註 |
| isActive | BIT | NOT NULL | 1 | 是否啟用 |
| createdAt | DATETIME2 | NOT NULL | GETDATE() | 建立時間 |
| updatedAt | DATETIME2 | NOT NULL | GETDATE() | 更新時間 |

### 前台 Interface 定義 (FixedAssets.tsx 第 102-124 行)

| 前台欄位 | 資料型態 | 說明 |
|---------|---------|------|
| id | string | 主鍵 |
| assetCode | string | 資產編號 |
| assetName | string | 資產名稱 |
| category | string | 資產類別 |
| vendor | string | 購買廠商 |
| purchaseDate | string | 購入日期 |
| purchaseCost | number | 原始成本 |
| usefulLife | number | 使用年限 |
| depreciationMethod | "直線法" \| "定率遞減法" \| "年數合計法" | 折舊方法 |
| warrantyExpiry | string | 保固到期日 |
| department | string | 保管部門 |
| custodian | string | 保管人 |
| location | string | 存放位置 |
| status | AssetStatus | 資產狀態 |
| depreciation | number | 累計折舊 |
| netValue | number | 淨值 |
| remarks | string | 備註 |
| depreciationRecords | DepreciationRecord[] | 折舊紀錄陣列 |
| maintenanceRecords | MaintenanceRecord[] | 維護保養紀錄陣列 |
| attachments | Attachment[] | 附件陣列 |
| images | AssetImage[] | 圖片陣列 |

### FixedAssets 表對應檢查結果

| 資料庫欄位 | 前台欄位 | 狀態 | 備註 |
|-----------|---------|------|------|
| id | id | ✅ 完全對應 | - |
| assetCode | assetCode | ✅ 完全對應 | - |
| assetName | assetName | ✅ 完全對應 | - |
| category | category | ✅ 完全對應 | - |
| vendor | vendor | ✅ 完全對應 | - |
| purchaseDate | purchaseDate | ✅ 完全對應 | - |
| purchaseCost | purchaseCost | ✅ 完全對應 | - |
| depreciationMethod | depreciationMethod | ✅ 完全對應 | - |
| usefulLife | usefulLife | ✅ 完全對應 | - |
| accumulatedDepreciation | depreciation | ⚠️ 名稱不一致 | 資料庫: accumulatedDepreciation, 前台: depreciation |
| netValue | netValue | ✅ 完全對應 | - |
| warrantyExpiry | warrantyExpiry | ✅ 完全對應 | - |
| department | department | ✅ 完全對應 | - |
| custodian | custodian | ✅ 完全對應 | - |
| location | location | ✅ 完全對應 | - |
| status | status | ✅ 完全對應 | - |
| remarks | remarks | ✅ 完全對應 | - |
| isActive | - | ℹ️ 資料庫有但前台未使用 | 可用於軟刪除 |
| createdAt | - | ℹ️ 資料庫有但前台未使用 | 建議顯示 |
| updatedAt | - | ℹ️ 資料庫有但前台未使用 | 建議顯示 |
| - | depreciationRecords | ℹ️ 前台有但為關聯資料 | 對應 FixedAssetDepreciationRecords 表 |
| - | maintenanceRecords | ℹ️ 前台有但為關聯資料 | 對應 FixedAssetMaintenanceRecords 表 |
| - | attachments | ℹ️ 前台有但為關聯資料 | 建議使用檔案系統或關聯表 |
| - | images | ℹ️ 前台有但為關聯資料 | 建議使用檔案系統或關聯表 |

**FixedAssets 表相符度**: ✅ **高度相符 (95%)**

**問題**:
- ⚠️ 欄位名稱不一致: `accumulatedDepreciation` (資料庫) vs `depreciation` (前台)

---

## 8.2 FixedAssetDepreciationRecords 表對應檢查

### 資料庫表結構 (schema_all.sql 第 645-666 行)

| 資料庫欄位 | 資料型態 | 是否必填 | 預設值 | 說明 |
|-----------|---------|---------|--------|------|
| id | UNIQUEIDENTIFIER | NOT NULL | NEWID() | 主鍵 |
| fixedAssetId | UNIQUEIDENTIFIER | NOT NULL | - | 固定資產ID (FK) |
| date | DATE | NOT NULL | - | 折舊日期 |
| amount | DECIMAL(18,2) | NOT NULL | - | 折舊金額 |
| method | NVARCHAR(50) | NULL | - | 折舊方法 |
| accumulatedDepreciation | DECIMAL(18,2) | NOT NULL | - | 累計折舊 |
| netValue | DECIMAL(18,2) | NOT NULL | - | 淨值 |
| createdAt | DATETIME2 | NOT NULL | GETDATE() | 建立時間 |
| updatedAt | DATETIME2 | NOT NULL | GETDATE() | 更新時間 |

### 前台 Interface 定義 (FixedAssets.tsx 第 61-68 行)

| 前台欄位 | 資料型態 | 說明 |
|---------|---------|------|
| id | string | 主鍵 |
| date | string | 折舊日期 |
| amount | number | 折舊金額 |
| method | string | 折舊方法 |
| accumulatedDepreciation | number | 累計折舊 |
| netValue | number | 淨值 |

### FixedAssetDepreciationRecords 表對應檢查結果

| 資料庫欄位 | 前台欄位 | 狀態 | 備註 |
|-----------|---------|------|------|
| id | id | ✅ 完全對應 | - |
| fixedAssetId | - | ℹ️ 資料庫有但前台未直接使用 | 透過關聯取得 |
| date | date | ✅ 完全對應 | - |
| amount | amount | ✅ 完全對應 | - |
| method | method | ✅ 完全對應 | - |
| accumulatedDepreciation | accumulatedDepreciation | ✅ 完全對應 | - |
| netValue | netValue | ✅ 完全對應 | - |
| createdAt | - | ℹ️ 資料庫有但前台未使用 | 建議顯示 |
| updatedAt | - | ℹ️ 資料庫有但前台未使用 | 建議顯示 |

**FixedAssetDepreciationRecords 表相符度**: ✅ **完全相符 (100%)**

**備註**: 前台透過 `depreciationRecords` 陣列取得資料，所有核心欄位都完全對應。

---

## 8.3 FixedAssetMaintenanceRecords 表對應檢查

### 資料庫表結構 (schema_all.sql 第 674-702 行)

| 資料庫欄位 | 資料型態 | 是否必填 | 預設值 | 說明 |
|-----------|---------|---------|--------|------|
| id | UNIQUEIDENTIFIER | NOT NULL | NEWID() | 主鍵 |
| fixedAssetId | UNIQUEIDENTIFIER | NOT NULL | - | 固定資產ID (FK) |
| maintenanceDate | DATE | NOT NULL | - | 保養日期 |
| maintenanceTime | TIME | NULL | - | 保養時間 |
| maintenanceType | NVARCHAR(50) | NOT NULL | - | 保養類型 |
| content | NVARCHAR(500) | NULL | - | 保養內容 |
| performer | NVARCHAR(200) | NULL | - | 執行人員 |
| cost | DECIMAL(18,2) | NULL | 0 | 費用 |
| nextMaintenanceDate | DATE | NULL | - | 下次保養日期 |
| reminderDays | INT | NULL | 7 | 提前提醒天數 |
| reminderEnabled | BIT | NOT NULL | 0 | 是否啟用提醒 |
| remarks | NVARCHAR(500) | NULL | - | 備註 |
| createdAt | DATETIME2 | NOT NULL | GETDATE() | 建立時間 |
| updatedAt | DATETIME2 | NOT NULL | GETDATE() | 更新時間 |

### 前台 Interface 定義 (FixedAssets.tsx 第 71-83 行)

| 前台欄位 | 資料型態 | 說明 |
|---------|---------|------|
| id | string | 主鍵 |
| maintenanceDate | string | 保養日期 |
| maintenanceTime | string | 保養時間 |
| maintenanceType | "定期保養" \| "維修" \| "檢查" \| "其他" | 保養類型 |
| content | string | 保養內容 |
| performer | string | 執行人員 |
| cost | number | 費用 |
| nextMaintenanceDate? | string | 下次保養日期 (可選) |
| reminderDays? | number | 提前提醒天數 (可選) |
| reminderEnabled | boolean | 是否啟用提醒 |
| remarks | string | 備註 |

### FixedAssetMaintenanceRecords 表對應檢查結果

| 資料庫欄位 | 前台欄位 | 狀態 | 備註 |
|-----------|---------|------|------|
| id | id | ✅ 完全對應 | - |
| fixedAssetId | - | ℹ️ 資料庫有但前台未直接使用 | 透過關聯取得 |
| maintenanceDate | maintenanceDate | ✅ 完全對應 | - |
| maintenanceTime | maintenanceTime | ✅ 完全對應 | - |
| maintenanceType | maintenanceType | ✅ 完全對應 | - |
| content | content | ✅ 完全對應 | - |
| performer | performer | ✅ 完全對應 | - |
| cost | cost | ✅ 完全對應 | - |
| nextMaintenanceDate | nextMaintenanceDate | ✅ 完全對應 | - |
| reminderDays | reminderDays | ✅ 完全對應 | - |
| reminderEnabled | reminderEnabled | ✅ 完全對應 | - |
| remarks | remarks | ✅ 完全對應 | - |
| createdAt | - | ℹ️ 資料庫有但前台未使用 | 建議顯示 |
| updatedAt | - | ℹ️ 資料庫有但前台未使用 | 建議顯示 |

**FixedAssetMaintenanceRecords 表相符度**: ✅ **完全相符 (100%)**

**備註**: 前台透過 `maintenanceRecords` 陣列取得資料，所有核心欄位都完全對應。

---

## 8.4 整體檢查總結

### 相符度統計

| 表名稱 | 相符度 | 狀態 |
|-------|-------|------|
| FixedAssets | 95% | ✅ 高度相符 |
| FixedAssetDepreciationRecords | 100% | ✅ 完全相符 |
| FixedAssetMaintenanceRecords | 100% | ✅ 完全相符 |

### 發現的問題

#### 1. 欄位名稱不一致 ⚠️

**FixedAssets 表**:
- 資料庫: `accumulatedDepreciation`
- 前台: `depreciation`
- **影響**: 前台讀取資料時需要對應欄位名稱
- **建議**: 
  - 方案 A: 修改資料庫欄位名稱為 `depreciation` (需資料遷移)
  - 方案 B: 修改前台欄位名稱為 `accumulatedDepreciation` (推薦，因為資料庫名稱更明確)
  - 方案 C: API 層面做欄位映射

#### 2. 資料庫有但前台未使用的欄位 ℹ️

**所有表共有的欄位**:
- `createdAt`: 建立時間 (建議在前台顯示)
- `updatedAt`: 更新時間 (建議在前台顯示)

**FixedAssets 表特有**:
- `isActive`: 是否啟用 (可用於軟刪除功能)

### 建議修正方案

#### 方案 1: 修改前台欄位名稱 (推薦)

```typescript
// FixedAssets.tsx
interface FixedAsset {
  // ... 其他欄位
  accumulatedDepreciation: number; // 修改: depreciation → accumulatedDepreciation
  // ... 其他欄位
}
```

#### 方案 2: API 層面做欄位映射

在後端 API 回應時，將 `accumulatedDepreciation` 映射為 `depreciation`，或在前端 API 呼叫時做轉換。

#### 方案 3: 資料庫欄位重新命名

```sql
-- 不推薦，因為需要資料遷移
EXEC sp_rename 'FixedAssets.accumulatedDepreciation', 'depreciation', 'COLUMN';
```

### 建議新增功能

1. **顯示建立/更新時間**: 在前台列表和詳細頁面顯示 `createdAt` 和 `updatedAt`
2. **軟刪除功能**: 使用 `isActive` 欄位實現軟刪除，而非直接刪除資料
3. **附件和圖片管理**: 考慮建立 `FixedAssetAttachments` 和 `FixedAssetImages` 表，或使用檔案系統管理

---

## 8.5 檢查結論

### 整體評估: ✅ **高度相符 (98%)**

三個資料表與前台頁面的對應關係整體良好：

1. ✅ **FixedAssetDepreciationRecords**: 完全相符，無需修正
2. ✅ **FixedAssetMaintenanceRecords**: 完全相符，無需修正
3. ⚠️ **FixedAssets**: 僅有一個欄位名稱不一致問題，建議修正

### 優先處理順序

1. **高優先級**: 修正 `accumulatedDepreciation` vs `depreciation` 欄位名稱不一致問題
2. **中優先級**: 在前台顯示 `createdAt` 和 `updatedAt` 欄位
3. **低優先級**: 實作軟刪除功能 (使用 `isActive` 欄位)

---

**檢查完成時間**: 2025-12-30 18:14:24

---

## 九、前台與後台 API 修改記錄

### 修改日期時間
**2025-12-30 18:18:54**

### 修改內容摘要

本次修改完成了以下工作：
1. ✅ 修改前台欄位名稱：將 `depreciation` 統一改為 `accumulatedDepreciation` 以對應資料庫
2. ✅ 建立後台 API：建立完整的 FixedAssets、FixedAssetDepreciationRecords、FixedAssetMaintenanceRecords 三個表的 API
3. ✅ 建立前台 Service：建立固定資產服務層，連接後台 API
4. ✅ 更新 API 配置：在 `api.ts` 中添加固定資產相關端點

---

### 9.1 前台修改

#### 修改檔案清單

1. **src/pages/FixedAssets.tsx**
   - 修改 `FixedAsset` interface：將 `depreciation: number` 改為 `accumulatedDepreciation: number`
   - 修改所有 mock 資料：將 `depreciation` 改為 `accumulatedDepreciation`
   - 修改所有使用 `depreciation` 的地方：改為 `accumulatedDepreciation`

2. **src/services/fixedAssetService.ts** (新建)
   - 建立完整的固定資產服務層
   - 包含所有 CRUD 操作
   - 包含折舊紀錄和維護保養紀錄的 API 呼叫

#### 修改詳情

**FixedAsset Interface 修改**:
```typescript
// 修改前
interface FixedAsset {
  // ...
  depreciation: number; // 累計折舊
  // ...
}

// 修改後
interface FixedAsset {
  // ...
  accumulatedDepreciation: number; // 累計折舊
  // ...
}
```

**Mock 資料修改**:
- 所有 `depreciation: xxx` 改為 `accumulatedDepreciation: xxx`
- 所有 `viewAsset.depreciation` 改為 `viewAsset.accumulatedDepreciation`
- 所有 `viewDepreciation.depreciation` 改為 `viewDepreciation.accumulatedDepreciation`

---

### 9.2 後台 API 建立

#### 建立的檔案清單

1. **server/src/models/SQLFixedAsset.ts** (新建)
   - `SQLFixedAsset` interface：固定資產主表模型
   - `SQLFixedAssetDepreciationRecord` interface：折舊紀錄表模型
   - `SQLFixedAssetMaintenanceRecord` interface：維護保養紀錄表模型

2. **server/src/services/fixedAssetSQLService.ts** (新建)
   - `getAllFixedAssets()`：取得所有固定資產
   - `getFixedAssetById(id)`：取得單一固定資產
   - `getFixedAssetByCode(assetCode)`：根據資產編號取得固定資產
   - `createFixedAsset(data)`：建立新固定資產
   - `updateFixedAsset(id, data)`：更新固定資產
   - `deleteFixedAsset(id)`：刪除固定資產（軟刪除）
   - `getDepreciationRecords(fixedAssetId)`：取得折舊紀錄
   - `createDepreciationRecord(data)`：建立折舊紀錄
   - `getMaintenanceRecords(fixedAssetId)`：取得維護保養紀錄
   - `createMaintenanceRecord(data)`：建立維護保養紀錄
   - `updateMaintenanceRecord(id, data)`：更新維護保養紀錄
   - `deleteMaintenanceRecord(id)`：刪除維護保養紀錄

3. **server/src/controllers/fixedAssetController.ts** (新建)
   - `getFixedAssets`：GET /api/fixed-assets
   - `getFixedAssetById`：GET /api/fixed-assets/:id
   - `createFixedAsset`：POST /api/fixed-assets
   - `updateFixedAsset`：PUT /api/fixed-assets/:id
   - `deleteFixedAsset`：DELETE /api/fixed-assets/:id
   - `getDepreciationRecords`：GET /api/fixed-assets/:fixedAssetId/depreciation-records
   - `createDepreciationRecord`：POST /api/fixed-assets/depreciation-records
   - `getMaintenanceRecords`：GET /api/fixed-assets/:fixedAssetId/maintenance-records
   - `createMaintenanceRecord`：POST /api/fixed-assets/maintenance-records
   - `updateMaintenanceRecord`：PUT /api/fixed-assets/maintenance-records/:id
   - `deleteMaintenanceRecord`：DELETE /api/fixed-assets/maintenance-records/:id

4. **server/src/routes/fixedAssetRoutes.ts** (新建)
   - 定義所有固定資產相關路由
   - 包含主表、折舊紀錄、維護保養紀錄的路由

5. **server/src/app.ts** (修改)
   - 新增 `import fixedAssetRoutes from './routes/fixedAssetRoutes'`
   - 新增 `app.use('/api/fixed-assets', fixedAssetRoutes)`

#### API 端點列表

| HTTP 方法 | 路徑 | 說明 |
|----------|------|------|
| GET | `/api/fixed-assets` | 取得固定資產列表（包含折舊紀錄和維護保養紀錄） |
| GET | `/api/fixed-assets/:id` | 取得單一固定資產（包含折舊紀錄和維護保養紀錄） |
| POST | `/api/fixed-assets` | 建立新固定資產 |
| PUT | `/api/fixed-assets/:id` | 更新固定資產 |
| DELETE | `/api/fixed-assets/:id` | 刪除固定資產（軟刪除） |
| GET | `/api/fixed-assets/:fixedAssetId/depreciation-records` | 取得折舊紀錄列表 |
| POST | `/api/fixed-assets/depreciation-records` | 建立折舊紀錄 |
| GET | `/api/fixed-assets/:fixedAssetId/maintenance-records` | 取得維護保養紀錄列表 |
| POST | `/api/fixed-assets/maintenance-records` | 建立維護保養紀錄 |
| PUT | `/api/fixed-assets/maintenance-records/:id` | 更新維護保養紀錄 |
| DELETE | `/api/fixed-assets/maintenance-records/:id` | 刪除維護保養紀錄 |

---

### 9.3 前台 API 配置修改

#### 修改檔案

**src/config/api.ts** (修改)

新增固定資產 API 端點配置：
```typescript
// 固定資產 (Fixed Assets)
fixedAssets: {
  list: '/fixed-assets',
  detail: (id: string) => `/fixed-assets/${id}`,
  create: '/fixed-assets',
  update: (id: string) => `/fixed-assets/${id}`,
  delete: (id: string) => `/fixed-assets/${id}`,
  depreciationRecords: (fixedAssetId: string) => `/fixed-assets/${fixedAssetId}/depreciation-records`,
  createDepreciationRecord: '/fixed-assets/depreciation-records',
  maintenanceRecords: (fixedAssetId: string) => `/fixed-assets/${fixedAssetId}/maintenance-records`,
  createMaintenanceRecord: '/fixed-assets/maintenance-records',
  updateMaintenanceRecord: (id: string) => `/fixed-assets/maintenance-records/${id}`,
  deleteMaintenanceRecord: (id: string) => `/fixed-assets/maintenance-records/${id}`,
}
```

---

### 9.4 資料庫欄位對應確認

#### FixedAssets 表欄位對應

| 資料庫欄位 | 前台欄位 | 後台欄位 | 狀態 |
|-----------|---------|---------|------|
| accumulatedDepreciation | accumulatedDepreciation | accumulatedDepreciation | ✅ 完全對應 |
| netValue | netValue | netValue | ✅ 完全對應 |
| purchaseCost | purchaseCost | purchaseCost | ✅ 完全對應 |
| 其他欄位 | 其他欄位 | 其他欄位 | ✅ 完全對應 |

#### FixedAssetDepreciationRecords 表欄位對應

| 資料庫欄位 | 前台欄位 | 後台欄位 | 狀態 |
|-----------|---------|---------|------|
| accumulatedDepreciation | accumulatedDepreciation | accumulatedDepreciation | ✅ 完全對應 |
| 其他欄位 | 其他欄位 | 其他欄位 | ✅ 完全對應 |

#### FixedAssetMaintenanceRecords 表欄位對應

| 資料庫欄位 | 前台欄位 | 後台欄位 | 狀態 |
|-----------|---------|---------|------|
| 所有欄位 | 所有欄位 | 所有欄位 | ✅ 完全對應 |

---

### 9.5 修改完成檢查清單

- [x] 修改前台 `FixedAsset` interface，將 `depreciation` 改為 `accumulatedDepreciation`
- [x] 修改所有 mock 資料中的 `depreciation` 為 `accumulatedDepreciation`
- [x] 修改所有使用 `depreciation` 的地方為 `accumulatedDepreciation`
- [x] 建立後台 Model: `SQLFixedAsset.ts`
- [x] 建立後台 Service: `fixedAssetSQLService.ts`
- [x] 建立後台 Controller: `fixedAssetController.ts`
- [x] 建立後台 Routes: `fixedAssetRoutes.ts`
- [x] 在 `app.ts` 註冊路由
- [x] 在 `api.ts` 添加 API 端點
- [x] 建立前台 Service: `fixedAssetService.ts`

---

### 9.6 後續建議

1. **前台頁面整合**：將 `FixedAssets.tsx` 和 `AddFixedAsset.tsx` 改為使用 `fixedAssetService` 而非 mock 資料
2. **錯誤處理**：添加完整的錯誤處理機制
3. **資料驗證**：在後台添加資料驗證邏輯
4. **測試**：進行 API 端點測試，確保所有功能正常運作

---

**修改完成時間**: 2025-12-30 18:18:54

---

## 十、前台頁面 SQL 連動修改記錄

### 修改日期時間
**2025-12-30 21:22:51**

### 檢查結果

檢查發現前台頁面 `fixed-assets` 和 `add-fixed-asset` 尚未連動 SQL，仍使用 mock 資料。已進行以下修改：

---

### 10.1 FixedAssets.tsx 修改

#### 修改前狀態
- ❌ 使用 `mockAssets` 靜態資料
- ❌ 未導入 `fixedAssetService`
- ❌ 刪除功能僅顯示 toast，未實際呼叫 API
- ❌ 無載入狀態顯示

#### 修改內容

1. **導入必要的模組**
   ```typescript
   // 新增
   import { useState, useEffect } from "react";
   import { fixedAssetService, type FixedAsset, type DepreciationRecord, type MaintenanceRecord } from "@/services/fixedAssetService";
   ```

2. **修改狀態管理**
   ```typescript
   // 修改前
   const [assets] = useState<FixedAsset[]>(mockAssets);
   
   // 修改後
   const [assets, setAssets] = useState<FixedAsset[]>([]);
   const [loading, setLoading] = useState(true);
   ```

3. **新增資料載入功能**
   ```typescript
   // 載入固定資產資料
   useEffect(() => {
     loadFixedAssets();
   }, []);

   const loadFixedAssets = async () => {
     setLoading(true);
     try {
       const response = await fixedAssetService.getFixedAssets();
       if (response.success && response.data) {
         setAssets(response.data);
       } else {
         toast.error(response.error || "無法載入固定資產資料");
       }
     } catch (error) {
       console.error("載入固定資產資料失敗:", error);
       toast.error("無法載入固定資產資料，請檢查網路連線");
     } finally {
       setLoading(false);
     }
   };
   ```

4. **修改刪除功能**
   ```typescript
   // 修改前
   const handleDelete = (assetId: string) => {
     if (confirm("確定要刪除此固定資產嗎？")) {
       toast.success("固定資產已刪除");
     }
   };
   
   // 修改後
   const handleDelete = async (assetId: string) => {
     if (!confirm("確定要刪除此固定資產嗎？")) {
       return;
     }
     try {
       const response = await fixedAssetService.deleteFixedAsset(assetId);
       if (response.success) {
         toast.success("固定資產已刪除");
         loadFixedAssets(); // 重新載入列表
       } else {
         toast.error(response.error || "刪除失敗");
       }
     } catch (error) {
       console.error("刪除固定資產失敗:", error);
       toast.error("刪除失敗，請稍後再試");
     }
   };
   ```

5. **修改批次刪除功能**
   ```typescript
   // 修改後
   const handleBatchDelete = async () => {
     if (selectedAssets.length === 0) {
       toast.error("請先選擇要刪除的資產");
       return;
     }
     if (!confirm(`確定要刪除選中的 ${selectedAssets.length} 筆資產嗎？`)) {
       return;
     }
     try {
       const deletePromises = selectedAssets.map(id => fixedAssetService.deleteFixedAsset(id));
       await Promise.all(deletePromises);
       toast.success(`已刪除選中的 ${selectedAssets.length} 筆資產`);
       setSelectedAssets([]);
       loadFixedAssets(); // 重新載入列表
     } catch (error) {
       console.error("批次刪除失敗:", error);
       toast.error("批次刪除失敗，請稍後再試");
     }
   };
   ```

6. **新增載入狀態顯示**
   ```typescript
   <TableBody>
     {loading ? (
       <TableRow>
         <TableCell colSpan={12} className="text-center py-8 text-muted-foreground">
           載入中...
         </TableCell>
       </TableRow>
     ) : filteredAssets.length === 0 ? (
       // ...
     )}
   </TableBody>
   ```

---

### 10.2 AddFixedAsset.tsx 修改

#### 修改前狀態
- ❌ 未導入 `fixedAssetService`
- ❌ `handleSubmit` 僅顯示 toast，未實際呼叫 API
- ❌ 無載入狀態

#### 修改內容

1. **導入必要的模組**
   ```typescript
   // 新增
   import { fixedAssetService } from "@/services/fixedAssetService";
   ```

2. **新增載入狀態**
   ```typescript
   const [loading, setLoading] = useState(false);
   ```

3. **修改提交功能**
   ```typescript
   // 修改前
   const handleSubmit = (e: React.FormEvent) => {
     e.preventDefault();
     // 驗證必填欄位
     if (!formData.assetCode || !formData.assetName || !formData.category) {
       toast.error("請填寫必填欄位");
       return;
     }
     toast.success("固定資產新增成功");
     navigate("/fixed-assets");
   };
   
   // 修改後
   const handleSubmit = async (e: React.FormEvent) => {
     e.preventDefault();
     
     // 驗證必填欄位
     if (!formData.assetCode || !formData.assetName || !formData.category) {
       toast.error("請填寫必填欄位");
       return;
     }

     setLoading(true);
     try {
       const response = await fixedAssetService.createFixedAsset({
         assetCode: formData.assetCode.trim(),
         assetName: formData.assetName.trim(),
         category: formData.category,
         vendor: formData.vendor.trim() || null,
         purchaseDate: formData.purchaseDate || null,
         purchaseCost: formData.purchaseCost ? parseFloat(formData.purchaseCost) : null,
         usefulLife: formData.usefulLife ? parseInt(formData.usefulLife) : null,
         depreciationMethod: formData.depreciationMethod || null,
         warrantyExpiry: formData.warrantyExpiry || null,
         department: formData.department.trim() || null,
         custodian: formData.custodian.trim() || null,
         location: formData.location.trim() || null,
         status: formData.status || '正常使用',
         remarks: formData.remarks.trim() || null,
         accumulatedDepreciation: 0,
         netValue: formData.purchaseCost ? parseFloat(formData.purchaseCost) : null
       });

       if (response.success) {
         toast.success("固定資產新增成功");
         navigate("/fixed-assets");
       } else {
         toast.error(response.error || "新增失敗");
       }
     } catch (error) {
       console.error("新增固定資產失敗:", error);
       toast.error("新增失敗，請稍後再試");
     } finally {
       setLoading(false);
     }
   };
   ```

4. **修改按鈕狀態**
   ```typescript
   <Button type="submit" className="gap-2" disabled={loading}>
     <Save className="w-4 h-4" />
     {loading ? "儲存中..." : "儲存"}
   </Button>
   ```

---

### 10.3 修改完成檢查清單

- [x] FixedAssets.tsx 導入 `fixedAssetService`
- [x] FixedAssets.tsx 移除 `mockAssets`，改用 API 載入資料
- [x] FixedAssets.tsx 新增 `loadFixedAssets` 函數
- [x] FixedAssets.tsx 修改 `handleDelete` 為異步函數並呼叫 API
- [x] FixedAssets.tsx 修改 `handleBatchDelete` 為異步函數並呼叫 API
- [x] FixedAssets.tsx 新增載入狀態顯示
- [x] AddFixedAsset.tsx 導入 `fixedAssetService`
- [x] AddFixedAsset.tsx 修改 `handleSubmit` 為異步函數並呼叫 API
- [x] AddFixedAsset.tsx 新增載入狀態
- [x] AddFixedAsset.tsx 修改按鈕顯示載入狀態

---

### 10.4 API 連動確認

#### FixedAssets.tsx 使用的 API

| 功能 | API 端點 | HTTP 方法 |
|------|---------|----------|
| 載入列表 | `/api/fixed-assets` | GET |
| 刪除單筆 | `/api/fixed-assets/:id` | DELETE |
| 批次刪除 | `/api/fixed-assets/:id` (多次呼叫) | DELETE |

#### AddFixedAsset.tsx 使用的 API

| 功能 | API 端點 | HTTP 方法 |
|------|---------|----------|
| 新增資產 | `/api/fixed-assets` | POST |

---

### 10.5 資料流程

#### 列表頁面 (FixedAssets.tsx)

```
頁面載入
  ↓
useEffect 觸發
  ↓
loadFixedAssets()
  ↓
fixedAssetService.getFixedAssets()
  ↓
GET /api/fixed-assets
  ↓
後台查詢 FixedAssets 表
  ↓
返回資料並更新 state
  ↓
顯示在表格中
```

#### 新增頁面 (AddFixedAsset.tsx)

```
使用者填寫表單
  ↓
點擊儲存按鈕
  ↓
handleSubmit()
  ↓
資料驗證
  ↓
fixedAssetService.createFixedAsset()
  ↓
POST /api/fixed-assets
  ↓
後台插入 FixedAssets 表
  ↓
返回結果
  ↓
成功後導航到列表頁
```

---

### 10.6 後續建議

1. **編輯功能**：目前編輯功能尚未實作，建議添加編輯功能並連動 API
2. **折舊紀錄管理**：實作折舊紀錄的新增、編輯、刪除功能
3. **維護保養紀錄管理**：實作維護保養紀錄的新增、編輯、刪除功能
4. **錯誤處理**：加強錯誤處理，顯示更詳細的錯誤訊息
5. **資料重新載入**：在新增、編輯、刪除後自動重新載入列表

---

**修改完成時間**: 2025-12-30 21:22:51

---

## 十一、資產盤點頁面 SQL 連動修改記錄

### 修改日期時間
**2025-12-30 21:36:08**

### 檢查結果

檢查發現前台頁面 `asset-inventory` 尚未連動 SQL，仍使用 mock 資料。已進行以下修改：

---

### 11.1 AssetInventory.tsx 修改

#### 修改前狀態
- ❌ 使用 `mockInventory` 靜態資料
- ❌ 未導入 `fixedAssetService`
- ❌ 部門篩選使用硬編碼的部門列表
- ❌ 無載入狀態顯示
- ❌ 無資料重新載入機制

#### 修改內容

1. **導入必要的模組**
   ```typescript
   // 新增
   import { useState, useEffect } from "react";
   import { fixedAssetService, type FixedAsset } from "@/services/fixedAssetService";
   ```

2. **修改狀態管理**
   ```typescript
   // 修改前
   const [inventory] = useState<InventoryItem[]>(mockInventory);
   
   // 修改後
   const [inventory, setInventory] = useState<InventoryItem[]>([]);
   const [loading, setLoading] = useState(true);
   ```

3. **新增資料載入功能**
   ```typescript
   // 載入固定資產資料並轉換為盤點項目
   useEffect(() => {
     loadInventoryData();
   }, []);

   const loadInventoryData = async () => {
     setLoading(true);
     try {
       const response = await fixedAssetService.getFixedAssets();
       if (response.success && response.data) {
         // 將 FixedAsset 轉換為 InventoryItem
         const inventoryItems: InventoryItem[] = response.data.map((asset: FixedAsset) => ({
           id: asset.id,
           assetCode: asset.assetCode || '',
           assetName: asset.assetName || '',
           category: asset.category || '',
           department: asset.department || '',
           custodian: asset.custodian || '',
           location: asset.location || '',
           expectedQty: 1, // 每個資產預期數量為 1
           actualQty: 1, // 預設實際數量為 1（待盤點時可修改）
           status: "待盤點" as const, // 預設為待盤點
           remarks: asset.remarks || ''
         }));
         setInventory(inventoryItems);
       } else {
         toast.error(response.error || "無法載入固定資產資料");
       }
     } catch (error) {
       console.error("載入盤點資料失敗:", error);
       toast.error("無法載入盤點資料，請檢查網路連線");
     } finally {
       setLoading(false);
     }
   };
   ```

4. **動態取得部門列表**
   ```typescript
   // 動態取得部門列表
   const departments = Array.from(new Set(inventory.map(item => item.department).filter(Boolean)));
   
   // 修改部門篩選選項
   <SelectContent>
     <SelectItem value="全部部門">全部部門</SelectItem>
     {departments.map((dept) => (
       <SelectItem key={dept} value={dept}>
         {dept}
       </SelectItem>
     ))}
   </SelectContent>
   ```

5. **新增載入狀態顯示**
   ```typescript
   <TableBody>
     {loading ? (
       <TableRow>
         <TableCell colSpan={11} className="text-center py-8 text-muted-foreground">
           載入中...
         </TableCell>
       </TableRow>
     ) : filteredInventory.length === 0 ? (
       // ...
     )}
   </TableBody>
   ```

---

### 11.2 資料轉換邏輯

#### FixedAsset → InventoryItem 轉換

| FixedAsset 欄位 | InventoryItem 欄位 | 轉換邏輯 |
|----------------|-------------------|---------|
| id | id | 直接對應 |
| assetCode | assetCode | 直接對應 |
| assetName | assetName | 直接對應 |
| category | category | 直接對應 |
| department | department | 直接對應 |
| custodian | custodian | 直接對應 |
| location | location | 直接對應 |
| remarks | remarks | 直接對應 |
| - | expectedQty | 固定為 1（每個資產預期數量） |
| - | actualQty | 預設為 1（待盤點時可修改） |
| - | status | 預設為 "待盤點" |

**注意事項**：
- `expectedQty` 固定為 1，因為每個固定資產都是唯一的
- `actualQty` 預設為 1，實際盤點時需要使用者輸入或修改
- `status` 預設為 "待盤點"，實際盤點狀態需要額外的資料表或欄位來儲存

---

### 11.3 API 連動確認

#### AssetInventory.tsx 使用的 API

| 功能 | API 端點 | HTTP 方法 |
|------|---------|----------|
| 載入盤點列表 | `/api/fixed-assets` | GET |

**資料流程**：
```
頁面載入
  ↓
useEffect 觸發
  ↓
loadInventoryData()
  ↓
fixedAssetService.getFixedAssets()
  ↓
GET /api/fixed-assets
  ↓
後台查詢 FixedAssets 表
  ↓
返回資料
  ↓
轉換為 InventoryItem[]
  ↓
更新 state
  ↓
顯示在表格中
```

---

### 11.4 修改完成檢查清單

- [x] AssetInventory.tsx 導入 `fixedAssetService`
- [x] AssetInventory.tsx 移除 `mockInventory`，改用 API 載入資料
- [x] AssetInventory.tsx 新增 `loadInventoryData` 函數
- [x] AssetInventory.tsx 實作資料轉換邏輯（FixedAsset → InventoryItem）
- [x] AssetInventory.tsx 動態取得部門列表
- [x] AssetInventory.tsx 新增載入狀態顯示

---

### 11.5 功能限制與後續建議

#### 目前功能限制

1. **盤點狀態管理**
   - 目前盤點狀態（待盤點、已盤點、異常）僅存在於前端狀態
   - 資料庫 `FixedAssets` 表沒有盤點相關欄位
   - 重新載入頁面後，盤點狀態會重置為 "待盤點"

2. **實際數量記錄**
   - `actualQty` 目前預設為 1，無法持久化儲存
   - 使用者無法在頁面上修改實際數量

3. **盤點備註**
   - 盤點備註無法與資料庫同步

#### 後續建議

1. **建立盤點紀錄表**（推薦）
   ```sql
   CREATE TABLE [dbo].[FixedAssetInventoryRecords](
       [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
       [fixedAssetId] [UNIQUEIDENTIFIER] NOT NULL,
       [inventoryDate] [DATE] NOT NULL,
       [expectedQty] [INT] NOT NULL DEFAULT 1,
       [actualQty] [INT] NOT NULL DEFAULT 1,
       [status] [NVARCHAR](50) NOT NULL DEFAULT '待盤點',
       [remarks] [NVARCHAR](500) NULL,
       [inventoryBy] [NVARCHAR](100) NULL,
       [createdAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
       [updatedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
       CONSTRAINT [FK_FixedAssetInventoryRecords_FixedAsset] 
           FOREIGN KEY([fixedAssetId]) 
           REFERENCES [dbo].[FixedAssets]([id]) 
           ON DELETE CASCADE
   )
   ```

2. **實作盤點功能**
   - 新增盤點紀錄 API
   - 在頁面上允許使用者輸入實際數量
   - 更新盤點狀態
   - 儲存盤點備註

3. **盤點歷史查詢**
   - 查詢歷史盤點紀錄
   - 比較不同時間點的盤點結果

---

### 11.6 修改總結

**修改狀態**: ✅ **已完成**

- ✅ 頁面已連接 SQL，從 `FixedAssets` 表載入資料
- ✅ 資料轉換邏輯已實作
- ✅ 動態部門列表已實作
- ✅ 載入狀態已添加
- ⚠️ 盤點狀態和實際數量目前僅存在於前端，需要後續實作盤點紀錄表

---

**修改完成時間**: 2025-12-30 21:36:08

---

## 十二、FixedAssets.tsx 錯誤修正記錄

### 修改日期時間
**2025-12-30 21:42:19**

### 錯誤描述

**錯誤訊息**: 
```
Uncaught TypeError: Cannot read properties of undefined (reading 'length')
    at FixedAssets (FixedAssets.tsx:1047:46)
```

**錯誤原因**:
- 當從 API 載入資料時，`editAsset` 物件可能沒有 `attachments`、`images`、`depreciationRecords`、`maintenanceRecords` 等欄位
- 這些欄位在資料庫表中不存在，僅存在於前端 Interface 定義中
- 當嘗試存取 `editAsset.attachments.length` 時，如果 `attachments` 為 `undefined`，就會發生錯誤

---

### 12.1 修正內容

#### 1. 資料載入時添加預設值

**修改位置**: `loadFixedAssets` 函數

```typescript
// 修改前
const loadFixedAssets = async () => {
  // ...
  if (response.success && response.data) {
    setAssets(response.data);
  }
  // ...
};

// 修改後
const loadFixedAssets = async () => {
  // ...
  if (response.success && response.data) {
    // 確保每個資產都有 attachments, images, depreciationRecords, maintenanceRecords 欄位
    const assetsWithDefaults = response.data.map((asset: FixedAsset) => ({
      ...asset,
      attachments: asset.attachments || [],
      images: asset.images || [],
      depreciationRecords: asset.depreciationRecords || [],
      maintenanceRecords: asset.maintenanceRecords || []
    }));
    setAssets(assetsWithDefaults);
  }
  // ...
};
```

#### 2. 所有使用陣列欄位的地方添加安全檢查

**修正的位置清單**:

| 行號 | 原始程式碼 | 修正後 |
|------|----------|--------|
| 792 | `viewAsset.maintenanceRecords.length` | `(viewAsset.maintenanceRecords \|\| []).length` |
| 810 | `viewAsset.attachments.length > 0` | `(viewAsset.attachments \|\| []).length > 0` |
| 820 | `viewAsset.attachments.map` | `(viewAsset.attachments \|\| []).map` |
| 830 | `viewAsset.images.length > 0` | `(viewAsset.images \|\| []).length > 0` |
| 840 | `viewAsset.images.map` | `(viewAsset.images \|\| []).map` |
| 450 | `viewDepreciation.depreciationRecords.map` | `(viewDepreciation.depreciationRecords \|\| []).map` |
| 468 | `viewDepreciation.depreciationRecords.filter` | `(viewDepreciation.depreciationRecords \|\| []).filter` |
| 990 | `editAsset.maintenanceRecords.length > 0` | `(editAsset.maintenanceRecords \|\| []).length > 0` |
| 998 | `editAsset.maintenanceRecords.slice(0, 3).map` | `(editAsset.maintenanceRecords \|\| []).slice(0, 3).map` |
| 1047 | `editAsset.attachments.length > 0` | `(editAsset.attachments \|\| []).length > 0` |
| 1057 | `editAsset.attachments.map` | `(editAsset.attachments \|\| []).map` |
| 1077 | `editAsset.images.length > 0` | `(editAsset.images \|\| []).length > 0` |
| 1087 | `editAsset.images.map` | `(editAsset.images \|\| []).map` |
| 1160-1161 | `viewDepreciation.depreciationRecords.length` | `(viewDepreciation.depreciationRecords \|\| []).length` |
| 1174 | `viewDepreciation.depreciationRecords.map` | `(viewDepreciation.depreciationRecords \|\| []).map` |
| 1219 | `viewDepreciation.depreciationRecords.filter` | `(viewDepreciation.depreciationRecords \|\| []).filter` |
| 1255 | `viewMaintenance.maintenanceRecords.some` | `(viewMaintenance.maintenanceRecords \|\| []).some` |
| 1262 | `viewMaintenance.maintenanceRecords.filter` | `(viewMaintenance.maintenanceRecords \|\| []).filter` |
| 1287 | `viewMaintenance.maintenanceRecords.length` | `(viewMaintenance.maintenanceRecords \|\| []).length` |
| 1292 | `viewMaintenance.maintenanceRecords.reduce` | `(viewMaintenance.maintenanceRecords \|\| []).reduce` |
| 1298-1299 | `viewMaintenance.maintenanceRecords.length` | `(viewMaintenance.maintenanceRecords \|\| []).length` |
| 1314 | `viewMaintenance.maintenanceRecords.length === 0` | `(viewMaintenance.maintenanceRecords \|\| []).length === 0` |
| 1329 | `viewMaintenance.maintenanceRecords.map` | `(viewMaintenance.maintenanceRecords \|\| []).map` |

#### 3. 特殊處理

**維護保養紀錄成本計算**:
```typescript
// 修改前
NT$ {viewMaintenance.maintenanceRecords.reduce((sum, r) => sum + r.cost, 0).toLocaleString()}

// 修改後
NT$ {(viewMaintenance.maintenanceRecords || []).reduce((sum, r) => sum + (r.cost || 0), 0).toLocaleString()}
```

**編輯維護保養紀錄**:
```typescript
// 修改前
setEditMaintenanceRecords([...editAsset.maintenanceRecords]);

// 修改後
setEditMaintenanceRecords([...(editAsset.maintenanceRecords || [])]);
```

---

### 12.2 修正策略

#### 策略 1: 資料載入時添加預設值（已實作）
- 在 `loadFixedAssets` 函數中，為每個資產添加預設的空陣列
- 確保所有資產都有必要的陣列欄位

#### 策略 2: 使用可選鏈和空值合併（已實作）
- 所有存取陣列欄位的地方都使用 `(array || [])` 模式
- 確保即使欄位為 `undefined` 也不會報錯

---

### 12.3 修正完成檢查清單

- [x] `loadFixedAssets` 函數添加預設值處理
- [x] `viewAsset.attachments` 相關檢查
- [x] `viewAsset.images` 相關檢查
- [x] `viewAsset.maintenanceRecords` 相關檢查
- [x] `editAsset.attachments` 相關檢查
- [x] `editAsset.images` 相關檢查
- [x] `editAsset.maintenanceRecords` 相關檢查
- [x] `viewDepreciation.depreciationRecords` 相關檢查
- [x] `viewMaintenance.maintenanceRecords` 相關檢查
- [x] 所有 `.map()`, `.filter()`, `.reduce()`, `.some()` 等陣列方法添加安全檢查

---

### 12.4 錯誤修正總結

**修正狀態**: ✅ **已完成**

**修正方法**:
1. ✅ 在資料載入時為所有資產添加預設的空陣列欄位
2. ✅ 所有存取陣列欄位的地方都使用 `(array || [])` 模式進行安全檢查
3. ✅ 確保所有陣列方法（map, filter, reduce, some, slice 等）都有安全檢查

**修正效果**:
- ✅ 解決 `Cannot read properties of undefined (reading 'length')` 錯誤
- ✅ 確保從 API 載入的資料即使缺少某些欄位也不會報錯
- ✅ 提升程式碼的健壯性和錯誤處理能力

---

### 12.5 後續建議

1. **後台 API 回應格式統一**: 建議後台 API 在回應時，即使沒有相關資料，也應該返回空陣列而非 `undefined`
2. **TypeScript 類型定義**: 考慮將這些欄位定義為可選欄位，並在 Interface 中明確標註
3. **資料驗證**: 在資料載入後進行驗證，確保資料格式正確

---

**修改完成時間**: 2025-12-30 21:42:19

---

## 十三、前台頁面 API 呼叫與後台 API 定義位置

### 記錄日期時間
**2025-12-30 22:31:36**

---

### 13.1 前台頁面 API 呼叫位置

#### FixedAssets.tsx (列表頁面)

**檔案位置**: `src/pages/FixedAssets.tsx`

| 行號 | API Function | 作用 | 呼叫位置 |
|------|-------------|------|---------|
| 496 | `fixedAssetService.getFixedAssets()` | 載入固定資產列表 | `loadFixedAssets()` 函數 |
| 380 | `fixedAssetService.deleteFixedAsset(assetId)` | 刪除單一固定資產 | `handleDelete()` 函數 |
| 402 | `fixedAssetService.deleteFixedAsset(id)` | 批次刪除固定資產 | `handleBatchDelete()` 函數 |

**備註**: 
- 編輯功能目前僅有 UI，尚未實作 API 呼叫（第 864-1100 行有編輯 Dialog，但提交時未呼叫 API）
- 查看功能使用本地 state，未呼叫 API

#### AddFixedAsset.tsx (新增頁面)

**檔案位置**: `src/pages/AddFixedAsset.tsx`

| 行號 | API Function | 作用 | 呼叫位置 |
|------|-------------|------|---------|
| 93 | `fixedAssetService.createFixedAsset(data)` | 新增固定資產 | `handleSubmit()` 函數 |

---

### 13.2 前台 Service API Functions

**檔案位置**: `src/services/fixedAssetService.ts`

| API Function | 作用 | 對應後台端點 |
|-------------|------|------------|
| `getFixedAssets()` | 取得固定資產列表 | GET `/api/fixed-assets` |
| `getFixedAssetById(id)` | 取得固定資產詳情 | GET `/api/fixed-assets/:id` |
| `createFixedAsset(data)` | 新增固定資產 | POST `/api/fixed-assets` |
| `updateFixedAsset(id, data)` | 更新固定資產 | PUT `/api/fixed-assets/:id` |
| `deleteFixedAsset(id)` | 刪除固定資產 | DELETE `/api/fixed-assets/:id` |
| `getDepreciationRecords(fixedAssetId)` | 取得折舊紀錄 | GET `/api/fixed-assets/:fixedAssetId/depreciation-records` |
| `createDepreciationRecord(data)` | 新增折舊紀錄 | POST `/api/fixed-assets/depreciation-records` |
| `getMaintenanceRecords(fixedAssetId)` | 取得維護保養紀錄 | GET `/api/fixed-assets/:fixedAssetId/maintenance-records` |
| `createMaintenanceRecord(data)` | 新增維護保養紀錄 | POST `/api/fixed-assets/maintenance-records` |
| `updateMaintenanceRecord(id, data)` | 更新維護保養紀錄 | PUT `/api/fixed-assets/maintenance-records/:id` |
| `deleteMaintenanceRecord(id)` | 刪除維護保養紀錄 | DELETE `/api/fixed-assets/maintenance-records/:id` |

---

### 13.3 前台 API 端點配置

**檔案位置**: `src/config/api.ts` (第 193-206 行)

| 端點名稱 | HTTP 方法 | 路徑 | 作用 |
|---------|---------|------|------|
| `fixedAssets.list` | GET | `/fixed-assets` | 取得固定資產列表 |
| `fixedAssets.detail(id)` | GET | `/fixed-assets/:id` | 取得固定資產詳情 |
| `fixedAssets.create` | POST | `/fixed-assets` | 新增固定資產 |
| `fixedAssets.update(id)` | PUT | `/fixed-assets/:id` | 更新固定資產 |
| `fixedAssets.delete(id)` | DELETE | `/fixed-assets/:id` | 刪除固定資產 |
| `fixedAssets.depreciationRecords(fixedAssetId)` | GET | `/fixed-assets/:fixedAssetId/depreciation-records` | 取得折舊紀錄 |
| `fixedAssets.createDepreciationRecord` | POST | `/fixed-assets/depreciation-records` | 新增折舊紀錄 |
| `fixedAssets.maintenanceRecords(fixedAssetId)` | GET | `/fixed-assets/:fixedAssetId/maintenance-records` | 取得維護保養紀錄 |
| `fixedAssets.createMaintenanceRecord` | POST | `/fixed-assets/maintenance-records` | 新增維護保養紀錄 |
| `fixedAssets.updateMaintenanceRecord(id)` | PUT | `/fixed-assets/maintenance-records/:id` | 更新維護保養紀錄 |
| `fixedAssets.deleteMaintenanceRecord(id)` | DELETE | `/fixed-assets/maintenance-records/:id` | 刪除維護保養紀錄 |

---

### 13.4 後台 SERVER API 定義位置

#### 路由定義 (Routes)

**檔案位置**: `server/src/routes/fixedAssetRoutes.ts`

| HTTP 方法 | 路徑 | Controller 方法 | 作用 |
|----------|------|----------------|------|
| GET | `/api/fixed-assets` | `getFixedAssets` | 取得固定資產列表 |
| GET | `/api/fixed-assets/:id` | `getFixedAssetById` | 取得固定資產詳情 |
| POST | `/api/fixed-assets` | `createFixedAsset` | 新增固定資產 |
| PUT | `/api/fixed-assets/:id` | `updateFixedAsset` | 更新固定資產 |
| DELETE | `/api/fixed-assets/:id` | `deleteFixedAsset` | 刪除固定資產 |
| GET | `/api/fixed-assets/:fixedAssetId/depreciation-records` | `getDepreciationRecords` | 取得折舊紀錄 |
| POST | `/api/fixed-assets/depreciation-records` | `createDepreciationRecord` | 新增折舊紀錄 |
| GET | `/api/fixed-assets/:fixedAssetId/maintenance-records` | `getMaintenanceRecords` | 取得維護保養紀錄 |
| POST | `/api/fixed-assets/maintenance-records` | `createMaintenanceRecord` | 新增維護保養紀錄 |
| PUT | `/api/fixed-assets/maintenance-records/:id` | `updateMaintenanceRecord` | 更新維護保養紀錄 |
| DELETE | `/api/fixed-assets/maintenance-records/:id` | `deleteMaintenanceRecord` | 刪除維護保養紀錄 |

**路由註冊位置**: `server/src/app.ts` (第 54 行)
```typescript
app.use('/api/fixed-assets', fixedAssetRoutes);
```

#### Controller 定義

**檔案位置**: `server/src/controllers/fixedAssetController.ts`

| Controller 方法 | 作用 | 對應 Service 方法 |
|----------------|------|-----------------|
| `getFixedAssets` | 取得固定資產列表（含折舊和維護紀錄） | `fixedAssetSQLService.getAllFixedAssets()` |
| `getFixedAssetById` | 取得單一固定資產（含折舊和維護紀錄） | `fixedAssetSQLService.getFixedAssetById()` |
| `createFixedAsset` | 建立固定資產 | `fixedAssetSQLService.createFixedAsset()` |
| `updateFixedAsset` | 更新固定資產 | `fixedAssetSQLService.updateFixedAsset()` |
| `deleteFixedAsset` | 刪除固定資產（軟刪除） | `fixedAssetSQLService.deleteFixedAsset()` |
| `getDepreciationRecords` | 取得折舊紀錄列表 | `fixedAssetSQLService.getDepreciationRecords()` |
| `createDepreciationRecord` | 建立折舊紀錄 | `fixedAssetSQLService.createDepreciationRecord()` |
| `getMaintenanceRecords` | 取得維護保養紀錄列表 | `fixedAssetSQLService.getMaintenanceRecords()` |
| `createMaintenanceRecord` | 建立維護保養紀錄 | `fixedAssetSQLService.createMaintenanceRecord()` |
| `updateMaintenanceRecord` | 更新維護保養紀錄 | `fixedAssetSQLService.updateMaintenanceRecord()` |
| `deleteMaintenanceRecord` | 刪除維護保養紀錄 | `fixedAssetSQLService.deleteMaintenanceRecord()` |

#### Service 定義

**檔案位置**: `server/src/services/fixedAssetSQLService.ts`

| Service 方法 | 作用 | 對應資料表 |
|-------------|------|----------|
| `getAllFixedAssets()` | 查詢所有固定資產 | `FixedAssets` |
| `getFixedAssetById(id)` | 查詢單一固定資產 | `FixedAssets` |
| `getFixedAssetByCode(assetCode)` | 根據資產編號查詢 | `FixedAssets` |
| `createFixedAsset(data)` | 新增固定資產 | `FixedAssets` |
| `updateFixedAsset(id, data)` | 更新固定資產 | `FixedAssets` |
| `deleteFixedAsset(id)` | 軟刪除固定資產 | `FixedAssets` |
| `getDepreciationRecords(fixedAssetId)` | 查詢折舊紀錄 | `FixedAssetDepreciationRecords` |
| `createDepreciationRecord(data)` | 新增折舊紀錄 | `FixedAssetDepreciationRecords` |
| `getDepreciationRecordById(id)` | 查詢單一折舊紀錄 | `FixedAssetDepreciationRecords` |
| `getMaintenanceRecords(fixedAssetId)` | 查詢維護保養紀錄 | `FixedAssetMaintenanceRecords` |
| `createMaintenanceRecord(data)` | 新增維護保養紀錄 | `FixedAssetMaintenanceRecords` |
| `getMaintenanceRecordById(id)` | 查詢單一維護保養紀錄 | `FixedAssetMaintenanceRecords` |
| `updateMaintenanceRecord(id, data)` | 更新維護保養紀錄 | `FixedAssetMaintenanceRecords` |
| `deleteMaintenanceRecord(id)` | 刪除維護保養紀錄 | `FixedAssetMaintenanceRecords` |

#### Model 定義

**檔案位置**: `server/src/models/SQLFixedAsset.ts`

| Interface | 作用 | 對應資料表 |
|----------|------|----------|
| `SQLFixedAsset` | 固定資產資料模型 | `FixedAssets` |
| `SQLFixedAssetDepreciationRecord` | 折舊紀錄資料模型 | `FixedAssetDepreciationRecords` |
| `SQLFixedAssetMaintenanceRecord` | 維護保養紀錄資料模型 | `FixedAssetMaintenanceRecords` |

---

### 13.5 前台頁面功能與 API 對應

#### FixedAssets.tsx (列表頁面)

| 功能 | 是否實作 API | API Function | 狀態 |
|------|------------|-------------|------|
| 載入列表 | ✅ | `getFixedAssets()` | 已實作 |
| 查看詳情 | ❌ | - | 使用本地 state |
| 編輯 | ⚠️ | `updateFixedAsset()` | UI 已實作，但提交時未呼叫 API |
| 刪除 | ✅ | `deleteFixedAsset()` | 已實作 |
| 批次刪除 | ✅ | `deleteFixedAsset()` (多次呼叫) | 已實作 |
| 折舊紀錄查看 | ❌ | - | 使用本地 state |
| 維護保養紀錄查看 | ❌ | - | 使用本地 state |

#### AddFixedAsset.tsx (新增頁面)

| 功能 | 是否實作 API | API Function | 狀態 |
|------|------------|-------------|------|
| 新增資產 | ✅ | `createFixedAsset()` | 已實作 |

---

### 13.6 檔案位置總覽

#### 前台檔案

| 檔案 | 位置 | 說明 |
|------|------|------|
| 列表頁面 | `src/pages/FixedAssets.tsx` | 固定資產列表頁面 |
| 新增頁面 | `src/pages/AddFixedAsset.tsx` | 新增固定資產頁面 |
| Service | `src/services/fixedAssetService.ts` | 前台 API 服務層 |
| API 配置 | `src/config/api.ts` | API 端點配置 |

#### 後台檔案

| 檔案 | 位置 | 說明 |
|------|------|------|
| 路由 | `server/src/routes/fixedAssetRoutes.ts` | API 路由定義 |
| Controller | `server/src/controllers/fixedAssetController.ts` | API 控制器 |
| Service | `server/src/services/fixedAssetSQLService.ts` | 資料庫服務層 |
| Model | `server/src/models/SQLFixedAsset.ts` | 資料模型定義 |
| 路由註冊 | `server/src/app.ts` | 路由註冊位置 |

---

**記錄完成時間**: 2025-12-30 22:31:36

---

## 檢查與修復記錄

### 2025-01-24 檢查：新增保養紀錄未保存到資料庫

**檢查日期時間**: 2025-01-24

**問題描述**:
- 在固定資產編輯頁面，點擊「管理紀錄」按鈕
- 在「新增保養紀錄」表單中填寫資料並點擊「新增紀錄」
- 資料只更新到前端 state，未調用 API 保存到 SQL 資料庫

**問題位置**:
- 檔案: `src/pages/FixedAssets.tsx`
- 行數: 1483-1508 (新增紀錄按鈕處理函數)
- 行數: 1550-1555 (刪除紀錄按鈕處理函數)
- 行數: 1594-1599 (儲存按鈕處理函數)

**問題原因**:
1. 「新增紀錄」按鈕的 `onClick` 處理函數只更新本地 state (`setEditMaintenanceRecords`)，未調用 `fixedAssetService.createMaintenanceRecord` API
2. 「刪除紀錄」按鈕只更新本地 state，未調用 `fixedAssetService.deleteMaintenanceRecord` API
3. 「儲存」按鈕只顯示 toast 訊息，未重新載入資料

**修復內容**:

1. **修改「新增紀錄」按鈕處理函數** (第 1483-1513 行):
   - 新增 `async/await` 處理
   - 調用 `fixedAssetService.createMaintenanceRecord` API 保存到資料庫
   - 只有在 API 成功後才更新本地 state
   - 新增錯誤處理和 toast 提示

2. **修改「刪除紀錄」按鈕處理函數** (第 1545-1559 行):
   - 新增 `async/await` 處理
   - 調用 `fixedAssetService.deleteMaintenanceRecord` API 從資料庫刪除
   - 只有在 API 成功後才更新本地 state
   - 新增錯誤處理和 toast 提示

3. **修改「管理紀錄」按鈕處理函數** (第 984-996 行):
   - 新增 `async/await` 處理
   - 打開對話框時從資料庫載入最新的維護保養紀錄
   - 調用 `fixedAssetService.getMaintenanceRecords` API

4. **修改「完成」按鈕處理函數** (第 1590-1600 行):
   - 將「儲存」按鈕改為「完成」按鈕
   - 新增 `async/await` 處理
   - 調用 `loadFixedAssets()` 重新載入資產資料以刷新維護保養紀錄列表
   - 關閉對話框並清空 state

**修改後的資料流程**:
1. 用戶點擊「管理紀錄」→ 從資料庫載入最新紀錄
2. 用戶填寫表單並點擊「新增紀錄」→ 立即調用 API 保存到資料庫 → 更新本地列表
3. 用戶點擊「刪除紀錄」→ 立即調用 API 從資料庫刪除 → 更新本地列表
4. 用戶點擊「完成」→ 重新載入資產列表 → 關閉對話框

**相關檔案**:
- `src/pages/FixedAssets.tsx` - 前台頁面邏輯
- `src/services/fixedAssetService.ts` - API 服務層
- `server/src/controllers/fixedAssetController.ts` - 後台控制器
- `server/src/services/fixedAssetSQLService.ts` - 資料庫服務層

**測試建議**:
1. 打開固定資產編輯頁面
2. 點擊「管理紀錄」按鈕
3. 新增一筆保養紀錄，確認資料保存到資料庫
4. 重新打開對話框，確認紀錄存在
5. 刪除一筆紀錄，確認從資料庫刪除
6. 重新載入頁面，確認變更已保存

**修復完成時間**: 2025-01-24

---

### 2025-01-24 檢查：編輯固定資產未保存到資料庫

**檢查日期時間**: 2025-01-24

**問題描述**:
- 在固定資產列表頁面，點擊「編輯」按鈕
- 修改購入日期或其他欄位
- 點擊「儲存」按鈕
- 資料只顯示 toast 成功訊息，未調用 API 保存到 SQL 資料庫

**問題位置**:
- 檔案: `src/pages/FixedAssets.tsx`
- 行數: 871-875 (編輯表單的 onSubmit 處理函數)

**問題原因**:
1. 編輯表單的 `onSubmit` 處理函數只顯示 toast 訊息，未調用 `fixedAssetService.updateFixedAsset` API
2. 表單使用非受控組件（`defaultValue`），無法正確獲取用戶輸入的值
3. Select 組件的值無法通過 FormData 獲取

**修復內容**:

1. **新增 editFormData state** (第 283 行):
   - 新增 `editFormData` state 來管理表單資料
   - 使用受控組件來追蹤表單狀態

2. **修改編輯按鈕處理函數** (第 681-700 行):
   - 點擊編輯按鈕時，初始化 `editFormData` state
   - 將資產資料複製到表單 state 中

3. **修改表單欄位為受控組件**:
   - **資產編號和資產名稱** (第 897-902 行): 使用 `value` 和 `onChange` 綁定到 `editFormData`
   - **資產類別和資產狀態** (第 904-928 行): 使用 `value` 和 `onValueChange` 綁定到 `editFormData`
   - **折舊方法** (第 1000-1007 行): 使用 `value` 和 `onValueChange` 綁定到 `editFormData`
   - **其他 Input 欄位**: 保留 `name` 屬性，使用 FormData 獲取值

4. **修改表單提交處理函數** (第 860-891 行):
   - 新增 `async/await` 處理
   - 使用 `FormData` API 獲取表單欄位值
   - 從 `editFormData` 獲取 Select 組件的值（類別、狀態、折舊方法）
   - 調用 `fixedAssetService.updateFixedAsset` API 保存到資料庫
   - 只有在 API 成功後才顯示成功訊息並重新載入列表
   - 新增錯誤處理和 toast 提示

5. **優化對話框關閉邏輯**:
   - 關閉對話框時清空 `editFormData` state
   - 取消按鈕也清空 state

**修改後的資料流程**:
1. 用戶點擊「編輯」→ 初始化 `editFormData` state
2. 用戶修改表單欄位 → 更新 `editFormData` state（受控組件）或表單值（非受控組件）
3. 用戶點擊「儲存」→ 從 FormData 和 `editFormData` 收集所有欄位值 → 調用 API 保存到資料庫 → 重新載入列表

**相關檔案**:
- `src/pages/FixedAssets.tsx` - 前台頁面邏輯
- `src/services/fixedAssetService.ts` - API 服務層
- `server/src/controllers/fixedAssetController.ts` - 後台控制器
- `server/src/services/fixedAssetSQLService.ts` - 資料庫服務層

**測試建議**:
1. 打開固定資產列表頁面
2. 點擊任一資產的「編輯」按鈕
3. 修改購入日期或其他欄位
4. 點擊「儲存」按鈕
5. 確認資料保存到資料庫
6. 重新載入頁面，確認變更已保存

**修復完成時間**: 2025-01-24

---

### 2025-01-24 檢查：維修保養紀錄日期顯示格式問題

**檢查日期時間**: 2025-01-24

**問題描述**:
- 在固定資產編輯頁面，點擊「管理紀錄」按鈕
- 在「維修保養紀錄」表格中，日期欄位顯示為 `2026-01-01T00:00:00.000Z`
- 需要只顯示日期部分，不需要時間

**問題位置**:
- 檔案: `src/pages/FixedAssets.tsx`
- 行數: 1094, 1099 (編輯對話框中的維修保養紀錄表格)
- 行數: 1357 (查看維修保養紀錄對話框中的提醒部分)
- 行數: 1383 (查看維修保養紀錄對話框中的最近保養)
- 行數: 1415, 1425 (查看維修保養紀錄對話框中的紀錄列表)
- 行數: 1687, 1697 (管理維修保養紀錄對話框中的紀錄列表)

**問題原因**:
- 從資料庫取得的日期資料為 ISO 格式（`2026-01-01T00:00:00.000Z`）
- 顯示時未使用日期格式化函數，直接顯示原始字串

**修復內容**:

1. **編輯對話框中的維修保養紀錄表格** (第 1094, 1099 行):
   - `maintenanceDate`: 從 `{record.maintenanceDate}` 改為 `{formatDateOnly(record.maintenanceDate)}`
   - `nextMaintenanceDate`: 從 `{record.nextMaintenanceDate || "-"}` 改為 `{formatDateOnly(record.nextMaintenanceDate)}`

2. **查看維修保養紀錄對話框中的提醒部分** (第 1357 行):
   - 從 `{r.nextMaintenanceDate}` 改為 `{formatDateOnly(r.nextMaintenanceDate)}`

3. **查看維修保養紀錄對話框中的最近保養** (第 1383 行):
   - 從直接顯示 `maintenanceDate` 改為使用 `formatDateOnly()` 函數

4. **查看維修保養紀錄對話框中的紀錄列表** (第 1415, 1425 行):
   - `maintenanceDate`: 從 `{record.maintenanceDate}` 改為 `{formatDateOnly(record.maintenanceDate)}`
   - `nextMaintenanceDate`: 從 `{record.nextMaintenanceDate || "-"}` 改為 `{formatDateOnly(record.nextMaintenanceDate)}`

5. **管理維修保養紀錄對話框中的紀錄列表** (第 1687, 1697 行):
   - `maintenanceDate`: 從 `{record.maintenanceDate}` 改為 `{formatDateOnly(record.maintenanceDate)}`
   - `nextMaintenanceDate`: 從 `{record.nextMaintenanceDate || "-"}` 改為 `{formatDateOnly(record.nextMaintenanceDate)}`

**使用的格式化函數**:
- `formatDateOnly()`: 已在第 61-86 行定義，用於將 ISO 日期格式轉換為 `YYYY-MM-DD` 格式

**修改後的顯示效果**:
- 日期從 `2026-01-01T00:00:00.000Z` 改為 `2026-01-01`
- 所有維修保養紀錄的日期欄位都統一顯示為 `YYYY-MM-DD` 格式

**相關檔案**:
- `src/pages/FixedAssets.tsx` - 前台頁面邏輯

**測試建議**:
1. 打開固定資產編輯頁面
2. 點擊「管理紀錄」按鈕
3. 確認維修保養紀錄表格中的日期只顯示日期部分（如 `2026-01-01`）
4. 打開查看維修保養紀錄對話框，確認所有日期欄位都正確格式化
5. 確認提醒部分和最近保養的日期也正確格式化

**修復完成時間**: 2025-01-24

---

### 2025-01-24 檢查：新增保養紀錄後編輯對話框未更新

**檢查日期時間**: 2025-01-24

**問題描述**:
- 在固定資產編輯頁面，點擊「管理紀錄」按鈕
- 在管理維修保養紀錄對話框中新增保養紀錄並儲存
- 點擊「完成」按鈕關閉管理對話框
- 畫面回到編輯固定資產對話框
- 但底下的「維修保養紀錄」表格未更新，仍顯示舊的紀錄

**問題位置**:
- 檔案: `src/pages/FixedAssets.tsx`
- 行數: 1449-1473 (管理對話框的 onOpenChange 處理)
- 行數: 1724-1750 (完成按鈕的處理)

**問題原因**:
- 管理對話框關閉時，只清空了 `addMaintenanceAsset` 和 `editMaintenanceRecords` state
- 但沒有更新 `editAsset` 的 `maintenanceRecords` 欄位
- 編輯對話框中的維修保養紀錄表格是從 `editAsset.maintenanceRecords` 讀取的
- 因此即使資料庫已更新，編輯對話框中仍顯示舊資料

**修復內容**:

1. **修改管理對話框的 onOpenChange 處理** (第 1449-1473 行):
   - 將處理函數改為 `async`
   - 當對話框關閉時，檢查編輯對話框是否打開（`editAsset` 是否存在）
   - 如果編輯對話框打開且資產 ID 匹配，重新載入該資產的詳細資料
   - 調用 `fixedAssetService.getFixedAssetById()` 取得最新的維護保養紀錄
   - 更新 `editAsset` state，包含最新的 `maintenanceRecords`
   - 如果載入失敗，至少使用 `editMaintenanceRecords` 更新 `editAsset.maintenanceRecords`

2. **修改完成按鈕的處理** (第 1724-1750 行):
   - 在重新載入資產列表後，檢查編輯對話框是否打開
   - 如果編輯對話框打開且資產 ID 匹配，重新載入該資產的詳細資料
   - 更新 `editAsset` state，確保編輯對話框中的維修保養紀錄是最新的

**修改後的資料流程**:
1. 用戶在管理對話框中新增保養紀錄 → 保存到資料庫 → 更新 `editMaintenanceRecords` state
2. 用戶點擊「完成」或關閉對話框 → 重新載入資產列表 → 重新載入該資產的詳細資料 → 更新 `editAsset` state
3. 編輯對話框中的維修保養紀錄表格從更新後的 `editAsset.maintenanceRecords` 讀取 → 顯示最新資料

**相關檔案**:
- `src/pages/FixedAssets.tsx` - 前台頁面邏輯
- `src/services/fixedAssetService.ts` - API 服務層

**測試建議**:
1. 打開固定資產編輯頁面
2. 點擊「管理紀錄」按鈕
3. 新增一筆保養紀錄並儲存
4. 點擊「完成」按鈕關閉管理對話框
5. 確認編輯對話框底下的「維修保養紀錄」表格已更新，顯示新新增的紀錄
6. 測試直接關閉對話框（點擊 X 或點擊外部）是否也會更新

**修復完成時間**: 2025-01-24

---

## API 呼叫位置與定義

### 前台頁面 API 呼叫位置

#### FixedAssets.tsx (列表與編輯頁面)
**檔案位置**: `src/pages/FixedAssets.tsx`

| API Function | 呼叫位置 (行數) | 作用 |
|-------------|---------------|------|
| `getFixedAssets()` | 507 | 載入固定資產列表 |
| `getFixedAssetById(id)` | 1455, 1755 | 取得單一資產詳情（更新編輯對話框） |
| `updateFixedAsset(id, data)` | 932 | 更新固定資產資料 |
| `deleteFixedAsset(id)` | 391, 413 | 刪除固定資產（單筆/批次） |
| `getMaintenanceRecords(fixedAssetId)` | 1063 | 載入維護保養紀錄 |
| `createMaintenanceRecord(data)` | 1608 | 新增維護保養紀錄 |
| `deleteMaintenanceRecord(id)` | 1693 | 刪除維護保養紀錄 |

#### AddFixedAsset.tsx (新增頁面)
**檔案位置**: `src/pages/AddFixedAsset.tsx`

| API Function | 呼叫位置 (行數) | 作用 |
|-------------|---------------|------|
| `createFixedAsset(data)` | 93 | 新增固定資產 |

---

### 前台 API Service Functions

**檔案位置**: `src/services/fixedAssetService.ts`

| API Function | 作用 | 對應後台端點 |
|-------------|------|------------|
| `getFixedAssets()` | 取得固定資產列表 | GET `/api/fixed-assets` |
| `getFixedAssetById(id)` | 取得固定資產詳情 | GET `/api/fixed-assets/:id` |
| `createFixedAsset(data)` | 新增固定資產 | POST `/api/fixed-assets` |
| `updateFixedAsset(id, data)` | 更新固定資產 | PUT `/api/fixed-assets/:id` |
| `deleteFixedAsset(id)` | 刪除固定資產 | DELETE `/api/fixed-assets/:id` |
| `getDepreciationRecords(fixedAssetId)` | 取得折舊紀錄 | GET `/api/fixed-assets/:fixedAssetId/depreciation-records` |
| `createDepreciationRecord(data)` | 新增折舊紀錄 | POST `/api/fixed-assets/depreciation-records` |
| `getMaintenanceRecords(fixedAssetId)` | 取得維護保養紀錄 | GET `/api/fixed-assets/:fixedAssetId/maintenance-records` |
| `createMaintenanceRecord(data)` | 新增維護保養紀錄 | POST `/api/fixed-assets/maintenance-records` |
| `updateMaintenanceRecord(id, data)` | 更新維護保養紀錄 | PUT `/api/fixed-assets/maintenance-records/:id` |
| `deleteMaintenanceRecord(id)` | 刪除維護保養紀錄 | DELETE `/api/fixed-assets/maintenance-records/:id` |

---

### 前台 API 端點配置

**檔案位置**: `src/config/api.ts` (第 216-228 行)

| 端點名稱 | HTTP 方法 | 路徑 | 作用 |
|---------|---------|------|------|
| `fixedAssets.list` | GET | `/fixed-assets` | 取得固定資產列表 |
| `fixedAssets.detail(id)` | GET | `/fixed-assets/:id` | 取得固定資產詳情 |
| `fixedAssets.create` | POST | `/fixed-assets` | 新增固定資產 |
| `fixedAssets.update(id)` | PUT | `/fixed-assets/:id` | 更新固定資產 |
| `fixedAssets.delete(id)` | DELETE | `/fixed-assets/:id` | 刪除固定資產 |
| `fixedAssets.depreciationRecords(fixedAssetId)` | GET | `/fixed-assets/:fixedAssetId/depreciation-records` | 取得折舊紀錄 |
| `fixedAssets.createDepreciationRecord` | POST | `/fixed-assets/depreciation-records` | 新增折舊紀錄 |
| `fixedAssets.maintenanceRecords(fixedAssetId)` | GET | `/fixed-assets/:fixedAssetId/maintenance-records` | 取得維護保養紀錄 |
| `fixedAssets.createMaintenanceRecord` | POST | `/fixed-assets/maintenance-records` | 新增維護保養紀錄 |
| `fixedAssets.updateMaintenanceRecord(id)` | PUT | `/fixed-assets/maintenance-records/:id` | 更新維護保養紀錄 |
| `fixedAssets.deleteMaintenanceRecord(id)` | DELETE | `/fixed-assets/maintenance-records/:id` | 刪除維護保養紀錄 |

---

### 後台 SERVER API 定義

#### 路由定義
**檔案位置**: `server/src/routes/fixedAssetRoutes.ts`

| HTTP 方法 | 路徑 | Controller Function | 作用 |
|---------|------|---------------------|------|
| GET | `/` | `getFixedAssets` | 取得固定資產列表 |
| GET | `/:id` | `getFixedAssetById` | 取得單一固定資產 |
| POST | `/` | `createFixedAsset` | 建立固定資產 |
| PUT | `/:id` | `updateFixedAsset` | 更新固定資產 |
| DELETE | `/:id` | `deleteFixedAsset` | 刪除固定資產 |
| GET | `/:fixedAssetId/depreciation-records` | `getDepreciationRecords` | 取得折舊紀錄 |
| POST | `/depreciation-records` | `createDepreciationRecord` | 建立折舊紀錄 |
| GET | `/:fixedAssetId/maintenance-records` | `getMaintenanceRecords` | 取得維護保養紀錄 |
| POST | `/maintenance-records` | `createMaintenanceRecord` | 建立維護保養紀錄 |
| PUT | `/maintenance-records/:id` | `updateMaintenanceRecord` | 更新維護保養紀錄 |
| DELETE | `/maintenance-records/:id` | `deleteMaintenanceRecord` | 刪除維護保養紀錄 |

#### 控制器定義
**檔案位置**: `server/src/controllers/fixedAssetController.ts`

| Controller Function | 作用 | 對應 Service Function |
|-------------------|------|---------------------|
| `getFixedAssets` | 取得固定資產列表 | `fixedAssetSQLService.getAllFixedAssets()` |
| `getFixedAssetById` | 取得單一固定資產 | `fixedAssetSQLService.getFixedAssetById(id)` |
| `createFixedAsset` | 建立固定資產 | `fixedAssetSQLService.createFixedAsset(data)` |
| `updateFixedAsset` | 更新固定資產 | `fixedAssetSQLService.updateFixedAsset(id, data)` |
| `deleteFixedAsset` | 刪除固定資產 | `fixedAssetSQLService.deleteFixedAsset(id)` |
| `getDepreciationRecords` | 取得折舊紀錄 | `fixedAssetSQLService.getDepreciationRecords(fixedAssetId)` |
| `createDepreciationRecord` | 建立折舊紀錄 | `fixedAssetSQLService.createDepreciationRecord(data)` |
| `getMaintenanceRecords` | 取得維護保養紀錄 | `fixedAssetSQLService.getMaintenanceRecords(fixedAssetId)` |
| `createMaintenanceRecord` | 建立維護保養紀錄 | `fixedAssetSQLService.createMaintenanceRecord(data)` |
| `updateMaintenanceRecord` | 更新維護保養紀錄 | `fixedAssetSQLService.updateMaintenanceRecord(id, data)` |
| `deleteMaintenanceRecord` | 刪除維護保養紀錄 | `fixedAssetSQLService.deleteMaintenanceRecord(id)` |

#### 資料庫服務層
**檔案位置**: `server/src/services/fixedAssetSQLService.ts`

| Service Function | 作用 | 對應資料表 |
|----------------|------|----------|
| `getAllFixedAssets()` | 查詢所有固定資產 | `FixedAssets` |
| `getFixedAssetById(id)` | 查詢單一固定資產 | `FixedAssets` |
| `createFixedAsset(data)` | 新增固定資產 | `FixedAssets` |
| `updateFixedAsset(id, data)` | 更新固定資產 | `FixedAssets` |
| `deleteFixedAsset(id)` | 軟刪除固定資產 | `FixedAssets` |
| `getDepreciationRecords(fixedAssetId)` | 查詢折舊紀錄 | `FixedAssetDepreciationRecords` |
| `createDepreciationRecord(data)` | 新增折舊紀錄 | `FixedAssetDepreciationRecords` |
| `getMaintenanceRecords(fixedAssetId)` | 查詢維護保養紀錄 | `FixedAssetMaintenanceRecords` |
| `createMaintenanceRecord(data)` | 新增維護保養紀錄 | `FixedAssetMaintenanceRecords` |
| `updateMaintenanceRecord(id, data)` | 更新維護保養紀錄 | `FixedAssetMaintenanceRecords` |
| `deleteMaintenanceRecord(id)` | 刪除維護保養紀錄 | `FixedAssetMaintenanceRecords` |

#### 路由註冊
**檔案位置**: `server/src/app.ts` (第 56 行)

```typescript
app.use('/api/fixed-assets', fixedAssetRoutes);
```

**完整 API 路徑**: `/api/fixed-assets/*`

---

**記錄時間**: 2025-01-24

---

## 2025-12-27 - 新增分頁控制功能 (Add Pagination Controls)

**日期時間：** 2025-12-27

### 1. 問題描述 (Problem Description)
*   **需求**: 根據「每頁多少筆」的選項，顯示上下頁按鈕及頁數按鈕，並將分頁控制置中顯示。
*   **現況**: `FixedAssets.tsx` 已有 `perPage` 狀態，但缺少分頁控制 UI（上下頁按鈕和頁數按鈕）。

### 2. 修改內容 (Changes Made)

#### 2.1 導入圖標 (`src/pages/FixedAssets.tsx`)
**修改位置**: 第 30-51 行

**新增導入**:
```typescript
import { 
  Plus, 
  Search, 
  Eye, 
  Pencil, 
  Trash2, 
  Download,
  Printer,
  ClipboardList,
  Package,
  Wrench,
  Bell,
  Calendar,
  Clock,
  FileText,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Upload,
  Image,
  Paperclip,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
```

#### 2.2 新增分頁狀態 (`src/pages/FixedAssets.tsx`)
**修改位置**: 第 497-498 行

**新增狀態**:
```typescript
const [perPage, setPerPage] = useState("10");
const [currentPage, setCurrentPage] = useState(1);
```

#### 2.3 新增分頁計算邏輯 (`src/pages/FixedAssets.tsx`)
**修改位置**: 第 368 行之後（filteredAssets 定義之後）

**新增邏輯**:
```typescript
// 分頁計算邏輯
const itemsPerPage = parseInt(perPage, 10);
const totalPages = Math.ceil(filteredAssets.length / itemsPerPage);
const startIndex = (currentPage - 1) * itemsPerPage;
const endIndex = startIndex + itemsPerPage;
const paginatedAssets = filteredAssets.slice(startIndex, endIndex);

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

#### 2.4 修改表格渲染 (`src/pages/FixedAssets.tsx`)
**修改位置**: 第 674 行

**修改前**:
```typescript
filteredAssets.map((asset) => (
```

**修改後**:
```typescript
paginatedAssets.map((asset) => (
```

#### 2.5 新增分頁控制 UI (`src/pages/FixedAssets.tsx`)
**修改位置**: 第 738 行之後（表格結束後）

**新增 UI**:
```typescript
{/* 分頁控制 */}
{!loading && filteredAssets.length > 0 && (
  <div className="px-6 pb-6 border-t mt-4">
    <div className="flex flex-col items-center gap-3 pt-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span>
          顯示第 {startIndex + 1} - {Math.min(endIndex, filteredAssets.length)} 筆，共 {filteredAssets.length} 筆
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
1. **分頁計算**: 根據 `perPage` 選項和 `filteredAssets` 的長度計算總頁數和當前頁的資料範圍
2. **上下頁按鈕**: 提供「上一頁」和「下一頁」按鈕，在第一頁和最後一頁時自動禁用
3. **頁數按鈕**: 顯示所有頁數的按鈕（排除頁數 1），當前頁以不同樣式（default）顯示，其他頁以 outline 樣式顯示
4. **頁數資訊**: 顯示「第 X 頁，共 Y 頁」的資訊
5. **資料範圍顯示**: 顯示「顯示第 X - Y 筆，共 Z 筆」的資訊
6. **置中顯示**: 使用 `flex flex-col items-center` 將分頁控制置中顯示
7. **自動調整**: 當每頁筆數改變時自動重置到第一頁，當過濾結果改變導致當前頁超出總頁數時自動調整

### 4. 修改結果 (Modification Results)
- ✅ 新增分頁狀態管理（currentPage）
- ✅ 實作分頁計算邏輯（itemsPerPage, totalPages, startIndex, endIndex, paginatedAssets）
- ✅ 新增上下頁按鈕（上一頁、下一頁）
- ✅ 新增頁數按鈕（顯示所有頁數，排除頁數 1，當前頁高亮）
- ✅ 分頁控制置中顯示
- ✅ 顯示資料範圍和頁數資訊
- ✅ 當每頁筆數改變時自動重置到第一頁
- ✅ 當過濾結果改變時自動調整當前頁
- ✅ 無 lint 錯誤

---

**修改完成時間**: 2025-12-27

