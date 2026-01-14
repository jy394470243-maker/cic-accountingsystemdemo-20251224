/**
 * 分行聯絡人服務
 */

import { apiService, ApiResponse } from './api';
import { API_ENDPOINTS } from '@/config/api';

export interface BranchContact {
  id: string;
  branchId: string;
  priority: string;
  name: string;
  phone?: string | null;
  notes?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * 分行聯絡人服務
 */
export const branchContactService = {
  /**
   * 取得所有聯絡人
   */
  async getBranchContacts(): Promise<ApiResponse<BranchContact[]>> {
    return apiService.get<BranchContact[]>(API_ENDPOINTS.branchContacts.list);
  },

  /**
   * 根據分行ID取得聯絡人列表
   */
  async getBranchContactsByBranchId(branchId: string): Promise<ApiResponse<BranchContact[]>> {
    return apiService.get<BranchContact[]>(API_ENDPOINTS.branchContacts.byBranchId(branchId));
  },

  /**
   * 取得聯絡人詳情
   */
  async getBranchContactById(id: string): Promise<ApiResponse<BranchContact>> {
    return apiService.get<BranchContact>(API_ENDPOINTS.branchContacts.detail(id));
  },

  /**
   * 新增聯絡人
   */
  async createBranchContact(data: Omit<BranchContact, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<BranchContact>> {
    return apiService.post<BranchContact>(API_ENDPOINTS.branchContacts.create, data);
  },

  /**
   * 批次新增聯絡人
   */
  async createBranchContacts(branchId: string, contacts: Omit<BranchContact, 'id' | 'branchId' | 'createdAt' | 'updatedAt'>[]): Promise<ApiResponse<BranchContact[]>> {
    return apiService.post<BranchContact[]>(API_ENDPOINTS.branchContacts.batch, { branchId, contacts });
  },

  /**
   * 更新聯絡人
   */
  async updateBranchContact(id: string, data: Partial<BranchContact>): Promise<ApiResponse<BranchContact>> {
    return apiService.put<BranchContact>(API_ENDPOINTS.branchContacts.update(id), data);
  },

  /**
   * 刪除聯絡人
   */
  async deleteBranchContact(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(API_ENDPOINTS.branchContacts.delete(id));
  },
};



