/**
 * 財務報表相關 API Service
 */

import { apiService, ApiResponse } from './api';
import { API_ENDPOINTS } from '@/config/api';

export interface TrialBalanceItem {
  code: string;
  name: string;
  debit: number;
  credit: number;
  hasVoucher: boolean;
}

export interface AccountItem {
  code: string;
  name: string;
  balance?: number;
  amount?: number;
  hasVoucher: boolean;
}

/**
 * 財務報表服務
 */
export const reportService = {
  /**
   * 取得試算表
   */
  async getTrialBalance(): Promise<ApiResponse<TrialBalanceItem[]>> {
    return apiService.get<TrialBalanceItem[]>(API_ENDPOINTS.reports.trialBalance);
  },

  /**
   * 取得資產負債表
   */
  async getBalanceSheet(): Promise<ApiResponse<{
    assets: AccountItem[];
    liabilities: AccountItem[];
    equity: AccountItem[];
  }>> {
    return apiService.get(API_ENDPOINTS.reports.balanceSheet);
  },

  /**
   * 取得損益表
   */
  async getIncomeStatement(): Promise<ApiResponse<{
    revenue: AccountItem[];
    expenses: AccountItem[];
  }>> {
    return apiService.get(API_ENDPOINTS.reports.incomeStatement);
  },
};
