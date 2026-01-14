/**
 * 固定資產服務
 */

import { apiService, ApiResponse } from './api';
import { API_ENDPOINTS } from '@/config/api';

export interface FixedAsset {
  id: string;
  assetCode: string;
  assetName: string;
  category?: string | null;
  vendor?: string | null;
  purchaseDate?: string | null;
  purchaseCost?: number | null;
  depreciationMethod?: string | null;
  usefulLife?: number | null;
  accumulatedDepreciation?: number | null;
  netValue?: number | null;
  warrantyExpiry?: string | null;
  department?: string | null;
  custodian?: string | null;
  location?: string | null;
  status?: string | null;
  remarks?: string | null;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  depreciationRecords?: DepreciationRecord[];
  maintenanceRecords?: MaintenanceRecord[];
}

export interface DepreciationRecord {
  id: string;
  fixedAssetId: string;
  date: string;
  amount: number;
  method?: string | null;
  accumulatedDepreciation: number;
  netValue: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface MaintenanceRecord {
  id: string;
  fixedAssetId: string;
  maintenanceDate: string;
  maintenanceTime?: string | null;
  maintenanceType: string;
  content?: string | null;
  performer?: string | null;
  cost?: number | null;
  nextMaintenanceDate?: string | null;
  reminderDays?: number | null;
  reminderEnabled: boolean;
  remarks?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * 固定資產服務
 */
export const fixedAssetService = {
  /**
   * 取得固定資產列表
   */
  async getFixedAssets(): Promise<ApiResponse<FixedAsset[]>> {
    return apiService.get<FixedAsset[]>(API_ENDPOINTS.fixedAssets.list);
  },

  /**
   * 取得固定資產詳情
   */
  async getFixedAssetById(id: string): Promise<ApiResponse<FixedAsset>> {
    return apiService.get<FixedAsset>(API_ENDPOINTS.fixedAssets.detail(id));
  },

  /**
   * 新增固定資產
   */
  async createFixedAsset(data: Omit<FixedAsset, 'id' | 'createdAt' | 'updatedAt' | 'depreciationRecords' | 'maintenanceRecords'>): Promise<ApiResponse<FixedAsset>> {
    return apiService.post<FixedAsset>(API_ENDPOINTS.fixedAssets.create, data);
  },

  /**
   * 更新固定資產
   */
  async updateFixedAsset(id: string, data: Partial<FixedAsset>): Promise<ApiResponse<FixedAsset>> {
    return apiService.put<FixedAsset>(API_ENDPOINTS.fixedAssets.update(id), data);
  },

  /**
   * 刪除固定資產
   */
  async deleteFixedAsset(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(API_ENDPOINTS.fixedAssets.delete(id));
  },

  /**
   * 取得折舊紀錄
   */
  async getDepreciationRecords(fixedAssetId: string): Promise<ApiResponse<DepreciationRecord[]>> {
    return apiService.get<DepreciationRecord[]>(API_ENDPOINTS.fixedAssets.depreciationRecords(fixedAssetId));
  },

  /**
   * 新增折舊紀錄
   */
  async createDepreciationRecord(data: Omit<DepreciationRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<DepreciationRecord>> {
    return apiService.post<DepreciationRecord>(API_ENDPOINTS.fixedAssets.createDepreciationRecord, data);
  },

  /**
   * 取得維護保養紀錄
   */
  async getMaintenanceRecords(fixedAssetId: string): Promise<ApiResponse<MaintenanceRecord[]>> {
    return apiService.get<MaintenanceRecord[]>(API_ENDPOINTS.fixedAssets.maintenanceRecords(fixedAssetId));
  },

  /**
   * 新增維護保養紀錄
   */
  async createMaintenanceRecord(data: Omit<MaintenanceRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<MaintenanceRecord>> {
    return apiService.post<MaintenanceRecord>(API_ENDPOINTS.fixedAssets.createMaintenanceRecord, data);
  },

  /**
   * 更新維護保養紀錄
   */
  async updateMaintenanceRecord(id: string, data: Partial<MaintenanceRecord>): Promise<ApiResponse<MaintenanceRecord>> {
    return apiService.put<MaintenanceRecord>(API_ENDPOINTS.fixedAssets.updateMaintenanceRecord(id), data);
  },

  /**
   * 刪除維護保養紀錄
   */
  async deleteMaintenanceRecord(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(API_ENDPOINTS.fixedAssets.deleteMaintenanceRecord(id));
  },
};



