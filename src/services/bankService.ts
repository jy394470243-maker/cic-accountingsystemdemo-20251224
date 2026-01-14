/**
 * 銀行服務
 */

import { apiService, ApiResponse } from './api';
import { API_ENDPOINTS } from '@/config/api';

export interface Bank {
  id: string;
  code: string;
  name: string;
  country: string;
  swiftCode?: string | null;
  phone?: string | null;
  establishmentDate?: string | null;
  address?: string | null;
  notes?: string | null;
  status: string; // '啟用' | '停用'
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * 銀行服務
 */
export const bankService = {
  /**
   * 取得銀行列表
   */
  async getBanks(): Promise<ApiResponse<Bank[]>> {
    return apiService.get<Bank[]>(API_ENDPOINTS.banks.list);
  },

  /**
   * 取得銀行詳情
   */
  async getBankById(id: string): Promise<ApiResponse<Bank>> {
    return apiService.get<Bank>(API_ENDPOINTS.banks.detail(id));
  },

  /**
   * 新增銀行
   */
  async createBank(data: Omit<Bank, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Bank>> {
    return apiService.post<Bank>(API_ENDPOINTS.banks.create, data);
  },

  /**
   * 更新銀行
   */
  async updateBank(id: string, data: Partial<Bank>): Promise<ApiResponse<Bank>> {
    return apiService.put<Bank>(API_ENDPOINTS.banks.update(id), data);
  },

  /**
   * 刪除銀行
   */
  async deleteBank(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(API_ENDPOINTS.banks.delete(id));
  },
};



