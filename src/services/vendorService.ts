/**
 * 廠商資料 API Service
 */

import { apiService, ApiResponse } from './api';
import { API_ENDPOINTS } from '@/config/api';
import { Contact, InvoiceInfo } from '@/types/common';

export interface Vendor {
  id: string;
  no: number;
  // 與 SQL 欄位對齊
  companyCode?: string;
  companyName: string;
  companyNationality?: string; // 公司簡稱（現有命名沿用）
  companyEnglishName?: string;
  companyWebsite?: string;
  companyCurrency?: string;
  mailingFeeDeducted?: boolean;
  mailingAddressList?: string[];
  contactList?: Contact[];

  companyCategory: string;
  invoiceInfoList: InvoiceInfo[];
  notes?: string;
  status: "已啟用" | "未啟用";

  // 付款條件
  closingDay?: number;       // 結帳日 (1-31)
  collectionMonths?: number; // 收款月數
  paymentDay?: number;       // 入款日 (1-31)
}

// 模擬資料 - 當 API 不可用時使用
const mockVendors: Vendor[] = [
  {
    id: "1",
    no: 1,
    companyCode: "V001",
    companyName: "文中食品供應股份有限公司",
    companyNationality: "台灣",
    companyEnglishName: "WenZhong Foods",
    companyWebsite: "https://www.wenzhongfoods.com",
    companyCurrency: "TWD",
    mailingFeeDeducted: false,
    mailingAddressList: ["台中市西屯區工業區一路100號"],
    contactList: [],
    companyCategory: "供應商",
    invoiceInfoList: [
      { id: "1", taxId: "12345678", invoiceName: "文中食品供應股份有限公司", invoiceAddress: "台中市西屯區工業區一路100號" }
    ],
    notes: "主要食材供應商",
    status: "已啟用",
    closingDay: 30,
    collectionMonths: 1,
    paymentDay: 15,
  },
  {
    id: "2",
    no: 2,
    companyName: "優鮮農產有限公司",
    companyNationality: "台灣",
    companyEnglishName: "YouXian Agriculture",
    companyWebsite: "https://www.youxian.com",
    companyCategory: "供應商",
    invoiceInfoList: [
      { id: "1", taxId: "87654321", invoiceName: "優鮮農產有限公司", invoiceAddress: "彰化縣員林市中山路二段88號" }
    ],
    notes: "有機蔬菜供應商",
    status: "已啟用"
  },
  {
    id: "3",
    no: 3,
    companyName: "海洋漁業股份有限公司",
    companyNationality: "台灣",
    companyEnglishName: "Ocean Fishery",
    companyWebsite: "",
    companyCategory: "供應商",
    invoiceInfoList: [
      { id: "1", taxId: "11223344", invoiceName: "海洋漁業股份有限公司", invoiceAddress: "基隆市中正區和一路150號" }
    ],
    notes: "海鮮水產供應商",
    status: "未啟用"
  }
];

/**
 * 廠商服務
 */
export const vendorService = {
  /**
   * 取得廠商列表
   */
  async getVendors(): Promise<ApiResponse<Vendor[]>> {
    const response = await apiService.get<Vendor[]>(API_ENDPOINTS.vendors.list);
    if (!response.success) {
      // API 請求失敗時返回模擬資料
      console.log('使用模擬廠商資料');
      return { success: true, data: mockVendors };
    }
    return response;
  },

  /**
   * 取得廠商詳情
   */
  async getVendorById(id: string): Promise<ApiResponse<Vendor>> {
    return apiService.get<Vendor>(API_ENDPOINTS.vendors.detail(id));
  },

  /**
   * 新增廠商
   */
  async createVendor(data: Omit<Vendor, 'id' | 'no'>): Promise<ApiResponse<Vendor>> {
    return apiService.post<Vendor>(API_ENDPOINTS.vendors.create, data);
  },

  /**
   * 更新廠商
   */
  async updateVendor(id: string, data: Partial<Vendor>): Promise<ApiResponse<Vendor>> {
    return apiService.put<Vendor>(API_ENDPOINTS.vendors.update(id), data);
  },

  /**
   * 刪除廠商
   */
  async deleteVendor(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(API_ENDPOINTS.vendors.delete(id));
  },
};
