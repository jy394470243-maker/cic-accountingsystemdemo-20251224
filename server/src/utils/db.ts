/**
 * 資料庫連線管理模組
 * 使用 mssql 套件管理 MSSQL 資料庫連線池
 */

import sql from 'mssql';
import { loadDatabaseConfig } from '../config/database';

let pool: sql.ConnectionPool | null = null;

/**
 * 取得資料庫連線池
 * 使用單例模式，確保只有一個連線池實例
 */
export async function getPool(): Promise<sql.ConnectionPool> {
  if (pool && pool.connected) {
    return pool;
  }

  const config = loadDatabaseConfig();

  const sqlConfig: sql.config = {
    server: config.host,
    port: config.port,
    database: config.database,
    user: config.user,
    password: config.password,
    options: {
      encrypt: config.options?.encrypt || false,
      trustServerCertificate: config.options?.trustServerCertificate || true,
      enableArithAbort: config.options?.enableArithAbort || true,
    },
    pool: {
      max: config.pool?.max || 10,
      min: config.pool?.min || 0,
      idleTimeoutMillis: config.pool?.idleTimeoutMillis || 30000,
    },
    connectionTimeout: config.options?.connectionTimeout || 60000,
    requestTimeout: config.options?.requestTimeout || 60000,
  };

  try {
    pool = await sql.connect(sqlConfig);
    console.log('資料庫連線成功');
    return pool;
  } catch (error) {
    console.error('資料庫連線失敗:', error);
    throw error;
  }
}

/**
 * 關閉資料庫連線池
 */
export async function closePool(): Promise<void> {
  if (pool) {
    try {
      await pool.close();
      pool = null;
      console.log('資料庫連線已關閉');
    } catch (error) {
      console.error('關閉資料庫連線失敗:', error);
      throw error;
    }
  }
}

/**
 * 執行 SQL 查詢
 * @param query SQL 查詢字串
 * @param params 參數物件（可選）
 * @param transaction 可選的事務對象
 * @returns 查詢結果
 */
export async function executeQuery<T = any>(
  query: string,
  params?: Record<string, any>,
  transaction?: sql.Transaction
): Promise<T[]> {
  const pool = await getPool();
  const request = transaction ? transaction.request() : pool.request();

  // 添加參數
  if (params) {
    Object.keys(params).forEach((key) => {
      const value = params[key];
      // 對於布林值，明確指定為 sql.Bit 類型
      if (typeof value === 'boolean') {
        request.input(key, sql.Bit, value);
      } 
      // 對於 null 值，直接傳遞（SQL Server 會正確處理）
      else if (value === null) {
        request.input(key, value);
      }
      // 對於數字，確保是有效的數字或 null
      else if (typeof value === 'number') {
        request.input(key, sql.Int, value);
      }
      // 其他類型直接傳遞
      else {
        request.input(key, value);
      }
    });
  }

  const result = await request.query(query);
  return result.recordset as T[];
}

/**
 * 執行 SQL 查詢（單筆記錄）
 * @param query SQL 查詢字串
 * @param params 參數物件（可選）
 * @param transaction 可選的事務對象
 * @returns 單筆查詢結果
 */
export async function executeQueryOne<T = any>(
  query: string,
  params?: Record<string, any>,
  transaction?: sql.Transaction
): Promise<T | null> {
  const results = await executeQuery<T>(query, params, transaction);
  return results.length > 0 ? results[0] : null;
}

/**
 * 執行 SQL 指令（INSERT, UPDATE, DELETE）
 * @param query SQL 指令字串
 * @param params 參數物件（可選）
 * @param transaction 可選的事務對象
 * @returns 受影響的行數
 */
export async function executeCommand(
  query: string,
  params?: Record<string, any>,
  transaction?: sql.Transaction
): Promise<number> {
  const pool = await getPool();
  const request = transaction ? transaction.request() : pool.request();

  // 添加參數
  if (params) {
    Object.keys(params).forEach((key) => {
      const value = params[key];
      // 對於布林值，明確指定為 sql.Bit 類型
      if (typeof value === 'boolean') {
        request.input(key, sql.Bit, value);
      } 
      // 對於 null 值，直接傳遞（SQL Server 會正確處理）
      else if (value === null) {
        request.input(key, value);
      }
      // 對於數字，確保是有效的數字或 null
      else if (typeof value === 'number') {
        request.input(key, sql.Int, value);
      }
      // 其他類型直接傳遞
      else {
        request.input(key, value);
      }
    });
  }

  const result = await request.query(query);
  return Array.isArray(result.rowsAffected) ? (result.rowsAffected[0] || 0) : 0;
}

/**
 * 執行事務
 * @param callback 事務回調函數
 * @returns 事務執行結果
 */
export async function executeTransaction<T>(
  callback: (transaction: sql.Transaction) => Promise<T>
): Promise<T> {
  const pool = await getPool();
  const transaction = new sql.Transaction(pool);

  try {
    await transaction.begin();
    const result = await callback(transaction);
    await transaction.commit();
    return result;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

/**
 * 測試資料庫連線
 */
export async function testConnection(): Promise<boolean> {
  try {
    const pool = await getPool();
    await pool.request().query('SELECT 1');
    return true;
  } catch (error) {
    console.error('資料庫連線測試失敗:', error);
    return false;
  }
}

