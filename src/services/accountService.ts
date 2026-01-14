/**
 * 會計科目相關 API Service
 */

import { apiService, ApiResponse } from './api';
import { API_ENDPOINTS } from '@/config/api';

export interface AccountSubject {
  id: string;
  code: string;
  childCode?: string;
  fullcode: string;
  name: string;
  subjectEnglishName?: string | null;
  accountType: string;
  parentId?: string | null;
  description?: string | null;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  createdBy?: string | null;
  updatedBy?: string | null;
}

export interface BankAccount {
  id: string;
  accountNumber: string;
  bankName: string;
  branchName?: string;
  accountName: string;
  balance: number;
}

/**
 * 會計科目服務
 */
export const accountService = {
  /**
   * 取得會計科目列表
   */
  async getAccountSubjects(): Promise<ApiResponse<AccountSubject[]>> {
    // TODO: 實作 API 呼叫
    return apiService.get<AccountSubject[]>(API_ENDPOINTS.accountSubjects.list);
  },

  /**
   * 取得會計科目詳情
   */
  async getAccountSubjectById(id: string): Promise<ApiResponse<AccountSubject>> {
    // TODO: 實作 API 呼叫
    return apiService.get<AccountSubject>(API_ENDPOINTS.accountSubjects.detail(id));
  },

  /**
   * 新增會計科目
   */
  async createAccountSubject(data: Omit<AccountSubject, 'id'>): Promise<ApiResponse<AccountSubject>> {
    // TODO: 實作 API 呼叫
    return apiService.post<AccountSubject>(API_ENDPOINTS.accountSubjects.create, data);
  },

  /**
   * 更新會計科目
   */
  async updateAccountSubject(id: string, data: Partial<AccountSubject>): Promise<ApiResponse<AccountSubject>> {
    // TODO: 實作 API 呼叫
    return apiService.put<AccountSubject>(API_ENDPOINTS.accountSubjects.update(id), data);
  },

  /**
   * 刪除會計科目
   */
  async deleteAccountSubject(id: string): Promise<ApiResponse<void>> {
    // TODO: 實作 API 呼叫
    return apiService.delete<void>(API_ENDPOINTS.accountSubjects.delete(id));
  },

  /**
   * 根據 fullcode 保存會計科目（新增或更新）
   */
  async saveAccountSubjectByFullcode(data: Omit<AccountSubject, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<AccountSubject>> {
    return apiService.post<AccountSubject>('/accounts/save', data);
  },

  /**
   * 取得銀行帳戶列表
   */
  async getBankAccounts(): Promise<ApiResponse<BankAccount[]>> {
    // TODO: 實作 API 呼叫
    return apiService.get<BankAccount[]>(API_ENDPOINTS.bankAccounts.list);
  },

  /**
   * 新增銀行帳戶
   */
  async createBankAccount(data: Omit<BankAccount, 'id'>): Promise<ApiResponse<BankAccount>> {
    // TODO: 實作 API 呼叫
    return apiService.post<BankAccount>(API_ENDPOINTS.bankAccounts.create, data);
  },
};
