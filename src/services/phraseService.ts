/**
 * 片語相關 API Service
 */

import { apiService, ApiResponse } from './api';
import { API_ENDPOINTS } from '@/config/api';

export interface Phrase {
  id: string;
  code: string;
  content: string;
  accountCode: string;
  accountName: string;
  createdAt?: string;
}

/**
 * 片語服務
 */
export const phraseService = {
  /**
   * 取得片語列表
   */
  async getPhrases(): Promise<ApiResponse<Phrase[]>> {
    return apiService.get<Phrase[]>(API_ENDPOINTS.phrases.list);
  },

  /**
   * 取得片語詳情
   */
  async getPhraseById(id: string): Promise<ApiResponse<Phrase>> {
    return apiService.get<Phrase>(API_ENDPOINTS.phrases.detail(id));
  },

  /**
   * 新增片語
   */
  async createPhrase(data: Omit<Phrase, 'id'>): Promise<ApiResponse<Phrase>> {
    return apiService.post<Phrase>(API_ENDPOINTS.phrases.create, data);
  },

  /**
   * 更新片語
   */
  async updatePhrase(id: string, data: Partial<Phrase>): Promise<ApiResponse<Phrase>> {
    return apiService.put<Phrase>(API_ENDPOINTS.phrases.update(id), data);
  },

  /**
   * 刪除片語
   */
  async deletePhrase(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(API_ENDPOINTS.phrases.delete(id));
  },
};
