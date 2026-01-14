/**
 * 公司資料 API Service
 */

import { apiService, ApiResponse } from './api';
import { API_ENDPOINTS } from '@/config/api';

export interface Company {
  id: string;
  companyCode: string;
  companyName: string;
}

/**
 * 公司服務
 */
export const companyService = {
  /**
   * 取得公司列表（簡化版，僅用於下拉選單）
   */
  async getCompanies(): Promise<ApiResponse<Company[]>> {
    return apiService.get<Company[]>(API_ENDPOINTS.companies.list);
  },
};



