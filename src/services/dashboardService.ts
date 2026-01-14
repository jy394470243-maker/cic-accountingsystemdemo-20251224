/**
 * 儀表板相關 API Service
 */

import { apiService, ApiResponse } from './api';
import { API_ENDPOINTS } from '@/config/api';

export interface DashboardStat {
  title: string;
  value: string;
  change: string;
  changeType: 'positive' | 'negative';
  icon: string;
}

export interface DashboardTransaction {
  title: string;
  company: string;
  date: string;
  category: string;
  amount: string;
  isIncome: boolean;
  categoryColor: 'income' | 'expense' | 'service';
}

export interface QuickAction {
  icon: string;
  title: string;
  description: string;
}

/**
 * 儀表板服務
 */
export const dashboardService = {
  /**
   * 取得統計數據
   */
  async getStats(): Promise<ApiResponse<DashboardStat[]>> {
    return apiService.get<DashboardStat[]>(API_ENDPOINTS.dashboard.stats);
  },

  /**
   * 取得最近交易
   */
  async getTransactions(): Promise<ApiResponse<DashboardTransaction[]>> {
    return apiService.get<DashboardTransaction[]>(API_ENDPOINTS.dashboard.transactions);
  },

  /**
   * 取得快速操作
   */
  async getQuickActions(): Promise<ApiResponse<QuickAction[]>> {
    return apiService.get<QuickAction[]>(API_ENDPOINTS.dashboard.quickActions);
  },
};
