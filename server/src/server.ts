/**
 * 伺服器啟動檔案
 */

import app from './app';
import { testConnection, closePool } from './utils/db';

const PORT = process.env.PORT || 3001;

// 啟動伺服器
async function startServer() {
  try {
    // 測試資料庫連線
    console.log('正在測試資料庫連線...');
    const isConnected = await testConnection();
    
    if (!isConnected) {
      console.error('資料庫連線失敗，請檢查配置');
      process.exit(1);
    }

    // 啟動 HTTP 伺服器
    // 使用 0.0.0.0 允許外部訪問
    const HOST = process.env.HOST || '0.0.0.0';
    app.listen(PORT, HOST, () => {
      console.log(`=================================`);
      console.log(`會計系統後端服務器`);
      console.log(`伺服器運行於: http://${HOST}:${PORT}`);
      console.log(`本地訪問: http://localhost:${PORT}`);
      console.log(`API 基礎路徑: http://${HOST}:${PORT}/api`);
      console.log(`健康檢查: http://${HOST}:${PORT}/health`);
      console.log(`=================================`);
    });
  } catch (error) {
    console.error('啟動伺服器失敗:', error);
    process.exit(1);
  }
}

// 優雅關閉
process.on('SIGTERM', async () => {
  console.log('收到 SIGTERM 信號，正在關閉伺服器...');
  await closePool();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('收到 SIGINT 信號，正在關閉伺服器...');
  await closePool();
  process.exit(0);
});

// 啟動伺服器
startServer();

