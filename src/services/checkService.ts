/**
 * 支票相關 API Service
 */

import { apiService, ApiResponse } from './api';
import { API_ENDPOINTS } from '@/config/api';

export interface CheckEntry {
  id?: string;
  accountId: string;  // 資料庫欄位
  accountCode?: string;  // 顯示用（從後端 JOIN 取得）
  accountName?: string;  // 顯示用（從後端 JOIN 取得）
  description?: string;
  debit: number;
  credit: number;
  projectId?: string | null;
  sequence?: number;
}

export interface Check {
  id: string;
  checkNumber: string;
  amount: number;
  bankAccountId: string;  // 資料庫欄位
  bankAccount?: string;  // 顯示用（從後端 JOIN 取得）
  bankDelayDays?: number;  // 從 BankAccounts 取得
  payee: string;
  issueDate: string;
  dueDate: string;
  status: string;
  checkType: "開立" | "收受";  // 資料庫欄位
  type?: "開立" | "收受";  // 顯示用（對應 checkType）
  isConsignment: boolean;
  projectId?: string | null;  // 資料庫欄位
  project?: string;  // 顯示用（從後端 JOIN 取得）
  notes?: string;
  issueEntries?: CheckEntry[];  // 開立分錄（對應 CheckEntries，entryType = 'Issue'）
  cashEntries?: CheckEntry[];  // 兌現分錄（對應 CheckEntries，entryType = 'Cash'）
  createdAt?: string;
  updatedAt?: string;
}

export interface CommonCheck {
  id: string;
  name: string;
  checkType: string;
  bankAccountId: string;
  amount?: number | null;
  payee: string;
  project?: string | null;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
  // JOIN 欄位（從後端回傳）
  bankAccountNumber?: string;
  bankAccountName?: string;
  bankName?: string;
  branchName?: string;
  projectId?: string;
  projectCode?: string;
  projectName?: string;
  projectCompany?: string;
}

/**
 * 支票服務
 */
export const checkService = {
  /**
   * 取得支票列表
   */
  async getChecks(): Promise<ApiResponse<Check[]>> {
    // TODO: 實作 API 呼叫
    return apiService.get<Check[]>(API_ENDPOINTS.checks.list);
  },

  /**
   * 取得支票詳情
   */
  async getCheckById(id: string): Promise<ApiResponse<Check>> {
    // TODO: 實作 API 呼叫
    return apiService.get<Check>(API_ENDPOINTS.checks.detail(id));
  },

  /**
   * 新增支票
   */
  async createCheck(data: Omit<Check, 'id'>): Promise<ApiResponse<Check>> {
    // TODO: 實作 API 呼叫
    return apiService.post<Check>(API_ENDPOINTS.checks.create, data);
  },

  /**
   * 更新支票
   */
  async updateCheck(id: string, data: Partial<Check>): Promise<ApiResponse<Check>> {
    // TODO: 實作 API 呼叫
    return apiService.put<Check>(API_ENDPOINTS.checks.update(id), data);
  },

  /**
   * 刪除支票
   */
  async deleteCheck(id: string): Promise<ApiResponse<void>> {
    // TODO: 實作 API 呼叫
    return apiService.delete<void>(API_ENDPOINTS.checks.delete(id));
  },

  /**
   * 取得到期支票
   */
  async getMaturityChecks(): Promise<ApiResponse<Check[]>> {
    // TODO: 實作 API 呼叫
    return apiService.get<Check[]>(API_ENDPOINTS.checks.maturity);
  },

  /**
   * 收受支票
   */
  async receiveCheck(data: Omit<Check, 'id'>): Promise<ApiResponse<Check>> {
    // TODO: 實作 API 呼叫
    return apiService.post<Check>(API_ENDPOINTS.checks.receive, data);
  },

  /**
   * 取得常用支票列表
   */
  async getCommonChecks(): Promise<ApiResponse<CommonCheck[]>> {
    // TODO: 實作 API 呼叫
    return apiService.get<CommonCheck[]>(API_ENDPOINTS.commonChecks.list);
  },

  /**
   * 取得常用支票詳情
   */
  async getCommonCheckById(id: string): Promise<ApiResponse<CommonCheck>> {
    // TODO: 實作 API 呼叫
    return apiService.get<CommonCheck>(API_ENDPOINTS.commonChecks.detail(id));
  },

  /**
   * 新增常用支票
   */
  async createCommonCheck(data: Omit<CommonCheck, 'id'>): Promise<ApiResponse<CommonCheck>> {
    // TODO: 實作 API 呼叫
    return apiService.post<CommonCheck>(API_ENDPOINTS.commonChecks.create, data);
  },

  /**
   * 更新常用支票
   */
  async updateCommonCheck(id: string, data: Partial<CommonCheck>): Promise<ApiResponse<CommonCheck>> {
    // TODO: 實作 API 呼叫
    return apiService.put<CommonCheck>(API_ENDPOINTS.commonChecks.update(id), data);
  },

  /**
   * 刪除常用支票
   */
  async deleteCommonCheck(id: string): Promise<ApiResponse<void>> {
    // TODO: 實作 API 呼叫
    return apiService.delete<void>(API_ENDPOINTS.commonChecks.delete(id));
  },
};
