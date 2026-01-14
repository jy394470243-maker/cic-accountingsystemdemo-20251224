/**
 * API 回應格式標準化中間件
 */

import { Request, Response, NextFunction } from 'express';

/**
 * 統一的 API 回應格式
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

/**
 * 回應輔助函數
 */
export class ResponseHelper {
  /**
   * 成功回應
   */
  static success<T>(res: Response, data: T, message?: string, statusCode: number = 200): void {
    const response: ApiResponse<T> = {
      success: true,
      data,
    };

    if (message) {
      response.message = message;
    }

    res.status(statusCode).json(response);
  }

  /**
   * 錯誤回應
   */
  static error(
    res: Response,
    error: string,
    statusCode: number = 400
  ): void {
    const response: ApiResponse = {
      success: false,
      error,
    };

    res.status(statusCode).json(response);
  }

  /**
   * 建立成功回應（201）
   */
  static created<T>(res: Response, data: T, message?: string): void {
    this.success(res, data, message, 201);
  }

  /**
   * 找不到資源回應（404）
   */
  static notFound(res: Response, message: string = '找不到指定的資源'): void {
    this.error(res, message, 404);
  }

  /**
   * 未授權回應（401）
   */
  static unauthorized(res: Response, message: string = '未授權'): void {
    this.error(res, message, 401);
  }

  /**
   * 禁止訪問回應（403）
   */
  static forbidden(res: Response, message: string = '沒有權限執行此操作'): void {
    this.error(res, message, 403);
  }

  /**
   * 驗證錯誤回應（422）
   */
  static validationError(res: Response, message: string = '資料驗證失敗'): void {
    this.error(res, message, 422);
  }
}

/**
 * 非同步錯誤捕獲包裝器
 * 用於自動捕獲路由處理函數中的錯誤
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}




