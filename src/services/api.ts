/**
 * API Service Layer
 * 統一處理所有 API 請求
 */

import { API_BASE_URL, API_ERROR_MESSAGES } from '@/config/api';

/**
 * API Response 介面
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

/**
 * API Request Options
 */
interface RequestOptions extends RequestInit {
  timeout?: number;
}

/**
 * API Service Class
 */
class ApiService {
  private baseURL: string;
  private defaultTimeout: number = 60000; // 60 seconds

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  /**
   * 通用請求方法
   */
  private async request<T>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<ApiResponse<T>> {
    const { timeout = this.defaultTimeout, ...fetchOptions } = options;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        ...fetchOptions,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...fetchOptions.headers,
        },
      });

      clearTimeout(timeoutId);

      const data = await response.json();

      if (!response.ok) {
        // 後端錯誤回應可能包含 error 或 message 欄位
        const errorMessage = data.error || data.message || this.getErrorMessage(response.status);
        return {
          success: false,
          error: errorMessage,
          message: errorMessage, // 同時提供 message 欄位以確保兼容
        };
      }

      // 如果後端回應已經符合 ApiResponse 格式，則直接返回
      if (data && typeof data === 'object' && 'success' in data) {
        // 確保 error 和 message 欄位都存在（如果有的話）
        if (data.error && !data.message) {
          data.message = data.error;
        }
        if (data.message && !data.error) {
          data.error = data.message;
        }
        return data as ApiResponse<T>;
      }

      return {
        success: true,
        data,
      };
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          return {
            success: false,
            error: API_ERROR_MESSAGES.TIMEOUT,
          };
        }
        return {
          success: false,
          error: API_ERROR_MESSAGES.NETWORK_ERROR,
        };
      }

      return {
        success: false,
        error: API_ERROR_MESSAGES.SERVER_ERROR,
      };
    }
  }

  /**
   * 根據 HTTP 狀態碼取得錯誤訊息
   */
  private getErrorMessage(status: number): string {
    switch (status) {
      case 401:
        return API_ERROR_MESSAGES.UNAUTHORIZED;
      case 403:
        return API_ERROR_MESSAGES.FORBIDDEN;
      case 404:
        return API_ERROR_MESSAGES.NOT_FOUND;
      case 422:
        return API_ERROR_MESSAGES.VALIDATION_ERROR;
      case 500:
      case 502:
      case 503:
        return API_ERROR_MESSAGES.SERVER_ERROR;
      default:
        return API_ERROR_MESSAGES.SERVER_ERROR;
    }
  }

  /**
   * GET 請求
   */
  async get<T>(endpoint: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'GET',
    });
  }

  /**
   * POST 請求
   */
  async post<T>(
    endpoint: string,
    body?: any,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  /**
   * PUT 請求
   */
  async put<T>(
    endpoint: string,
    body?: any,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  /**
   * DELETE 請求
   */
  async delete<T>(endpoint: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'DELETE',
    });
  }

  /**
   * 上傳檔案
   */
  async uploadFile<T>(
    endpoint: string,
    file: File,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    const formData = new FormData();
    formData.append('file', file);

    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: formData,
      headers: {
        // 不設定 Content-Type，讓瀏覽器自動設定 multipart/form-data
        ...options?.headers,
      },
    });
  }

  /**
   * 上傳多個檔案
   */
  async uploadFiles<T>(
    endpoint: string,
    files: File[],
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });

    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: formData,
      headers: {
        ...options?.headers,
      },
    });
  }
}

// 導出 API Service 實例
export const apiService = new ApiService(API_BASE_URL);

// 導出類型
export type { ApiResponse };
