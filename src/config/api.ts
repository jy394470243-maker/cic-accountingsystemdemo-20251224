/**
 * API Configuration
 * 集中管理所有 API endpoints
 */

// API Base URL - 本地 MSSQL 後端服務器
// 優先順序：環境變數 > 自動偵測 > 預設值
// 自動偵測：根據當前頁面的 hostname 自動設定後端地址
function getApiBaseUrl(): string {
  // 如果設定了環境變數，優先使用
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  
  // 自動偵測：根據當前頁面的 hostname 和 port 推斷後端地址
  const hostname = window.location.hostname;
  const protocol = window.location.protocol;
  
  // 如果是 localhost 或 127.0.0.1，使用 localhost:3001
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:3001/api';
  }
  
  // 否則使用相同的 hostname，後端端口為 3001
  return `${protocol}//${hostname}:3001/api`;
}

export const API_BASE_URL = getApiBaseUrl();

/**
 * API Endpoints
 */
export const API_ENDPOINTS = {
  // 會計科目 (Account Subjects) - 對應後端 /api/accounts
  accountSubjects: {
    list: '/accounts',                      // GET - 取得科目列表
    detail: (id: string) => `/accounts/${id}`,  // GET - 取得科目詳情
    create: '/accounts',                    // POST - 新增科目
    update: (id: string) => `/accounts/${id}`,  // PUT - 更新科目
    delete: (id: string) => `/accounts/${id}`,  // DELETE - 刪除科目
  },

  // 銀行 (Banks)
  banks: {
    list: '/banks',                         // GET - 取得銀行列表
    detail: (id: string) => `/banks/${id}`, // GET - 取得銀行詳情
    create: '/banks',                       // POST - 新增銀行
    update: (id: string) => `/banks/${id}`, // PUT - 更新銀行
    delete: (id: string) => `/banks/${id}`, // DELETE - 刪除銀行
    branches: (bankId: string) => `/banks/${bankId}/branches`, // GET - 取得分行列表
  },

  // 銀行帳戶 (Bank Accounts)
  bankAccounts: {
    list: '/bank-accounts',                 // GET - 取得帳戶列表
    detail: (id: string) => `/bank-accounts/${id}`, // GET - 取得帳戶詳情
    create: '/bank-accounts',               // POST - 新增帳戶
    update: (id: string) => `/bank-accounts/${id}`, // PUT - 更新帳戶
    delete: (id: string) => `/bank-accounts/${id}`, // DELETE - 刪除帳戶
  },

  // 分行 (Branches)
  branches: {
    list: '/branches',                      // GET - 取得分行列表
    detail: (id: string) => `/branches/${id}`, // GET - 取得分行詳情
    create: '/branches',                    // POST - 新增分行
    update: (id: string) => `/branches/${id}`, // PUT - 更新分行
    delete: (id: string) => `/branches/${id}`, // DELETE - 刪除分行
    byBankId: (bankId: string) => `/branches/bank/${bankId}`, // GET - 根據銀行ID取得分行
    byBankCode: (bankCode: string) => `/branches/bank-code/${bankCode}`, // GET - 根據銀行代碼取得分行
  },
  
  // 分行聯絡人 (Branch Contacts)
  branchContacts: {
    list: '/branch-contacts',                      // GET - 取得聯絡人列表
    detail: (id: string) => `/branch-contacts/${id}`, // GET - 取得聯絡人詳情
    create: '/branch-contacts',                    // POST - 新增聯絡人
    batch: '/branch-contacts/batch',               // POST - 批次新增聯絡人
    update: (id: string) => `/branch-contacts/${id}`, // PUT - 更新聯絡人
    delete: (id: string) => `/branch-contacts/${id}`, // DELETE - 刪除聯絡人
    byBranchId: (branchId: string) => `/branch-contacts/branch/${branchId}`, // GET - 根據分行ID取得聯絡人
  },

  // 支票 (Checks)
  checks: {
    list: '/checks',                        // GET - 取得支票列表
    detail: (id: string) => `/checks/${id}`, // GET - 取得支票詳情
    create: '/checks',                      // POST - 新增支票
    update: (id: string) => `/checks/${id}`, // PUT - 更新支票
    delete: (id: string) => `/checks/${id}`, // DELETE - 刪除支票
    maturity: '/checks/maturity',           // GET - 取得到期支票
    receive: '/checks/receive',             // POST - 收受支票
  },

  // 常用支票 (Common Checks)
  commonChecks: {
    list: '/common-checks',                 // GET - 取得常用支票列表
    detail: (id: string) => `/common-checks/${id}`, // GET - 取得常用支票詳情
    create: '/common-checks',               // POST - 新增常用支票
    update: (id: string) => `/common-checks/${id}`, // PUT - 更新常用支票
    delete: (id: string) => `/common-checks/${id}`, // DELETE - 刪除常用支票
  },

  // 傳票 (Vouchers)
  vouchers: {
    list: '/vouchers',                      // GET - 取得傳票列表
    detail: (id: string) => `/vouchers/${id}`, // GET - 取得傳票詳情
    create: '/vouchers',                    // POST - 新增傳票
    update: (id: string) => `/vouchers/${id}`, // PUT - 更新傳票
    delete: (id: string) => `/vouchers/${id}`, // DELETE - 刪除傳票
  },

  // 常用傳票 (Common Vouchers)
  commonVouchers: {
    list: '/common-vouchers',               // GET - 取得常用傳票列表
    detail: (id: string) => `/common-vouchers/${id}`, // GET - 取得常用傳票詳情
    create: '/common-vouchers',             // POST - 新增常用傳票
    update: (id: string) => `/common-vouchers/${id}`, // PUT - 更新常用傳票
    delete: (id: string) => `/common-vouchers/${id}`, // DELETE - 刪除常用傳票
  },

  // 專案 (Projects)
  projects: {
    list: '/projects',                      // GET - 取得專案列表
    detail: (id: string) => `/projects/${id}`, // GET - 取得專案詳情
    create: '/projects',                    // POST - 新增專案
    update: (id: string) => `/projects/${id}`, // PUT - 更新專案
    delete: (id: string) => `/projects/${id}`, // DELETE - 刪除專案
  },

  // 現金流量 (Cash Flow)
  cashFlow: {
    report: '/cash-flow/report',            // GET - 取得現金流量報表
    export: '/cash-flow/export',            // GET - 匯出現金流量
    data: '/cash-flow/data',                // GET - 取得現金流量數據
    checkData: '/cash-flow/check-data',     // GET - 取得支票數據
  },

  // 財務報表 (Financial Reports)
  reports: {
    trialBalance: '/reports/trial-balance',        // GET - 試算表
    balanceSheet: '/reports/balance-sheet',        // GET - 資產負債表
    incomeStatement: '/reports/income-statement',  // GET - 損益表
  },

  // 儀表板 (Dashboard)
  dashboard: {
    stats: '/dashboard/stats',              // GET - 統計數據
    transactions: '/dashboard/transactions', // GET - 最近交易
    quickActions: '/dashboard/quick-actions', // GET - 快速操作
  },

  // 片語 (Phrases)
  phrases: {
    list: '/phrases',                       // GET - 取得片語列表
    detail: (id: string) => `/phrases/${id}`, // GET - 取得片語詳情
    create: '/phrases',                     // POST - 新增片語
    update: (id: string) => `/phrases/${id}`, // PUT - 更新片語
    delete: (id: string) => `/phrases/${id}`, // DELETE - 刪除片語
  },

  // 廠商資料 (Vendors)
  vendors: {
    list: '/vendors',                       // GET - 取得廠商列表
    detail: (id: string) => `/vendors/${id}`, // GET - 取得廠商詳情
    create: '/vendors',                     // POST - 新增廠商
    update: (id: string) => `/vendors/${id}`, // PUT - 更新廠商
    delete: (id: string) => `/vendors/${id}`, // DELETE - 刪除廠商
  },

  // 客戶資料 (Customers)
  customers: {
    list: '/customers',                     // GET - 取得客戶列表
    detail: (id: string) => `/customers/${id}`, // GET - 取得客戶詳情
    create: '/customers',                   // POST - 新增客戶
    update: (id: string) => `/customers/${id}`, // PUT - 更新客戶
    delete: (id: string) => `/customers/${id}`, // DELETE - 刪除客戶
  },

  // 公司資料 (Companies)
  companies: {
    list: '/companies',                     // GET - 取得公司列表
  },

  // 角色權限管理 (Roles & Permissions)
  roles: {
    list: '/roles',                         // GET - 取得角色列表
    detail: (id: string) => `/roles/${id}`, // GET - 取得角色詳情
    create: '/roles',                       // POST - 新增角色
    update: (id: string) => `/roles/${id}`, // PUT - 更新角色
    delete: (id: string) => `/roles/${id}`, // DELETE - 刪除角色
  },
  permissions: {
    list: '/permissions',                   // GET - 取得權限列表
  },

  // 使用者管理 (Users)
  users: {
    list: '/users',                         // GET - 取得使用者列表
    login: '/users/login',                  // POST - 登入驗證
    detail: (id: string) => `/users/${id}`, // GET - 取得使用者詳情
    byUsername: '/users/by-username',       // GET - 根據 username 取得使用者
    byUserCode: '/users/by-usercode',        // GET - 根據 userCode 取得使用者
    create: '/users',                       // POST - 新增使用者
    update: (id: string) => `/users/${id}`, // PUT - 更新使用者
    delete: (id: string) => `/users/${id}`, // DELETE - 刪除使用者
  },

  // 上傳檔案 (File Upload)
  upload: {
    file: '/upload/file',                   // POST - 上傳單一檔案
    files: '/upload/files',                 // POST - 上傳多個檔案
  },

  // 固定資產 (Fixed Assets)
  fixedAssets: {
    list: '/fixed-assets',                  // GET - 取得固定資產列表
    detail: (id: string) => `/fixed-assets/${id}`, // GET - 取得固定資產詳情
    create: '/fixed-assets',                // POST - 新增固定資產
    update: (id: string) => `/fixed-assets/${id}`, // PUT - 更新固定資產
    delete: (id: string) => `/fixed-assets/${id}`, // DELETE - 刪除固定資產
    depreciationRecords: (fixedAssetId: string) => `/fixed-assets/${fixedAssetId}/depreciation-records`, // GET - 取得折舊紀錄
    createDepreciationRecord: '/fixed-assets/depreciation-records', // POST - 新增折舊紀錄
    maintenanceRecords: (fixedAssetId: string) => `/fixed-assets/${fixedAssetId}/maintenance-records`, // GET - 取得維護保養紀錄
    createMaintenanceRecord: '/fixed-assets/maintenance-records', // POST - 新增維護保養紀錄
    updateMaintenanceRecord: (id: string) => `/fixed-assets/maintenance-records/${id}`, // PUT - 更新維護保養紀錄
    deleteMaintenanceRecord: (id: string) => `/fixed-assets/maintenance-records/${id}`, // DELETE - 刪除維護保養紀錄
  },
};

/**
 * API Error Messages
 */
export const API_ERROR_MESSAGES = {
  NETWORK_ERROR: '網路連線錯誤，請檢查網路連線',
  SERVER_ERROR: '伺服器錯誤，請稍後再試',
  UNAUTHORIZED: '未授權，請重新登入',
  FORBIDDEN: '沒有權限執行此操作',
  NOT_FOUND: '找不到資源',
  VALIDATION_ERROR: '資料驗證失敗',
  TIMEOUT: '請求超時，請稍後再試',
};
