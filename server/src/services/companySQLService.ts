/**
 * 公司服務層
 * 處理與 SQL Server 的資料互動
 */

import { executeQuery } from '../utils/db';

export const companySQLService = {
  /**
   * 取得所有公司（簡化版，僅用於下拉選單）
   */
  async getAllCompanies() {
    const companies = await executeQuery<any>(`
      SELECT 
        id, companyCode, companyName
      FROM Companies
      WHERE isActive = 1
      ORDER BY companyCode
    `);

    return companies;
  },
};



