/**
 * 現金流量相關 API Service
 */

import { apiService, ApiResponse } from './api';
import { API_ENDPOINTS } from '@/config/api';

export interface CashFlowData {
  date: string;
  [key: string]: number | string;
}

export interface CheckData {
  date: string;
  收受支票: number;
  開立支票: number;
}

/**
 * 現金流量服務
 */
export const cashFlowService = {
  /**
   * 取得現金流量報表
   */
  async getReport(): Promise<ApiResponse<any>> {
    return apiService.get(API_ENDPOINTS.cashFlow.report);
  },

  /**
   * 匯出現金流量
   */
  async export(): Promise<ApiResponse<any>> {
    return apiService.get(API_ENDPOINTS.cashFlow.export);
  },

  /**
   * 取得現金流量數據
   */
  async getCashFlowData(): Promise<ApiResponse<CashFlowData[]>> {
    return apiService.get<CashFlowData[]>(API_ENDPOINTS.cashFlow.data);
  },

  /**
   * 取得支票數據
   */
  async getCheckData(): Promise<ApiResponse<CheckData[]>> {
    return apiService.get<CheckData[]>(API_ENDPOINTS.cashFlow.checkData);
  },
};
