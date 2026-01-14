/**
 * 片語服務層
 * 處理與 SQL Server 的資料互動
 */

import { executeQuery, executeCommand } from '../utils/db';
import crypto from 'crypto';

export const phraseSQLService = {
  /**
   * 取得所有片語
   */
  async getAllPhrases() {
    return await executeQuery<any>(`
      SELECT 
        id, code, content, accountCode, accountName, createdAt, updatedAt
      FROM Phrases
      ORDER BY code
    `);
  },

  /**
   * 取得單一片語
   */
  async getPhraseById(id: string) {
    const result = await executeQuery<any>(`
            SELECT id, code, content, accountCode, accountName, createdAt, updatedAt
            FROM Phrases
            WHERE id = @id
        `, { id });
    return result[0];
  },

  /**
   * 建立新片語
   */
  async createPhrase(data: any) {
    const id = crypto.randomUUID();
    const query = `
            INSERT INTO Phrases (id, code, content, accountCode, accountName)
            VALUES (@id, @code, @content, @accountCode, @accountName)
        `;
    await executeCommand(query, {
      id,
      code: data.code,
      content: data.content,
      accountCode: data.accountCode || null,
      accountName: data.accountName || null
    });
    return await this.getPhraseById(id);
  },

  /**
   * 更新片語
   */
  async updatePhrase(id: string, data: any) {
    const query = `
            UPDATE Phrases SET 
                content = @content,
                accountCode = @accountCode,
                accountName = @accountName,
                updatedAt = GETDATE()
            WHERE id = @id
        `;
    await executeCommand(query, {
      id,
      content: data.content,
      accountCode: data.accountCode || null,
      accountName: data.accountName || null
    });
    return await this.getPhraseById(id);
  },

  /**
   * 刪除片語
   */
  async deletePhrase(id: string) {
    const affectedRows = await executeCommand(`DELETE FROM Phrases WHERE id = @id`, { id });
    return affectedRows > 0;
  }
};
