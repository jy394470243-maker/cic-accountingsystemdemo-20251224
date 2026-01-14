# 登入系統檢查報告

## 檢查日期時間
**日期**: 2025-01-15  
**時間**: 15:00:00

---

## 一、登入系統實作

### 1.1 後端登入驗證 API

#### 1.1.1 服務層 (`server/src/services/userService.ts`)

**新增方法**: `verifyLogin`

**功能說明**:
- 根據 `username` 或 `userCode` 查詢使用者
- 驗證密碼是否正確
- 檢查使用者狀態（必須為「已啟用」）
- 檢查使用者是否有分配角色
- 返回使用者資訊（不含密碼）及角色資訊

**實作位置**: 第 68-126 行

**程式碼**:
```typescript
async verifyLogin(username: string, password: string) {
    // 1. 查詢使用者（根據 username 或 userCode）
    const user = await executeQuery<any>(`
        SELECT 
            id, userCode, username, password, department, position, 
            phone, extension, fax, mobile, backupPhone, email, 
            remark, status, createdAt, updatedAt
        FROM Users
        WHERE username = @username OR userCode = @username
    `, { username });

    if (user.length === 0) {
        return { success: false, message: '帳號不存在' };
    }

    const userData = user[0];

    // 2. 驗證密碼
    if (userData.password !== password) {
        return { success: false, message: '密碼錯誤' };
    }

    // 3. 檢查用戶狀態
    if (userData.status !== '已啟用') {
        return { success: false, message: '帳號未啟用，無法登入' };
    }

    // 4. 取得使用者角色
    const userId = userData.id;
    const userRoles = await executeQuery<any>(`
        SELECT ur.roleId, r.roleName
        FROM UserRoles ur
        JOIN Roles r ON ur.roleId = r.id
        WHERE ur.userId = @userId
    `, { userId });

    // 5. 檢查是否有角色
    if (userRoles.length === 0) {
        return { success: false, message: '帳號未分配角色，無法登入' };
    }

    // 6. 返回使用者資訊（不包含密碼）
    return {
        success: true,
        user: {
            id: userData.id,
            userCode: userData.userCode,
            username: userData.username,
            department: userData.department,
            position: userData.position,
            phone: userData.phone,
            extension: userData.extension,
            fax: userData.fax,
            mobile: userData.mobile,
            backupPhone: userData.backupPhone,
            email: userData.email,
            remark: userData.remark,
            status: userData.status,
            roleIds: userRoles.map(ur => ur.roleId),
            roleNames: userRoles.map(ur => ur.roleName),
            createdAt: userData.createdAt,
            updatedAt: userData.updatedAt
        }
    };
}
```

#### 1.1.2 控制器層 (`server/src/controllers/userController.ts`)

**新增方法**: `verifyLogin`

**實作位置**: 第 57-70 行

**程式碼**:
```typescript
verifyLogin: asyncHandler(async (req: Request, res: Response) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return ResponseHelper.badRequest(res, '請提供帳號和密碼');
    }

    const result = await userService.verifyLogin(username, password);
    
    if (!result.success) {
        return ResponseHelper.unauthorized(res, result.message || '登入失敗');
    }

    ResponseHelper.success(res, result.user, '登入成功');
}),
```

#### 1.1.3 路由層 (`server/src/routes/userRoutes.ts`)

**新增路由**: `POST /api/users/login`

**實作位置**: 第 8 行

**程式碼**:
```typescript
router.post('/login', userController.verifyLogin); // 登入驗證
```

### 1.2 前端登入頁面

#### 1.2.1 登入邏輯 (`src/pages/Login.tsx`)

**修改位置**: 第 21-54 行

**修改前**:
- 使用硬編碼的帳號密碼驗證（admin/admin123）
- 輸入 admin/admin123 時自動轉換為 user 用戶

**修改後**:
- 使用後端 API 驗證帳號密碼
- 比對 Users 表的帳號密碼
- 檢查用戶狀態和角色
- 保存使用者資訊和角色資訊到 localStorage

**程式碼**:
```typescript
const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);

  try {
    // 使用後端 API 驗證帳號密碼
    const response = await userService.login(username, password);
    
    if (response.success && response.data) {
      const user = response.data;
      
      // 保存使用者資訊到 localStorage
      localStorage.setItem("isAuthenticated", "true");
      localStorage.setItem("username", user.username);
      localStorage.setItem("userCode", user.userCode);
      localStorage.setItem("userName", user.username);
      localStorage.setItem("userId", user.id);
      
      // 保存角色資訊
      if (user.roleIds && user.roleIds.length > 0) {
        localStorage.setItem("roleIds", JSON.stringify(user.roleIds));
      }
      if (user.roleNames && user.roleNames.length > 0) {
        localStorage.setItem("roleNames", JSON.stringify(user.roleNames));
      }
      
      toast.success("登入成功！");
      navigate("/");
    } else {
      const errorMessage = response.error || response.message || "帳號或密碼錯誤，請重新輸入";
      toast.error(errorMessage);
      setLoading(false);
    }
  } catch (error: any) {
    console.error("登入失敗:", error);
    toast.error(error.message || "登入失敗，請稍後再試");
    setLoading(false);
  }
};
```

#### 1.2.2 前端服務層 (`src/services/userService.ts`)

**新增方法**: `login`

**實作位置**: 第 79-82 行

**程式碼**:
```typescript
/**
 * 驗證使用者登入
 */
async login(username: string, password: string): Promise<ApiResponse<User>> {
    return apiService.post<User>(API_ENDPOINTS.users.login, { username, password });
}
```

#### 1.2.3 API 配置 (`src/config/api.ts`)

**新增端點**: `users.login`

**實作位置**: 第 199 行

**程式碼**:
```typescript
users: {
  list: '/users',
  login: '/users/login',  // POST - 登入驗證
  // ... 其他端點
}
```

---

## 二、登入驗證流程

### 2.1 驗證步驟

1. **前端發送登入請求**
   - 用戶輸入帳號（username 或 userCode）和密碼
   - 前端調用 `userService.login(username, password)`
   - 發送 POST 請求到 `/api/users/login`

2. **後端驗證帳號**
   - 查詢 Users 表，根據 `username` 或 `userCode` 查找用戶
   - 如果找不到用戶，返回「帳號不存在」

3. **後端驗證密碼**
   - 比對輸入的密碼與資料庫中的密碼
   - 如果密碼不正確，返回「密碼錯誤」

4. **後端檢查用戶狀態**
   - 檢查用戶的 `status` 欄位是否為「已啟用」
   - 如果未啟用，返回「帳號未啟用，無法登入」

5. **後端檢查角色**
   - 查詢 UserRoles 表，取得用戶的角色
   - 如果沒有角色，返回「帳號未分配角色，無法登入」

6. **返回使用者資訊**
   - 返回使用者資訊（不含密碼）
   - 包含角色資訊（roleIds, roleNames）

7. **前端保存資訊**
   - 保存使用者資訊到 localStorage
   - 保存角色資訊到 localStorage
   - 導航到首頁

### 2.2 錯誤處理

| 錯誤情況 | 錯誤訊息 |
|---------|---------|
| 帳號不存在 | 「帳號不存在」 |
| 密碼錯誤 | 「密碼錯誤」 |
| 帳號未啟用 | 「帳號未啟用，無法登入」 |
| 未分配角色 | 「帳號未分配角色，無法登入」 |
| 網路錯誤 | 「登入失敗，請稍後再試」 |

---

## 三、資料庫檢查

### 3.1 Users 表結構

根據 `database/schema_all.sql` 第 810-836 行：

```sql
CREATE TABLE [dbo].[Users](
    [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
    [userCode] [NVARCHAR](50) NOT NULL UNIQUE,
    [username] [NVARCHAR](100) NOT NULL,
    [password] [NVARCHAR](255) NOT NULL,
    [status] [NVARCHAR](50) NOT NULL DEFAULT '已啟用',
    -- 其他欄位...
)
```

**必要欄位**:
- `username`: 使用者名稱（用於登入）
- `userCode`: 使用者代碼（也可用於登入）
- `password`: 密碼（明文儲存，實務上應加密）
- `status`: 狀態（必須為「已啟用」才能登入）

### 3.2 UserRoles 表結構

根據 `database/schema_all.sql` 第 839-854 行：

```sql
CREATE TABLE [dbo].[UserRoles](
    [id] [UNIQUEIDENTIFIER] NOT NULL PRIMARY KEY DEFAULT NEWID(),
    [userId] [UNIQUEIDENTIFIER] NOT NULL,
    [roleId] [UNIQUEIDENTIFIER] NOT NULL,
    [assignedAt] [DATETIME2] NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [FK_UserRoles_User] FOREIGN KEY([userId]) REFERENCES [dbo].[Users]([id]) ON DELETE CASCADE,
    CONSTRAINT [FK_UserRoles_Role] FOREIGN KEY([roleId]) REFERENCES [dbo].[Roles]([id]) ON DELETE CASCADE,
    CONSTRAINT [UQ_UserRoles_User_Role] UNIQUE([userId], [roleId])
)
```

**必要條件**:
- 用戶必須至少有一個角色才能登入
- 角色透過 UserRoles 表關聯

---

## 四、安全性考量

### 4.1 目前實作

1. **密碼儲存**: 目前使用明文儲存，不建議用於生產環境
2. **密碼傳輸**: 透過 HTTPS 傳輸（建議）
3. **會話管理**: 使用 localStorage 儲存登入狀態

### 4.2 建議改進

1. **密碼加密**: 使用 bcrypt 或類似工具加密密碼
2. **JWT Token**: 使用 JWT Token 進行會話管理
3. **密碼強度**: 實作密碼強度驗證
4. **登入嘗試限制**: 實作登入失敗次數限制
5. **密碼重置**: 實作密碼重置功能

---

## 五、測試建議

### 5.1 測試案例

1. **正常登入**
   - 輸入正確的帳號和密碼
   - 預期：登入成功，導航到首頁

2. **帳號不存在**
   - 輸入不存在的帳號
   - 預期：顯示「帳號不存在」

3. **密碼錯誤**
   - 輸入正確的帳號但錯誤的密碼
   - 預期：顯示「密碼錯誤」

4. **帳號未啟用**
   - 使用狀態為「未啟用」的帳號
   - 預期：顯示「帳號未啟用，無法登入」

5. **未分配角色**
   - 使用沒有角色的帳號
   - 預期：顯示「帳號未分配角色，無法登入」

---

## 六、相關檔案

- `server/src/services/userService.ts` - 後端使用者服務
- `server/src/controllers/userController.ts` - 後端使用者控制器
- `server/src/routes/userRoutes.ts` - 後端使用者路由
- `src/pages/Login.tsx` - 前端登入頁面
- `src/services/userService.ts` - 前端使用者服務
- `src/config/api.ts` - API 端點配置
- `database/schema_all.sql` - 資料庫結構

---

**文件建立時間**: 2025-01-15 15:00:00

---

## 七、保留 admin/admin123 自動轉為 user 帳號登入功能

**修改日期時間**: 2025-01-15 16:00:00

### 7.1 需求說明

保留特殊登入功能：當輸入 `admin` / `admin123` 時，自動轉換為 `userCode = "user"` 的帳號登入，並在登入介面顯示說明文字。

### 7.2 修改方案

#### 7.2.1 修改登入邏輯 (`src/pages/Login.tsx`)

**修改位置**: 第 21-75 行

**修改前**:
```typescript
const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);

  try {
    // 使用後端 API 驗證帳號密碼
    const response = await userService.login(username, password);
    // ...
  }
};
```

**修改後**:
```typescript
const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);

  try {
    // 特殊處理：輸入 admin/admin123 時，自動轉換為 user 帳號登入
    if (username === "admin" && password === "admin123") {
      // 查詢 userCode = "user" 的用戶
      const userResponse = await userService.getUserByUserCode("user");
      
      if (userResponse.success && userResponse.data) {
        const user = userResponse.data;
        
        // 保存使用者資訊到 localStorage
        localStorage.setItem("isAuthenticated", "true");
        localStorage.setItem("username", user.username);
        localStorage.setItem("userCode", user.userCode);
        localStorage.setItem("userName", user.username);
        localStorage.setItem("userId", user.id);
        
        // 保存角色資訊
        if (user.roleIds && user.roleIds.length > 0) {
          localStorage.setItem("roleIds", JSON.stringify(user.roleIds));
        }
        if (user.roleNames && user.roleNames.length > 0) {
          localStorage.setItem("roleNames", JSON.stringify(user.roleNames));
        }
        
        toast.success("登入成功！");
        navigate("/");
      } else {
        toast.error("找不到用戶 userCode='user'，請確認該用戶已建立");
        setLoading(false);
      }
    } else {
      // 一般登入：使用後端 API 驗證帳號密碼
      const response = await userService.login(username, password);
      // ...
    }
  }
};
```

#### 7.2.2 恢復登入介面說明 (`src/pages/Login.tsx`)

**修改位置**: 第 121-124 行

**修改前**:
```typescript
<Button type="submit" className="w-full" disabled={loading}>
  {loading ? "登入中..." : "登入"}
</Button>
</form>
```

**修改後**:
```typescript
<Button type="submit" className="w-full" disabled={loading}>
  {loading ? "登入中..." : "登入"}
</Button>
<p className="text-xs text-muted-foreground text-center mt-4">
  測試帳號: admin / 密碼: admin123（將自動轉為 user 帳號登入）
</p>
</form>
```

### 7.3 功能說明

1. **特殊登入處理**：
   - 當輸入 `admin` / `admin123` 時，系統會自動查詢 `userCode = "user"` 的用戶
   - 使用該用戶的資訊進行登入，而不是 admin 用戶
   - 如果找不到 user 用戶，會顯示錯誤訊息

2. **一般登入處理**：
   - 其他帳號密碼組合會使用後端 API 進行驗證
   - 比對 Users 表的帳號密碼
   - 檢查用戶狀態和角色

3. **登入介面說明**：
   - 在登入按鈕下方顯示測試帳號說明
   - 提示用戶可以使用 admin/admin123 登入，並說明會自動轉為 user 帳號

### 7.4 登入流程

#### 7.4.1 admin/admin123 登入流程

1. 用戶輸入 `admin` / `admin123`
2. 系統檢測到特殊帳號組合
3. 查詢 `userCode = "user"` 的用戶
4. 如果找到，使用該用戶資訊登入
5. 保存用戶資訊和角色資訊到 localStorage
6. 導航到首頁

#### 7.4.2 一般帳號登入流程

1. 用戶輸入帳號密碼（非 admin/admin123）
2. 發送 POST 請求到 `/api/users/login`
3. 後端驗證帳號密碼、狀態、角色
4. 返回使用者資訊
5. 保存用戶資訊和角色資訊到 localStorage
6. 導航到首頁

### 7.5 相關檔案

- `src/pages/Login.tsx` - 登入頁面
- `src/services/userService.ts` - 使用者服務（包含 login 和 getUserByUserCode 方法）

---

**最後更新時間**: 2025-01-15 16:00:00
