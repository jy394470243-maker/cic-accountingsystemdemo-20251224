/**
 * 資料庫配置管理模組
 * 從配置檔案讀取資料庫連線資訊
 */

import * as fs from 'fs';
import * as path from 'path';

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  options?: {
    encrypt?: boolean;
    trustServerCertificate?: boolean;
    enableArithAbort?: boolean;
    connectionTimeout?: number;
    requestTimeout?: number;
  };
  pool?: {
    max?: number;
    min?: number;
    idleTimeoutMillis?: number;
  };
}

/**
 * 載入資料庫配置
 * 優先順序：環境變數 > 配置檔案 > 預設值
 */
export function loadDatabaseConfig(): DatabaseConfig {
  const configPath = path.join(__dirname, '../../config/database.json');
  
  let config: DatabaseConfig;

  // 嘗試從檔案載入配置
  if (fs.existsSync(configPath)) {
    try {
      const configFile = fs.readFileSync(configPath, 'utf8');
      config = JSON.parse(configFile);
    } catch (error) {
      console.error('讀取資料庫配置檔案失敗:', error);
      throw new Error('無法讀取資料庫配置檔案');
    }
  } else {
    // 如果配置檔案不存在，使用環境變數或預設值
    config = {
      host: process.env.DB_HOST || '192.168.1.212',
      port: parseInt(process.env.DB_PORT || '1433', 10),
      database: process.env.DB_NAME || 'accfull',
      user: process.env.DB_USER || 'sa',
      password: process.env.DB_PASSWORD || 'sa',
      options: {
        encrypt: process.env.DB_ENCRYPT === 'true' || false,
        trustServerCertificate: process.env.DB_TRUST_CERT === 'true' || true,
        enableArithAbort: process.env.DB_ARITH_ABORT === 'true' || true,
        connectionTimeout: parseInt(process.env.DB_CONNECTION_TIMEOUT || '60000', 10),
        requestTimeout: parseInt(process.env.DB_REQUEST_TIMEOUT || '60000', 10),
      },
      pool: {
        max: parseInt(process.env.DB_POOL_MAX || '10', 10),
        min: parseInt(process.env.DB_POOL_MIN || '0', 10),
        idleTimeoutMillis: parseInt(process.env.DB_POOL_IDLE_TIMEOUT || '30000', 10),
      },
    };
  }

  // 環境變數優先級最高，會覆蓋配置檔案的設定
  if (process.env.DB_HOST) config.host = process.env.DB_HOST;
  if (process.env.DB_PORT) config.port = parseInt(process.env.DB_PORT, 10);
  if (process.env.DB_NAME) config.database = process.env.DB_NAME;
  if (process.env.DB_USER) config.user = process.env.DB_USER;
  if (process.env.DB_PASSWORD) config.password = process.env.DB_PASSWORD;

  return config;
}

/**
 * 取得資料庫連線字串
 */
export function getConnectionString(config?: DatabaseConfig): string {
  const dbConfig = config || loadDatabaseConfig();
  
  const options = [
    `Server=${dbConfig.host},${dbConfig.port}`,
    `Database=${dbConfig.database}`,
    `User Id=${dbConfig.user}`,
    `Password=${dbConfig.password}`,
    `Encrypt=${dbConfig.options?.encrypt || false}`,
    `TrustServerCertificate=${dbConfig.options?.trustServerCertificate || true}`,
    `EnableArithAbort=${dbConfig.options?.enableArithAbort || true}`,
  ].join(';');

  return options;
}

// 導出預設配置
export const defaultConfig = loadDatabaseConfig();

