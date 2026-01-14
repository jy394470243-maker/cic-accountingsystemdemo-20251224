
import { Request, Response } from 'express';
import { userService } from '../services/userService';
import { ResponseHelper, asyncHandler } from '../middleware/response';

export const userController = {
    /**
     * 取得使用者列表
     */
    getUsers: asyncHandler(async (_req: Request, res: Response) => {
        const users = await userService.getAllUsers();
        ResponseHelper.success(res, users);
    }),

    /**
     * 取得單一使用者
     */
    getUserById: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const user = await userService.getUserById(id);
        if (!user) {
            return ResponseHelper.notFound(res, '找不到該使用者');
        }
        ResponseHelper.success(res, user);
    }),

    /**
     * 根據 username 取得使用者
     */
    getUserByUsername: asyncHandler(async (req: Request, res: Response) => {
        const { username } = req.query;
        if (!username || typeof username !== 'string') {
            return ResponseHelper.badRequest(res, '請提供 username 參數');
        }
        const user = await userService.getUserByUsername(username);
        if (!user) {
            return ResponseHelper.notFound(res, '找不到該使用者');
        }
        ResponseHelper.success(res, user);
    }),

    /**
     * 根據 userCode 取得使用者
     */
    getUserByUserCode: asyncHandler(async (req: Request, res: Response) => {
        const { userCode } = req.query;
        if (!userCode || typeof userCode !== 'string') {
            return ResponseHelper.badRequest(res, '請提供 userCode 參數');
        }
        const user = await userService.getUserByUserCode(userCode);
        if (!user) {
            return ResponseHelper.notFound(res, '找不到該使用者');
        }
        ResponseHelper.success(res, user);
    }),

    /**
     * 驗證使用者登入
     */
    verifyLogin: asyncHandler(async (req: Request, res: Response) => {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return ResponseHelper.badRequest(res, '請提供帳號和密碼');
        }

        const result = await userService.verifyLogin(username, password);
        
        if (!result.success) {
            return ResponseHelper.unauthorized(res, result.message || '登入失敗');
        }

        ResponseHelper.success(res, result.user, '登入成功');
    }),

    /**
     * 建立使用者
     */
    createUser: asyncHandler(async (req: Request, res: Response) => {
        const result = await userService.createUser(req.body);
        ResponseHelper.created(res, result, '使用者已新增');
    }),

    /**
     * 更新使用者
     */
    updateUser: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await userService.updateUser(id, req.body);
        ResponseHelper.success(res, { id }, '使用者已更新');
    }),

    /**
     * 刪除使用者
     */
    deleteUser: asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        await userService.deleteUser(id);
        ResponseHelper.success(res, null, '使用者已刪除');
    })
};
