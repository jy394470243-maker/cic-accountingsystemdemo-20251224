import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Upload, Plus, Trash2, ChevronsUpDown, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AIAssistant } from "@/components/AIAssistant";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { bankAccountService, BankAccount } from "@/services/bankAccountService";
import { customerService, Customer } from "@/services/customerService";
import { projectService, Project } from "@/services/projectService";
import { accountService, AccountSubject } from "@/services/accountService";
import { checkService, CheckEntry, CommonCheck } from "@/services/checkService";
import { phraseService, Phrase } from "@/services/phraseService";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface VoucherEntry {
  id: number;
  accountCode: string;
  accountName: string;
  description: string;
  debit: string;
  credit: string;
  accountCodeOpen?: boolean; // 用於控制科目選擇 Popover 狀態
  descriptionOpen?: boolean; // 用於控制片語選擇 Popover 狀態
}

const accountSubjects = [
  { code: "1101", name: "現金" },
  { code: "1102", name: "銀行存款" },
  { code: "1104", name: "應收票據" },
  { code: "1121", name: "應收帳款" },
  { code: "2101", name: "應付帳款" },
  { code: "2103", name: "應付票據" },
  { code: "5101", name: "手續費" },
  { code: "5102", name: "郵遞費" },
  { code: "6211", name: "薪資支出" },
  { code: "6311", name: "租金支出" },
];

// 模擬現有支票號碼（實際應從後端獲取）
const existingCheckNumbers = ["CH001", "CH002", "CH003", "CH004", "CH005", "CH006"];

export default function ReceiveCheck() {
  const navigate = useNavigate();
  
  const [checkNumber, setCheckNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [chargeFee, setChargeFee] = useState(true); // 是否收手續費
  const [handlingFee, setHandlingFee] = useState(""); // 手續費金額
  const [bankAccountId, setBankAccountId] = useState("");
  const [isConsignment, setIsConsignment] = useState(true); // 是否託收
  const [projectId, setProjectId] = useState("");
  const [payer, setPayer] = useState("");
  
  // 從 API 載入的資料
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [accountSubjectsList, setAccountSubjectsList] = useState<AccountSubject[]>([]);
  const [commonChecks, setCommonChecks] = useState<CommonCheck[]>([]);
  const [phrasesList, setPhrasesList] = useState<Phrase[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // 新增片語對話框狀態
  const [addPhraseDialogOpen, setAddPhraseDialogOpen] = useState(false);
  const [currentEntryId, setCurrentEntryId] = useState<number | null>(null);
  const [isCashEntry, setIsCashEntry] = useState(false); // 標記是否為兌現分錄
  const [newPhraseCode, setNewPhraseCode] = useState("");
  const [newPhraseContent, setNewPhraseContent] = useState("");
  const [newPhraseAccount, setNewPhraseAccount] = useState("general");

  // 新增科目對話框狀態
  const [addAccountDialogOpen, setAddAccountDialogOpen] = useState(false);
  const [currentAccountEntryId, setCurrentAccountEntryId] = useState<number | null>(null);
  const [isCashEntryForAccount, setIsCashEntryForAccount] = useState(false);
  const [newAccountCode, setNewAccountCode] = useState("");
  const [newAccountName, setNewAccountName] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [accountant, setAccountant] = useState("");
  const [supervisor, setSupervisor] = useState("");
  const [creator] = useState("目前使用者");
  const [accountantReviewTime, setAccountantReviewTime] = useState("");
  const [supervisorReviewTime, setSupervisorReviewTime] = useState("");
  const [createdTime] = useState(new Date().toISOString().slice(0, 16));
  const [useCommonCheck, setUseCommonCheck] = useState(false);
  const [selectedCommonCheck, setSelectedCommonCheck] = useState("");
  const [entryOption, setEntryOption] = useState<"internal" | "external">("internal"); // 內扣或外加
  
  // 收受分錄（預設內扣）
  const [entries, setEntries] = useState<VoucherEntry[]>([
    { id: 1, accountCode: "1104", accountName: "應收票據", description: "", debit: "", credit: "", accountCodeOpen: false, descriptionOpen: false },
    { id: 2, accountCode: "5102", accountName: "郵遞費", description: "", debit: "28", credit: "", accountCodeOpen: false, descriptionOpen: false },
    { id: 3, accountCode: "1121", accountName: "應收帳款", description: "", debit: "", credit: "", accountCodeOpen: false, descriptionOpen: false }
  ]);

  // 兌現分錄（開放修改）
  const [cashEntries, setCashEntries] = useState<VoucherEntry[]>([
    { id: 1, accountCode: "1102", accountName: "銀行存款", description: "兌現分錄", debit: "", credit: "", accountCodeOpen: false, descriptionOpen: false },
    { id: 2, accountCode: "5101", accountName: "手續費", description: "手續費", debit: "", credit: "", accountCodeOpen: false, descriptionOpen: false },
    { id: 3, accountCode: "1104", accountName: "應收票據", description: "兌現分錄", debit: "", credit: "", accountCodeOpen: false, descriptionOpen: false }
  ]);

  const handleCashEntryAccountCodeChange = (id: number, accountCode: string) => {
    // 使用 fullcode 或 code 查找科目
    const selectedAccount = accountSubjectsList.find(acc => acc.fullcode === accountCode || acc.code === accountCode);
    setCashEntries(
      cashEntries.map((entry) =>
        entry.id === id 
          ? { 
              ...entry, 
              accountCode: selectedAccount?.fullcode || selectedAccount?.code || accountCode, // 優先使用 fullcode
              accountName: selectedAccount?.name || "", 
              accountCodeOpen: false // 確保是 boolean
            } 
          : entry
      )
    );
  };

  const toggleCashEntryAccountCodePopover = (id: number, isOpen: boolean) => {
    setCashEntries(
      cashEntries.map((entry) =>
        entry.id === id 
          ? { ...entry, accountCodeOpen: isOpen ?? false } // 確保始終是 boolean
          : { ...entry, accountCodeOpen: entry.accountCodeOpen ?? false } // 確保其他項目的狀態也是 boolean
      )
    );
  };

  const handleCashEntryChange = (id: number, field: keyof VoucherEntry, value: string | boolean) => {
    setCashEntries(
      cashEntries.map((entry) => {
        if (entry.id === id) {
          return { ...entry, [field]: value };
        }
        return entry;
      })
    );
  };

  const toggleCashEntryDescriptionPopover = (id: number, isOpen: boolean) => {
    setCashEntries(
      cashEntries.map((entry) =>
        entry.id === id 
          ? { ...entry, descriptionOpen: isOpen ?? false }
          : { ...entry, descriptionOpen: entry.descriptionOpen ?? false }
      )
    );
  };

  const handleCashEntryPhraseSelect = (id: number, phrase: Phrase) => {
    setCashEntries(
      cashEntries.map((entry) =>
        entry.id === id 
          ? { ...entry, description: phrase.content, descriptionOpen: false } 
          : entry
      )
    );
  };

  const handleAddCashEntry = () => {
    const newEntry: VoucherEntry = {
      id: cashEntries.length + 1,
      accountCode: "",
      accountName: "",
      description: "",
      debit: "",
      credit: "",
      accountCodeOpen: false,
      descriptionOpen: false,
    };
    setCashEntries([...cashEntries, newEntry]);
  };

  const handleDeleteCashEntry = (id: number) => {
    setCashEntries(cashEntries.filter((entry) => entry.id !== id));
  };



  const [customerName, setCustomerName] = useState("");

  // 載入資料
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      // 載入銀行帳戶列表
      const bankAccountsResponse = await bankAccountService.getBankAccounts();
      if (bankAccountsResponse.success && bankAccountsResponse.data) {
        setBankAccounts(bankAccountsResponse.data);
      }

      // 載入客戶列表
      const customersResponse = await customerService.getCustomers();
      if (customersResponse.success && customersResponse.data) {
        setCustomers(customersResponse.data);
      }

      // 載入專案列表
      const projectsResponse = await projectService.getProjects();
      if (projectsResponse.success && projectsResponse.data) {
        setProjects(projectsResponse.data);
      }

      // 載入會計科目列表
      const accountSubjectsResponse = await accountService.getAccountSubjects();
      if (accountSubjectsResponse.success && accountSubjectsResponse.data) {
        setAccountSubjectsList(accountSubjectsResponse.data);
      }

      // 載入常用支票列表（只載入"收受"類型）
      const commonChecksResponse = await checkService.getCommonChecks();
      if (commonChecksResponse.success && commonChecksResponse.data) {
        // 過濾出 checkType 為 "收受" 的常用支票
        const receiveChecks = commonChecksResponse.data.filter(check => check.checkType === "收受");
        setCommonChecks(receiveChecks);
      }

      // 載入片語列表
      const phrasesResponse = await phraseService.getPhrases();
      if (phrasesResponse.success && phrasesResponse.data) {
        setPhrasesList(phrasesResponse.data);
      }
    } catch (error) {
      console.error("載入資料失敗:", error);
      toast.error("載入資料失敗", {
        description: "無法載入銀行帳戶、客戶或專案資料，請檢查網路連線",
      });
    } finally {
      setLoading(false);
    }
  };

  // 取得銀行帳戶顯示字串
  const getBankAccountDisplay = (id: string): string => {
    const account = bankAccounts.find(acc => acc.id === id);
    if (!account) return "";
    const bankName = account.bankName || "";
    const branchName = account.branchName || "";
    const accountNumber = account.accountNumber || "";
    return `${bankName}${branchName ? " - " + branchName : ""} - ${accountNumber}`;
  };

  const handleProjectChange = (value: string) => {
    setProjectId(value);
    const project = projects.find(p => p.id === value);
    if (project) {
      const supervisor = project.accountingSupervisor || "";
      const accountant = project.accountingManager || "";
      const customer = project.company || "";
      
      setSupervisor(supervisor);
      setAccountant(accountant);
      setCustomerName(customer);
      
      if (accountant && !accountantReviewTime) {
        setAccountantReviewTime(new Date().toISOString().slice(0, 16));
      }
      
      if (supervisor && !supervisorReviewTime) {
        setSupervisorReviewTime(new Date().toISOString().slice(0, 16));
      }
    }
  };

  const handleAccountantChange = (value: string) => {
    setAccountant(value);
    if (value && !accountantReviewTime) {
      setAccountantReviewTime(new Date().toISOString().slice(0, 16));
    }
  };

  const handleSupervisorChange = (value: string) => {
    setSupervisor(value);
    if (value && !supervisorReviewTime) {
      setSupervisorReviewTime(new Date().toISOString().slice(0, 16));
    }
  };

  const handleCommonCheckChange = (value: string) => {
    setSelectedCommonCheck(value);
    const commonCheck = commonChecks.find(check => check.id === value);
    if (commonCheck) {
      // 設置銀行帳戶
      setBankAccountId(commonCheck.bankAccountId);
      
      // 設置金額
      if (commonCheck.amount) {
        setAmount(commonCheck.amount.toString());
        handleAmountChange(commonCheck.amount.toString());
      }
      
      // 設置付款人
      setPayer(commonCheck.payee);
      
      // 設置專案（如果有）
      if (commonCheck.projectId) {
        handleProjectChange(commonCheck.projectId);
      } else if (commonCheck.project) {
        // 如果沒有 projectId，嘗試用 project code 或 name 查找
        const project = projects.find(p => p.code === commonCheck.project || p.name === commonCheck.project);
        if (project) {
          handleProjectChange(project.id);
        }
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSave("審核中");
  };

  const handleSave = async (status: string) => {
    // 驗證必填欄位
    if (!checkNumber || !amount || !payer || !issueDate || !dueDate) {
      toast.error("請填寫完整資訊", {
        description: "請確認所有必填欄位都已填寫",
      });
      return;
    }

    // 驗證分錄借貸平衡
    if (difference !== 0) {
      toast.error("借貸不平衡", {
        description: `借貸差額：${difference.toLocaleString()}`,
      });
      return;
    }

    // 必須選擇銀行帳戶（數據庫要求 bankAccountId 不能為 NULL）
    if (!bankAccountId) {
      toast.error("請選擇銀行帳戶", {
        description: "收受支票必須選擇銀行帳戶",
      });
      return;
    }

    try {
      setSaving(true);

      // 將 accountCode 轉換為 accountId
      const convertEntry = (entry: VoucherEntry, sequence: number): CheckEntry => {
        // 先嘗試用 accountCode 查找，如果找不到，則嘗試用 accountCode 作為 id 查找
        let account = accountSubjectsList.find(acc => acc.code === entry.accountCode || acc.fullcode === entry.accountCode);
        if (!account) {
          account = accountSubjectsList.find(acc => acc.id === entry.accountCode);
        }
        if (!account) {
          throw new Error(`找不到會計科目：${entry.accountCode}`);
        }
        return {
          accountId: account.id,
          accountCode: account.fullcode || account.code,
          accountName: account.name,
          description: entry.description || '',
          debit: parseFloat(entry.debit) || 0,
          credit: parseFloat(entry.credit) || 0,
          projectId: projectId || null,
          sequence: sequence
        };
      };

      // 轉換收受分錄（Issue）
      const issueEntries: CheckEntry[] = entries.map((entry, index) => 
        convertEntry(entry, index + 1)
      );

      // 轉換兌現分錄（Cash）
      const convertedCashEntries: CheckEntry[] = cashEntries.map((entry, index) => 
        convertEntry(entry, index + 1)
      );

      // 準備提交資料
      // 注意：數據庫要求 bankAccountId 不能為 NULL，所以即使不託收也需要提供銀行帳戶
      const checkData = {
        checkNumber,
        amount: parseFloat(amount),
        bankAccountId: bankAccountId, // 必須提供銀行帳戶（數據庫要求）
        payee: payer,
        issueDate,
        dueDate,
        status,
        checkType: "收受" as const,
        isConsignment: isConsignment,
        projectId: projectId || null,
        notes: notes || null,
        issueEntries,
        cashEntries: convertedCashEntries
      };

      // 呼叫 API 建立收受支票
      const response = await checkService.receiveCheck(checkData);
      
      if (response.success) {
        const statusText = status === "草稿" ? "暫存" : "記錄";
        toast.success(`收受支票${statusText}成功`, {
          description: `支票狀態：${status}`,
        });
        navigate("/checks");
      } else {
        toast.error("儲存失敗", {
          description: response.message || "無法儲存支票資料",
        });
      }
    } catch (error: any) {
      console.error("儲存支票失敗:", error);
      toast.error("儲存失敗", {
        description: error.message || "無法儲存支票資料，請稍後再試",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate("/checks");
  };

  const handleAddEntry = () => {
    const newEntry: VoucherEntry = {
      id: entries.length + 1,
      accountCode: "",
      accountName: "",
      description: "",
      debit: "",
      credit: "",
      accountCodeOpen: false,
      descriptionOpen: false,
    };
    setEntries([...entries, newEntry]);
  };

  const handleDeleteEntry = (id: number) => {
    setEntries(entries.filter((entry) => entry.id !== id));
  };

  const handleAccountCodeChange = (id: number, accountCode: string) => {
    // 使用 fullcode 或 code 查找科目
    const selectedAccount = accountSubjectsList.find(acc => acc.fullcode === accountCode || acc.code === accountCode);
    setEntries(
      entries.map((entry) =>
        entry.id === id 
          ? { 
              ...entry, 
              accountCode: selectedAccount?.fullcode || selectedAccount?.code || accountCode, // 優先使用 fullcode
              accountName: selectedAccount?.name || "", 
              accountCodeOpen: false // 確保是 boolean
            } 
          : entry
      )
    );
  };

  const toggleAccountCodePopover = (id: number, isOpen: boolean) => {
    setEntries(
      entries.map((entry) =>
        entry.id === id 
          ? { ...entry, accountCodeOpen: isOpen ?? false } // 確保始終是 boolean
          : { ...entry, accountCodeOpen: entry.accountCodeOpen ?? false } // 確保其他項目的狀態也是 boolean
      )
    );
  };

  const handleEntryChange = (id: number, field: keyof VoucherEntry, value: string | boolean) => {
    setEntries(
      entries.map((entry) => {
        if (entry.id === id) {
          return { ...entry, [field]: value };
        }
        return entry;
      })
    );
  };

  const toggleDescriptionPopover = (id: number, isOpen: boolean) => {
    setEntries(
      entries.map((entry) =>
        entry.id === id 
          ? { ...entry, descriptionOpen: isOpen ?? false }
          : { ...entry, descriptionOpen: entry.descriptionOpen ?? false }
      )
    );
  };

  const handlePhraseSelect = (id: number, phrase: Phrase) => {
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
      toast.error("請輸入片語內容", {
        description: "請輸入片語內容",
      });
      return;
    }

    // 檢查片語代號唯一性
    if (newPhraseCode && phrasesList.some(p => p.code === newPhraseCode)) {
      toast.error("片語代號重複", {
        description: "此片語代號已存在，請重新生成",
      });
      setNewPhraseCode(generatePhraseCode());
      return;
    }

    try {
      const accountCode = newPhraseAccount || "general";
      const selectedAccount = accountCode !== "general" 
        ? accountSubjectsList.find(a => a.fullcode === accountCode || a.code === accountCode)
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
        if (currentEntryId !== null) {
          if (isCashEntry) {
            handleCashEntryPhraseSelect(currentEntryId, newPhrase);
          } else {
            handlePhraseSelect(currentEntryId, newPhrase);
          }
        }

        toast.success("新增成功", {
          description: `片語「${newPhraseContent}」已新增`,
        });

        // 重置表單
        setNewPhraseCode("");
        setNewPhraseContent("");
        setNewPhraseAccount("general"); // 重置為通用片語
        setCurrentEntryId(null);
        setIsCashEntry(false);
        setAddPhraseDialogOpen(false);
      } else {
        throw new Error(response.error || response.message || "新增片語失敗");
      }
    } catch (error: any) {
      console.error("新增片語失敗:", error);
      toast.error("新增失敗", {
        description: error.message || "無法新增片語，請稍後再試",
      });
    }
  };

  // 當金額改變時，自動更新收受分錄的借貸金額
  const handleAmountChange = (value: string) => {
    setAmount(value);
    const numAmount = parseFloat(value) || 0;
    const postageFee = 28;
    
    const newEntries = [...entries];
    if (entryOption === "internal") {
      // 內扣
      if (newEntries.length >= 3) {
        // 第一列：應收票據 借方
        newEntries[0] = { ...newEntries[0], debit: numAmount.toString() };
        // 第二列：郵遞費 借方 = 28
        newEntries[1] = { ...newEntries[1], debit: postageFee.toString() };
        // 第三列：應收帳款 貸方 = 應收票據借方 + 郵遞費借方
        newEntries[2] = { ...newEntries[2], credit: (numAmount + postageFee).toString() };
        setEntries(newEntries);
      }
    } else {
      // 外加（只有應收票據和應收帳款）
      if (newEntries.length >= 2) {
        // 第一列：應收票據 借方
        newEntries[0] = { ...newEntries[0], debit: numAmount.toString() };
        // 第二列：應收帳款 貸方 = 應收票據借方
        newEntries[1] = { ...newEntries[1], credit: numAmount.toString() };
        setEntries(newEntries);
      }
    }
    
    // 同時更新兌現分錄
    const fee = parseFloat(handlingFee) || 0;
    const newCashEntries = [...cashEntries];
    if (newCashEntries.length >= 3) {
      // 第一列：銀行存款 借方 = 金額 - 手續費
      newCashEntries[0] = { ...newCashEntries[0], debit: (numAmount - fee).toString() };
      // 第三列：應收票據 貸方 = 金額
      newCashEntries[2] = { ...newCashEntries[2], credit: numAmount.toString() };
      setCashEntries(newCashEntries);
    }
  };

  const totalDebit = entries.reduce((sum, entry) => sum + (parseFloat(entry.debit) || 0), 0);
  const totalCredit = entries.reduce((sum, entry) => sum + (parseFloat(entry.credit) || 0), 0);
  const difference = totalDebit - totalCredit;

  return (
    <div className="min-h-screen bg-background py-1">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/checks")}
            className="rounded-full"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold text-foreground">收受支票</h1>
            <p className="text-muted-foreground">記錄客戶支付的支票</p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Common Check Selection */}
          <div className="flex items-center space-x-4 p-3 bg-muted/30 rounded-lg">
            <Checkbox
              id="useCommonCheck"
              checked={useCommonCheck}
              onCheckedChange={(checked) => setUseCommonCheck(checked === true)}
            />
            <Label htmlFor="useCommonCheck" className="cursor-pointer flex-shrink-0">
              使用常用支票
            </Label>
            {useCommonCheck && (
              <Select value={selectedCommonCheck} onValueChange={handleCommonCheckChange} disabled={loading}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder={loading ? "載入中..." : "選擇常用支票"} />
                </SelectTrigger>
                <SelectContent>
                  {commonChecks.length === 0 ? (
                    <SelectItem value="" disabled>暫無常用支票</SelectItem>
                  ) : (
                    commonChecks.map((check) => (
                      <SelectItem key={check.id} value={check.id}>
                        {check.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* 支票資訊區塊 */}
          <Card>
            <CardHeader>
              <CardTitle>支票資訊</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Row 1: 支票號碼 + 金額 */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="checkNumber">支票號碼</Label>
                  <Input
                    id="checkNumber"
                    value={checkNumber}
                    onChange={(e) => setCheckNumber(e.target.value)}
                    placeholder="請輸入支票號碼"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="amount">金額</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={amount}
                    onChange={(e) => handleAmountChange(e.target.value)}
                    placeholder="請輸入金額"
                    required
                  />
                </div>
              </div>

              {/* Row 2: 是否託收 + 手續費 + 銀行帳戶 (對調位置，銀行帳戶對齊上方金額) */}
              <div className="grid grid-cols-2 gap-4">
                {/* 左側：是否託收 */}
                <div className="space-y-1">
                  <Label>是否託收</Label>
                  <div className="flex gap-2 items-center h-10">
                    <Checkbox 
                      checked={isConsignment} 
                      onCheckedChange={(checked) => setIsConsignment(checked === true)}
                    />
                    <span className="text-sm whitespace-nowrap">託收</span>
                    <Checkbox 
                      checked={!isConsignment} 
                      onCheckedChange={(checked) => setIsConsignment(checked !== true)}
                    />
                    <span className="text-sm whitespace-nowrap">不託收</span>
                  </div>
                </div>

                {/* 右側：銀行帳戶 (對齊上方金額) */}
                <div className="space-y-1">
                  <Label htmlFor="bankAccount">收受銀行帳戶</Label>
                  <Select value={bankAccountId} onValueChange={(value) => {
                    setBankAccountId(value);
                    const account = bankAccounts.find(acc => acc.id === value);
                    const defaultFee = account?.feeAmount ? account.feeAmount.toString() : "30";
                    setHandlingFee(defaultFee);
                    
                    // Recalculate cash entries with new bank fee
                    if (chargeFee && isConsignment) {
                      const amountValue = parseFloat(amount) || 0;
                      const feeValue = parseFloat(defaultFee) || 0;
                      const bankDeposit = amountValue - feeValue;
                      const newCashEntries = [...cashEntries];
                      if (newCashEntries.length >= 3) {
                        newCashEntries[0] = { ...newCashEntries[0], debit: bankDeposit.toString() };
                        newCashEntries[1] = { ...newCashEntries[1], debit: feeValue.toString() };
                        setCashEntries(newCashEntries);
                      }
                    }
                  }} required disabled={loading}>
                    <SelectTrigger id="bankAccount" className="bg-background">
                      <SelectValue placeholder={loading ? "載入中..." : "選擇銀行帳戶"} />
                    </SelectTrigger>
                    <SelectContent className="bg-background z-50">
                      {bankAccounts.map((account) => (
                        <SelectItem key={account.id} value={account.id}>
                          {getBankAccountDisplay(account.id)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Row 3: 手續費 (顯示在銀行帳戶下方，僅當託收時) */}
              {isConsignment && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label>手續費</Label>
                    <div className="flex gap-4 items-center h-10">
                      <Checkbox 
                        checked={chargeFee} 
                        onCheckedChange={(checked) => {
                          const isChecked = checked === true;
                          setChargeFee(isChecked);
                          // 更新兌現分錄
                          const numAmount = parseFloat(amount) || 0;
                          const fee = isChecked ? (parseFloat(handlingFee) || 0) : 0;
                          const newCashEntries = [...cashEntries];
                          if (newCashEntries.length >= 3) {
                            newCashEntries[0] = { ...newCashEntries[0], debit: (numAmount - fee).toString() };
                            newCashEntries[1] = { ...newCashEntries[1], debit: fee.toString() };
                            setCashEntries(newCashEntries);
                          }
                        }}
                      />
                      <span className="text-sm whitespace-nowrap">收</span>
                      <div className="flex items-center gap-1">
                        <Input
                          type="number"
                          value={handlingFee}
                          onChange={(e) => {
                            setHandlingFee(e.target.value);
                            // 更新兌現分錄
                            const numAmount = parseFloat(amount) || 0;
                            const fee = parseFloat(e.target.value) || 0;
                            const newCashEntries = [...cashEntries];
                            if (newCashEntries.length >= 3) {
                              newCashEntries[0] = { ...newCashEntries[0], debit: (numAmount - fee).toString() };
                              newCashEntries[1] = { ...newCashEntries[1], debit: fee.toString() };
                              setCashEntries(newCashEntries);
                            }
                          }}
                          placeholder="金額"
                          className="w-24 flex-shrink-0"
                        />
                        <span className="text-sm whitespace-nowrap">元</span>
                      </div>
                      <Checkbox 
                        checked={!chargeFee} 
                        onCheckedChange={(checked) => {
                          const isChecked = checked === true;
                          setChargeFee(!isChecked);
                          // 更新兌現分錄
                          const numAmount = parseFloat(amount) || 0;
                          const fee = !isChecked ? (parseFloat(handlingFee) || 0) : 0;
                          const newCashEntries = [...cashEntries];
                          if (newCashEntries.length >= 3) {
                            newCashEntries[0] = { ...newCashEntries[0], debit: (numAmount - fee).toString() };
                            newCashEntries[1] = { ...newCashEntries[1], debit: fee.toString() };
                            setCashEntries(newCashEntries);
                          }
                        }}
                      />
                      <span className="text-sm whitespace-nowrap">不收</span>
                    </div>
                  </div>
                  <div></div>
                </div>
              )}

              {/* Row 3: 專案 + 客戶名稱 + 付款人員 */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="project">支票專案</Label>
                  <Select value={projectId} onValueChange={handleProjectChange} disabled={loading}>
                    <SelectTrigger id="project">
                      <SelectValue placeholder={loading ? "載入中..." : "選擇專案"} />
                    </SelectTrigger>
                    <SelectContent>
                      {projects.map((project) => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="customerName">客戶名稱</Label>
                  <Input
                    id="customerName"
                    value={customerName}
                    disabled
                    placeholder="選擇專案後自動帶出"
                    className="bg-muted"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="payer">付款人員</Label>
                  <Input
                    id="payer"
                    value={payer}
                    onChange={(e) => setPayer(e.target.value)}
                    placeholder="請輸入付款人員"
                    required
                  />
                </div>
              </div>

              {/* Row 4: 開票日期 + 到期日 */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="issueDate">開立日</Label>
                  <Input
                    id="issueDate"
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="dueDate">發票日</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    required
                  />
                </div>
              </div>


              {/* Notes */}
              <div className="space-y-1">
                <Label htmlFor="notes">備註</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="請輸入備註"
                  rows={3}
                />
              </div>

              {/* File Upload */}
              <div className="space-y-1">
                <Label htmlFor="attachments">附件上傳</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="attachments"
                    type="file"
                    multiple
                    onChange={(e) => setAttachments(Array.from(e.target.files || []))}
                    className="flex-1"
                  />
                  <Button type="button" variant="outline" size="icon">
                    <Upload className="w-4 h-4" />
                  </Button>
                </div>
                {attachments.length > 0 && (
                  <p className="text-sm text-muted-foreground">
                    已選擇 {attachments.length} 個檔案
                  </p>
                )}
              </div>

              {/* 分錄選項 */}
              <div className="space-y-1">
                <Label>分錄選項</Label>
                <div className="flex gap-2 items-center">
                  <Checkbox
                    id="entryOption"
                    checked={entryOption === "internal"}
                    onCheckedChange={(checked) => {
                      const isInternal = checked === true;
                      setEntryOption(isInternal ? "internal" : "external");
                      const numAmount = parseFloat(amount) || 0;
                      const postageFee = 28;
                      
                      if (isInternal) {
                        // 內扣：應收票據、郵遞費、應收帳款
                        const newEntries = [
                          { id: 1, accountCode: "1104", accountName: "應收票據", description: "", debit: numAmount.toString(), credit: "", accountCodeOpen: false, descriptionOpen: false },
                          { id: 2, accountCode: "5102", accountName: "郵遞費", description: "", debit: postageFee.toString(), credit: "", accountCodeOpen: false, descriptionOpen: false },
                          { id: 3, accountCode: "1121", accountName: "應收帳款", description: "", debit: "", credit: (numAmount + postageFee).toString(), accountCodeOpen: false, descriptionOpen: false }
                        ];
                        setEntries(newEntries);
                      } else {
                        // 外加：只有應收票據、應收帳款（移除郵遞費和現金）
                        const newEntries = [
                          { id: 1, accountCode: "1104", accountName: "應收票據", description: "", debit: numAmount.toString(), credit: "", accountCodeOpen: false, descriptionOpen: false },
                          { id: 2, accountCode: "1121", accountName: "應收帳款", description: "", debit: "", credit: numAmount.toString(), accountCodeOpen: false, descriptionOpen: false }
                        ];
                        setEntries(newEntries);
                      }
                    }}
                  />
                  <Label htmlFor="entryOption" className="cursor-pointer">
                    內扣
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 收受分錄區塊 */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>收受分錄</CardTitle>
                <Button type="button" onClick={handleAddEntry} size="sm" variant="outline">
                  <Plus className="mr-2 h-4 w-4" />
                  新增分錄
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">NO</TableHead>
                      <TableHead>科目代號</TableHead>
                      <TableHead>科目名稱</TableHead>
                      <TableHead>交易摘要</TableHead>
                      <TableHead className="text-right">借方金額</TableHead>
                      <TableHead className="text-right">貸方金額</TableHead>
                      <TableHead className="w-[80px]">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {entries.map((entry, index) => (
                      <TableRow key={entry.id}>
                        <TableCell>{index + 1}</TableCell>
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
                                      setCurrentAccountEntryId(entry.id);
                                      setIsCashEntryForAccount(false);
                                      setNewAccountCode("");
                                      setNewAccountName("");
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
                                    {accountSubjectsList.map((account) => (
                                      <CommandItem
                                        key={account.id || account.fullcode}
                                        value={`${account.fullcode || account.code} ${account.name}`}
                                        onSelect={() => handleAccountCodeChange(entry.id, account.fullcode || account.code)}
                                      >
                                        <Check
                                          className={cn(
                                            "mr-2 h-4 w-4",
                                            entry.accountCode === (account.fullcode || account.code) ? "opacity-100" : "opacity-0"
                                          )}
                                        />
                                        {account.fullcode || account.code} - {account.name}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </TableCell>
                        <TableCell>
                          <Input value={entry.accountName} disabled className="bg-muted" />
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Input
                              value={entry.description}
                              onChange={(e) => handleEntryChange(entry.id, "description", e.target.value)}
                              placeholder="摘要說明"
                              className="flex-1"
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
                                        setIsCashEntry(false);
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
                            value={entry.debit}
                            onChange={(e) => handleEntryChange(entry.id, "debit", e.target.value)}
                            placeholder="0"
                            className="text-right"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={entry.credit}
                            onChange={(e) => handleEntryChange(entry.id, "credit", e.target.value)}
                            placeholder="0"
                            className="text-right"
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteEntry(entry.id)}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell colSpan={4} className="text-right font-semibold">
                        合計
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {totalDebit}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {totalCredit}
                      </TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                    {difference !== 0 && (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-destructive">
                          借貸不平衡，差額：{difference}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* 兌現分錄區塊（開放修改） */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>兌現分錄</CardTitle>
                <Button type="button" onClick={handleAddCashEntry} size="sm" variant="outline">
                  <Plus className="mr-2 h-4 w-4" />
                  新增分錄
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">NO</TableHead>
                      <TableHead>科目代號</TableHead>
                      <TableHead>科目名稱</TableHead>
                      <TableHead>交易摘要</TableHead>
                      <TableHead className="text-right">借方金額</TableHead>
                      <TableHead className="text-right">貸方金額</TableHead>
                      <TableHead className="w-[80px]">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cashEntries.map((entry, index) => (
                      <TableRow key={entry.id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>
                          <Popover 
                            open={entry.accountCodeOpen ?? false} 
                            onOpenChange={(open) => toggleCashEntryAccountCodePopover(entry.id, open ?? false)}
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
                                      setCurrentAccountEntryId(entry.id);
                                      setIsCashEntryForAccount(true);
                                      setNewAccountCode("");
                                      setNewAccountName("");
                                      setAddAccountDialogOpen(true);
                                      toggleCashEntryAccountCodePopover(entry.id, false);
                                    }}
                                  >
                                    <Plus className="h-4 w-4" />
                                  </Button>
                                </div>
                                <CommandList>
                                  <CommandEmpty>沒有找到科目</CommandEmpty>
                                  <CommandGroup>
                                    {accountSubjectsList.map((account) => (
                                      <CommandItem
                                        key={account.id || account.fullcode}
                                        value={`${account.fullcode || account.code} ${account.name}`}
                                        onSelect={() => handleCashEntryAccountCodeChange(entry.id, account.fullcode || account.code)}
                                      >
                                        <Check
                                          className={cn(
                                            "mr-2 h-4 w-4",
                                            entry.accountCode === (account.fullcode || account.code) ? "opacity-100" : "opacity-0"
                                          )}
                                        />
                                        {account.fullcode || account.code} - {account.name}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </TableCell>
                        <TableCell>
                          <Input value={entry.accountName} disabled className="bg-muted" />
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Input
                              value={entry.description}
                              onChange={(e) => handleCashEntryChange(entry.id, "description", e.target.value)}
                              placeholder="摘要說明"
                              className="flex-1"
                            />
                            <Popover 
                              open={entry.descriptionOpen ?? false} 
                              onOpenChange={(open) => toggleCashEntryDescriptionPopover(entry.id, open ?? false)}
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
                                        setIsCashEntry(true);
                                        // 自動生成片語代號
                                        setNewPhraseCode(generatePhraseCode());
                                        // 如果當前分錄有選擇科目，則預設為該科目，否則為通用片語
                                        setNewPhraseAccount(entry.accountCode || "general");
                                        setNewPhraseContent("");
                                        setAddPhraseDialogOpen(true);
                                        toggleCashEntryDescriptionPopover(entry.id, false);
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
                                          onSelect={() => handleCashEntryPhraseSelect(entry.id, phrase)}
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
                            value={entry.debit}
                            onChange={(e) => handleCashEntryChange(entry.id, "debit", e.target.value)}
                            placeholder="0"
                            className="text-right"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={entry.credit}
                            onChange={(e) => handleCashEntryChange(entry.id, "credit", e.target.value)}
                            placeholder="0"
                            className="text-right"
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteCashEntry(entry.id)}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* 人員資訊區塊 */}
          <Card>
            <CardHeader>
              <CardTitle>人員資訊</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="accountant">會計人員</Label>
                  <Input
                    id="accountant"
                    value={accountant}
                    disabled
                    placeholder="由專案自動帶入"
                    className="bg-gray-50"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="accountantReviewTime">覆核時間</Label>
                  <Input
                    id="accountantReviewTime"
                    type="datetime-local"
                    value={accountantReviewTime}
                    disabled
                    className="bg-gray-50"
                  />
                  <p className="text-xs text-muted-foreground">審核通過時自動帶入</p>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="supervisor">主管人員</Label>
                  <Input
                    id="supervisor"
                    value={supervisor}
                    disabled
                    placeholder="由專案自動帶入"
                    className="bg-gray-50"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="supervisorReviewTime">覆核時間</Label>
                  <Input
                    id="supervisorReviewTime"
                    type="datetime-local"
                    value={supervisorReviewTime}
                    disabled
                    className="bg-gray-50"
                  />
                  <p className="text-xs text-muted-foreground">審核通過時自動帶入</p>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="creator">建立人員</Label>
                  <Input
                    id="creator"
                    value={creator}
                    disabled
                    className="bg-muted"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="createdTime">建立時間</Label>
                  <Input
                    id="createdTime"
                    type="datetime-local"
                    value={createdTime}
                    disabled
                    className="bg-muted"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-center gap-4">
            <Button type="button" onClick={(e) => { e.preventDefault(); handleSave("審核中"); }} className="px-8" disabled={saving}>
              {saving ? "儲存中..." : "確認"}
            </Button>
            <Button type="button" onClick={(e) => { e.preventDefault(); handleSave("草稿"); }} variant="secondary" className="px-8" disabled={saving}>
              {saving ? "儲存中..." : "暫存"}
            </Button>
            <Button type="button" variant="secondary" onClick={handleCancel} className="px-8" disabled={saving}>
              取消
            </Button>
          </div>
        </form>
      </div>
      <AIAssistant />

      {/* 快速新增片語對話框（與 Phrases 頁面功能一致） */}
      <Dialog open={addPhraseDialogOpen} onOpenChange={(open) => {
        setAddPhraseDialogOpen(open);
        if (!open) {
          // 對話框關閉時重置表單
          setNewPhraseCode("");
          setNewPhraseContent("");
          setNewPhraseAccount("general");
          setCurrentEntryId(null);
          setIsCashEntry(false);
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
                  {accountSubjectsList.map((account) => (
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
              setCurrentEntryId(null);
              setIsCashEntry(false);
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
}
