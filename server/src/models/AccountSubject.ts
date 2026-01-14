/**
 * 會計科目資料模型
 */

export interface AccountSubject {
  id: string;
  code: string;
  childCode: string;
  fullcode: string;
  name: string;
  subjectEnglishName?: string | null;
  accountType: string;
  parentId?: string | null;
  description?: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string | null;
  updatedBy?: string | null;
}

/**
 * 建立會計科目所需的資料（不包含自動生成的欄位）
 */
export interface CreateAccountSubjectInput {
  code: string;
  childCode?: string;
  fullcode: string;
  name: string;
  subjectEnglishName?: string | null;
  accountType: string;
  parentId?: string | null;
  description?: string | null;
  isActive?: boolean;
  createdBy?: string | null;
}

/**
 * 更新會計科目所需的資料（所有欄位都是可選的）
 */
export interface UpdateAccountSubjectInput {
  code?: string;
  childCode?: string;
  fullcode?: string;
  name?: string;
  subjectEnglishName?: string | null;
  accountType?: string;
  parentId?: string | null;
  description?: string | null;
  isActive?: boolean;
  updatedBy?: string | null;
}


