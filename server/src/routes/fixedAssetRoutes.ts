/**
 * 固定資產路由
 */

import { Router } from 'express';
import { fixedAssetController } from '../controllers/fixedAssetController';

const router = Router();

// 固定資產路由
router.get('/', fixedAssetController.getFixedAssets);
router.get('/:id', fixedAssetController.getFixedAssetById);
router.post('/', fixedAssetController.createFixedAsset);
router.put('/:id', fixedAssetController.updateFixedAsset);
router.delete('/:id', fixedAssetController.deleteFixedAsset);

// 折舊紀錄路由
router.get('/:fixedAssetId/depreciation-records', fixedAssetController.getDepreciationRecords);
router.post('/depreciation-records', fixedAssetController.createDepreciationRecord);

// 維護保養紀錄路由
router.get('/:fixedAssetId/maintenance-records', fixedAssetController.getMaintenanceRecords);
router.post('/maintenance-records', fixedAssetController.createMaintenanceRecord);
router.put('/maintenance-records/:id', fixedAssetController.updateMaintenanceRecord);
router.delete('/maintenance-records/:id', fixedAssetController.deleteMaintenanceRecord);

export default router;



