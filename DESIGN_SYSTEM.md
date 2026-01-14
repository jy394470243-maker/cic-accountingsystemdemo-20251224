# 財務會計系統設計規範
## Financial Accounting System Design System

---

## 🎨 設計理念 Design Philosophy

**主題**: 專業青綠色調 Professional Teal & Mint  
**核心價值**: 清晰、值得信賴、現代化  
**目標用戶**: 財務會計專業人員

---

## 🎯 品牌色彩 Brand Colors

### 主色 Primary Color
- **Teal 青綠色** `hsl(174, 73%, 41%)`
  - 用途: 主要操作按鈕、重要連結、強調元素
  - 象徵: 專業、信任、穩定
  - Hover: `hsl(174, 73%, 35%)`
  - Light Background: `hsl(174, 73%, 90%)`

### 背景色 Background Colors
- **Soft Mint 柔和薄荷色** `hsl(117, 31%, 87%)`
  - 用途: 主要背景
  - 特點: 舒適、減少眼睛疲勞、專業感

- **White Cards 白色卡片** `hsl(0, 0%, 100%)`
  - 用途: 內容卡片、表單背景
  - 特點: 清晰對比、易讀性高

---

## 📊 色彩系統 Color System

### 狀態色彩 Status Colors

| 狀態 | 顏色 | HSL | 用途 |
|------|------|-----|------|
| 成功 Success | 綠色 | `hsl(142, 76%, 36%)` | 成功訊息、已完成狀態 |
| 警告 Warning | 橙色 | `hsl(38, 92%, 50%)` | 警告訊息、需注意項目 |
| 錯誤 Destructive | 紅色 | `hsl(0, 84.2%, 60.2%)` | 錯誤訊息、刪除操作 |
| 資訊 Info | 青綠色 | `hsl(174, 73%, 41%)` | 一般訊息、提示 |

### 中性色彩 Neutral Colors

| 用途 | HSL | 說明 |
|------|-----|------|
| Foreground 前景 | `hsl(210, 40%, 10%)` | 主要文字顏色 |
| Muted 柔和 | `hsl(220, 8.9%, 46.1%)` | 次要文字 |
| Border 邊框 | `hsl(220, 13%, 91%)` | 邊框、分隔線 |

---

## 🏗️ 佈局組件 Layout Components

### 側邊欄 Sidebar
- **背景色**: `hsl(184, 40%, 75%)` - 柔和青色
- **文字色**: `hsl(240, 5.3%, 26.1%)` - 深灰色
- **選中狀態**: `hsl(240, 5.9%, 10%)` - 深色背景
- **Hover狀態**: `hsl(240, 4.8%, 95.9%)` - 淺色背景

### 頂部導航 Header
- **背景色**: `hsl(117, 31%, 87%)` - 與主背景一致
- 特點: 無縫融合、簡潔

---

## 🎭 設計令牌 Design Tokens

### 圓角 Border Radius
```css
--radius: 0.75rem (12px)
```
- 用途: 按鈕、卡片、輸入框
- 風格: 現代、友好

### 陰影 Shadows
```css
--shadow-sm: 微小陰影 (卡片懸停)
--shadow-md: 中等陰影 (彈出視窗)
--shadow-lg: 大型陰影 (對話框)
--shadow-xl: 超大陰影 (重要浮動元素)
```

### 過渡動畫 Transitions
```css
--transition-fast: 150ms (快速反饋)
--transition-base: 250ms (標準動畫)
--transition-slow: 350ms (複雜動畫)
```

---

## 📝 字體規範 Typography

### 字體大小 Font Sizes
- **標題 H1**: 2.5rem (40px) - 頁面主標題
- **標題 H2**: 2rem (32px) - 區塊標題
- **標題 H3**: 1.5rem (24px) - 卡片標題
- **標題 H4**: 1.25rem (20px) - 次要標題
- **正文 Body**: 1rem (16px) - 主要內容
- **小字 Small**: 0.875rem (14px) - 輔助資訊
- **極小 Tiny**: 0.75rem (12px) - 標籤、提示

### 字重 Font Weights
- **Regular**: 400 - 正文
- **Medium**: 500 - 次要標題
- **Semibold**: 600 - 重要文字
- **Bold**: 700 - 主要標題

---

## 🎯 組件使用指南 Component Guidelines

### 按鈕 Buttons

#### Variant 變體
```tsx
// 主要操作
<Button variant="default">儲存</Button>

// 次要操作
<Button variant="secondary">取消</Button>

// 外框按鈕
<Button variant="outline">編輯</Button>

// 危險操作
<Button variant="destructive">刪除</Button>

// 幽靈按鈕
<Button variant="ghost">更多</Button>

// 連結樣式
<Button variant="link">了解更多</Button>
```

#### Size 尺寸
```tsx
<Button size="sm">小</Button>
<Button size="default">標準</Button>
<Button size="lg">大</Button>
<Button size="icon">圖標</Button>
```

### 輸入框 Inputs
- 邊框: `border-2 border-primary/30`
- Focus: `ring-2 ring-primary`
- 過渡: 流暢的顏色變化

### 卡片 Cards
- 背景: 白色 `bg-card`
- 陰影: `shadow-sm` hover時 `shadow-md`
- 圓角: `rounded-lg`

---

## 🌙 深色模式 Dark Mode

### 核心調整
- 主色變亮: `hsl(174, 73%, 55%)` - 提高對比度
- 背景極暗: `hsl(222.2, 84%, 4.9%)` - 減少眼睛疲勞
- 文字幾乎白: `hsl(210, 40%, 98%)` - 高可讀性

### 使用方式
```tsx
// 在根元素添加 dark class
<html class="dark">
```

---

## 📐 間距系統 Spacing System

遵循 Tailwind 預設間距比例:
- `gap-2`: 0.5rem (8px)
- `gap-4`: 1rem (16px)
- `gap-6`: 1.5rem (24px)
- `gap-8`: 2rem (32px)

---

## ✅ 最佳實踐 Best Practices

### DO ✅
- 使用語義化的 CSS 變數 (如 `bg-primary` 而非 `bg-teal-500`)
- 保持一致的間距和圓角
- 為互動元素提供清晰的視覺反饋
- 使用適當的對比度確保可讀性

### DON'T ❌
- 不要直接使用硬編碼顏色 (如 `text-white`, `bg-black`)
- 不要混用不同的圓角大小
- 不要忽略 hover 和 focus 狀態
- 不要在深色模式下使用淺色主題的顏色

---

## 🎨 設計工具 Design Tokens Access

### 在組件中使用
```tsx
// Tailwind 類名
className="bg-primary text-primary-foreground"
className="border-border rounded-lg"
className="shadow-md hover:shadow-lg transition-all"

// CSS 變數
style={{ backgroundColor: 'hsl(var(--primary))' }}
```

---

## 📱 響應式設計 Responsive Design

### 斷點 Breakpoints
- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px
- **Wide**: > 1400px

---

## 🔍 可訪問性 Accessibility

- 對比度比例至少 4.5:1 (WCAG AA)
- 所有互動元素可鍵盤訪問
- Focus 狀態清晰可見
- 語義化 HTML 標籤

---

**版本**: 1.0  
**最後更新**: 2025
