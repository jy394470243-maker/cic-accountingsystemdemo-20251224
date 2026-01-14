
import { executeQuery, executeCommand, executeTransaction } from '../utils/db';

export const roleService = {
    /**
     * 取得所有角色 (含權限與使用者數量)
     */
    async getAllRoles() {
        // 1. 取得角色基本資料與使用者數量
        const roles = await executeQuery<any>(`
      SELECT 
        r.id, r.roleCode, r.roleName, r.description, r.status, 
        r.createdAt, r.updatedAt,
        (SELECT COUNT(*) FROM UserRoles ur WHERE ur.roleId = r.id) as userCount
      FROM Roles r
      ORDER BY r.roleCode
    `);

        // 2. 取得角色權限關聯
        const rolePermissions = await executeQuery<any>(`
      SELECT rp.roleId, rp.permissionId 
      FROM RolePermissions rp
    `);

        // 3. 組合資料
        return roles.map(r => ({
            id: r.id,
            roleCode: r.roleCode,
            roleName: r.roleName,
            description: r.description,
            status: r.status,
            userCount: r.userCount,
            // 轉換日期格式以符合前端需求 (如果前端需要 ISO string)
            createdDate: r.createdAt,
            updatedDate: r.updatedAt,
            // 組合權限 ID 陣列
            permissions: rolePermissions
                .filter(rp => rp.roleId === r.id)
                .map(rp => rp.permissionId)
        }));
    },

    /**
     * 取得所有定義的權限
     */
    async getAllPermissions() {
        return await executeQuery<any>(`
      SELECT id, name, category, description 
      FROM Permissions
      ORDER BY category, id
    `);
    },

    /**
     * 建立新角色
     */
    async createRole(data: any) {
        return await executeTransaction(async (tx) => {
            const roleId = crypto.randomUUID();

            // 1. 插入 Roles 表
            await executeCommand(`
        INSERT INTO Roles (id, roleCode, roleName, description, status)
        VALUES (@id, @roleCode, @roleName, @description, @status)
      `, {
                id: roleId,
                roleCode: data.roleCode,
                roleName: data.roleName,
                description: data.description || null,
                status: data.status
                // createdAt, updatedAt default by DB
            }, tx);

            // 2. 插入 RolePermissions 表
            if (data.permissions && data.permissions.length > 0) {
                for (const permId of data.permissions) {
                    await executeCommand(`
            INSERT INTO RolePermissions (roleId, permissionId)
            VALUES (@roleId, @permissionId)
          `, {
                        roleId: roleId,
                        permissionId: permId
                    }, tx);
                }
            }

            return { id: roleId };
        });
    },

    /**
     * 更新角色
     */
    async updateRole(id: string, data: any) {
        return await executeTransaction(async (tx) => {
            // 1. 更新 Roles 表
            await executeCommand(`
        UPDATE Roles 
        SET roleCode = @roleCode, 
            roleName = @roleName, 
            description = @description, 
            status = @status, 
            updatedAt = GETDATE()
        WHERE id = @id
      `, {
                id,
                roleCode: data.roleCode,
                roleName: data.roleName,
                description: data.description || null,
                status: data.status
            }, tx);

            // 2. 更新權限 (先刪除舊的，再插入新的)
            await executeCommand(`DELETE FROM RolePermissions WHERE roleId = @id`, { id }, tx);

            if (data.permissions && data.permissions.length > 0) {
                for (const permId of data.permissions) {
                    await executeCommand(`
            INSERT INTO RolePermissions (roleId, permissionId)
            VALUES (@roleId, @permissionId)
          `, {
                        roleId: id,
                        permissionId: permId
                    }, tx);
                }
            }

            return { id };
        });
    },

    /**
     * 刪除角色
     */
    async deleteRole(id: string) {
        // 由於設定了 CASCADE DELETE，刪除 Role 會自動刪除 RolePermissions
        // 但需注意 UserRoles 的刪除或限制 (視業務邏輯而定，Schema 中 UserRoles 也是 CASCADE)
        return await executeCommand(`DELETE FROM Roles WHERE id = @id`, { id });
    }
};
