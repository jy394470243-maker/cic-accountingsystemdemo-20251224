/**
 * 會計科目服務層
 * 處理會計科目的資料庫操作
 */

import { executeQuery, executeQueryOne, executeCommand } from '../utils/db';
import { AccountSubject, CreateAccountSubjectInput, UpdateAccountSubjectInput } from '../models/AccountSubject';

/**
 * 根據 fullcode 計算 parentId
 * fullcode > 4碼: parentId = fullcode前4碼的ID
 * fullcode = 4碼: parentId = fullcode前2碼的ID
 * fullcode = 2碼: parentId = fullcode前1碼的ID
 * fullcode = 1碼: parentId = null (第一層)
 */
async function calculateParentId(fullcode: string): Promise<string | null> {
  const length = fullcode.length;
  
  if (length === 1) {
    return null; // 第一層
  }
  
  let parentFullcode: string;
  if (length > 4) {
    parentFullcode = fullcode.substring(0, 4);
  } else if (length === 4) {
    parentFullcode = fullcode.substring(0, 2);
  } else if (length === 2) {
    parentFullcode = fullcode.substring(0, 1);
  } else {
    return null;
  }
  
  // 根據 parentFullcode 查找父科目的 ID
  const parent = await getAccountSubjectByFullcode(parentFullcode);
  return parent ? parent.id : null;
}

/**
 * 取得所有會計科目
 */
export async function getAllAccountSubjects(): Promise<AccountSubject[]> {
  const query = `
    SELECT 
      id,
      code,
      childCode,
      fullcode,
      name,
      subjectEnglishName,
      accountType,
      parentId,
      description,
      isActive,
      createdAt,
      updatedAt,
      createdBy,
      updatedBy
    FROM AccountSubjects
    ORDER BY fullcode
  `;
  
  const results = await executeQuery<any>(query);
  return results.map((row: any) => ({
    id: row.id,
    code: row.code,
    childCode: row.childCode || '',
    fullcode: row.fullcode,
    name: row.name,
    subjectEnglishName: row.subjectEnglishName,
    accountType: row.accountType,
    parentId: row.parentId,
    description: row.description,
    isActive: row.isActive === 1 || row.isActive === true,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    createdBy: row.createdBy,
    updatedBy: row.updatedBy,
  }));
}

/**
 * 根據 ID 取得會計科目
 */
export async function getAccountSubjectById(id: string): Promise<AccountSubject | null> {
  const query = `
    SELECT 
      id,
      code,
      childCode,
      fullcode,
      name,
      subjectEnglishName,
      accountType,
      parentId,
      description,
      isActive,
      createdAt,
      updatedAt,
      createdBy,
      updatedBy
    FROM AccountSubjects
    WHERE id = @id
  `;
  
  const row = await executeQueryOne<any>(query, { id });
  if (!row) return null;
  
  return {
    id: row.id,
    code: row.code,
    childCode: row.childCode || '',
    fullcode: row.fullcode,
    name: row.name,
    subjectEnglishName: row.subjectEnglishName,
    accountType: row.accountType,
    parentId: row.parentId,
    description: row.description,
    isActive: row.isActive === 1 || row.isActive === true,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    createdBy: row.createdBy,
    updatedBy: row.updatedBy,
  };
}

/**
 * 根據 fullcode 取得會計科目
 */
export async function getAccountSubjectByFullcode(fullcode: string): Promise<AccountSubject | null> {
  const query = `
    SELECT 
      id,
      code,
      childCode,
      fullcode,
      name,
      subjectEnglishName,
      accountType,
      parentId,
      description,
      isActive,
      createdAt,
      updatedAt,
      createdBy,
      updatedBy
    FROM AccountSubjects
    WHERE fullcode = @fullcode
  `;
  
  const row = await executeQueryOne<any>(query, { fullcode });
  if (!row) return null;
  
  return {
    id: row.id,
    code: row.code,
    childCode: row.childCode || '',
    fullcode: row.fullcode,
    name: row.name,
    subjectEnglishName: row.subjectEnglishName,
    accountType: row.accountType,
    parentId: row.parentId,
    description: row.description,
    isActive: row.isActive === 1 || row.isActive === true,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    createdBy: row.createdBy,
    updatedBy: row.updatedBy,
  };
}

/**
 * 根據代碼取得會計科目（保留向後兼容）
 */
export async function getAccountSubjectByCode(code: string): Promise<AccountSubject | null> {
  return getAccountSubjectByFullcode(code);
}

/**
 * 根據 fullcode 保存會計科目（新增或更新）
 */
export async function saveAccountSubjectByFullcode(
  input: CreateAccountSubjectInput
): Promise<AccountSubject> {
  // 檢查 fullcode 是否已存在
  const existing = await getAccountSubjectByFullcode(input.fullcode);
  
  // 自動計算 parentId
  const parentId = await calculateParentId(input.fullcode);
  
  if (existing) {
    // 更新現有記錄
    const updateInput: UpdateAccountSubjectInput = {
      code: input.code,
      childCode: input.childCode || '',
      fullcode: input.fullcode,
      name: input.name,
      subjectEnglishName: input.subjectEnglishName,
      accountType: input.accountType,
      parentId: parentId,
      description: input.description,
      isActive: input.isActive !== undefined ? input.isActive : existing.isActive,
    };
    
    return await updateAccountSubject(existing.id, updateInput);
  } else {
    // 新增記錄
    const createInput: CreateAccountSubjectInput = {
      ...input,
      childCode: input.childCode || '',
      parentId: parentId,
      isActive: input.isActive !== undefined ? input.isActive : true,
    };
    
    return await createAccountSubject(createInput);
  }
}

/**
 * 建立新的會計科目
 */
export async function createAccountSubject(
  input: CreateAccountSubjectInput
): Promise<AccountSubject> {
  // 檢查 fullcode 是否已存在
  const existing = await getAccountSubjectByFullcode(input.fullcode);
  if (existing) {
    throw new Error(`會計科目 fullcode ${input.fullcode} 已存在`);
  }

  // 如果指定了父科目，檢查父科目是否存在
  if (input.parentId) {
    const parent = await getAccountSubjectById(input.parentId);
    if (!parent) {
      throw new Error(`父科目不存在`);
    }
  }

  const query = `
    INSERT INTO AccountSubjects (
      code, childCode, fullcode, name, subjectEnglishName, 
      accountType, parentId, description, isActive, createdBy
    )
    OUTPUT INSERTED.id, INSERTED.code, INSERTED.childCode, INSERTED.fullcode,
           INSERTED.name, INSERTED.subjectEnglishName, INSERTED.accountType,
           INSERTED.parentId, INSERTED.description, INSERTED.isActive,
           INSERTED.createdAt, INSERTED.updatedAt, INSERTED.createdBy, INSERTED.updatedBy
    VALUES (
      @code, @childCode, @fullcode, @name, @subjectEnglishName,
      @accountType, @parentId, @description, @isActive, @createdBy
    )
  `;

  const result = await executeQueryOne<any>(query, {
    code: input.code,
    childCode: input.childCode || '',
    fullcode: input.fullcode,
    name: input.name,
    subjectEnglishName: input.subjectEnglishName || null,
    accountType: input.accountType,
    parentId: input.parentId || null,
    description: input.description || null,
    isActive: input.isActive !== undefined ? (input.isActive ? 1 : 0) : 1,
    createdBy: input.createdBy || null,
  });

  if (!result) {
    throw new Error('建立會計科目失敗');
  }

  return {
    id: result.id,
    code: result.code,
    childCode: result.childCode || '',
    fullcode: result.fullcode,
    name: result.name,
    subjectEnglishName: result.subjectEnglishName,
    accountType: result.accountType,
    parentId: result.parentId,
    description: result.description,
    isActive: result.isActive === 1 || result.isActive === true,
    createdAt: result.createdAt,
    updatedAt: result.updatedAt,
    createdBy: result.createdBy,
    updatedBy: result.updatedBy,
  };
}

/**
 * 更新會計科目
 */
export async function updateAccountSubject(
  id: string,
  input: UpdateAccountSubjectInput
): Promise<AccountSubject> {
  // 檢查科目是否存在
  const existing = await getAccountSubjectById(id);
  if (!existing) {
    throw new Error('會計科目不存在');
  }

  // 如果更新 fullcode，檢查新 fullcode 是否已存在（且不是自己）
  if (input.fullcode && input.fullcode !== existing.fullcode) {
    const fullcodeExists = await getAccountSubjectByFullcode(input.fullcode);
    if (fullcodeExists && fullcodeExists.id !== id) {
      throw new Error(`會計科目 fullcode ${input.fullcode} 已存在`);
    }
  }

  // 如果更新父科目，檢查父科目是否存在且不會造成循環引用
  if (input.parentId !== undefined) {
    if (input.parentId === id) {
      throw new Error('不能將自己設為父科目');
    }
    
    if (input.parentId) {
      const parent = await getAccountSubjectById(input.parentId);
      if (!parent) {
        throw new Error('父科目不存在');
      }
    }
  }

  // 構建更新語句
  const updates: string[] = [];
  const params: Record<string, any> = { id };

  if (input.code !== undefined) {
    updates.push('code = @code');
    params.code = input.code;
  }
  if (input.childCode !== undefined) {
    updates.push('childCode = @childCode');
    params.childCode = input.childCode;
  }
  if (input.fullcode !== undefined) {
    updates.push('fullcode = @fullcode');
    params.fullcode = input.fullcode;
  }
  if (input.name !== undefined) {
    updates.push('name = @name');
    params.name = input.name;
  }
  if (input.subjectEnglishName !== undefined) {
    updates.push('subjectEnglishName = @subjectEnglishName');
    params.subjectEnglishName = input.subjectEnglishName;
  }
  if (input.accountType !== undefined) {
    updates.push('accountType = @accountType');
    params.accountType = input.accountType;
  }
  if (input.parentId !== undefined) {
    updates.push('parentId = @parentId');
    params.parentId = input.parentId || null;
  }
  if (input.description !== undefined) {
    updates.push('description = @description');
    params.description = input.description;
  }
  if (input.isActive !== undefined) {
    updates.push('isActive = @isActive');
    params.isActive = input.isActive ? 1 : 0;
  }
  if (input.updatedBy !== undefined) {
    updates.push('updatedBy = @updatedBy');
    params.updatedBy = input.updatedBy;
  }

  if (updates.length === 0) {
    return existing;
  }

  updates.push('updatedAt = GETDATE()');

  const query = `
    UPDATE AccountSubjects
    SET ${updates.join(', ')}
    OUTPUT INSERTED.id, INSERTED.code, INSERTED.childCode, INSERTED.fullcode,
           INSERTED.name, INSERTED.subjectEnglishName, INSERTED.accountType,
           INSERTED.parentId, INSERTED.description, INSERTED.isActive,
           INSERTED.createdAt, INSERTED.updatedAt, INSERTED.createdBy, INSERTED.updatedBy
    WHERE id = @id
  `;

  const result = await executeQueryOne<any>(query, params);

  if (!result) {
    throw new Error('更新會計科目失敗');
  }

  return {
    id: result.id,
    code: result.code,
    childCode: result.childCode || '',
    fullcode: result.fullcode,
    name: result.name,
    subjectEnglishName: result.subjectEnglishName,
    accountType: result.accountType,
    parentId: result.parentId,
    description: result.description,
    isActive: result.isActive === 1 || result.isActive === true,
    createdAt: result.createdAt,
    updatedAt: result.updatedAt,
    createdBy: result.createdBy,
    updatedBy: result.updatedBy,
  };
}

/**
 * 刪除會計科目
 */
export async function deleteAccountSubject(id: string): Promise<void> {
  // 檢查科目是否存在
  const existing = await getAccountSubjectById(id);
  if (!existing) {
    throw new Error('會計科目不存在');
  }

  // 檢查是否有子科目
  const query = `
    SELECT COUNT(*) AS count
    FROM AccountSubjects
    WHERE parentId = @id
  `;
  
  const result = await executeQueryOne<{ count: number }>(query, { id });
  if (result && result.count > 0) {
    throw new Error('無法刪除有子科目的科目，請先刪除子科目');
  }

  // 刪除科目
  const deleteQuery = `
    DELETE FROM AccountSubjects
    WHERE id = @id
  `;

  const affectedRows = await executeCommand(deleteQuery, { id });
  
  if (affectedRows === 0) {
    throw new Error('刪除會計科目失敗');
  }
}

/**
 * 取得子科目列表
 */
export async function getChildAccountSubjects(parentId: string): Promise<AccountSubject[]> {
  const query = `
    SELECT 
      id,
      code,
      childCode,
      fullcode,
      name,
      subjectEnglishName,
      accountType,
      parentId,
      description,
      isActive,
      createdAt,
      updatedAt,
      createdBy,
      updatedBy
    FROM AccountSubjects
    WHERE parentId = @parentId
    ORDER BY fullcode
  `;
  
  const results = await executeQuery<any>(query, { parentId });
  return results.map((row: any) => ({
    id: row.id,
    code: row.code,
    childCode: row.childCode || '',
    fullcode: row.fullcode,
    name: row.name,
    subjectEnglishName: row.subjectEnglishName,
    accountType: row.accountType,
    parentId: row.parentId,
    description: row.description,
    isActive: row.isActive === 1 || row.isActive === true,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    createdBy: row.createdBy,
    updatedBy: row.updatedBy,
  }));
}
