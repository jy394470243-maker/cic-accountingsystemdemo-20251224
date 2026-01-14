
import { Request, Response } from 'express';
import { roleService } from '../services/roleService';
import { ResponseHelper, asyncHandler } from '../middleware/response';

export const roleController = {
    /**
     * 取得角色列表
     */
    getRoles: asyncHandler(async (req: Request, res: Response) => {
        const roles = await roleService.getAllRoles();
        ResponseHelper.success(res, roles);
    }),

    /**
     * 取得權限列表
     */
    getPermissions: asyncHandler(async (req: Request, res: Response) => {
        const permissions = await roleService.getAllPermissions();
        ResponseHelper.success(res, permissions);
    }),

    /**
     * 建立角色
     */
    createRole: asyncHandler(async (req: Request, res: Response) => {
        const result = await roleService.createRole(req.body);
        ResponseHelper.created(res, result, '角色已新增');
    }),

    /**
     * 更新角色
     */
    updateRole: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await roleService.updateRole(id, req.body);
        // 回傳成功訊息
        ResponseHelper.success(res, { id }, '角色已更新');
    }),

    /**
     * 刪除角色
     */
    deleteRole: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await roleService.deleteRole(id);
        ResponseHelper.success(res, null, '角色已刪除');
    })
};
