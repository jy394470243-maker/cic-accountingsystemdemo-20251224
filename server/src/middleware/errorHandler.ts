/**
 * 錯誤處理中間件
 */

import { Request, Response, NextFunction } from 'express';

export interface ApiError extends Error {
  statusCode?: number;
  status?: number;
  code?: string;
}

/**
 * 錯誤處理中間件
 */
export function errorHandler(
  err: ApiError,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // 記錄錯誤
  console.error('=== API 錯誤 ===');
  console.error('錯誤訊息:', err.message);
  console.error('錯誤堆疊:', err.stack);
  console.error('請求路徑:', req.path);
  console.error('請求方法:', req.method);
  console.error('請求體:', req.body);
  console.error('錯誤物件:', err);
  
  // 如果是資料庫錯誤，記錄更多資訊
  if (err.message && (err.message.includes('SQL') || err.message.includes('database') || err.message.includes('bit'))) {
    console.error('資料庫相關錯誤，詳細資訊:', {
      name: err.name,
      code: (err as any).code,
      number: (err as any).number,
      state: (err as any).state,
      class: (err as any).class,
      serverName: (err as any).serverName,
      procName: (err as any).procName,
      lineNumber: (err as any).lineNumber,
    });
  }

  // 設定預設狀態碼
  const statusCode = err.statusCode || err.status || 500;

  // 回應錯誤
  res.status(statusCode).json({
    success: false,
    error: err.message || '伺服器錯誤，請稍後再試',
    ...(process.env.NODE_ENV === 'development' && { 
      stack: err.stack,
      details: err 
    }),
  });
}


