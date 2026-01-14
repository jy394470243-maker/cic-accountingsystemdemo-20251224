/**
 * 傳票相關 API Service
 */

import { apiService, ApiResponse } from './api';
import { API_ENDPOINTS } from '@/config/api';

export interface VoucherEntry {
  id: string;
  voucherId?: string;
  accountId?: string; // 資料庫欄位
  accountCode?: string; // 從 AccountSubjects JOIN 取得
  accountName?: string; // 從 AccountSubjects JOIN 取得
  description?: string;
  debit: number; // 資料庫欄位名稱
  credit: number; // 資料庫欄位名稱
  debitAmount?: number; // 前台顯示用（與 debit 相同）
  creditAmount?: number; // 前台顯示用（與 credit 相同）
  projectId?: string; // 資料庫欄位
  project?: string; // 從 Projects JOIN 取得
  projectName?: string; // 從 Projects JOIN 取得
  sequence?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Voucher {
  id: string;
  serialNumber: string; // 流水編號（系統自動編號）
  voucherNumber?: string | null; // 傳票編號（已過帳才顯示）
  date: string;
  projectId?: string | null; // 資料庫欄位
  project?: string; // 從 Projects JOIN 取得（前台顯示用）
  projectName?: string; // 從 Projects JOIN 取得
  remarks?: string; // 資料庫欄位名稱（交易摘要）
  description?: string; // 前台顯示用（與 remarks 相同）
  amount?: number | null;
  status: string;
  source?: string | null;
  accountant?: string | null;
  supervisor?: string | null;
  accountantReviewTime?: string | null; // 會計人員審核時間
  supervisorReviewTime?: string | null; // 主管審核時間
  createdBy?: string | null;
  createdAt?: string;
  updatedAt?: string;
  entries?: VoucherEntry[];
}

export interface CommonVoucher {
  id: string;
  code: string;
  name: string;
  remark?: string | null;
  autoTransfer: boolean;
  transferDay?: number | null;
  createdAt: string;
  updatedAt: string;
  entries?: VoucherEntry[];
}

/**
 * 傳票服務
 */
export const voucherService = {
  /**
   * 取得傳票列表
   */
  async getVouchers(): Promise<ApiResponse<Voucher[]>> {
    // TODO: 實作 API 呼叫
    return apiService.get<Voucher[]>(API_ENDPOINTS.vouchers.list);
  },

  /**
   * 取得傳票詳情
   */
  async getVoucherById(id: string): Promise<ApiResponse<Voucher>> {
    // TODO: 實作 API 呼叫
    return apiService.get<Voucher>(API_ENDPOINTS.vouchers.detail(id));
  },

  /**
   * 新增傳票
   */
  async createVoucher(data: Omit<Voucher, 'id'>): Promise<ApiResponse<Voucher>> {
    // 使用較長的超時時間（90秒），因為可能涉及批量插入
    return apiService.post<Voucher>(API_ENDPOINTS.vouchers.create, data, {
      timeout: 90000
    });
  },

  /**
   * 更新傳票
   */
  async updateVoucher(id: string, data: Partial<Voucher>): Promise<ApiResponse<Voucher>> {
    // 使用較長的超時時間（90秒），因為可能涉及批量插入
    return apiService.put<Voucher>(API_ENDPOINTS.vouchers.update(id), data, {
      timeout: 90000
    });
  },

  /**
   * 刪除傳票
   */
  async deleteVoucher(id: string): Promise<ApiResponse<void>> {
    // TODO: 實作 API 呼叫
    return apiService.delete<void>(API_ENDPOINTS.vouchers.delete(id));
  },

  /**
   * 取得常用傳票列表
   */
  async getCommonVouchers(): Promise<ApiResponse<CommonVoucher[]>> {
    // TODO: 實作 API 呼叫
    return apiService.get<CommonVoucher[]>(API_ENDPOINTS.commonVouchers.list);
  },

  /**
   * 取得常用傳票詳情
   */
  async getCommonVoucherById(id: string): Promise<ApiResponse<CommonVoucher>> {
    // TODO: 實作 API 呼叫
    return apiService.get<CommonVoucher>(API_ENDPOINTS.commonVouchers.detail(id));
  },

  /**
   * 新增常用傳票
   */
  async createCommonVoucher(data: Omit<CommonVoucher, 'id'>): Promise<ApiResponse<CommonVoucher>> {
    // 使用較長的超時時間（90秒），因為可能涉及批量插入
    return apiService.post<CommonVoucher>(API_ENDPOINTS.commonVouchers.create, data, {
      timeout: 90000
    });
  },

  /**
   * 更新常用傳票
   */
  async updateCommonVoucher(id: string, data: Partial<CommonVoucher>): Promise<ApiResponse<CommonVoucher>> {
    // 使用較長的超時時間（90秒），因為可能涉及批量插入
    return apiService.put<CommonVoucher>(API_ENDPOINTS.commonVouchers.update(id), data, {
      timeout: 90000
    });
  },

  /**
   * 刪除常用傳票
   */
  async deleteCommonVoucher(id: string): Promise<ApiResponse<void>> {
    // TODO: 實作 API 呼叫
    return apiService.delete<void>(API_ENDPOINTS.commonVouchers.delete(id));
  },
};
