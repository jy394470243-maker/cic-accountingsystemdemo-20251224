/**
 * 銀行帳戶服務
 */

import { apiService, ApiResponse } from './api';
import { API_ENDPOINTS } from '@/config/api';

export interface BankAccount {
  id: string;
  bankId: string;
  branchId?: string | null;
  accountNumber: string;
  accountName: string;
  accountType: string;
  currency: string;
  ownerType?: string | null;
  ownerId?: string | null;
  feeAmount?: number | null;
  delayDays?: number | null;
  balance: number;
  status: string; // '正常' | '停用'
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  // JOIN 欄位
  bankCode?: string;
  bankName?: string;
  branchCode?: string;
  branchName?: string;
  ownerName?: string;
}

/**
 * 銀行帳戶服務
 */
export const bankAccountService = {
  /**
   * 取得銀行帳戶列表
   */
  async getBankAccounts(): Promise<ApiResponse<BankAccount[]>> {
    return apiService.get<BankAccount[]>(API_ENDPOINTS.bankAccounts.list);
  },

  /**
   * 取得銀行帳戶詳情
   */
  async getBankAccountById(id: string): Promise<ApiResponse<BankAccount>> {
    return apiService.get<BankAccount>(API_ENDPOINTS.bankAccounts.detail(id));
  },

  /**
   * 新增銀行帳戶
   */
  async createBankAccount(data: Omit<BankAccount, 'id' | 'createdAt' | 'updatedAt' | 'bankCode' | 'bankName' | 'branchCode' | 'branchName' | 'ownerName'>): Promise<ApiResponse<BankAccount>> {
    return apiService.post<BankAccount>(API_ENDPOINTS.bankAccounts.create, data);
  },

  /**
   * 更新銀行帳戶
   */
  async updateBankAccount(id: string, data: Partial<BankAccount>): Promise<ApiResponse<BankAccount>> {
    return apiService.put<BankAccount>(API_ENDPOINTS.bankAccounts.update(id), data);
  },

  /**
   * 刪除銀行帳戶
   */
  async deleteBankAccount(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(API_ENDPOINTS.bankAccounts.delete(id));
  },
};



