/**
 * 分行服務
 */

import { apiService, ApiResponse } from './api';
import { API_ENDPOINTS } from '@/config/api';

export interface Branch {
  id: string;
  bankId: string;
  code: string;
  name: string;
  phone?: string | null;
  establishmentDate?: string | null;
  address?: string | null;
  notes?: string | null;
  status: string; // '啟用' | '停用'
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  // JOIN 欄位
  bankCode?: string;
  bankName?: string;
}

/**
 * 分行服務
 */
export const branchService = {
  /**
   * 取得分行列表
   */
  async getBranches(): Promise<ApiResponse<Branch[]>> {
    return apiService.get<Branch[]>(API_ENDPOINTS.branches.list);
  },

  /**
   * 根據銀行ID取得分行列表
   */
  async getBranchesByBankId(bankId: string): Promise<ApiResponse<Branch[]>> {
    return apiService.get<Branch[]>(API_ENDPOINTS.branches.byBankId(bankId));
  },

  /**
   * 根據銀行代碼取得分行列表
   */
  async getBranchesByBankCode(bankCode: string): Promise<ApiResponse<Branch[]>> {
    return apiService.get<Branch[]>(API_ENDPOINTS.branches.byBankCode(bankCode));
  },

  /**
   * 取得分行詳情
   */
  async getBranchById(id: string): Promise<ApiResponse<Branch>> {
    return apiService.get<Branch>(API_ENDPOINTS.branches.detail(id));
  },

  /**
   * 新增分行
   */
  async createBranch(data: Omit<Branch, 'id' | 'createdAt' | 'updatedAt' | 'bankCode' | 'bankName'>): Promise<ApiResponse<Branch>> {
    return apiService.post<Branch>(API_ENDPOINTS.branches.create, data);
  },

  /**
   * 更新分行
   */
  async updateBranch(id: string, data: Partial<Branch>): Promise<ApiResponse<Branch>> {
    return apiService.put<Branch>(API_ENDPOINTS.branches.update(id), data);
  },

  /**
   * 刪除分行
   */
  async deleteBranch(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(API_ENDPOINTS.branches.delete(id));
  },
};



