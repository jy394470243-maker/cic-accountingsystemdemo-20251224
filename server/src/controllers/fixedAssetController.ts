/**
 * 固定資產控制器
 */

import { Request, Response } from 'express';
import { fixedAssetSQLService } from '../services/fixedAssetSQLService';
import { ResponseHelper, asyncHandler } from '../middleware/response';

export const fixedAssetController = {
    /**
     * 取得固定資產列表
     */
    getFixedAssets: asyncHandler(async (req: Request, res: Response) => {
        const assets = await fixedAssetSQLService.getAllFixedAssets();
        // 取得每個資產的折舊紀錄和維護保養紀錄
        const assetsWithRecords = await Promise.all(
            assets.map(async (asset) => {
                const depreciationRecords = await fixedAssetSQLService.getDepreciationRecords(asset.id);
                const maintenanceRecords = await fixedAssetSQLService.getMaintenanceRecords(asset.id);
                return {
                    ...asset,
                    depreciationRecords,
                    maintenanceRecords
                };
            })
        );
        ResponseHelper.success(res, assetsWithRecords);
    }),

    /**
     * 取得單一固定資產
     */
    getFixedAssetById: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const asset = await fixedAssetSQLService.getFixedAssetById(id);
        if (!asset) {
            return ResponseHelper.notFound(res, '找不到固定資產');
        }
        const depreciationRecords = await fixedAssetSQLService.getDepreciationRecords(id);
        const maintenanceRecords = await fixedAssetSQLService.getMaintenanceRecords(id);
        ResponseHelper.success(res, {
            ...asset,
            depreciationRecords,
            maintenanceRecords
        });
    }),

    /**
     * 建立固定資產
     */
    createFixedAsset: asyncHandler(async (req: Request, res: Response) => {
        const result = await fixedAssetSQLService.createFixedAsset(req.body);
        ResponseHelper.created(res, result);
    }),

    /**
     * 更新固定資產
     */
    updateFixedAsset: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await fixedAssetSQLService.updateFixedAsset(id, req.body);
        ResponseHelper.success(res, result);
    }),

    /**
     * 刪除固定資產
     */
    deleteFixedAsset: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await fixedAssetSQLService.deleteFixedAsset(id);
        ResponseHelper.success(res, { message: '固定資產已刪除' });
    }),

    /**
     * 取得折舊紀錄
     */
    getDepreciationRecords: asyncHandler(async (req: Request, res: Response) => {
        const { fixedAssetId } = req.params;
        const records = await fixedAssetSQLService.getDepreciationRecords(fixedAssetId);
        ResponseHelper.success(res, records);
    }),

    /**
     * 建立折舊紀錄
     */
    createDepreciationRecord: asyncHandler(async (req: Request, res: Response) => {
        const result = await fixedAssetSQLService.createDepreciationRecord(req.body);
        ResponseHelper.created(res, result);
    }),

    /**
     * 取得維護保養紀錄
     */
    getMaintenanceRecords: asyncHandler(async (req: Request, res: Response) => {
        const { fixedAssetId } = req.params;
        const records = await fixedAssetSQLService.getMaintenanceRecords(fixedAssetId);
        ResponseHelper.success(res, records);
    }),

    /**
     * 建立維護保養紀錄
     */
    createMaintenanceRecord: asyncHandler(async (req: Request, res: Response) => {
        const result = await fixedAssetSQLService.createMaintenanceRecord(req.body);
        ResponseHelper.created(res, result);
    }),

    /**
     * 更新維護保養紀錄
     */
    updateMaintenanceRecord: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await fixedAssetSQLService.updateMaintenanceRecord(id, req.body);
        ResponseHelper.success(res, result);
    }),

    /**
     * 刪除維護保養紀錄
     */
    deleteMaintenanceRecord: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await fixedAssetSQLService.deleteMaintenanceRecord(id);
        ResponseHelper.success(res, { message: '維護保養紀錄已刪除' });
    })
};



