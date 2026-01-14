/**
 * Express 應用程式主檔案
 */

import express, { Request, Response } from 'express';
import cors from 'cors';
import { errorHandler } from './middleware/errorHandler';

const app = express();

// 中間件設定
app.use(cors()); // 允許跨域請求
app.use(express.json()); // 解析 JSON 請求體
app.use(express.urlencoded({ extended: true })); // 解析 URL 編碼請求體

// 健康檢查端點
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    message: '會計系統後端服務運行中',
    timestamp: new Date().toISOString()
  });
});

// API 路由將在這裡添加
import customerRoutes from './routes/customerRoutes';
import vendorRoutes from './routes/vendorRoutes';
import phraseRoutes from './routes/phraseRoutes';
import projectRoutes from './routes/projectRoutes';
import bankRoutes from './routes/bankRoutes';
import branchRoutes from './routes/branchRoutes';
import bankAccountRoutes from './routes/bankAccountRoutes';
import branchContactRoutes from './routes/branchContactRoutes';
import companyRoutes from './routes/companyRoutes';
import accountRoutes from './routes/accountRoutes';
import commonCheckRoutes from './routes/commonCheckRoutes';
import checkRoutes from './routes/checkRoutes';
import commonVoucherRoutes from './routes/commonVoucherRoutes';
import voucherRoutes from './routes/voucherRoutes';
import fixedAssetRoutes from './routes/fixedAssetRoutes';

app.use('/api/customers', customerRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/phrases', phraseRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/banks', bankRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/bank-accounts', bankAccountRoutes);
app.use('/api/branch-contacts', branchContactRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/common-checks', commonCheckRoutes);
app.use('/api/checks', checkRoutes);
app.use('/api/common-vouchers', commonVoucherRoutes);
app.use('/api/vouchers', voucherRoutes);
app.use('/api/fixed-assets', fixedAssetRoutes);

// Role & Permission Routes
import roleRoutes from './routes/roleRoutes';
import userRoutes from './routes/userRoutes';

app.use('/api', roleRoutes);
app.use('/api/users', userRoutes);


// 404 處理
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: '找不到指定的資源',
    path: req.path
  });
});

// 錯誤處理中間件（必須放在最後）
app.use(errorHandler);

export default app;

