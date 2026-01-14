import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Upload, Plus, Trash2, ChevronsUpDown, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { bankAccountService, BankAccount } from "@/services/bankAccountService";
import { vendorService, Vendor } from "@/services/vendorService";
import { projectService, Project } from "@/services/projectService";
import { checkService, CheckEntry, CommonCheck } from "@/services/checkService";
import { accountService, AccountSubject } from "@/services/accountService";
import { phraseService, Phrase } from "@/services/phraseService";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { AIAssistant } from "@/components/AIAssistant";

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

// 廠商下拉框組件
const VendorCombobox = ({ vendors, value, onValueChange }: { 
  vendors: Vendor[], 
  value: string, 
  onValueChange: (value: string) => void 
}) => {
  const [open, setOpen] = useState(false);

  const selectedVendor = vendors.find((vendor) => vendor.id === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          {selectedVendor
            ? selectedVendor.companyName
            : "選擇廠商"}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0">
        <Command>
          <CommandInput placeholder="搜尋廠商名稱、代號、聯絡人..." />
          <CommandList>
            <CommandEmpty>找不到廠商</CommandEmpty>
            <CommandGroup>
              {vendors.map((vendor) => {
                const contactName = vendor.contactList && vendor.contactList.length > 0 
                  ? vendor.contactList[0].contactName || "" 
                  : "";
                return (
                  <CommandItem
                    key={vendor.id}
                    value={`${vendor.companyCode || ""} ${vendor.companyName} ${contactName}`}
                    onSelect={() => {
                      onValueChange(vendor.id === value ? "" : vendor.id);
                      setOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === vendor.id ? "opacity-100" : "opacity-0"
                      )}
                    />
                    <div className="flex flex-col">
                      <div className="font-medium">{vendor.companyName}</div>
                      <div className="text-xs text-muted-foreground">
                        {vendor.companyCode || ""} {contactName ? `- ${contactName}` : ""}
                      </div>
                    </div>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default function AddCheck() {
  const navigate = useNavigate();
  
  const [checkNumber, setCheckNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [bankAccountId, setBankAccountId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [payee, setPayee] = useState("");
  const [vendorId, setVendorId] = useState("");  // 新增：儲存選中的廠商ID
  
  // 從 API 載入的資料
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [accountSubjectsList, setAccountSubjectsList] = useState<AccountSubject[]>([]);
  const [commonChecks, setCommonChecks] = useState<CommonCheck[]>([]);
  const [phrasesList, setPhrasesList] = useState<Phrase[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // 新增片語對話框狀態
  const [addPhraseDialogOpen, setAddPhraseDialogOpen] = useState(false);
  const [currentEntryId, setCurrentEntryId] = useState<number | null>(null);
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
  const [entryOption, setEntryOption] = useState<"internal" | "external">("internal"); // "internal" 內扣 or "external" 外加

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

      // 載入廠商列表
      const vendorsResponse = await vendorService.getVendors();
      if (vendorsResponse.success && vendorsResponse.data) {
        setVendors(vendorsResponse.data);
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

      // 載入常用支票列表（只載入"開立"類型）
      const commonChecksResponse = await checkService.getCommonChecks();
      if (commonChecksResponse.success && commonChecksResponse.data) {
        // 過濾出 checkType 為 "開立" 的常用支票
        const issueChecks = commonChecksResponse.data.filter(check => check.checkType === "開立");
        setCommonChecks(issueChecks);
      }

      // 載入片語列表
      const phrasesResponse = await phraseService.getPhrases();
      if (phrasesResponse.success && phrasesResponse.data) {
        setPhrasesList(phrasesResponse.data);
      }
    } catch (error) {
      console.error("載入資料失敗:", error);
      toast.error("載入資料失敗", {
        description: "無法載入銀行帳戶、廠商或專案資料，請檢查網路連線",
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
  
  // 開立分錄預設三列（內扣）
  const [entries, setEntries] = useState<VoucherEntry[]>([
    { id: 1, accountCode: "2101", accountName: "應付帳款", description: "", debit: "", credit: "", accountCodeOpen: false, descriptionOpen: false },
    { id: 2, accountCode: "2103", accountName: "應付票據", description: "", debit: "", credit: "", accountCodeOpen: false, descriptionOpen: false },
    { id: 3, accountCode: "5102", accountName: "郵遞費", description: "", debit: "", credit: "28", accountCodeOpen: false, descriptionOpen: false }
  ]);

  // 兌現分錄（開放修改）
  const [cashEntries, setCashEntries] = useState<VoucherEntry[]>([
    { id: 1, accountCode: "2103", accountName: "應付票據", description: "兌現分錄", debit: "", credit: "", accountCodeOpen: false, descriptionOpen: false },
    { id: 2, accountCode: "1102", accountName: "銀行存款", description: "兌現分錄", debit: "", credit: "", accountCodeOpen: false, descriptionOpen: false }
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



  const handleProjectChange = (value: string) => {
    setProjectId(value);
    const project = projects.find(p => p.id === value);
    if (project) {
      const supervisor = project.accountingSupervisor || "";
      const accountant = project.accountingManager || "";
      
      setSupervisor(supervisor);
      setAccountant(accountant);
      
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
      
      // 設置收款人員
      setPayee(commonCheck.payee);
      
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
    if (!checkNumber || !amount || !bankAccountId || !payee || !issueDate || !dueDate) {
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

      // 轉換開立分錄
      const issueEntries: CheckEntry[] = entries.map((entry, index) => 
        convertEntry(entry, index + 1)
      );

      // 轉換兌現分錄
      const convertedCashEntries: CheckEntry[] = cashEntries.map((entry, index) => 
        convertEntry(entry, index + 1)
      );

      // 準備提交資料
      const checkData = {
        checkNumber,
        amount: parseFloat(amount),
        bankAccountId,
        payee,
        issueDate,
        dueDate,
        status,
        checkType: "開立" as const,
        isConsignment: false,
        projectId: projectId || null,
        notes: notes || null,
        issueEntries,
        cashEntries: convertedCashEntries
      };

      // 呼叫 API 建立支票
      const response = await checkService.createCheck(checkData);
      
      if (response.success) {
        const statusText = status === "草稿" ? "暫存" : "新增";
        toast.success(`支票${statusText}成功`, {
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

  // 快速新增科目（與 AddVoucher 頁面功能一致）
  const handleQuickAddAccount = () => {
    if (!newAccountCode.trim() || !newAccountName.trim()) {
      toast.error("請填寫完整資訊", {
        description: "科目代號和名稱不能為空",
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
    } as AccountSubject;

    setAccountSubjectsList([...accountSubjectsList, newAccount]);
    
    // 更新当前分录的科目
    if (currentAccountEntryId !== null) {
      if (isCashEntryForAccount) {
        handleCashEntryAccountCodeChange(currentAccountEntryId, newAccountCode);
      } else {
        handleAccountCodeChange(currentAccountEntryId, newAccountCode);
      }
    }

    toast.success("新增成功", {
      description: `科目「${newAccountCode} - ${newAccountName}」已新增（臨時）`,
    });

    setNewAccountCode("");
    setNewAccountName("");
    setCurrentAccountEntryId(null);
    setIsCashEntryForAccount(false);
    setAddAccountDialogOpen(false);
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
          handlePhraseSelect(currentEntryId, newPhrase);
        }

        toast.success("新增成功", {
          description: `片語「${newPhraseContent}」已新增`,
        });

        // 重置表單
        setNewPhraseCode("");
        setNewPhraseContent("");
        setNewPhraseAccount("general"); // 重置為通用片語
        setCurrentEntryId(null);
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

  const updateEntriesByOption = (option: "internal" | "external", amountValue: string) => {
    const numAmount = parseFloat(amountValue) || 0;
    const postage = 28;
    
    if (option === "internal") {
      // 內扣：應付帳款、應付票據、郵遞費
      const newEntries: VoucherEntry[] = [
        { id: 1, accountCode: "2101", accountName: "應付帳款", description: "", debit: (numAmount + postage).toString(), credit: "", accountCodeOpen: false, descriptionOpen: false },
        { id: 2, accountCode: "2103", accountName: "應付票據", description: "", debit: "", credit: numAmount.toString(), accountCodeOpen: false, descriptionOpen: false },
        { id: 3, accountCode: "5102", accountName: "郵遞費", description: "", debit: "", credit: postage.toString(), accountCodeOpen: false, descriptionOpen: false }
      ];
      setEntries(newEntries);
      
      // 兌現分錄（內扣）
      const newCashEntries: VoucherEntry[] = [
        { id: 1, accountCode: "2103", accountName: "應付票據", description: "兌現分錄", debit: numAmount.toString(), credit: "", accountCodeOpen: false, descriptionOpen: false },
        { id: 2, accountCode: "1102", accountName: "銀行存款", description: "兌現分錄", debit: "", credit: numAmount.toString(), accountCodeOpen: false, descriptionOpen: false }
      ];
      setCashEntries(newCashEntries);
    } else {
      // 外加：只有應付帳款、應付票據（移除郵遞費和現金）
      const newEntries: VoucherEntry[] = [
        { id: 1, accountCode: "2101", accountName: "應付帳款", description: "", debit: numAmount.toString(), credit: "", accountCodeOpen: false, descriptionOpen: false },
        { id: 2, accountCode: "2103", accountName: "應付票據", description: "", debit: "", credit: numAmount.toString(), accountCodeOpen: false, descriptionOpen: false }
      ];
      setEntries(newEntries);
      
      // 兌現分錄（外加）
      const newCashEntries: VoucherEntry[] = [
        { id: 1, accountCode: "2103", accountName: "應付票據", description: "兌現分錄", debit: numAmount.toString(), credit: "", accountCodeOpen: false, descriptionOpen: false },
        { id: 2, accountCode: "1102", accountName: "銀行存款", description: "兌現分錄", debit: "", credit: numAmount.toString(), accountCodeOpen: false, descriptionOpen: false }
      ];
      setCashEntries(newCashEntries);
    }
  };

  // 當金額改變時，自動更新開立分錄的借貸金額
  const handleAmountChange = (value: string) => {
    setAmount(value);
    updateEntriesByOption(entryOption, value);
  };

  const totalDebit = entries.reduce((sum, entry) => sum + (parseFloat(entry.debit) || 0), 0);
  const totalCredit = entries.reduce((sum, entry) => sum + (parseFloat(entry.credit) || 0), 0);
  const difference = totalDebit - totalCredit;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="max-w-5xl mx-auto px-6 py-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/checks")}
            className="rounded-full hover:bg-primary/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold text-foreground">開立支票</h1>
            <p className="text-muted-foreground mt-1">建立新的支票記錄</p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Common Check Selection */}
          <div className="flex items-center space-x-4 p-4 bg-muted/30 rounded-lg">
            <Checkbox
              id="useCommonCheck"
              checked={useCommonCheck}
              onCheckedChange={(checked) => setUseCommonCheck(checked === true)}
            />
            <Label htmlFor="useCommonCheck" className="cursor-pointer flex-shrink-0 text-sm font-medium">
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
          <Card className="shadow-lg border-border/50">
            <CardHeader className="pb-6 border-b">
              <CardTitle className="text-xl">支票資訊</CardTitle>
              <CardDescription>請填寫完整的支票相關資訊</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="checkNumber" className="text-sm font-medium">支票號碼</Label>
                  <Input
                    id="checkNumber"
                    value={checkNumber}
                    onChange={(e) => setCheckNumber(e.target.value)}
                    placeholder="請輸入支票號碼"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount" className="text-sm font-medium">金額</Label>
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

              {/* Row 2: 銀行帳戶 + 專案 */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="bankAccount" className="text-sm font-medium">開立銀行帳戶</Label>
                  <Select value={bankAccountId} onValueChange={setBankAccountId} required disabled={loading}>
                    <SelectTrigger id="bankAccount">
                      <SelectValue placeholder={loading ? "載入中..." : "選擇銀行帳戶"} />
                    </SelectTrigger>
                    <SelectContent>
                      {bankAccounts.map((account) => (
                        <SelectItem key={account.id} value={account.id}>
                          {getBankAccountDisplay(account.id)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="project" className="text-sm font-medium">支票專案</Label>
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
              </div>

              {/* Row 3: 收款人員 + 廠商 */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="payee" className="text-sm font-medium">收款人員</Label>
                  <Input
                    id="payee"
                    value={payee}
                    onChange={(e) => setPayee(e.target.value)}
                    placeholder="請輸入收款人員"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vendor" className="text-sm font-medium">廠商</Label>
                  <VendorCombobox 
                    vendors={vendors} 
                    value={vendorId} 
                    onValueChange={(id) => {
                      setVendorId(id);
                      const vendor = vendors.find(v => v.id === id);
                      if (vendor) {
                        setPayee(vendor.companyName);
                      } else {
                        setPayee("");
                      }
                    }} 
                  />
                </div>
              </div>

              {/* Row 4: 開票日期 + 到期日 */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="issueDate" className="text-sm font-medium">開立日</Label>
                  <Input
                    id="issueDate"
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dueDate" className="text-sm font-medium">發票日</Label>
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
              <div className="space-y-2">
                <Label htmlFor="notes" className="text-sm font-medium">備註</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="請輸入備註"
                  rows={3}
                />
              </div>

              {/* File Upload */}
              <div className="space-y-2">
                <Label htmlFor="attachments" className="text-sm font-medium">附件上傳</Label>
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

              {/* Entry Option */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">分錄選項</Label>
                <div className="flex gap-2 items-center">
                  <Checkbox
                    id="entryOption"
                    checked={entryOption === "internal"}
                    onCheckedChange={(checked) => {
                      const newOption = checked === true ? "internal" : "external";
                      setEntryOption(newOption);
                      updateEntriesByOption(newOption, amount);
                    }}
                  />
                  <Label htmlFor="entryOption" className="cursor-pointer font-normal">
                    內扣
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 開立/收受分錄區塊 */}
          <Card className="bg-white">
            <CardHeader>
              <CardTitle>開立分錄</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border rounded-lg overflow-hidden bg-white">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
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
                          <Input value={entry.accountName} disabled className="bg-gray-50" />
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Input
                              value={entry.description}
                              onChange={(e) => handleEntryChange(entry.id, "description", e.target.value)}
                              placeholder="摘要說明"
                              className="bg-white flex-1"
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
                            value={entry.debit}
                            onChange={(e) => handleEntryChange(entry.id, "debit", e.target.value)}
                            placeholder="0"
                            className="text-right bg-white"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={entry.credit}
                            onChange={(e) => handleEntryChange(entry.id, "credit", e.target.value)}
                            placeholder="0"
                            className="text-right bg-white"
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

              <div className="flex justify-end">
                <Button type="button" onClick={handleAddEntry} size="sm" variant="outline">
                  <Plus className="mr-2 h-4 w-4" />
                  新增分錄
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* 兌現分錄區塊（開放修改） */}
          <Card className="shadow-lg border-border/50">
            <CardHeader className="pb-6 border-b">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">兌現分錄</CardTitle>
                <Button type="button" onClick={handleAddCashEntry} size="sm" variant="outline">
                  <Plus className="mr-2 h-4 w-4" />
                  新增分錄
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="border rounded-lg overflow-hidden bg-white">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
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
                          <Input value={entry.accountName} disabled className="bg-gray-50" />
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Input
                              value={entry.description}
                              onChange={(e) => handleCashEntryChange(entry.id, "description", e.target.value)}
                              placeholder="摘要說明"
                              className="bg-white flex-1"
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
                            className="text-right bg-white"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={entry.credit}
                            onChange={(e) => handleCashEntryChange(entry.id, "credit", e.target.value)}
                            placeholder="0"
                            className="text-right bg-white"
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
          <Card className="shadow-lg border-border/50">
            <CardHeader className="pb-6 border-b">
              <CardTitle className="text-xl">人員資訊</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="accountant" className="text-sm font-medium">會計人員</Label>
                  <Input
                    id="accountant"
                    value={accountant}
                    disabled
                    placeholder="由專案自動帶入"
                    className="bg-gray-50"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="accountantReviewTime" className="text-sm font-medium">覆核時間</Label>
                  <Input
                    id="accountantReviewTime"
                    type="datetime-local"
                    value={accountantReviewTime}
                    disabled
                    className="bg-gray-50"
                  />
                  <p className="text-xs text-muted-foreground">審核通過時自動帶入</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="supervisor" className="text-sm font-medium">主管人員</Label>
                  <Input
                    id="supervisor"
                    value={supervisor}
                    disabled
                    placeholder="由專案自動帶入"
                    className="bg-gray-50"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="supervisorReviewTime" className="text-sm font-medium">覆核時間</Label>
                  <Input
                    id="supervisorReviewTime"
                    type="datetime-local"
                    value={supervisorReviewTime}
                    disabled
                    className="bg-gray-50"
                  />
                  <p className="text-xs text-muted-foreground">審核通過時自動帶入</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="creator" className="text-sm font-medium">建立人員</Label>
                  <Input
                    id="creator"
                    value={creator}
                    disabled
                    className="bg-muted"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="createdTime" className="text-sm font-medium">建立時間</Label>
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

      {/* 快速新增科目對話框 */}
      <Dialog open={addAccountDialogOpen} onOpenChange={(open) => {
        setAddAccountDialogOpen(open);
        if (!open) {
          // 對話框關閉時重置表單
          setNewAccountCode("");
          setNewAccountName("");
          setCurrentAccountEntryId(null);
          setIsCashEntryForAccount(false);
        }
      }}>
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
            <Button variant="secondary" onClick={() => {
              setNewAccountCode("");
              setNewAccountName("");
              setCurrentAccountEntryId(null);
              setIsCashEntryForAccount(false);
              setAddAccountDialogOpen(false);
            }}>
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
          setCurrentEntryId(null);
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
