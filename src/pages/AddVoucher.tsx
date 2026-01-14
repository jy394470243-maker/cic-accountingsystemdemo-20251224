import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { voucherService, CommonVoucher } from "@/services/voucherService";
import { projectService, Project } from "@/services/projectService";
import { accountService, AccountSubject } from "@/services/accountService";
import { phraseService, Phrase } from "@/services/phraseService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Trash2, ChevronsUpDown, Check, Save, FileText, ArrowLeft, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface VoucherEntry {
  id: string;
  voucherId?: string;
  accountId?: string; // 資料庫欄位
  accountCode?: string; // 從 AccountSubjects JOIN 取得
  accountName?: string; // 從 AccountSubjects JOIN 取得
  description?: string;
  debit: number; // 資料庫欄位名稱
  credit: number; // 資料庫欄位名稱
  debitAmount?: number; // 前台顯示用（與 debit 相同）
  creditAmount?: number; // 前台顯示用（與 credit 相同）
  projectId?: string; // 資料庫欄位
  project?: string; // 從 Projects JOIN 取得（前台顯示用）
  projectName?: string; // 從 Projects JOIN 取得
  sequence?: number;
  accountCodeOpen?: boolean; // 用於控制 Popover 狀態
  descriptionOpen?: boolean; // 用於控制片語選擇 Popover 狀態
  createdAt?: string;
  updatedAt?: string;
}

// 移除硬編碼的會計科目資料，改用 API 載入
// const accountSubjects = [...];

// 移除硬編碼的專案資料，改用 API 載入
// const projects = [...];

// 專案與公司/廠商對應關係（從 API 載入後自動生成）
// 改為在組件內動態生成


const AddVoucher = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { id } = useParams<{ id?: string }>();
  const location = useLocation();
  const isEditMode = !!id || !!(location.state as any)?.voucherId;
  const voucherId = id || (location.state as any)?.voucherId;
  
  const [serialNumber, setSerialNumber] = useState("系統自動生成"); // 流水編號（系統自動生成，儲存時由後端產生）
  const [voucherNumberType, setVoucherNumberType] = useState("系統編號");
  const [voucherNumber, setVoucherNumber] = useState("V202501001"); // 系統編號
  const [manualVoucherNumber, setManualVoucherNumber] = useState(""); // 手動編號
  const [voucherDate, setVoucherDate] = useState(new Date().toISOString().split('T')[0]);
  const [project, setProject] = useState("");
  const [voucherStatus, setVoucherStatus] = useState("草稿");
  const [description, setDescription] = useState("");
  const [company, setCompany] = useState("");
  const [entries, setEntries] = useState<VoucherEntry[]>([]);
  const [loadedFromCommonVoucher, setLoadedFromCommonVoucher] = useState(false); // 追蹤是否從常用傳票載入
  const [accountant, setAccountant] = useState(""); // 會計人員
  const [supervisor, setSupervisor] = useState(""); // 主管人員
  const [createdBy, setCreatedBy] = useState(""); // 建立人員
  const [createdAt, setCreatedAt] = useState(""); // 建立時間
  const [loadingVoucher, setLoadingVoucher] = useState(false);
  
  // 临时新增对话框状态
  const [addProjectDialogOpen, setAddProjectDialogOpen] = useState(false);
  const [addAccountDialogOpen, setAddAccountDialogOpen] = useState(false);
  const [addPhraseDialogOpen, setAddPhraseDialogOpen] = useState(false);
  const [currentEntryId, setCurrentEntryId] = useState<string>("");
  
  // 临时新增表单状态
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectCompany, setNewProjectCompany] = useState("");
  const [newAccountCode, setNewAccountCode] = useState("");
  const [newAccountName, setNewAccountName] = useState("");
  const [newPhraseCode, setNewPhraseCode] = useState("");
  const [newPhraseContent, setNewPhraseContent] = useState("");
  const [newPhraseAccount, setNewPhraseAccount] = useState("general");
  
  // 动态数据列表
  const [projectsList, setProjectsList] = useState<Project[]>([]);
  const [accountsList, setAccountsList] = useState<AccountSubject[]>([]);
  const [phrasesList, setPhrasesList] = useState<Phrase[]>([]);
  const [commonVouchersList, setCommonVouchersList] = useState<CommonVoucher[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [loadingPhrases, setLoadingPhrases] = useState(true);
  const [loadingCommonVouchers, setLoadingCommonVouchers] = useState(false);

  // 載入專案、會計科目、片語和常用傳票列表
  useEffect(() => {
    loadProjects();
    loadAccountSubjects();
    loadPhrases();
    loadCommonVouchers();
  }, []);

  // 如果是編輯模式，載入傳票資料（需要等待專案列表載入完成）
  useEffect(() => {
    if (isEditMode && voucherId && projectsList.length > 0) {
      loadVoucherForEdit(voucherId);
    }
  }, [isEditMode, voucherId, projectsList.length]);

  // 新增傳票時，自動預設 2 筆分錄
  useEffect(() => {
    if (!isEditMode && entries.length === 0) {
      const newEntry1: VoucherEntry = {
        id: Date.now().toString(),
        project: project, // 使用表頭選擇的專案
        accountCode: "",
        accountName: "",
        debit: 0,
        debitAmount: 0,
        credit: 0,
        creditAmount: 0,
        description: "",
        accountCodeOpen: false,
        descriptionOpen: false,
      };
      const newEntry2: VoucherEntry = {
        id: (Date.now() + 1).toString(),
        project: project, // 使用表頭選擇的專案
        accountCode: "",
        accountName: "",
        debit: 0,
        debitAmount: 0,
        credit: 0,
        creditAmount: 0,
        description: "",
        accountCodeOpen: false,
        descriptionOpen: false,
      };
      setEntries([newEntry1, newEntry2]);
    }
  }, [isEditMode, entries.length, project]);

  const loadProjects = async () => {
    try {
      const response = await projectService.getProjects();
      if (response.success && response.data) {
        setProjectsList(response.data);
      }
    } catch (error) {
      console.error("載入專案列表失敗:", error);
      toast({
        title: "載入失敗",
        description: "無法載入專案列表",
        variant: "destructive",
      });
    }
  };

  const loadCommonVouchers = async () => {
    try {
      setLoadingCommonVouchers(true);
      const response = await voucherService.getCommonVouchers();
      if (response.success && response.data) {
        // 轉換資料格式以匹配前端介面
        const vouchers = response.data.map(v => ({
          ...v,
          entries: v.entries?.map((e: any) => ({
            id: e.id || Date.now().toString() + Math.random().toString(),
            accountCode: e.accountCode || '',
            accountName: e.accountName || '',
            description: e.description || '',
            debitAmount: typeof e.debit === 'number' ? e.debit : parseFloat(e.debit || '0'),
            creditAmount: typeof e.credit === 'number' ? e.credit : parseFloat(e.credit || '0'),
            debit: typeof e.debit === 'number' ? e.debit : parseFloat(e.debit || '0'),
            credit: typeof e.credit === 'number' ? e.credit : parseFloat(e.credit || '0'),
            project: e.projectName || '', // 如果有 projectName，使用它
            projectId: e.projectId || '',
            accountCodeOpen: false,
            descriptionOpen: false,
          })) || []
        }));
        setCommonVouchersList(vouchers);
      }
    } catch (error) {
      console.error("載入常用傳票列表失敗:", error);
      toast({
        title: "載入失敗",
        description: "無法載入常用傳票列表",
        variant: "destructive",
      });
    } finally {
      setLoadingCommonVouchers(false);
    }
  };

  const loadVoucherForEdit = async (id: string) => {
    try {
      setLoadingVoucher(true);
      const response = await voucherService.getVoucherById(id);
      if (response.success && response.data) {
        const voucher = response.data;
        
        // 填充表頭資料
        setSerialNumber(voucher.serialNumber || "系統自動生成");
        setVoucherNumber(voucher.voucherNumber || "");
        setVoucherDate(voucher.date ? (voucher.date.includes('T') ? voucher.date.split('T')[0] : voucher.date) : new Date().toISOString().split('T')[0]);
        setVoucherStatus(voucher.status || "草稿");
        setDescription(voucher.remarks || voucher.description || "");
        setAccountant(voucher.accountant || "");
        setSupervisor(voucher.supervisor || "");
        setCreatedBy(voucher.createdBy || "");
        // 格式化建立時間
        if (voucher.createdAt) {
          const createdDate = new Date(voucher.createdAt);
          setCreatedAt(createdDate.toLocaleString('zh-TW', { 
            year: 'numeric', 
            month: '2-digit', 
            day: '2-digit', 
            hour: '2-digit', 
            minute: '2-digit' 
          }));
        } else {
          setCreatedAt("");
        }
        
        // 填充專案資料（優先使用 projectName，其次使用 project）
        const projectName = voucher.projectName || voucher.project || "";
        if (projectName) {
          setProject(projectName);
          
          // 根據專案名稱找到對應的公司
          const selectedProj = projectsList.find(p => p.name === projectName);
          if (selectedProj) {
            setCompany(selectedProj.company || "");
            // 如果專案有會計人員和主管人員，也自動帶入
            if (!voucher.accountant && selectedProj.accountingManager) {
              setAccountant(selectedProj.accountingManager);
            }
            if (!voucher.supervisor && selectedProj.accountingSupervisor) {
              setSupervisor(selectedProj.accountingSupervisor); // 修正：應使用 accountingSupervisor 而非 projectManager
            }
          }
        }
        
        // 填充分錄資料
        if (voucher.entries && voucher.entries.length > 0) {
          const formattedEntries: VoucherEntry[] = voucher.entries.map((entry: any) => ({
            id: entry.id || Date.now().toString() + Math.random().toString(),
            voucherId: entry.voucherId,
            accountId: entry.accountId,
            accountCode: entry.accountCode || '',
            accountName: entry.accountName || '',
            description: entry.description || '',
            debit: typeof entry.debit === 'number' ? entry.debit : parseFloat(entry.debit || '0'),
            credit: typeof entry.credit === 'number' ? entry.credit : parseFloat(entry.credit || '0'),
            debitAmount: typeof entry.debit === 'number' ? entry.debit : parseFloat(entry.debit || '0'),
            creditAmount: typeof entry.credit === 'number' ? entry.credit : parseFloat(entry.credit || '0'),
            project: entry.projectName || entry.project || '',
            projectId: entry.projectId || '',
            accountCodeOpen: false,
            descriptionOpen: false,
          }));
          setEntries(formattedEntries);
        }
      } else {
        toast({
          title: "載入失敗",
          description: "無法載入傳票資料",
          variant: "destructive",
        });
        navigate("/vouchers");
      }
    } catch (error) {
      console.error("載入傳票資料失敗:", error);
      toast({
        title: "載入失敗",
        description: "無法載入傳票資料，請稍後再試",
        variant: "destructive",
      });
      navigate("/vouchers");
    } finally {
      setLoadingVoucher(false);
    }
  };

  const loadAccountSubjects = async () => {
    try {
      setLoadingAccounts(true);
      const response = await accountService.getAccountSubjects();
      if (response.success && response.data) {
        // 將樹狀結構轉換為平鋪列表（遞迴展開）
        const flattenAccounts = (accounts: AccountSubject[]): AccountSubject[] => {
          const result: AccountSubject[] = [];
          accounts.forEach(account => {
            if (account.id && account.fullcode && account.isActive !== false) {
              result.push(account);
            }
            // 如果有 children 屬性（樹狀結構）
            if ((account as any).children && (account as any).children.length > 0) {
              result.push(...flattenAccounts((account as any).children));
            }
          });
          return result;
        };
        const flatAccounts = flattenAccounts(response.data);
        setAccountsList(flatAccounts);
      }
    } catch (error) {
      console.error("載入會計科目列表失敗:", error);
      toast({
        title: "載入失敗",
        description: "無法載入會計科目列表",
        variant: "destructive",
      });
    } finally {
      setLoadingAccounts(false);
      setLoading(false);
    }
  };

  const loadPhrases = async () => {
    try {
      setLoadingPhrases(true);
      const response = await phraseService.getPhrases();
      if (response.success && response.data) {
        setPhrasesList(response.data);
      }
    } catch (error) {
      console.error("載入片語列表失敗:", error);
      toast({
        title: "載入失敗",
        description: "無法載入片語列表",
        variant: "destructive",
      });
    } finally {
      setLoadingPhrases(false);
    }
  };

  const handleAddEntry = () => {
    const newEntry: VoucherEntry = {
      id: Date.now().toString(),
      project: project, // 使用表頭選擇的專案
      accountCode: "",
      accountName: "",
      debit: 0,
      debitAmount: 0,
      credit: 0,
      creditAmount: 0,
      description: "",
      accountCodeOpen: false, // 確保始終是 boolean，避免 controlled/uncontrolled 警告
      descriptionOpen: false, // 確保始終是 boolean
    };
    setEntries([...entries, newEntry]);
  };

  const handleProjectChange = (newProject: string) => {
    setProject(newProject);
    // 根據專案自動帶入對應的公司/廠商
    const selectedProj = projectsList.find(p => p.name === newProject);
    setCompany(selectedProj?.company || "");
    // 自動帶入會計人員和主管人員（來源：專案管理）
    setAccountant(selectedProj?.accountingManager || "");
    setSupervisor(selectedProj?.accountingSupervisor || ""); // 修正：應使用 accountingSupervisor 而非 projectManager
    // 只有在非常用傳票載入的情況下才更新所有分錄的專案欄位
    // 如果是手動修改上方專案，不影響下方分錄
    if (!loadedFromCommonVoucher) {
      setEntries(entries.map(entry => ({ ...entry, project: newProject })));
    }
  };

  const handleAccountCodeChange = (id: string, accountCode: string) => {
    // 使用 fullcode 查找科目
    const selectedAccount = accountsList.find(acc => acc.fullcode === accountCode);
    setEntries(
      entries.map((entry) =>
        entry.id === id 
          ? { 
              ...entry, 
              accountCode: accountCode, // 使用 fullcode
              accountName: selectedAccount?.name || "", 
              accountCodeOpen: false // 確保是 boolean
            } 
          : entry
      )
    );
  };

  const toggleAccountCodePopover = (id: string, isOpen: boolean) => {
    setEntries(
      entries.map((entry) =>
        entry.id === id 
          ? { ...entry, accountCodeOpen: isOpen ?? false } // 確保始終是 boolean
          : { ...entry, accountCodeOpen: entry.accountCodeOpen ?? false } // 確保其他項目的狀態也是 boolean
      )
    );
  };

  const toggleDescriptionPopover = (id: string, isOpen: boolean) => {
    setEntries(
      entries.map((entry) =>
        entry.id === id 
          ? { ...entry, descriptionOpen: isOpen ?? false } // 確保始終是 boolean
          : { ...entry, descriptionOpen: entry.descriptionOpen ?? false } // 確保其他項目的狀態也是 boolean
      )
    );
  };

  const handlePhraseSelect = (id: string, phrase: Phrase) => {
    setEntries(
      entries.map((entry) =>
        entry.id === id 
          ? { ...entry, description: phrase.content, descriptionOpen: false } 
          : entry
      )
    );
  };

  // 根據科目篩選片語（包含通用片語 + 科目專屬片語）
  const getFilteredPhrases = (accountCode: string) => {
    if (!accountCode) {
      return phrasesList; // 未選擇科目時顯示全部片語
    }
    // 顯示通用片語 + 該科目專屬片語
    return phrasesList.filter(phrase => 
      phrase.accountCode === "general" || phrase.accountCode === accountCode
    );
  };

  // 临时新增专案
  const handleQuickAddProject = () => {
    if (!newProjectName.trim()) {
      toast({
        title: "请输入专案名称",
        variant: "destructive",
      });
      return;
    }

    const newProject = {
      id: `temp-${Date.now()}`,
      name: newProjectName,
      company: newProjectCompany || "未指定公司",
      accountingManager: "",
      projectManager: "",
    } as any; // 臨時項目，不需要完整的 Project 類型

    setProjectsList([...projectsList, newProject]);
    setProject(newProjectName);
    setCompany(newProjectCompany || "未指定公司");
    
    toast({
      title: "新增成功",
      description: `专案「${newProjectName}」已新增`,
    });

    setNewProjectName("");
    setNewProjectCompany("");
    setAddProjectDialogOpen(false);
  };

  // 临时新增科目（注意：這只是臨時新增到列表，不會真正新增到資料庫）
  const handleQuickAddAccount = () => {
    if (!newAccountCode.trim() || !newAccountName.trim()) {
      toast({
        title: "请填写完整资讯",
        description: "科目代号和名称不能为空",
        variant: "destructive",
      });
      return;
    }

    // 臨時新增科目到列表（使用 fullcode）
    const newAccount: AccountSubject = {
      id: `temp-${Date.now()}`,
      code: newAccountCode,
      fullcode: newAccountCode, // 使用輸入的代號作為 fullcode
      name: newAccountName,
      accountType: 'debit',
      isActive: true,
    };

    setAccountsList([...accountsList, newAccount]);
    
    // 更新当前分录的科目
    if (currentEntryId) {
      handleAccountCodeChange(currentEntryId, newAccountCode);
    }

    toast({
      title: "新增成功",
      description: `科目「${newAccountCode} - ${newAccountName}」已新增（臨時）`,
    });

    setNewAccountCode("");
    setNewAccountName("");
    setCurrentEntryId("");
    setAddAccountDialogOpen(false);
  };

  // 生成新的片語代號（與 Phrases 頁面邏輯一致）
  const generatePhraseCode = () => {
    if (!phrasesList || phrasesList.length === 0) return "PHR001";

    const maxCode = phrasesList.reduce((max, phrase) => {
      // 增加防錯檢查，避免 code 為 undefined 或 null
      if (!phrase || !phrase.code || typeof phrase.code !== 'string') {
        return max;
      }

      const match = phrase.code.match(/\d+/);
      const num = match ? parseInt(match[0], 10) : 0;
      return num > max ? num : max;
    }, 0);
    return `PHR${String(maxCode + 1).padStart(3, '0')}`;
  };

  // 快速新增片語（與 Phrases 頁面功能一致）
  const handleQuickAddPhrase = async () => {
    if (!newPhraseContent.trim()) {
      toast({
        title: "請輸入片語內容",
        description: "請輸入片語內容",
        variant: "destructive",
      });
      return;
    }

    // 檢查片語代號唯一性
    if (newPhraseCode && phrasesList.some(p => p.code === newPhraseCode)) {
      toast({
        title: "片語代號重複",
        description: "此片語代號已存在，請重新生成",
        variant: "destructive",
      });
      setNewPhraseCode(generatePhraseCode());
      return;
    }

    try {
      const accountCode = newPhraseAccount || "general";
      const selectedAccount = accountCode !== "general" 
        ? accountsList.find(a => a.fullcode === accountCode || a.code === accountCode)
        : null;
      const phraseData: Omit<Phrase, 'id'> = {
        code: newPhraseCode || "", // 使用自動生成的代號
        content: newPhraseContent,
        accountCode: accountCode,
        accountName: accountCode === "general" ? "通用片語" : (selectedAccount?.name || ""),
      };

      const response = await phraseService.createPhrase(phraseData);
      if (response.success && response.data) {
        const newPhrase = response.data;
        // 更新片語列表
        setPhrasesList([...phrasesList, newPhrase]);

        // 如果有当前分录ID，自動填入片語
        if (currentEntryId) {
          handlePhraseSelect(currentEntryId, newPhrase);
        }

        toast({
          title: "新增成功",
          description: `片語「${newPhraseContent}」已新增`,
        });

        // 重置表單
        setNewPhraseCode("");
        setNewPhraseContent("");
        setNewPhraseAccount("general"); // 重置為通用片語
        setCurrentEntryId("");
        setAddPhraseDialogOpen(false);
      } else {
        throw new Error(response.error || response.message || "新增片語失敗");
      }
    } catch (error: any) {
      console.error("新增片語失敗:", error);
      toast({
        title: "新增失敗",
        description: error.message || "無法新增片語，請稍後再試",
        variant: "destructive",
      });
    }
  };

  const handleDeleteEntry = (id: string) => {
    setEntries(entries.filter((entry) => entry.id !== id));
  };

  const handleEntryChange = (id: string, field: keyof VoucherEntry, value: any) => {
    setEntries(
      entries.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry
      )
    );
  };

  const handleSave = async (isDraft: boolean) => {
    // 確認按鈕時需驗證：有分錄且借貸平衡
    if (!isDraft) {
      // 驗證是否有分錄
      if (entries.length === 0) {
        toast({
          title: "儲存失敗",
          description: "請至少新增一筆分錄",
          variant: "destructive",
        });
        return;
      }

      const totalDebit = entries.reduce((sum, entry) => sum + (entry.debitAmount || entry.debit || 0), 0);
      const totalCredit = entries.reduce((sum, entry) => sum + (entry.creditAmount || entry.credit || 0), 0);

      // 驗證借貸是否平衡
      if (totalDebit !== totalCredit) {
        toast({
          title: "借貸不平衡",
          description: `借方金額 ${totalDebit.toLocaleString()} 與貸方金額 ${totalCredit.toLocaleString()} 不相等`,
          variant: "destructive",
        });
        return;
      }

      // 驗證借貸金額不可都為0
      if (totalDebit === 0 && totalCredit === 0) {
        toast({
          title: "儲存失敗",
          description: "分錄金額不可全為零",
          variant: "destructive",
        });
        return;
      }
    }

    try {
      // 驗證分錄是否有科目代號
      const entriesWithValidation = entries.map(e => {
        if (!e.accountCode || !e.accountCode.trim()) {
          throw new Error('所有分錄都必須選擇會計科目');
        }
        return {
          ...e,
          accountCode: e.accountCode, // 使用 fullcode
          debit: e.debitAmount || e.debit || 0,
          credit: e.creditAmount || e.credit || 0,
        };
      });

      // 取得登入用戶資訊（優先使用 username）
      const createdBy = localStorage.getItem("username") || localStorage.getItem("userCode") || null;

      const voucherData = {
        date: voucherDate,
        project: project,
        projectId: project ? undefined : null, // 後端會自動轉換 project 為 projectId
        remarks: description,
        description: description, // 同時提供兩個欄位以確保兼容
        status: isDraft ? "草稿" : "審核中", // 草稿按鈕存為草稿，確認按鈕存為審核中
        source: "",
        accountant: accountant || null,
        supervisor: supervisor || null,
        createdBy: createdBy, // 設定建立人員為登入用戶
        entries: entriesWithValidation, // 恢復分錄資料
      } as any; // serialNumber 由後端自動生成，不需要在前端提供

      console.log('準備發送的傳票資料:', JSON.stringify(voucherData, null, 2));
      console.log('編輯模式:', isEditMode, '傳票ID:', voucherId);

      let response;
      if (isEditMode && voucherId) {
        // 編輯模式：更新傳票
        console.log('執行更新傳票操作');
        response = await voucherService.updateVoucher(voucherId, voucherData);
      } else {
        // 新增模式：建立傳票
        console.log('執行新增傳票操作');
        response = await voucherService.createVoucher(voucherData);
      }
      
      if (response.success) {
        toast({
          title: isDraft ? "暫存成功" : (isEditMode ? "更新成功" : "儲存成功"),
          description: `傳票已${isDraft ? "暫存為草稿" : (isEditMode ? "更新" : "儲存為審核中")}`,
        });
        navigate("/vouchers");
      } else {
        // 後端返回的錯誤可能在 error 或 message 欄位
        const errorMessage = response.error || response.message || (isEditMode ? '更新失敗' : '儲存失敗');
        throw new Error(errorMessage);
      }
    } catch (error: any) {
      console.error("儲存傳票失敗:", error);
      console.error("錯誤詳情:", {
        message: error.message,
        stack: error.stack,
        response: (error as any).response,
        errorObject: error,
      });
      
      // 提取錯誤訊息（優先順序：error.message > response.error > response.message > 預設訊息）
      let errorMessage = "無法儲存傳票，請檢查所有欄位是否正確填寫";
      if (error.message) {
        errorMessage = error.message;
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      toast({
        title: "儲存失敗",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleCancel = () => {
    navigate("/vouchers");
  };

  // 存為常用傳票相關狀態
  const [saveAsCommonOpen, setSaveAsCommonOpen] = useState(false);
  const [commonVoucherCode, setCommonVoucherCode] = useState("");
  const [commonVoucherName, setCommonVoucherName] = useState("");
  const [commonVoucherRemark, setCommonVoucherRemark] = useState("");
  const [commonAutoTransfer, setCommonAutoTransfer] = useState(false);
  const [commonTransferDay, setCommonTransferDay] = useState<number>(1);

  // 常用傳票清單相關狀態
  const [commonVouchersOpen, setCommonVouchersOpen] = useState(false);
  const [selectedCommonVouchers, setSelectedCommonVouchers] = useState<string[]>([]);
  const [searchField, setSearchField] = useState<"code" | "name" | "remark">("code");
  const [searchValue, setSearchValue] = useState("");

  const totalDebit = entries.reduce((sum, entry) => sum + entry.debitAmount, 0);
  const totalCredit = entries.reduce((sum, entry) => sum + entry.creditAmount, 0);

  // 篩選常用傳票
  const filteredCommonVouchers = commonVouchersList.filter((voucher) => {
    if (!searchValue) return true;
    if (searchField === "code") {
      return voucher.code?.toLowerCase().includes(searchValue.toLowerCase());
    } else if (searchField === "name") {
      return voucher.name.toLowerCase().includes(searchValue.toLowerCase());
    } else {
      return (voucher.remark || '').toLowerCase().includes(searchValue.toLowerCase());
    }
  });

  // 儲存為常用傳票
  const handleSaveAsCommon = async () => {
    if (!commonVoucherName.trim()) {
      toast({
        title: "名稱不可為空",
        description: "請輸入常用傳票名稱",
        variant: "destructive",
      });
      return;
    }

    // 驗證分錄
    if (entries.length === 0) {
      toast({
        title: "儲存失敗",
        description: "請至少新增一筆分錄",
        variant: "destructive",
      });
      return;
    }

    const debitSum = entries.reduce((sum, entry) => sum + (entry.debitAmount || entry.debit || 0), 0);
    const creditSum = entries.reduce((sum, entry) => sum + (entry.creditAmount || entry.credit || 0), 0);

    if (debitSum !== creditSum) {
      toast({
        title: "借貸不平衡",
        description: `借方金額 ${debitSum.toLocaleString()} 與貸方金額 ${creditSum.toLocaleString()} 不相等`,
        variant: "destructive",
      });
      return;
    }

    if (debitSum === 0 && creditSum === 0) {
      toast({
        title: "儲存失敗",
        description: "分錄金額不可全為零",
        variant: "destructive",
      });
      return;
    }

    // 驗證所有分錄都有科目代號
    const hasEmptyAccount = entries.some(entry => !entry.accountCode || !entry.accountCode.trim());
    if (hasEmptyAccount) {
      toast({
        title: "儲存失敗",
        description: "所有分錄都必須選擇會計科目",
        variant: "destructive",
      });
      return;
    }

    try {
      // 轉換分錄格式以符合 API 要求
      const entriesForAPI = entries.map((entry, index) => {
        // 轉換專案名稱為專案ID
        let projectId: string | null = null;
        if (entry.projectId) {
          projectId = entry.projectId;
        } else if (entry.project) {
          const selectedProj = projectsList.find(p => p.name === entry.project);
          projectId = selectedProj?.id || null;
        }

        return {
          accountCode: entry.accountCode, // 使用 fullcode
          accountName: entry.accountName || '',
          description: entry.description || null,
          debit: entry.debitAmount || entry.debit || 0,
          credit: entry.creditAmount || entry.credit || 0,
          projectId: projectId,
          sequence: index + 1,
        };
      });

      const commonVoucherData = {
        code: commonVoucherCode.trim() || undefined, // 如果沒有輸入，讓後端自動生成
        name: commonVoucherName.trim(),
        remark: commonVoucherRemark.trim() || null,
        autoTransfer: commonAutoTransfer,
        transferDay: commonAutoTransfer ? commonTransferDay : null,
        entries: entriesForAPI,
      } as any; // createdAt 和 updatedAt 由後端自動生成，不需要在前端提供

      const response = await voucherService.createCommonVoucher(commonVoucherData);
      if (response.success) {
        toast({
          title: "儲存成功",
          description: commonAutoTransfer 
            ? `已成功儲存為常用傳票，將於 ${commonTransferDay} 日自動轉入傳票管理`
            : "已成功儲存為常用傳票",
        });

        // 重新載入常用傳票列表
        await loadCommonVouchers();

        // 重置欄位並關閉對話框
        setCommonVoucherCode("");
        setCommonVoucherName("");
        setCommonVoucherRemark("");
        setCommonAutoTransfer(false);
        setCommonTransferDay(1);
        setSaveAsCommonOpen(false);
      } else {
        const errorMessage = response.error || response.message || '儲存失敗';
        toast({
          title: "儲存失敗",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("儲存常用傳票失敗:", error);
      toast({
        title: "儲存失敗",
        description: error.message || "無法儲存常用傳票，請稍後再試",
        variant: "destructive",
      });
    }
  };

  // 載入常用傳票
  const handleLoadCommonVouchers = async () => {
    const selectedVouchers = commonVouchersList.filter((v) =>
      selectedCommonVouchers.includes(v.id)
    );

    if (selectedVouchers.length === 0) {
      toast({
        title: "請選擇傳票",
        description: "請至少選擇一筆常用傳票",
        variant: "destructive",
      });
      return;
    }

    // 合併所有選中的常用傳票分錄
    const newEntries: VoucherEntry[] = [];
    selectedVouchers.forEach((voucher) => {
      voucher.entries?.forEach((entry: any) => {
        // 轉換專案ID為專案名稱
        let projectName = '';
        if (entry.projectId) {
          const selectedProj = projectsList.find(p => p.id === entry.projectId);
          projectName = selectedProj?.name || '';
        } else if (entry.project) {
          projectName = entry.project;
        }

        newEntries.push({
          id: Date.now().toString() + Math.random().toString(),
          accountCode: entry.accountCode || '',
          accountName: entry.accountName || '',
          description: entry.description || '',
          debitAmount: typeof entry.debit === 'number' ? entry.debit : parseFloat(entry.debit || '0'),
          creditAmount: typeof entry.credit === 'number' ? entry.credit : parseFloat(entry.credit || '0'),
          debit: typeof entry.debit === 'number' ? entry.debit : parseFloat(entry.debit || '0'),
          credit: typeof entry.credit === 'number' ? entry.credit : parseFloat(entry.credit || '0'),
          project: projectName,
          projectId: entry.projectId || '',
          accountCodeOpen: false,
          descriptionOpen: false,
        });
      });
    });

    setEntries([...entries, ...newEntries]);
    setSelectedCommonVouchers([]);
    setCommonVouchersOpen(false);
    
    // 標記為從常用傳票載入，這樣上方專案選單的修改不會影響下方分錄
    setLoadedFromCommonVoucher(true);

    // 載入常用傳票後，提取所有分錄中的專案，篩選專案下拉選單
    const allEntries = [...entries, ...newEntries];
    const uniqueProjects = Array.from(new Set(allEntries.map(entry => entry.project).filter(Boolean)));
    
    // 如果只有一個專案，自動設定上方專案欄位
    if (uniqueProjects.length === 1) {
      const selectedProject = uniqueProjects[0];
      setProject(selectedProject);
      const selectedProj = projectsList.find(p => p.name === selectedProject);
      setCompany(selectedProj?.company || "");
    }

    toast({
      title: "載入成功",
      description: `已載入 ${selectedVouchers.length} 筆常用傳票`,
    });
  };

  // 取得所有已使用的專案（用於篩選專案下拉選單）
  // 當從常用傳票載入時，只顯示分錄中已存在的專案
  const usedProjects = [...new Set(entries.map(entry => entry.project).filter(Boolean))];
  const availableProjects = loadedFromCommonVoucher && usedProjects.length > 0
    ? projectsList.filter(proj => usedProjects.includes(proj.name))
    : projectsList;

  // 切換常用傳票選擇
  const toggleCommonVoucherSelection = (id: string) => {
    setSelectedCommonVouchers((prev) =>
      prev.includes(id) ? prev.filter((vId) => vId !== id) : [...prev, id]
    );
  };

  return (
    <div className="p-6 pt-4">
      <div className="flex-1 p-6 pt-4">
        <div className="max-w-[1400px] mx-auto space-y-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/vouchers")}
              className="h-8 w-8"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="text-2xl font-semibold text-foreground">{isEditMode ? "編輯傳票" : "新增傳票"}</h1>
          </div>

          <Card>
            <CardContent className="p-6 space-y-3">
              {/* 第一行：流水編號、傳票編號、傳票日期、傳票狀態 */}
              <div className="flex gap-3 items-end">
                <div className="space-y-1 flex-1">
                  <Label className="text-sm">流水編號</Label>
                  <Input 
                    value={serialNumber} 
                    disabled 
                    className="bg-muted border-2 h-9" 
                  />
                </div>
                <div className="space-y-1 flex-1">
                  <Label className="text-sm">傳票編號</Label>
                  <Input 
                    value="-" 
                    disabled 
                    className="bg-muted border-2 h-9" 
                  />
                </div>
                <div className="space-y-1 flex-1">
                  <Label className="text-sm">傳票日期</Label>
                  <Input
                    type="date"
                    value={voucherDate}
                    onChange={(e) => setVoucherDate(e.target.value)}
                    className="border-2 h-9"
                  />
                </div>
                <div className="space-y-1 flex-1">
                  <Label className="text-sm">傳票狀態</Label>
                  <Input value={voucherStatus} disabled className="bg-muted border-2 h-9" />
                </div>
                <div className="space-y-1 flex-1"></div>
              </div>

              {/* 第二行：專案、公司/廠商、附件 */}
              <div className="flex gap-3 items-end">
                <div className="space-y-1 flex-1">
                  <Label className="text-sm">專案</Label>
                  <div className="flex gap-2">
                    <Select value={project || ""} onValueChange={handleProjectChange}>
                      <SelectTrigger className="border-2 h-9 flex-1">
                        <SelectValue placeholder="選擇專案" />
                      </SelectTrigger>
                      <SelectContent className="bg-background z-50">
                        {availableProjects.map((proj) => (
                          <SelectItem key={proj.id} value={proj.name}>
                            {proj.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button 
                      variant="outline" 
                      size="icon"
                      className="h-9 w-9 shrink-0"
                      onClick={() => setAddProjectDialogOpen(true)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="space-y-1 flex-1">
                  <Label className="text-sm">公司/廠商</Label>
                  <Input value={company || ""} disabled className="bg-muted border-2 h-9" />
                </div>
                <div className="space-y-1 flex-1">
                  <Label className="text-sm">附件</Label>
                  <Button variant="outline" className="w-full border-2 h-9">
                    檔案上傳
                  </Button>
                </div>
                <div className="space-y-1 flex-1"></div>
                <div className="space-y-1 flex-1"></div>
              </div>

              {/* 第三行：交易摘要 */}
              <div className="flex gap-3 items-end">
                <div className="space-y-1 flex-1">
                  <Label className="text-sm">交易摘要</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="請輸入交易摘要"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="border-2 h-9 flex-1"
                    />
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-9 w-9 shrink-0"
                        >
                          <ChevronsUpDown className="h-4 w-4" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[350px] p-0">
                        <Command>
                          <div className="flex items-center border-b px-3">
                            <CommandInput placeholder="搜尋片語或科目代號..." className="flex-1" />
                            <Button 
                              variant="ghost" 
                              size="icon"
                              className="h-8 w-8 shrink-0"
                              title="新增片語"
                              onClick={() => {
                                // 自動生成片語代號
                                setNewPhraseCode(generatePhraseCode());
                                setNewPhraseAccount("general");
                                setNewPhraseContent("");
                                setCurrentEntryId("");
                                setAddPhraseDialogOpen(true);
                              }}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                          <CommandList>
                            <CommandEmpty>沒有找到片語</CommandEmpty>
                            <CommandGroup>
                              {phrasesList.map((phrase) => (
                                <CommandItem
                                  key={phrase.id}
                                  value={`${phrase.content} ${phrase.accountCode} ${phrase.accountName}`}
                                  onSelect={() => setDescription(phrase.content)}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      description === phrase.content ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                  <div className="flex flex-col">
                                    <span>{phrase.content}</span>
                                    <span className="text-xs text-muted-foreground">
                                      {phrase.accountCode} - {phrase.accountName}
                                    </span>
                                  </div>
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 分錄表格 */}
          <Card>
            <CardContent className="p-6">
              <div className="flex justify-between items-center mb-4">
                <Button onClick={() => setSaveAsCommonOpen(true)} variant="outline">
                  <Save className="mr-2 h-4 w-4" />
                  存為常用傳票
                </Button>
                <div className="flex gap-2">
                  <Button onClick={() => setCommonVouchersOpen(true)} variant="outline">
                    <FileText className="mr-2 h-4 w-4" />
                    常用傳票
                  </Button>
                  <Button onClick={handleAddEntry} variant="outline">
                    新增分錄
                  </Button>
                </div>
              </div>
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="w-12">操作</TableHead>
                      <TableHead className="w-12">NO</TableHead>
                      <TableHead>專案</TableHead>
                      <TableHead>科目代號</TableHead>
                      <TableHead>科目名稱</TableHead>
                      <TableHead>交易摘要</TableHead>
                      <TableHead className="text-right">借方金額</TableHead>
                      <TableHead className="text-right">貸方金額</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {entries.map((entry, index) => (
                      <TableRow key={entry.id}>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteEntry(entry.id)}
                            className="h-8 w-8 text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>
                          <Select
                            value={entry.project || ""}
                            onValueChange={(value) =>
                              handleEntryChange(entry.id, "project", value)
                            }
                          >
                            <SelectTrigger className="w-24 h-9">
                              <SelectValue placeholder="選擇" />
                            </SelectTrigger>
                            <SelectContent>
                              {projectsList.map((proj) => (
                                <SelectItem key={proj.id} value={proj.name}>
                                  {proj.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Popover 
                            open={entry.accountCodeOpen ?? false} 
                            onOpenChange={(open) => toggleAccountCodePopover(entry.id, open ?? false)}
                          >
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                className={cn(
                                  "w-24 h-9 justify-between",
                                  !entry.accountCode && "text-muted-foreground"
                                )}
                              >
                                {entry.accountCode || "選擇"}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[250px] p-0">
                              <Command
                                filter={(value, search) => {
                                  const lowerSearch = search.toLowerCase();
                                  const lowerValue = value.toLowerCase();
                                  // 支援搜尋科目代號（1-9開頭）和名稱
                                  if (lowerValue.includes(lowerSearch)) {
                                    return 1;
                                  }
                                  return 0;
                                }}
                              >
                                <div className="flex items-center border-b px-3">
                                  <CommandInput placeholder="搜尋科目代號或名稱..." className="flex-1" />
                                  <Button 
                                    variant="ghost" 
                                    size="icon"
                                    className="h-8 w-8 shrink-0"
                                    onClick={() => {
                                      setCurrentEntryId(entry.id);
                                      setAddAccountDialogOpen(true);
                                      toggleAccountCodePopover(entry.id, false);
                                    }}
                                  >
                                    <Plus className="h-4 w-4" />
                                  </Button>
                                </div>
                                <CommandList>
                                  <CommandEmpty>沒有找到科目</CommandEmpty>
                                  <CommandGroup>
                                    {accountsList.map((account) => (
                                      <CommandItem
                                        key={account.id || account.fullcode}
                                        value={`${account.fullcode} ${account.name}`}
                                        onSelect={() => handleAccountCodeChange(entry.id, account.fullcode)}
                                      >
                                        <Check
                                          className={cn(
                                            "mr-2 h-4 w-4",
                                            entry.accountCode === account.fullcode ? "opacity-100" : "opacity-0"
                                          )}
                                        />
                                        {account.fullcode} - {account.name}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </TableCell>
                        <TableCell>
                          <Input
                            value={entry.accountName || ""}
                            disabled
                            className="w-32 bg-muted"
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Input
                              value={entry.description || ""}
                              onChange={(e) =>
                                handleEntryChange(entry.id, "description", e.target.value)
                              }
                              className="w-32"
                            />
                            <Popover 
                              open={entry.descriptionOpen ?? false} 
                              onOpenChange={(open) => toggleDescriptionPopover(entry.id, open ?? false)}
                            >
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-9 w-9 shrink-0"
                                >
                                  <ChevronsUpDown className="h-4 w-4" />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-[300px] p-0">
                                <Command>
                                  <div className="flex items-center border-b px-3">
                                    <CommandInput placeholder="搜尋片語..." className="flex-1" />
                                    <Button 
                                      variant="ghost" 
                                      size="icon"
                                      className="h-8 w-8 shrink-0"
                                      title="新增片語"
      onClick={() => {
        setCurrentEntryId(entry.id);
        // 自動生成片語代號
        setNewPhraseCode(generatePhraseCode());
        // 如果當前分錄有選擇科目，則預設為該科目，否則為通用片語
        setNewPhraseAccount(entry.accountCode || "general");
        setNewPhraseContent("");
        setAddPhraseDialogOpen(true);
        toggleDescriptionPopover(entry.id, false);
      }}
                                    >
                                      <Plus className="h-4 w-4" />
                                    </Button>
                                  </div>
                                   <CommandList>
                                    <CommandEmpty>沒有找到片語</CommandEmpty>
                                    <CommandGroup>
                                      {getFilteredPhrases(entry.accountCode).map((phrase) => (
                                        <CommandItem
                                          key={phrase.id}
                                          value={`${phrase.content} ${phrase.accountCode} ${phrase.accountName}`}
                                          onSelect={() => handlePhraseSelect(entry.id, phrase)}
                                        >
                                          <Check
                                            className={cn(
                                              "mr-2 h-4 w-4",
                                              entry.description === phrase.content ? "opacity-100" : "opacity-0"
                                            )}
                                          />
                                          <div className="flex flex-col">
                                            <span>{phrase.content}</span>
                                            <span className="text-xs text-muted-foreground">
                                              {phrase.accountCode} - {phrase.accountName}
                                            </span>
                                          </div>
                                        </CommandItem>
                                      ))}
                                    </CommandGroup>
                                  </CommandList>
                                </Command>
                              </PopoverContent>
                            </Popover>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={entry.debitAmount || entry.debit || ""}
                            onChange={(e) => {
                              const value = Number(e.target.value) || 0;
                              handleEntryChange(entry.id, "debitAmount", value);
                              handleEntryChange(entry.id, "debit", value);
                            }}
                            className="w-24 text-right"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={entry.creditAmount || entry.credit || ""}
                            onChange={(e) => {
                              const value = Number(e.target.value) || 0;
                              handleEntryChange(entry.id, "creditAmount", value);
                              handleEntryChange(entry.id, "credit", value);
                            }}
                            className="w-24 text-right"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="bg-muted/30 font-semibold">
                      <TableCell></TableCell>
                      <TableCell colSpan={5} className="text-right">
                        合計
                      </TableCell>
                      <TableCell className="text-right">{totalDebit.toLocaleString()}</TableCell>
                      <TableCell className="text-right">{totalCredit.toLocaleString()}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* 審核資訊 */}
          <Card>
            <CardContent className="p-6">
              <div className="space-y-3">
                {/* 會計人員 + 覆核時間 */}
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <Label className="text-sm">會計人員</Label>
                    <Input value={accountant || ""} disabled className="bg-muted border-2 h-9" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-sm">覆核時間</Label>
                    <Input value="" disabled className="bg-muted border-2 h-9" />
                  </div>
                </div>
                
                {/* 主管人員 + 覆核時間 */}
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <Label className="text-sm">主管人員</Label>
                    <Input value={supervisor || ""} disabled className="bg-muted border-2 h-9" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-sm">覆核時間</Label>
                    <Input value="" disabled className="bg-muted border-2 h-9" />
                  </div>
                </div>
                
                {/* 建立人員 + 建立時間 */}
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <Label className="text-sm">建立人員</Label>
                    <Input 
                      value={
                        isEditMode && createdBy 
                          ? createdBy 
                          : (localStorage.getItem("username") || localStorage.getItem("userCode") || "")
                      } 
                      disabled 
                      className="bg-muted border-2 h-9" 
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-sm">建立時間</Label>
                    <Input 
                      value={
                        isEditMode && createdAt 
                          ? createdAt 
                          : new Date().toLocaleString('zh-TW', { 
                              year: 'numeric', 
                              month: '2-digit', 
                              day: '2-digit', 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })
                      } 
                      disabled 
                      className="bg-muted border-2 h-9" 
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 底部按鈕 */}
          <div className="flex justify-center gap-4">
            <Button onClick={() => handleSave(false)} className="px-8">
              確認
            </Button>
            <Button onClick={() => handleSave(true)} variant="secondary" className="px-8">
              暫存
            </Button>
            <Button onClick={handleCancel} variant="secondary" className="px-8">
              取消
            </Button>
          </div>
        </div>
      </div>

      {/* 存為常用傳票對話框 */}
      <Dialog open={saveAsCommonOpen} onOpenChange={setSaveAsCommonOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>存為常用傳票</DialogTitle>
            <DialogDescription>
              將此傳票儲存為常用傳票，方便日後快速使用
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex gap-4">
              <div className="space-y-2 flex-1">
                <Label htmlFor="voucher-code">
                  常用傳票代號 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="voucher-code"
                  value={commonVoucherCode}
                  onChange={(e) => setCommonVoucherCode(e.target.value)}
                  placeholder="請輸入代號"
                />
              </div>
              <div className="space-y-2 flex-[2]">
                <Label htmlFor="voucher-name">
                  名稱 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="voucher-name"
                  value={commonVoucherName}
                  onChange={(e) => setCommonVoucherName(e.target.value)}
                  placeholder="請輸入常用傳票名稱"
                />
              </div>
              <div className="flex items-end gap-4 flex-1">
                <div className="flex items-center space-x-2 pb-2">
                  <Checkbox 
                    id="commonAutoTransfer"
                    checked={commonAutoTransfer}
                    onCheckedChange={(checked) => setCommonAutoTransfer(checked as boolean)}
                  />
                  <Label htmlFor="commonAutoTransfer" className="cursor-pointer whitespace-nowrap">
                    自動轉出傳票
                  </Label>
                </div>
                {commonAutoTransfer && (
                  <div className="space-y-1">
                    <Label htmlFor="commonTransferDay" className="text-sm">轉出日期</Label>
                    <Select 
                      value={commonTransferDay.toString()} 
                      onValueChange={(value) => setCommonTransferDay(Number(value))}
                    >
                      <SelectTrigger id="commonTransferDay" className="w-[100px]">
                        <SelectValue placeholder="選擇日期" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[200px]">
                        {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                          <SelectItem key={day} value={day.toString()}>
                            {day} 日
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-4">
              <div className="space-y-2 flex-1">
                <Label>專案</Label>
                <Input value={project || ""} disabled className="bg-muted" />
              </div>
              <div className="space-y-2 flex-1">
                <Label>公司/廠商</Label>
                <Input value={company} disabled className="bg-muted" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="voucher-remark">備註</Label>
              <Textarea
                id="voucher-remark"
                value={commonVoucherRemark}
                onChange={(e) => setCommonVoucherRemark(e.target.value)}
                placeholder="請輸入備註說明（選填）"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaveAsCommonOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSaveAsCommon}>儲存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 常用傳票清單對話框 */}
      <Dialog open={commonVouchersOpen} onOpenChange={setCommonVouchersOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>常用傳票清單</DialogTitle>
            <DialogDescription>
              選擇要載入的常用傳票，可以選擇多筆
            </DialogDescription>
          </DialogHeader>

          {/* 搜尋區域 */}
          <div className="flex gap-2 py-4">
            <Select value={searchField} onValueChange={(value: "code" | "name" | "remark") => setSearchField(value)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="code">常用傳票代號</SelectItem>
                <SelectItem value="name">名稱</SelectItem>
                <SelectItem value="remark">備註</SelectItem>
              </SelectContent>
            </Select>
            <Input
              placeholder="請輸入搜尋內容"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="flex-1"
            />
          </div>

          {/* 常用傳票列表 */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-12">選擇</TableHead>
                  <TableHead>常用傳票代號</TableHead>
                  <TableHead>名稱</TableHead>
                  <TableHead>備註</TableHead>
                  <TableHead>分錄數</TableHead>
                  <TableHead>建立日期</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCommonVouchers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                      沒有找到符合條件的常用傳票
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCommonVouchers.map((voucher) => (
                    <TableRow key={voucher.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedCommonVouchers.includes(voucher.id)}
                          onCheckedChange={() => toggleCommonVoucherSelection(voucher.id)}
                        />
                      </TableCell>
                      <TableCell className="font-medium">{(voucher as any).code || "-"}</TableCell>
                      <TableCell className="font-medium">{voucher.name}</TableCell>
                      <TableCell className="text-muted-foreground">{voucher.remark}</TableCell>
                      <TableCell>{voucher.entries.length} 筆</TableCell>
                      <TableCell>{voucher.createdAt}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setCommonVouchersOpen(false);
                setSelectedCommonVouchers([]);
                setSearchValue("");
              }}
            >
              取消
            </Button>
            <Button onClick={handleLoadCommonVouchers}>確認載入</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 快速新增專案對話框 */}
      <Dialog open={addProjectDialogOpen} onOpenChange={setAddProjectDialogOpen}>
        <DialogContent className="max-w-[500px]">
          <DialogHeader>
            <DialogTitle>快速新增專案</DialogTitle>
            <DialogDescription className="sr-only">新增專案的簡易資訊</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>專案名稱 <span className="text-destructive">*</span></Label>
              <Input
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                placeholder="請輸入專案名稱"
              />
            </div>
            <div className="space-y-2">
              <Label>公司/廠商</Label>
              <Input
                value={newProjectCompany}
                onChange={(e) => setNewProjectCompany(e.target.value)}
                placeholder="請輸入公司/廠商（選填）"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setAddProjectDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleQuickAddProject}>
              確認新增
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 快速新增科目對話框 */}
      <Dialog open={addAccountDialogOpen} onOpenChange={setAddAccountDialogOpen}>
        <DialogContent className="max-w-[500px]">
          <DialogHeader>
            <DialogTitle>快速新增科目</DialogTitle>
            <DialogDescription className="sr-only">新增科目的簡易資訊</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>科目代號 <span className="text-destructive">*</span></Label>
              <Input
                value={newAccountCode}
                onChange={(e) => setNewAccountCode(e.target.value)}
                placeholder="請輸入科目代號"
              />
            </div>
            <div className="space-y-2">
              <Label>科目名稱 <span className="text-destructive">*</span></Label>
              <Input
                value={newAccountName}
                onChange={(e) => setNewAccountName(e.target.value)}
                placeholder="請輸入科目名稱"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setAddAccountDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleQuickAddAccount}>
              確認新增
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 快速新增片語對話框（與 Phrases 頁面功能一致） */}
      <Dialog open={addPhraseDialogOpen} onOpenChange={(open) => {
        setAddPhraseDialogOpen(open);
        if (!open) {
          // 對話框關閉時重置表單
          setNewPhraseCode("");
          setNewPhraseContent("");
          setNewPhraseAccount("general");
          setCurrentEntryId("");
        }
      }}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader>
            <DialogTitle>新增片語</DialogTitle>
            <DialogDescription className="sr-only">新增片語的詳細資訊</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm">片語代號</Label>
              <Input value={newPhraseCode} disabled className="bg-muted border-2" />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">片語類型 <span className="text-destructive">*</span></Label>
              <Select value={newPhraseAccount || "general"} onValueChange={setNewPhraseAccount}>
                <SelectTrigger className="border-2">
                  <SelectValue placeholder="請選擇片語類型" />
                </SelectTrigger>
                <SelectContent className="bg-background z-50">
                  <SelectItem value="general">通用片語</SelectItem>
                  {accountsList.map((account) => (
                    <SelectItem key={account.id || account.fullcode} value={account.fullcode || account.code}>
                      {account.fullcode || account.code} - {account.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-sm">片語內容 <span className="text-destructive">*</span></Label>
              <Input
                value={newPhraseContent}
                onChange={(e) => setNewPhraseContent(e.target.value)}
                placeholder="請輸入片語內容"
                className="border-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => {
              // 重置表單
              setNewPhraseCode("");
              setNewPhraseContent("");
              setNewPhraseAccount("general");
              setCurrentEntryId("");
              setAddPhraseDialogOpen(false);
            }}>
              取消
            </Button>
            <Button onClick={handleQuickAddPhrase}>
              確認新增
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AddVoucher;
