
import { executeQuery, executeCommand, executeTransaction } from '../utils/db';
import crypto from 'crypto';

export const userService = {
    /**
     * 取得所有使用者 (含角色)
     */
    async getAllUsers() {
        // 1. 取得使用者基本資料
        const users = await executeQuery<any>(`
            SELECT 
                id, userCode, username, password, department, position, 
                phone, extension, fax, mobile, backupPhone, email, 
                remark, status, createdAt, updatedAt
            FROM Users
            ORDER BY userCode
        `);

        // 2. 取得使用者角色關聯
        const userRoles = await executeQuery<any>(`
            SELECT ur.userId, ur.roleId, r.roleName
            FROM UserRoles ur
            JOIN Roles r ON ur.roleId = r.id
        `);

        // 3. 組合資料
        return users.map(u => ({
            ...u,
            roleIds: userRoles
                .filter(ur => ur.userId === u.id)
                .map(ur => ur.roleId),
            roleNames: userRoles
                .filter(ur => ur.userId === u.id)
                .map(ur => ur.roleName)
        }));
    },

    /**
     * 取得單一使用者 (含角色)
     */
    async getUserById(id: string) {
        const user = await executeQuery<any>(`
            SELECT 
                id, userCode, username, password, department, position, 
                phone, extension, fax, mobile, backupPhone, email, 
                remark, status, createdAt, updatedAt
            FROM Users
            WHERE id = @id
        `, { id });

        if (user.length === 0) return null;

        const userRoles = await executeQuery<any>(`
            SELECT ur.roleId, r.roleName
            FROM UserRoles ur
            JOIN Roles r ON ur.roleId = r.id
            WHERE ur.userId = @id
        `, { id });

        return {
            ...user[0],
            roleIds: userRoles.map(ur => ur.roleId),
            roleNames: userRoles.map(ur => ur.roleName)
        };
    },

    /**
     * 根據 username 取得使用者 (含角色)
     */
    async getUserByUsername(username: string) {
        const user = await executeQuery<any>(`
            SELECT 
                id, userCode, username, password, department, position, 
                phone, extension, fax, mobile, backupPhone, email, 
                remark, status, createdAt, updatedAt
            FROM Users
            WHERE username = @username
        `, { username });

        if (user.length === 0) return null;

        const userId = user[0].id;
        const userRoles = await executeQuery<any>(`
            SELECT ur.roleId, r.roleName
            FROM UserRoles ur
            JOIN Roles r ON ur.roleId = r.id
            WHERE ur.userId = @userId
        `, { userId });

        return {
            ...user[0],
            roleIds: userRoles.map(ur => ur.roleId),
            roleNames: userRoles.map(ur => ur.roleName)
        };
    },

    /**
     * 驗證使用者登入（比對帳號密碼及檢查角色）
     */
    async verifyLogin(username: string, password: string) {
        // 1. 查詢使用者（根據 username 或 userCode）
        const user = await executeQuery<any>(`
            SELECT 
                id, userCode, username, password, department, position, 
                phone, extension, fax, mobile, backupPhone, email, 
                remark, status, createdAt, updatedAt
            FROM Users
            WHERE username = @username OR userCode = @username
        `, { username });

        if (user.length === 0) {
            return { success: false, message: '帳號不存在' };
        }

        const userData = user[0];

        // 2. 驗證密碼
        if (userData.password !== password) {
            return { success: false, message: '密碼錯誤' };
        }

        // 3. 檢查用戶狀態
        if (userData.status !== '已啟用') {
            return { success: false, message: '帳號未啟用，無法登入' };
        }

        // 4. 取得使用者角色
        const userId = userData.id;
        const userRoles = await executeQuery<any>(`
            SELECT ur.roleId, r.roleName
            FROM UserRoles ur
            JOIN Roles r ON ur.roleId = r.id
            WHERE ur.userId = @userId
        `, { userId });

        // 5. 檢查是否有角色
        if (userRoles.length === 0) {
            return { success: false, message: '帳號未分配角色，無法登入' };
        }

        // 6. 返回使用者資訊（不包含密碼）
        return {
            success: true,
            user: {
                id: userData.id,
                userCode: userData.userCode,
                username: userData.username,
                department: userData.department,
                position: userData.position,
                phone: userData.phone,
                extension: userData.extension,
                fax: userData.fax,
                mobile: userData.mobile,
                backupPhone: userData.backupPhone,
                email: userData.email,
                remark: userData.remark,
                status: userData.status,
                roleIds: userRoles.map(ur => ur.roleId),
                roleNames: userRoles.map(ur => ur.roleName),
                createdAt: userData.createdAt,
                updatedAt: userData.updatedAt
            }
        };
    },

    /**
     * 根據 userCode 取得使用者 (含角色)
     */
    async getUserByUserCode(userCode: string) {
        const user = await executeQuery<any>(`
            SELECT 
                id, userCode, username, password, department, position, 
                phone, extension, fax, mobile, backupPhone, email, 
                remark, status, createdAt, updatedAt
            FROM Users
            WHERE userCode = @userCode
        `, { userCode });

        if (user.length === 0) return null;

        const userId = user[0].id;
        const userRoles = await executeQuery<any>(`
            SELECT ur.roleId, r.roleName
            FROM UserRoles ur
            JOIN Roles r ON ur.roleId = r.id
            WHERE ur.userId = @userId
        `, { userId });

        return {
            ...user[0],
            roleIds: userRoles.map(ur => ur.roleId),
            roleNames: userRoles.map(ur => ur.roleName)
        };
    },

    /**
     * 建立新使用者
     */
    async createUser(data: any) {
        return await executeTransaction(async (tx) => {
            const userId = crypto.randomUUID();

            // 1. 插入 Users 表
            await executeCommand(`
                INSERT INTO Users (
                    id, userCode, username, password, department, position, 
                    phone, extension, fax, mobile, backupPhone, email, 
                    remark, status
                )
                VALUES (
                    @id, @userCode, @username, @password, @department, @position, 
                    @phone, @extension, @fax, @mobile, @backupPhone, @email, 
                    @remark, @status
                )
            `, {
                id: userId,
                userCode: data.userCode,
                username: data.username,
                password: data.password, // 注意：實務上應該加密
                department: data.department || null,
                position: data.position || null,
                phone: data.phone || null,
                extension: data.extension || null,
                fax: data.fax || null,
                mobile: data.mobile || null,
                backupPhone: data.backupPhone || null,
                email: data.email || null,
                remark: data.remark || null,
                status: data.status || '已啟用'
            }, tx);

            // 2. 插入 UserRoles 表
            if (data.roleIds && data.roleIds.length > 0) {
                for (const roleId of data.roleIds) {
                    await executeCommand(`
                        INSERT INTO UserRoles (id, userId, roleId)
                        VALUES (@id, @userId, @roleId)
                    `, {
                        id: crypto.randomUUID(),
                        userId: userId,
                        roleId: roleId
                    }, tx);
                }
            }

            return { id: userId };
        });
    },

    /**
     * 更新使用者
     */
    async updateUser(id: string, data: any) {
        return await executeTransaction(async (tx) => {
            // 1. 更新 Users 表
            await executeCommand(`
                UPDATE Users 
                SET userCode = @userCode, 
                    username = @username, 
                    department = @department, 
                    position = @position, 
                    phone = @phone, 
                    extension = @extension, 
                    fax = @fax, 
                    mobile = @mobile, 
                    backupPhone = @backupPhone, 
                    email = @email, 
                    remark = @remark, 
                    status = @status, 
                    updatedAt = GETDATE()
                    ${data.password ? ', password = @password' : ''}
                WHERE id = @id
            `, {
                id,
                userCode: data.userCode,
                username: data.username,
                password: data.password,
                department: data.department || null,
                position: data.position || null,
                phone: data.phone || null,
                extension: data.extension || null,
                fax: data.fax || null,
                mobile: data.mobile || null,
                backupPhone: data.backupPhone || null,
                email: data.email || null,
                remark: data.remark || null,
                status: data.status
            }, tx);

            // 2. 更新角色 (先刪除舊的，再插入新的)
            await executeCommand(`DELETE FROM UserRoles WHERE userId = @id`, { id }, tx);

            if (data.roleIds && data.roleIds.length > 0) {
                for (const roleId of data.roleIds) {
                    await executeCommand(`
                        INSERT INTO UserRoles (id, userId, roleId)
                        VALUES (@id, @userId, @roleId)
                    `, {
                        id: crypto.randomUUID(),
                        userId: id,
                        roleId: roleId
                    }, tx);
                }
            }

            return { id };
        });
    },

    /**
     * 刪除使用者
     */
    async deleteUser(id: string) {
        // 由於設定了 CASCADE DELETE，刪除 User 會自動刪除 UserRoles
        return await executeCommand(`DELETE FROM Users WHERE id = @id`, { id });
    }
};
