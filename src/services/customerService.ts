/**
 * 客戶資料 API Service
 */

import { apiService, ApiResponse } from './api';
import { API_ENDPOINTS } from '@/config/api';
import { Contact, InvoiceInfo } from '@/types/common';

export interface Customer {
  id: string;
  no: number;
  companyCode?: string; // 對應 SQL companyCode
  companyName: string;
  companyNationality?: string;
  companyEnglishName?: string;
  companyWebsite?: string;
  companyCurrency?: string;
  industry?: string;
  channel?: string;
  companyPhone?: string;
  companyFax?: string;
  companyEmail?: string;
  mailingFeeDeducted?: boolean;
  mailingAddressList?: string[];
  contactList?: Contact[];
  companyCategory: string;
  invoiceInfoList: InvoiceInfo[];
  notes?: string;
  status: "已啟用" | "未啟用"; // UI 控制邏輯，後端對應 isActive

  // 付款條件
  closingDay?: string;       // SQL 為 NVARCHAR
  collectionMonths?: string; // SQL 為 NVARCHAR
  paymentDay?: string;       // SQL 為 NVARCHAR
}

// 模擬資料 - 當 API 不可用時使用
const mockCustomers: Customer[] = [
  {
    id: "1",
    no: 1,
    customerCode: "C001",
    companyName: "台北美食廣場股份有限公司",
    companyNationality: "台灣",
    companyEnglishName: "Taipei Food Court",
    companyWebsite: "https://www.taipeifc.com",
    companyCurrency: "TWD",
    industry: "服務業",
    channel: "實體門市",
    companyPhone: "02-12345678",
    companyFax: "02-12345679",
    companyEmail: "service@taipeifc.com",
    mailingFeeDeducted: false,
    mailingAddressList: ["台北市信義區信義路五段7號"],
    contactList: [],
    companyCategory: "客戶",
    invoiceInfoList: [
      { id: "1", taxId: "98765432", invoiceName: "台北美食廣場股份有限公司", invoiceAddress: "台北市信義區信義路五段7號" }
    ],
    notes: "大型連鎖餐廳客戶",
    status: "已啟用",
    closingDay: 30,
    collectionMonths: 1,
    paymentDay: 15,
  },
  {
    id: "2",
    no: 2,
    companyName: "高雄餐飲集團有限公司",
    companyNationality: "台灣",
    companyEnglishName: "Kaohsiung Catering",
    companyWebsite: "https://www.khcg.com",
    companyCategory: "客戶",
    invoiceInfoList: [
      { id: "1", taxId: "55667788", invoiceName: "高雄餐飲集團有限公司", invoiceAddress: "高雄市前鎮區中山二路5號" }
    ],
    notes: "南部重要客戶",
    status: "已啟用"
  },
  {
    id: "3",
    no: 3,
    companyName: "新竹科學園區餐廳",
    companyNationality: "台灣",
    companyEnglishName: "Hsinchu Restaurant",
    companyWebsite: "",
    companyCategory: "客戶",
    invoiceInfoList: [
      { id: "1", taxId: "44556677", invoiceName: "新竹科學園區餐廳", invoiceAddress: "新竹市東區科學園區力行路1號" }
    ],
    notes: "科技園區餐飲服務",
    status: "未啟用"
  }
];

/**
 * 客戶服務
 */
export const customerService = {
  /**
   * 取得客戶列表
   */
  async getCustomers(): Promise<ApiResponse<Customer[]>> {
    const response = await apiService.get<Customer[]>(API_ENDPOINTS.customers.list);
    if (!response.success) {
      // API 請求失敗時返回模擬資料
      console.log('使用模擬客戶資料');
      return { success: true, data: mockCustomers };
    }
    return response;
  },

  /**
   * 取得客戶詳情
   */
  async getCustomerById(id: string): Promise<ApiResponse<Customer>> {
    return apiService.get<Customer>(API_ENDPOINTS.customers.detail(id));
  },

  /**
   * 新增客戶
   */
  async createCustomer(data: Omit<Customer, 'id' | 'no'>): Promise<ApiResponse<Customer>> {
    return apiService.post<Customer>(API_ENDPOINTS.customers.create, data);
  },

  /**
   * 更新客戶
   */
  async updateCustomer(id: string, data: Partial<Customer>): Promise<ApiResponse<Customer>> {
    return apiService.put<Customer>(API_ENDPOINTS.customers.update(id), data);
  },

  /**
   * 刪除客戶
   */
  async deleteCustomer(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(API_ENDPOINTS.customers.delete(id));
  },
};
