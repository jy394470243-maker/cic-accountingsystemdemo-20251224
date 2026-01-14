import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, Plus, CreditCard, Building, Receipt, Download, Calendar as CalendarIcon, Pencil, Trash2, Eye, X, ChevronDown, ChartBar, Users, ChevronsUpDown, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Calendar } from "@/components/ui/calendar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from 'xlsx';
import { bankService, type Bank } from "@/services/bankService";
import { branchService, type Branch } from "@/services/branchService";
import { bankAccountService, type BankAccount } from "@/services/bankAccountService";
import { companyService, type Company } from "@/services/companyService";
import { vendorService, type Vendor } from "@/services/vendorService";
import { customerService, type Customer } from "@/services/customerService";
import { branchContactService, type BranchContact } from "@/services/branchContactService";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";

// 日期格式轉換輔助函數：將 ISO 日期字串轉換為 yyyy-MM-dd 格式（用於 HTML date input）
const formatDateForInput = (dateString: string | null | undefined): string => {
  if (!dateString) return "";
  try {
    // 如果是 ISO 格式（包含時間），提取日期部分
    if (dateString.includes("T")) {
      return dateString.split("T")[0];
    }
    // 如果已經是 yyyy-MM-dd 格式，直接返回
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      return dateString;
    }
    // 嘗試解析其他格式
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
      return format(date, "yyyy-MM-dd");
    }
    return "";
  } catch {
    return "";
  }
};

// 日期顯示格式化函數：將日期字串格式化為 yyyy-MM-dd 格式（只顯示日期部分）
const formatDateForDisplay = (dateString: string | null | undefined): string => {
  if (!dateString) return "";
  try {
    // 如果是 ISO 格式（包含時間），提取日期部分
    if (dateString.includes("T")) {
      return dateString.split("T")[0];
    }
    // 如果已經是 yyyy-MM-dd 格式，直接返回
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      return dateString;
    }
    // 嘗試解析其他格式
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
      return format(date, "yyyy-MM-dd");
    }
    return dateString; // 如果無法解析，返回原值
  } catch {
    return dateString || ""; // 如果解析失敗，返回原值或空字串
  }
};

// 擴展 Interface 以符合頁面需求
interface ExtendedBankAccount extends BankAccount {
  statusType?: "active" | "inactive";
}

// 帳戶類型映射
const accountTypes = [
  { value: "checking", label: "甲存" },
  { value: "savings", label: "活期" },
  { value: "salary", label: "薪轉" },
  { value: "term", label: "定存" },
  { value: "foreign", label: "外幣" }
];

// 帳戶類型值映射（英文 → 中文）
const accountTypeMap: Record<string, string> = {
  "checking": "甲存",
  "savings": "活期",
  "salary": "薪轉",
  "term": "定存",
  "foreign": "外幣",
  "甲存": "checking",
  "活期": "savings",
  "薪轉": "salary",
  "定存": "term",
  "外幣": "foreign"
};

// 所屬類型
const ownerTypes = [
  { value: "company", label: "公司", icon: Building },
  { value: "vendor", label: "廠商", icon: ChartBar },
  { value: "customer", label: "客戶", icon: Users }
];

// 將資料庫的 ownerType 值轉換為顯示標籤
const getOwnerTypeLabel = (ownerType: string | undefined | null): string => {
  if (!ownerType) return "";
  if (ownerType === "Companies" || ownerType === "公司") return "公司";
  if (ownerType === "Vendors" || ownerType === "廠商") return "廠商";
  if (ownerType === "Customers" || ownerType === "客戶") return "客戶";
  return ownerType; // 如果都不匹配，返回原值
};

// 將帳戶類型轉換為中文顯示
const getAccountTypeLabel = (accountType: string | undefined | null): string => {
  if (!accountType) return "";
  // 如果已經是中文，直接返回
  if (["甲存", "活期", "薪轉", "定存", "外幣"].includes(accountType)) {
    return accountType;
  }
  // 如果是英文，轉換為中文
  return accountTypeMap[accountType] || accountType;
};

// 幣別選項
const currencies = [
  { value: "TWD", label: "TWD 新台幣" },
  { value: "USD", label: "USD 美金" },
  { value: "JPY", label: "JPY 日圓" },
  { value: "EUR", label: "EUR 歐元" },
  { value: "CNY", label: "CNY 人民幣" },
  { value: "HKD", label: "HKD 港幣" }
];

// Mock 資料已移除，改用 API 載入

const bankTransactions = [
  { id: 1, accountId: 1, date: "2024/09/09", summary: "貸轉存入", target: "華南銀行", location: "自動轉帳還款", deposit: 200, expense: 0, status: "收入 20240909004" },
  { id: 2, accountId: 1, date: "2024/09/09", summary: "匯金給入", target: "客戶A公司", location: "9月份貨款", deposit: 150000, expense: 0, status: "收入 20240909005" },
  { id: 3, accountId: 1, date: "2024/09/09", summary: "購付手續費", target: "中國信託", location: "網銀轉帳手續費", deposit: 0, expense: 17, status: "支出 20240909006" },
  { id: 4, accountId: 1, date: "2024/09/20", summary: "匯金給入", target: "郵匯企業社", location: "合作項目款項", deposit: 52000, expense: 0, status: "收入 20240920001" },
  { id: 5, accountId: 1, date: "2024/09/25", summary: "轉帳", target: "XYZ供應商", location: "採購原料款", deposit: 0, expense: 85000, status: "支出 20240925001" },
  { id: 6, accountId: 1, date: "2024/09/27", summary: "稅務", target: "國稅局", location: "營業稅繳納", deposit: 0, expense: 7850, status: "支出 20240927002" },
  { id: 7, accountId: 1, date: "2024/09/30", summary: "轉出", target: "台灣銀行", location: "轉帳至分公司帳戶", deposit: 0, expense: 3000, status: "轉帳 20240930001" },
  { id: 8, accountId: 1, date: "2024/09/30", summary: "購付手續費", target: "台灣銀行", location: "跨行轉帳手續費", deposit: 0, expense: 17, status: "轉帳 20240930001" },
  { id: 9, accountId: 1, date: "2024/09/30", summary: "轉入", target: "現金存入", location: "補充營運資金", deposit: 10000, expense: 0, status: "轉帳 20240930002" },
  { id: 10, accountId: 2, date: "2024/09/05", summary: "匯金給入", target: "客戶B公司", location: "8月份貨款", deposit: 280000, expense: 0, status: "收入 20240905001" },
  { id: 11, accountId: 2, date: "2024/09/10", summary: "轉帳", target: "德商供應商", location: "進口材料款", deposit: 0, expense: 125000, status: "支出 20240910001" },
  { id: 12, accountId: 2, date: "2024/09/10", summary: "購付手續費", target: "中國信託", location: "國際匯款手續費", deposit: 0, expense: 800, status: "支出 20240910002" },
  { id: 13, accountId: 2, date: "2024/09/15", summary: "匯金給入", target: "客戶C公司", location: "專案款項", deposit: 95000, expense: 0, status: "收入 20240915001" },
  { id: 14, accountId: 2, date: "2024/09/18", summary: "薪資轉帳", target: "員工薪資", location: "9月份薪資", deposit: 0, expense: 180000, status: "支出 20240918001" },
  { id: 15, accountId: 2, date: "2024/09/22", summary: "匯金給入", target: "客戶D公司", location: "銷貨款", deposit: 168000, expense: 0, status: "收入 20240922001" },
  { id: 16, accountId: 2, date: "2024/09/25", summary: "租金", target: "物業管理公司", location: "辦公室租金", deposit: 0, expense: 45000, status: "支出 20240925002" },
  { id: 17, accountId: 2, date: "2024/09/28", summary: "購付手續費", target: "中國信託", location: "帳戶管理費", deposit: 0, expense: 150, status: "支出 20240928001" },
];

export default function BankAccounts() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showTransactions, setShowTransactions] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
  
  // 當前標籤頁
  const [activeTab, setActiveTab] = useState("accounts");
  
  // 篩選狀態
  const [searchQuery, setSearchQuery] = useState("");
  const [searchField, setSearchField] = useState("all");
  const [statusFilter, setStatusFilter] = useState("");
  const [perPage, setPerPage] = useState("10");
  const [sortBy, setSortBy] = useState("");
  const [filters, setFilters] = useState<Array<{ id: number; field: string; value: string }>>([]);
  
  // 根據當前標籤頁取得對應的搜尋欄位選項
  const getSearchFieldOptions = () => {
    switch (activeTab) {
      case "accounts":
        return [
          { value: "all", label: "全部欄位" },
          { value: "accountNumber", label: "帳號" },
          { value: "accountName", label: "戶名" },
          { value: "bankName", label: "銀行名稱" },
          { value: "branchName", label: "分行名稱" },
        ];
      case "banks":
        return [
          { value: "all", label: "全部欄位" },
          { value: "code", label: "銀行代碼" },
          { value: "name", label: "銀行名稱" },
          { value: "swiftCode", label: "SWIFT碼" },
          { value: "country", label: "國別" },
        ];
      case "branches":
        return [
          { value: "all", label: "全部欄位" },
          { value: "bankName", label: "銀行名稱" },
          { value: "code", label: "分行代碼" },
          { value: "name", label: "分行名稱" },
        ];
      default:
        return [{ value: "all", label: "全部欄位" }];
    }
  };

  // 根據當前標籤頁取得對應的排序選項
  const getSortOptions = () => {
    switch (activeTab) {
      case "accounts":
        return [
          { value: "accountNumber-asc", label: "帳號 (升序)" },
          { value: "accountNumber-desc", label: "帳號 (降序)" },
          { value: "accountName-asc", label: "戶名 (升序)" },
          { value: "accountName-desc", label: "戶名 (降序)" },
          { value: "bankName-asc", label: "銀行名稱 (升序)" },
          { value: "bankName-desc", label: "銀行名稱 (降序)" }
        ];
      case "banks":
        return [
          { value: "name-asc", label: "銀行名稱 (升序)" },
          { value: "name-desc", label: "銀行名稱 (降序)" }
        ];
      case "branches":
        return [
          { value: "bankName-asc", label: "銀行名稱 (升序)" },
          { value: "bankName-desc", label: "銀行名稱 (降序)" },
          { value: "name-asc", label: "分行名稱 (升序)" },
          { value: "name-desc", label: "分行名稱 (降序)" }
        ];
      default:
        return [];
    }
  };
  
  // 分頁狀態 - 為三個分頁分別管理
  const [currentPageAccounts, setCurrentPageAccounts] = useState(1);
  const [currentPageBanks, setCurrentPageBanks] = useState(1);
  const [currentPageBranches, setCurrentPageBranches] = useState(1);
  
  // 切換標籤頁時重置搜尋欄位和分頁
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setSearchField("all");
    setSearchQuery("");
    setFilters([]);
    // 重置分頁到第一頁
    setCurrentPageAccounts(1);
    setCurrentPageBanks(1);
    setCurrentPageBranches(1);
  };
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  });
  const [tempDateRange, setTempDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  });
  const [datePopoverOpen, setDatePopoverOpen] = useState(false);
  
  // 載入狀態
  const [loading, setLoading] = useState({
    banks: false,
    branches: false,
    accounts: false
  });

  // 銀行管理狀態
  const [banks, setBanks] = useState<Bank[]>([]);
  const [selectedBanks, setSelectedBanks] = useState<string[]>([]);
  const [viewBank, setViewBank] = useState<Bank | null>(null);
  const [editBank, setEditBank] = useState<Bank | null>(null);
  const [editBankFormData, setEditBankFormData] = useState<Partial<Bank> | null>(null);
  const [updatingBank, setUpdatingBank] = useState(false);
  const [deleteBank, setDeleteBank] = useState<Bank | null>(null);
  
  // 分行管理狀態
  const [branchList, setBranchList] = useState<Branch[]>([]);
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [viewBranch, setViewBranch] = useState<Branch | null>(null);
  const [editBranch, setEditBranch] = useState<Branch | null>(null);
  const [editBranchFormData, setEditBranchFormData] = useState<Partial<Branch> | null>(null);
  const [updatingBranch, setUpdatingBranch] = useState(false);
  const [deleteBranch, setDeleteBranch] = useState<Branch | null>(null);
  const [branchContacts, setBranchContacts] = useState<BranchContact[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(false);
  // 編輯分行時的聯絡人狀態
  const [editBranchContacts, setEditBranchContacts] = useState<Array<{
    id?: string;
    priority: string;
    name: string;
    phone: string;
    notes: string;
    isActive?: boolean;
  }>>([]);
  const [loadingEditContacts, setLoadingEditContacts] = useState(false);
  
  // 銀行帳戶管理狀態
  const [accountList, setAccountList] = useState<ExtendedBankAccount[]>([]);
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([]);
  const [viewAccount, setViewAccount] = useState<ExtendedBankAccount | null>(null);
  const [editAccount, setEditAccount] = useState<ExtendedBankAccount | null>(null);
  const [editAccountFormData, setEditAccountFormData] = useState<Partial<BankAccount> | null>(null);
  const [updatingAccount, setUpdatingAccount] = useState(false);
  const [deleteAccount, setDeleteAccount] = useState<ExtendedBankAccount | null>(null);
  
  // 編輯銀行帳戶時的公司/廠商/客戶資料
  const [editCompanies, setEditCompanies] = useState<Company[]>([]);
  const [editVendors, setEditVendors] = useState<Vendor[]>([]);
  const [editCustomers, setEditCustomers] = useState<Customer[]>([]);
  const [editBranches, setEditBranches] = useState<Branch[]>([]);
  const [editCompanyOpen, setEditCompanyOpen] = useState(false);
  const [loadingEditData, setLoadingEditData] = useState(false);

  // 載入資料
  useEffect(() => {
    loadBanks();
    loadBranches();
    loadBankAccounts();
  }, []);

  // 編輯銀行帳戶時初始化表單資料
  useEffect(() => {
    if (editAccount) {
      // 轉換帳戶類型（確保轉換為英文值用於表單）
      const accountTypeValue = editAccount.accountType;
      // 如果資料庫儲存的是中文值，轉換為英文值；如果是英文值，保持不變
      let mappedAccountType = accountTypeValue;
      // 檢查是否為中文值，如果是則轉換為英文值
      if (accountTypeValue === "甲存") {
        mappedAccountType = "checking";
      } else if (accountTypeValue === "活期") {
        mappedAccountType = "savings";
      } else if (accountTypeValue === "薪轉") {
        mappedAccountType = "salary";
      } else if (accountTypeValue === "定存") {
        mappedAccountType = "term";
      } else if (accountTypeValue === "外幣") {
        mappedAccountType = "foreign";
      }
      // 如果已經是英文值（checking, savings, salary, term, foreign），保持不變
      
      // 轉換所屬類型（資料庫值 → 前端值）
      let ownerTypeValue = "";
      if (editAccount.ownerType === "Companies" || editAccount.ownerType === "公司") {
        ownerTypeValue = "company";
      } else if (editAccount.ownerType === "Vendors" || editAccount.ownerType === "廠商") {
        ownerTypeValue = "vendor";
      } else if (editAccount.ownerType === "Customers" || editAccount.ownerType === "客戶") {
        ownerTypeValue = "customer";
      }

      setEditAccountFormData({
        accountNumber: editAccount.accountNumber,
        accountName: editAccount.accountName,
        accountType: mappedAccountType, // 使用英文值
        currency: editAccount.currency,
        ownerType: ownerTypeValue, // 使用英文值
        ownerName: editAccount.ownerName,
        bankCode: editAccount.bankCode,
        branchCode: editAccount.branchCode,
        feeAmount: editAccount.feeAmount || undefined,
        delayDays: editAccount.delayDays || undefined,
      });

      // 載入公司/廠商/客戶資料和分行資料
      loadEditData(ownerTypeValue, editAccount.bankCode || "");
    } else {
      setEditAccountFormData(null);
    }
  }, [editAccount]);

  // 載入編輯時需要的資料
  const loadEditData = async (ownerType: string, bankCode: string) => {
    setLoadingEditData(true);
    try {
      // 載入公司列表
      const companiesResponse = await companyService.getCompanies();
      if (companiesResponse.success && companiesResponse.data) {
        setEditCompanies(companiesResponse.data);
      }

      // 載入廠商列表
      const vendorsResponse = await vendorService.getVendors();
      if (vendorsResponse.success && vendorsResponse.data) {
        setEditVendors(vendorsResponse.data);
      }

      // 載入客戶列表
      const customersResponse = await customerService.getCustomers();
      if (customersResponse.success && customersResponse.data) {
        setEditCustomers(customersResponse.data);
      }

      // 載入分行列表（根據銀行代碼）
      if (bankCode) {
        const branchesResponse = await branchService.getBranchesByBankCode(bankCode);
        if (branchesResponse.success && branchesResponse.data) {
          setEditBranches(branchesResponse.data);
        }
      }
    } catch (error) {
      console.error("載入編輯資料失敗:", error);
    } finally {
      setLoadingEditData(false);
    }
  };

  // 當選擇銀行時，載入該銀行的分行列表
  useEffect(() => {
    if (editAccountFormData?.bankCode) {
      loadEditBranches(editAccountFormData.bankCode);
    }
  }, [editAccountFormData?.bankCode]);

  const loadEditBranches = async (bankCode: string) => {
    try {
      const branchesResponse = await branchService.getBranchesByBankCode(bankCode);
      if (branchesResponse.success && branchesResponse.data) {
        setEditBranches(branchesResponse.data);
      }
    } catch (error) {
      console.error("載入分行資料失敗:", error);
    }
  };

  // 載入銀行列表
  const loadBanks = async () => {
    setLoading(prev => ({ ...prev, banks: true }));
    try {
      const response = await bankService.getBanks();
      if (response.success && response.data) {
        setBanks(response.data);
      } else {
        toast({
          title: "載入失敗",
          description: response.error || "無法載入銀行資料",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("載入銀行資料失敗:", error);
      toast({
        title: "載入失敗",
        description: "無法載入銀行資料，請檢查網路連線",
        variant: "destructive",
      });
    } finally {
      setLoading(prev => ({ ...prev, banks: false }));
    }
  };

  // 載入分行列表
  const loadBranches = async () => {
    setLoading(prev => ({ ...prev, branches: true }));
    try {
      const response = await branchService.getBranches();
      if (response.success && response.data) {
        setBranchList(response.data);
      } else {
        toast({
          title: "載入失敗",
          description: response.error || "無法載入分行資料",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("載入分行資料失敗:", error);
      toast({
        title: "載入失敗",
        description: "無法載入分行資料，請檢查網路連線",
        variant: "destructive",
      });
    } finally {
      setLoading(prev => ({ ...prev, branches: false }));
    }
  };

  // 載入銀行帳戶列表
  const loadBankAccounts = async () => {
    setLoading(prev => ({ ...prev, accounts: true }));
    try {
      const response = await bankAccountService.getBankAccounts();
      if (response.success && response.data) {
        // 轉換資料格式，添加 statusType
        const accountsWithStatusType: ExtendedBankAccount[] = response.data.map(account => ({
          ...account,
          statusType: account.status === "正常" ? "active" : "inactive"
        }));
        setAccountList(accountsWithStatusType);
      } else {
        toast({
          title: "載入失敗",
          description: response.error || "無法載入銀行帳戶資料",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("載入銀行帳戶資料失敗:", error);
      toast({
        title: "載入失敗",
        description: "無法載入銀行帳戶資料，請檢查網路連線",
        variant: "destructive",
      });
    } finally {
      setLoading(prev => ({ ...prev, accounts: false }));
    }
  };

  // 批次作業
  const handleBatchExport = () => {
    const allSelected = [...selectedAccounts, ...selectedBanks, ...selectedBranches];
    if (allSelected.length === 0) {
      toast({
        title: "請選擇項目",
        description: "請至少選擇一個項目進行匯出",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "匯出成功",
      description: `已匯出 ${allSelected.length} 個項目`,
    });
  };

  // TODO: 實際應從 API 載入交易記錄，目前使用模擬資料
  const filteredTransactions = selectedAccount 
    ? bankTransactions.filter(t => {
        // 暫時使用模擬資料，實際應根據 selectedAccount 從 API 載入
        // 注意：bankTransactions 中的 accountId 是 number，但 selectedAccount 是 string
        // 實際實作時應從 API 載入對應的交易記錄
        if (dateFrom || dateTo) {
          const transactionDate = new Date(t.date.replace(/\//g, '-'));
          if (dateFrom && transactionDate < dateFrom) return false;
          if (dateTo && transactionDate > dateTo) return false;
        }
        return true;
      })
    : [];
  
  const totalDeposit = filteredTransactions.reduce((sum, t) => sum + t.deposit, 0);
  const totalExpense = filteredTransactions.reduce((sum, t) => sum + t.expense, 0);
  // 從帳戶資料取得餘額（實際應從交易記錄計算）
  const selectedAccountData = accountList.find(acc => acc.id === selectedAccount);
  const previousBalance = selectedAccountData?.balance || 0;
  const balance = previousBalance + totalDeposit - totalExpense;

  const handleShowTransactions = () => {
    if (selectedAccount === null) return;
    setShowTransactions(true);
  };

  const handleExportToExcel = () => {
    const account = accountList.find(acc => acc.id === selectedAccount);
    if (!account) return;

    const exportData = filteredTransactions.map(t => ({
      '日期': t.date,
      '摘要': t.summary,
      '對象': t.target,
      '備註': t.location,
      '存入': t.deposit > 0 ? t.deposit : '',
      '支出': t.expense > 0 ? t.expense : '',
      '來源': t.status
    }));

    exportData.push({
      '日期': '前期結餘',
      '摘要': previousBalance.toLocaleString(),
      '對象': '',
      '備註': '',
      '存入': `存入合計： ${totalDeposit.toLocaleString()}`,
      '支出': `支出合計： ${totalExpense.toLocaleString()}`,
      '來源': `餘額： ${balance.toLocaleString()}`
    });

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "銀行收支明細");
    
    const fileName = `${account.bankName}_${account.accountNumber}_收支明細.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  // 選擇處理函數
  const handleSelectBank = (id: string, checked: boolean) => {
    setSelectedBanks(checked ? [...selectedBanks, id] : selectedBanks.filter(i => i !== id));
  };

  const handleSelectBranch = (id: string, checked: boolean) => {
    setSelectedBranches(checked ? [...selectedBranches, id] : selectedBranches.filter(i => i !== id));
  };

  const handleSelectAccount = (id: string, checked: boolean) => {
    setSelectedAccounts(checked ? [...selectedAccounts, id] : selectedAccounts.filter(i => i !== id));
  };

  // 載入分行聯絡人資料
  useEffect(() => {
    const loadBranchContacts = async () => {
      if (viewBranch?.id) {
        setLoadingContacts(true);
        try {
          const response = await branchContactService.getBranchContactsByBranchId(viewBranch.id);
          if (response.success && response.data) {
            setBranchContacts(response.data);
          } else {
            setBranchContacts([]);
          }
        } catch (error) {
          console.error("載入分行聯絡人失敗:", error);
          setBranchContacts([]);
        } finally {
          setLoadingContacts(false);
        }
      } else {
        setBranchContacts([]);
      }
    };

    loadBranchContacts();
  }, [viewBranch?.id]);

  // 編輯銀行時初始化表單資料
  useEffect(() => {
    if (editBank) {
      setEditBankFormData({
        code: editBank.code,
        name: editBank.name,
        country: editBank.country,
        swiftCode: editBank.swiftCode || "",
        phone: editBank.phone || "",
        establishmentDate: formatDateForInput(editBank.establishmentDate),
        address: editBank.address || "",
        notes: editBank.notes || "",
        status: editBank.status
      });
    }
  }, [editBank]);

  // 編輯分行時初始化表單資料
  useEffect(() => {
    if (editBranch) {
      setEditBranchFormData({
        bankCode: editBranch.bankCode,
        code: editBranch.code,
        name: editBranch.name,
        phone: editBranch.phone || "",
        establishmentDate: formatDateForInput(editBranch.establishmentDate),
        address: editBranch.address || "",
        notes: editBranch.notes || "",
        status: editBranch.status
      });
      
      // 載入分行聯絡人資料
      loadEditBranchContacts(editBranch.id);
    } else {
      setEditBranchContacts([]);
    }
  }, [editBranch]);

  // 載入編輯分行時的聯絡人資料
  const loadEditBranchContacts = async (branchId: string) => {
    setLoadingEditContacts(true);
    try {
      const response = await branchContactService.getBranchContactsByBranchId(branchId);
      if (response.success && response.data) {
        // 轉換為編輯用的格式
        const contacts = response.data.map(contact => ({
          id: contact.id,
          priority: contact.priority || "1",
          name: contact.name || "",
          phone: contact.phone || "",
          notes: contact.notes || "",
          isActive: contact.isActive
        }));
        setEditBranchContacts(contacts.length > 0 ? contacts : [{ priority: "1", name: "", phone: "", notes: "" }]);
      } else {
        setEditBranchContacts([{ priority: "1", name: "", phone: "", notes: "" }]);
      }
    } catch (error) {
      console.error("載入分行聯絡人失敗:", error);
      setEditBranchContacts([{ priority: "1", name: "", phone: "", notes: "" }]);
    } finally {
      setLoadingEditContacts(false);
    }
  };

  // 更新銀行處理函數
  const handleUpdateBank = async () => {
    if (!editBank || !editBankFormData) return;

    setUpdatingBank(true);
    try {
      const response = await bankService.updateBank(editBank.id, editBankFormData);
      if (response.success) {
        toast({
          title: "更新成功",
          description: "銀行資料已成功更新",
        });
        await loadBanks(); // 重新載入銀行列表
        setEditBank(null);
        setEditBankFormData(null);
      } else {
        toast({
          title: "更新失敗",
          description: response.error || "無法更新銀行資料",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("更新銀行失敗:", error);
      toast({
        title: "更新失敗",
        description: error?.message || "無法更新銀行，請稍後再試",
        variant: "destructive",
      });
    } finally {
      setUpdatingBank(false);
    }
  };

  // 更新分行處理函數
  const handleUpdateBranch = async () => {
    if (!editBranch || !editBranchFormData) return;

    setUpdatingBranch(true);
    try {
      // 更新分行基本資料
      const response = await branchService.updateBranch(editBranch.id, editBranchFormData);
      if (response.success) {
        // 更新聯絡人資料
        const validContacts = editBranchContacts.filter(
          contact => contact.name.trim() || contact.phone.trim()
        );

        if (validContacts.length > 0) {
          // 先刪除所有現有聯絡人，然後重新建立
          try {
            const existingContacts = await branchContactService.getBranchContactsByBranchId(editBranch.id);
            if (existingContacts.success && existingContacts.data) {
              // 刪除現有聯絡人
              for (const contact of existingContacts.data) {
                await branchContactService.deleteBranchContact(contact.id);
              }
            }

            // 批次新增新聯絡人
            const contactsData = validContacts.map(contact => ({
              priority: contact.priority || "1",
              name: contact.name.trim(),
              phone: contact.phone.trim() || null,
              notes: contact.notes.trim() || null,
              isActive: true
            }));

            const contactsResponse = await branchContactService.createBranchContacts(
              editBranch.id,
              contactsData
            );

            if (!contactsResponse.success) {
              // 分行已更新，但聯絡人更新失敗，顯示警告但不阻止
              toast({
                title: "分行已更新",
                description: "分行資料已更新，但聯絡人資料儲存失敗",
                variant: "default",
              });
            }
          } catch (contactError) {
            console.error("更新聯絡人失敗:", contactError);
            toast({
              title: "分行已更新",
              description: "分行資料已更新，但聯絡人資料儲存失敗",
              variant: "default",
            });
          }
        } else {
          // 如果沒有有效聯絡人，刪除所有現有聯絡人
          try {
            const existingContacts = await branchContactService.getBranchContactsByBranchId(editBranch.id);
            if (existingContacts.success && existingContacts.data) {
              for (const contact of existingContacts.data) {
                await branchContactService.deleteBranchContact(contact.id);
              }
            }
          } catch (contactError) {
            console.error("刪除聯絡人失敗:", contactError);
          }
        }

        toast({
          title: "更新成功",
          description: "分行資料已成功更新",
        });
        await loadBranches(); // 重新載入分行列表
        setEditBranch(null);
        setEditBranchFormData(null);
        setEditBranchContacts([]);
      } else {
        toast({
          title: "更新失敗",
          description: response.error || "無法更新分行資料",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("更新分行失敗:", error);
      toast({
        title: "更新失敗",
        description: error?.message || "無法更新分行，請稍後再試",
        variant: "destructive",
      });
    } finally {
      setUpdatingBranch(false);
    }
  };

  // 編輯分行聯絡人相關函數
  const addEditContact = () => {
    if (editBranchContacts.length < 3) {
      setEditBranchContacts([...editBranchContacts, { 
        priority: (editBranchContacts.length + 1).toString(), 
        name: "", 
        phone: "", 
        notes: "" 
      }]);
    }
  };

  const removeEditContact = (index: number) => {
    if (editBranchContacts.length > 1) {
      const newContacts = editBranchContacts.filter((_, i) => i !== index);
      // Update priorities
      const updatedContacts = newContacts.map((contact, i) => ({
        ...contact,
        priority: (i + 1).toString()
      }));
      setEditBranchContacts(updatedContacts);
    }
  };

  const updateEditContact = (index: number, field: "priority" | "name" | "phone" | "notes", value: string) => {
    const newContacts = [...editBranchContacts];
    newContacts[index] = { ...newContacts[index], [field]: value };
    setEditBranchContacts(newContacts);
  };

  // 刪除處理函數
  const handleDeleteBank = async () => {
    if (deleteBank) {
      try {
        const response = await bankService.deleteBank(deleteBank.id);
        if (response.success) {
          toast({
            title: "刪除成功",
            description: "銀行已刪除",
          });
          await loadBanks();
        } else {
          toast({
            title: "刪除失敗",
            description: response.error || "無法刪除銀行",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error("刪除銀行失敗:", error);
        toast({
          title: "刪除失敗",
          description: "無法刪除銀行，請稍後再試",
          variant: "destructive",
        });
      }
      setDeleteBank(null);
    }
  };

  const handleDeleteBranch = async () => {
    if (deleteBranch) {
      try {
        const response = await branchService.deleteBranch(deleteBranch.id);
        if (response.success) {
          toast({
            title: "刪除成功",
            description: "分行已刪除",
          });
          await loadBranches();
        } else {
          toast({
            title: "刪除失敗",
            description: response.error || "無法刪除分行",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error("刪除分行失敗:", error);
        toast({
          title: "刪除失敗",
          description: "無法刪除分行，請稍後再試",
          variant: "destructive",
        });
      }
      setDeleteBranch(null);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteAccount) {
      try {
        const response = await bankAccountService.deleteBankAccount(deleteAccount.id);
        if (response.success) {
          toast({
            title: "刪除成功",
            description: "銀行帳戶已刪除",
          });
          await loadBankAccounts();
        } else {
          toast({
            title: "刪除失敗",
            description: response.error || "無法刪除銀行帳戶",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error("刪除銀行帳戶失敗:", error);
        toast({
          title: "刪除失敗",
          description: "無法刪除銀行帳戶，請稍後再試",
          variant: "destructive",
        });
      }
      setDeleteAccount(null);
    }
  };

  // 更新銀行帳戶
  const handleUpdateAccount = async () => {
    if (!editAccount || !editAccountFormData) return;

    setUpdatingAccount(true);
    try {
      // 準備更新資料
      const updateData: any = {
        bankCode: editAccountFormData.bankCode,
        branchCode: editAccountFormData.branchCode,
        accountNumber: editAccountFormData.accountNumber?.trim(),
        accountName: editAccountFormData.accountName?.trim(),
        accountType: editAccountFormData.accountType,
        currency: editAccountFormData.currency,
        ownerType: editAccountFormData.ownerType, // 後端會自動轉換為中文
        ownerName: editAccountFormData.ownerName, // 後端會根據 ownerType 和 ownerName 查找 ownerId
      };

      // 可選欄位
      if (editAccountFormData.feeAmount !== undefined) {
        updateData.feeAmount = editAccountFormData.feeAmount;
      }

      if (editAccountFormData.delayDays !== undefined) {
        updateData.delayDays = editAccountFormData.delayDays;
      }

      const response = await bankAccountService.updateBankAccount(editAccount.id, updateData);
      if (response.success) {
        toast({
          title: "更新成功",
          description: "銀行帳戶已成功更新",
        });
        await loadBankAccounts();
        setEditAccount(null);
        setEditAccountFormData(null);
      } else {
        toast({
          title: "更新失敗",
          description: response.error || "無法更新銀行帳戶",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("更新銀行帳戶失敗:", error);
      toast({
        title: "更新失敗",
        description: error?.message || "無法更新銀行帳戶，請稍後再試",
        variant: "destructive",
      });
    } finally {
      setUpdatingAccount(false);
    }
  };

  // 搜尋/篩選過濾邏輯（只篩選當前標籤頁）
  const normalize = (s: string) => s.toLowerCase().trim();
  const includesQ = (value: string | undefined, q: string) =>
    (value ?? "").toLowerCase().includes(q);

  const activeFilters = filters.filter((f) => f.field && f.value.trim() !== "");

  // 銀行帳戶篩選 - 只在 accounts 標籤頁時生效
  const filteredAccounts = accountList.filter((account) => {
    if (activeTab !== "accounts") return true; // 不在此標籤時不篩選
    
    const q = normalize(searchQuery);
    const basePass =
      !q
        ? true
        : searchField === "accountNumber"
          ? includesQ(account.accountNumber, q)
          : searchField === "accountName"
            ? includesQ(account.accountName, q)
            : searchField === "bankName"
              ? includesQ(account.bankName, q)
              : searchField === "branchName"
                ? includesQ(account.branchName, q)
                : // all / default
                  (
                    includesQ(account.accountNumber, q) ||
                    includesQ(account.accountName, q) ||
                    includesQ(account.bankName, q) ||
                    includesQ(account.branchName, q) ||
                    includesQ(account.ownerName, q)
                  );

    const filtersPass = activeFilters.every((f) => {
      const fq = normalize(f.value);
      if (!fq) return true;
      switch (f.field) {
        case "accountNumber":
          return includesQ(account.accountNumber, fq);
        case "accountName":
          return includesQ(account.accountName, fq);
        case "bankName":
          return includesQ(account.bankName, fq);
        case "branchName":
          return includesQ(account.branchName, fq);
        default:
          return true;
      }
    });

    // 所屬類型篩選 - 只在銀行帳戶標籤頁使用
    const ownerTypePass = !statusFilter || statusFilter === "all" || getOwnerTypeLabel(account.ownerType) === statusFilter;

    return basePass && filtersPass && ownerTypePass;
  }).sort((a, b) => {
    if (!sortBy) return 0;
    const [field, direction] = sortBy.split('-');
    const multiplier = direction === 'desc' ? -1 : 1;
    switch (field) {
      case 'accountNumber':
        return multiplier * a.accountNumber.localeCompare(b.accountNumber);
      case 'accountName':
        return multiplier * a.accountName.localeCompare(b.accountName);
      case 'bankName':
        return multiplier * a.bankName.localeCompare(b.bankName);
      default:
        return 0;
    }
  });

  // 銀行篩選 - 只在 banks 標籤頁時生效
  const filteredBanks = banks.filter((bank) => {
    if (activeTab !== "banks") return true; // 不在此標籤時不篩選
    
    const q = normalize(searchQuery);
    const basePass =
      !q
        ? true
        : searchField === "code"
          ? includesQ(bank.code, q)
          : searchField === "name"
            ? includesQ(bank.name, q)
            : searchField === "swiftCode"
              ? includesQ(bank.swiftCode, q)
              : searchField === "country"
                ? includesQ(bank.country, q)
                : // all / default
                  includesQ(bank.code, q) || includesQ(bank.name, q) || includesQ(bank.swiftCode, q) || includesQ(bank.country, q);

    const filtersPass = activeFilters.every((f) => {
      const fq = normalize(f.value);
      if (!fq) return true;
      switch (f.field) {
        case "code":
          return includesQ(bank.code, fq);
        case "name":
          return includesQ(bank.name, fq);
        case "swiftCode":
          return includesQ(bank.swiftCode, fq);
        case "country":
          return includesQ(bank.country, fq);
        default:
          return true;
      }
    });

    // 銀行標籤頁不使用狀態篩選
    return basePass && filtersPass;
  }).sort((a, b) => {
    if (!sortBy || activeTab !== "banks") return 0;
    const [field, direction] = sortBy.split('-');
    const multiplier = direction === 'desc' ? -1 : 1;
    switch (field) {
      case 'name':
        return multiplier * (a.name || '').localeCompare(b.name || '');
      default:
        return 0;
    }
  });

  // 分行篩選 - 只在 branches 標籤頁時生效
  const filteredBranchList = branchList.filter((branch) => {
    if (activeTab !== "branches") return true; // 不在此標籤時不篩選
    
    const q = normalize(searchQuery);
    const basePass =
      !q
        ? true
        : searchField === "bankName"
          ? includesQ(branch.bankName, q)
          : searchField === "code"
            ? includesQ(branch.code, q)
            : searchField === "name"
              ? includesQ(branch.name, q)
              : // all / default
                includesQ(branch.code, q) ||
                includesQ(branch.name, q) ||
                includesQ(branch.bankName, q) ||
                includesQ(branch.bankCode, q);

    const filtersPass = activeFilters.every((f) => {
      const fq = normalize(f.value);
      if (!fq) return true;
      switch (f.field) {
        case "bankName":
          return includesQ(branch.bankName, fq);
        case "code":
          return includesQ(branch.code, fq);
        case "name":
          return includesQ(branch.name, fq);
        default:
          return true;
      }
    });

    // 分行標籤頁不使用狀態篩選
    return basePass && filtersPass;
  }).sort((a, b) => {
    if (!sortBy || activeTab !== "branches") return 0;
    const [field, direction] = sortBy.split('-');
    const multiplier = direction === 'desc' ? -1 : 1;
    switch (field) {
      case 'bankName':
        return multiplier * (a.bankName || '').localeCompare(b.bankName || '');
      case 'name':
        return multiplier * (a.name || '').localeCompare(b.name || '');
      default:
        return 0;
    }
  });

  // 分頁計算邏輯
  const itemsPerPage = parseInt(perPage, 10);
  
  // 銀行帳戶分頁
  const totalPagesAccounts = Math.ceil(filteredAccounts.length / itemsPerPage);
  const startIndexAccounts = (currentPageAccounts - 1) * itemsPerPage;
  const endIndexAccounts = startIndexAccounts + itemsPerPage;
  const paginatedAccounts = filteredAccounts.slice(startIndexAccounts, endIndexAccounts);
  
  // 銀行分頁
  const totalPagesBanks = Math.ceil(filteredBanks.length / itemsPerPage);
  const startIndexBanks = (currentPageBanks - 1) * itemsPerPage;
  const endIndexBanks = startIndexBanks + itemsPerPage;
  const paginatedBanks = filteredBanks.slice(startIndexBanks, endIndexBanks);
  
  // 分行分頁
  const totalPagesBranches = Math.ceil(filteredBranchList.length / itemsPerPage);
  const startIndexBranches = (currentPageBranches - 1) * itemsPerPage;
  const endIndexBranches = startIndexBranches + itemsPerPage;
  const paginatedBranches = filteredBranchList.slice(startIndexBranches, endIndexBranches);

  // 當每頁筆數改變時，重置到第一頁
  useEffect(() => {
    setCurrentPageAccounts(1);
    setCurrentPageBanks(1);
    setCurrentPageBranches(1);
  }, [perPage]);

  // 當過濾結果改變導致當前頁超出總頁數時，自動調整
  useEffect(() => {
    if (totalPagesAccounts > 0 && currentPageAccounts > totalPagesAccounts) {
      setCurrentPageAccounts(totalPagesAccounts);
    }
  }, [totalPagesAccounts, currentPageAccounts]);

  useEffect(() => {
    if (totalPagesBanks > 0 && currentPageBanks > totalPagesBanks) {
      setCurrentPageBanks(totalPagesBanks);
    }
  }, [totalPagesBanks, currentPageBanks]);

  useEffect(() => {
    if (totalPagesBranches > 0 && currentPageBranches > totalPagesBranches) {
      setCurrentPageBranches(totalPagesBranches);
    }
  }, [totalPagesBranches, currentPageBranches]);

  // 分頁控制函數
  const handlePreviousPageAccounts = () => {
    if (currentPageAccounts > 1) {
      setCurrentPageAccounts(currentPageAccounts - 1);
    }
  };

  const handleNextPageAccounts = () => {
    if (currentPageAccounts < totalPagesAccounts) {
      setCurrentPageAccounts(currentPageAccounts + 1);
    }
  };

  const handlePreviousPageBanks = () => {
    if (currentPageBanks > 1) {
      setCurrentPageBanks(currentPageBanks - 1);
    }
  };

  const handleNextPageBanks = () => {
    if (currentPageBanks < totalPagesBanks) {
      setCurrentPageBanks(currentPageBanks + 1);
    }
  };

  const handlePreviousPageBranches = () => {
    if (currentPageBranches > 1) {
      setCurrentPageBranches(currentPageBranches - 1);
    }
  };

  const handleNextPageBranches = () => {
    if (currentPageBranches < totalPagesBranches) {
      setCurrentPageBranches(currentPageBranches + 1);
    }
  };

  return (
    <>
      <div className="p-6 pt-4 w-full min-w-0">
        <div className="space-y-4 w-full min-w-0">
          {/* 頁面標題與按鈕 */}
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="shrink-0">
              <h1 className="text-2xl font-semibold text-foreground">銀行帳戶管理</h1>
              <p className="text-muted-foreground mt-1">管理所有銀行、分行與帳戶資訊</p>
            </div>
            <div className="flex gap-3 flex-wrap">
              <Button 
                variant={selectedAccount === null ? "outline" : "default"}
                className={`flex items-center gap-2 ${
                  selectedAccount === null 
                    ? "bg-white text-muted-foreground cursor-not-allowed hover:bg-white" 
                    : ""
                }`}
                onClick={handleShowTransactions}
                disabled={selectedAccount === null}
              >
                <Receipt className="w-4 h-4" />
                銀行收支
              </Button>
              <Button 
                className="flex items-center gap-2"
                onClick={() => navigate("/add-bank")}
              >
                <CreditCard className="w-4 h-4" />
                新增銀行
              </Button>
              <Button 
                className="flex items-center gap-2"
                onClick={() => navigate("/add-branch")}
              >
                <Building className="w-4 h-4" />
                新增分行
              </Button>
              <Button 
                className="flex items-center gap-2"
                onClick={() => navigate("/add-bank-account")}
              >
                <Plus className="w-4 h-4" />
                新增銀行帳戶
              </Button>
            </div>
          </div>

          {/* 篩選區塊 */}
          <div className="w-full bg-card border border-border rounded-lg p-4">
            <div className="flex flex-col gap-3">
              <div className="flex gap-3 items-center">
                <Select value={searchField} onValueChange={setSearchField}>
                  <SelectTrigger className="w-[160px] border-2">
                    <SelectValue placeholder="搜尋欄位" />
                  </SelectTrigger>
                  <SelectContent className="bg-background z-50">
                    {getSearchFieldOptions().map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="relative w-[400px]">
                  <Input 
                    placeholder="請輸入搜尋條件..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-background border-2 pr-20"
                  />
                  <div className="absolute right-0 top-0 h-full flex items-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-full px-3 hover:bg-transparent"
                      onClick={() => {
                        const maxFilters = 2;
                        if (filters.length < maxFilters) {
                          setFilters([...filters, { id: Date.now(), field: "accountNumber", value: "" }]);
                        } else {
                          toast({
                            title: "已達上限",
                            description: "篩選條件數量已達上限",
                            variant: "destructive",
                          });
                        }
                      }}
                      disabled={filters.length >= 2}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                    <Popover open={datePopoverOpen} onOpenChange={setDatePopoverOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className={cn(
                            "h-full px-3 hover:bg-transparent",
                            (dateRange.from || dateRange.to) && "text-primary"
                          )}
                          onClick={() => {
                            setTempDateRange(dateRange);
                            setDatePopoverOpen(true);
                          }}
                        >
                          <CalendarIcon className="h-4 w-4" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0 bg-background z-50" align="end">
                        <div className="p-3 space-y-3 pointer-events-auto">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium">選擇日期區間</p>
                            {(tempDateRange.from || tempDateRange.to) && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-auto p-1"
                                onClick={() => setTempDateRange({ from: undefined, to: undefined })}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                          <Calendar
                            mode="range"
                            selected={{ from: tempDateRange.from, to: tempDateRange.to }}
                            onSelect={(range) => {
                              setTempDateRange({
                                from: range?.from,
                                to: range?.to,
                              });
                            }}
                            numberOfMonths={2}
                            className="pointer-events-auto"
                          />
                          {(tempDateRange.from || tempDateRange.to) && (
                            <div className="text-xs text-muted-foreground border-t pt-2">
                              {tempDateRange.from && format(tempDateRange.from, "yyyy-MM-dd")}
                              {tempDateRange.from && tempDateRange.to && " ~ "}
                              {tempDateRange.to && format(tempDateRange.to, "yyyy-MM-dd")}
                            </div>
                          )}
                          <div className="border-t pt-2">
                            <Button
                              className="w-full"
                              onClick={() => {
                                setDateRange(tempDateRange);
                                setDatePopoverOpen(false);
                              }}
                            >
                              套用
                            </Button>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                {/* 狀態篩選 - 只在銀行帳戶標籤頁顯示 */}
                {activeTab === "accounts" && (
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[150px] border-2">
                      <SelectValue placeholder="所屬類型" />
                    </SelectTrigger>
                    <SelectContent className="bg-background z-50">
                      <SelectItem value="all">全部</SelectItem>
                      <SelectItem value="公司">公司</SelectItem>
                      <SelectItem value="廠商">廠商</SelectItem>
                      <SelectItem value="客戶">客戶</SelectItem>
                    </SelectContent>
                  </Select>
                )}

                <Select value={perPage} onValueChange={setPerPage}>
                  <SelectTrigger className="w-[120px] border-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-background z-50">
                    <SelectItem value="10">每頁 10 筆</SelectItem>
                    <SelectItem value="20">每頁 20 筆</SelectItem>
                    <SelectItem value="50">每頁 50 筆</SelectItem>
                    <SelectItem value="100">每頁 100 筆</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[180px] border-2">
                    <SelectValue placeholder="排序方式" />
                  </SelectTrigger>
                  <SelectContent className="bg-background z-50">
                    {getSortOptions().map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="default" disabled={selectedAccounts.length === 0 && selectedBanks.length === 0 && selectedBranches.length === 0}>
                      批次作業 <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="bg-background z-50" align="end">
                    <DropdownMenuItem onClick={handleBatchExport}>
                      匯出 Excel
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* 額外篩選條件 */}
              {filters.map((filter) => (
                <div key={filter.id} className="flex items-center gap-3">
                  <Select
                    value={filter.field}
                    onValueChange={(value) => {
                      setFilters(filters.map(f => f.id === filter.id ? { ...f, field: value } : f));
                    }}
                  >
                    <SelectTrigger className="w-[160px] border-2">
                      <SelectValue placeholder="搜尋欄位" />
                    </SelectTrigger>
                    <SelectContent className="bg-background z-50">
                      {getSearchFieldOptions().filter(opt => opt.value !== "all").map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="relative w-[400px]">
                    <Input
                      placeholder="請輸入搜尋條件..."
                      value={filter.value}
                      onChange={(e) => {
                        setFilters(filters.map(f => f.id === filter.id ? { ...f, value: e.target.value } : f));
                      }}
                      className="bg-background border-2 pr-10"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setFilters(filters.filter(f => f.id !== filter.id))}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="w-[150px]"></div>
                  <div className="w-[120px]"></div>
                  <div className="w-[180px]"></div>
                  <div className="w-[126px]"></div>
                </div>
              ))}
            </div>
          </div>

          {/* 銀行帳戶清單 */}
          <Card>
            <CardHeader>
              <CardTitle>銀行帳戶清單</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="accounts" value={activeTab} onValueChange={handleTabChange} className="w-full">
                <TabsList className="grid w-[400px] grid-cols-3">
                  <TabsTrigger value="accounts">銀行帳戶</TabsTrigger>
                  <TabsTrigger value="banks">銀行</TabsTrigger>
                  <TabsTrigger value="branches">分行</TabsTrigger>
                </TabsList>

                {/* 銀行帳戶清單 */}
                <TabsContent value="accounts" className="mt-4">
                  <div className="overflow-x-auto border rounded-lg">
                    <Table className="min-w-max">
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[50px]"></TableHead>
                          <TableHead className="w-[120px] whitespace-nowrap">操作</TableHead>
                          <TableHead className="min-w-[140px] whitespace-nowrap">帳號</TableHead>
                          <TableHead className="min-w-[180px] whitespace-nowrap">戶名</TableHead>
                          <TableHead className="min-w-[80px] whitespace-nowrap">帳戶類型</TableHead>
                          <TableHead className="min-w-[80px] whitespace-nowrap">幣別</TableHead>
                          <TableHead className="min-w-[80px] whitespace-nowrap">所屬類型</TableHead>
                          <TableHead className="min-w-[180px] whitespace-nowrap">所屬名稱</TableHead>
                          <TableHead className="min-w-[120px] whitespace-nowrap">銀行</TableHead>
                          <TableHead className="min-w-[120px] whitespace-nowrap">分行</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {paginatedAccounts.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={10} className="py-10 text-center text-muted-foreground">
                              沒有符合的資料
                            </TableCell>
                          </TableRow>
                        ) : (
                          paginatedAccounts.map((account) => (
                            <TableRow
                              key={account.id}
                              className={selectedAccount === account.id ? "bg-primary/10" : ""}
                              onClick={() => setSelectedAccount(account.id)}
                            >
                              <TableCell onClick={(e) => e.stopPropagation()}>
                                <Checkbox
                                  checked={selectedAccounts.includes(account.id)}
                                  onCheckedChange={(checked) => handleSelectAccount(account.id, checked as boolean)}
                                />
                              </TableCell>
                              <TableCell onClick={(e) => e.stopPropagation()}>
                                <div className="flex items-center gap-2">
                                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setViewAccount(account)} title="查看">
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditAccount(account)} title="編輯">
                                    <Pencil className="w-4 h-4" />
                                  </Button>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeleteAccount(account)} title="刪除">
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </TableCell>
                              <TableCell className="font-medium">{account.accountNumber}</TableCell>
                              <TableCell>{account.accountName}</TableCell>
                              <TableCell>
                                <Badge variant="outline" className="bg-primary/10 text-primary">
                                  {getAccountTypeLabel(account.accountType)}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="text-foreground">{account.currency}</div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className="bg-primary/10 text-primary">
                                  {getOwnerTypeLabel(account.ownerType)}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="text-foreground">{account.ownerName}</div>
                              </TableCell>
                              <TableCell>
                                <div className="text-foreground">{account.bankCode} {account.bankName}</div>
                              </TableCell>
                              <TableCell>
                                <div className="text-foreground">{account.branchCode} {account.branchName}</div>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                  {/* 分頁控制 */}
                  {filteredAccounts.length > 0 && (
                    <div className="px-6 pb-6 border-t mt-4">
                      <div className="flex flex-col items-center gap-3 pt-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>
                            顯示第 {startIndexAccounts + 1} - {Math.min(endIndexAccounts, filteredAccounts.length)} 筆，共 {filteredAccounts.length} 筆
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handlePreviousPageAccounts}
                            disabled={currentPageAccounts === 1}
                          >
                            <ChevronLeft className="h-4 w-4 mr-1" />
                            上一頁
                          </Button>
                          <div className="flex items-center gap-2 text-sm">
                            <span>第</span>
                            <span className="font-medium">{currentPageAccounts}</span>
                            <span>頁，共</span>
                            <span className="font-medium">{totalPagesAccounts}</span>
                            <span>頁</span>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleNextPageAccounts}
                            disabled={currentPageAccounts === totalPagesAccounts}
                          >
                            下一頁
                            <ChevronRight className="h-4 w-4 ml-1" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </TabsContent>

                {/* 銀行清單 */}
                <TabsContent value="banks" className="mt-4">
                  <div className="overflow-x-auto border rounded-lg">
                    <Table className="min-w-max">
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[50px]"></TableHead>
                          <TableHead className="w-[120px] whitespace-nowrap">操作</TableHead>
                          <TableHead className="min-w-[100px] whitespace-nowrap">銀行代碼</TableHead>
                          <TableHead className="min-w-[120px] whitespace-nowrap">銀行名稱</TableHead>
                          <TableHead className="min-w-[80px] whitespace-nowrap">國別</TableHead>
                          <TableHead className="min-w-[100px] whitespace-nowrap">SWIFT碼</TableHead>
                          <TableHead className="min-w-[120px] whitespace-nowrap">銀行電話</TableHead>
                          <TableHead className="min-w-[120px] whitespace-nowrap">成立日期</TableHead>
                          <TableHead className="min-w-[200px] whitespace-nowrap">銀行地址</TableHead>
                          <TableHead className="min-w-[150px] whitespace-nowrap">備註</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {paginatedBanks.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={10} className="py-10 text-center text-muted-foreground">
                              沒有符合的資料
                            </TableCell>
                          </TableRow>
                        ) : (
                          paginatedBanks.map((bank) => (
                            <TableRow key={bank.id}>
                              <TableCell>
                                <Checkbox
                                  checked={selectedBanks.includes(bank.id)}
                                  onCheckedChange={(checked) => handleSelectBank(bank.id, checked as boolean)}
                                />
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setViewBank(bank)} title="查看">
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditBank(bank)} title="編輯">
                                    <Pencil className="w-4 h-4" />
                                  </Button>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeleteBank(bank)} title="刪除">
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </TableCell>
                              <TableCell className="font-medium">{bank.code}</TableCell>
                              <TableCell>{bank.name}</TableCell>
                              <TableCell>{bank.country}</TableCell>
                              <TableCell>{bank.swiftCode}</TableCell>
                              <TableCell>{bank.phone}</TableCell>
                              <TableCell>{formatDateForDisplay(bank.establishmentDate)}</TableCell>
                              <TableCell className="max-w-xs truncate">{bank.address}</TableCell>
                              <TableCell className="max-w-[150px] truncate">{bank.notes || "-"}</TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                  {/* 分頁控制 */}
                  {filteredBanks.length > 0 && (
                    <div className="px-6 pb-6 border-t mt-4">
                      <div className="flex flex-col items-center gap-3 pt-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>
                            顯示第 {startIndexBanks + 1} - {Math.min(endIndexBanks, filteredBanks.length)} 筆，共 {filteredBanks.length} 筆
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handlePreviousPageBanks}
                            disabled={currentPageBanks === 1}
                          >
                            <ChevronLeft className="h-4 w-4 mr-1" />
                            上一頁
                          </Button>
                          <div className="flex items-center gap-2 text-sm">
                            <span>第</span>
                            <span className="font-medium">{currentPageBanks}</span>
                            <span>頁，共</span>
                            <span className="font-medium">{totalPagesBanks}</span>
                            <span>頁</span>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleNextPageBanks}
                            disabled={currentPageBanks === totalPagesBanks}
                          >
                            下一頁
                            <ChevronRight className="h-4 w-4 ml-1" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </TabsContent>

                {/* 分行清單 */}
                <TabsContent value="branches" className="mt-4">
                  <div className="overflow-x-auto border rounded-lg">
                    <Table className="min-w-max">
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[50px]"></TableHead>
                          <TableHead className="w-[120px] whitespace-nowrap">操作</TableHead>
                          <TableHead className="min-w-[150px] whitespace-nowrap">銀行代號</TableHead>
                          <TableHead className="min-w-[100px] whitespace-nowrap">分行代碼</TableHead>
                          <TableHead className="min-w-[120px] whitespace-nowrap">分行名稱</TableHead>
                          <TableHead className="min-w-[120px] whitespace-nowrap">分行電話</TableHead>
                          <TableHead className="min-w-[120px] whitespace-nowrap">成立日期</TableHead>
                          <TableHead className="min-w-[200px] whitespace-nowrap">分行地址</TableHead>
                          <TableHead className="min-w-[150px] whitespace-nowrap">備註</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {paginatedBranches.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={9} className="py-10 text-center text-muted-foreground">
                              沒有符合的資料
                            </TableCell>
                          </TableRow>
                        ) : (
                          paginatedBranches.map((branch) => (
                            <TableRow key={branch.id}>
                              <TableCell>
                                <Checkbox
                                  checked={selectedBranches.includes(branch.id)}
                                  onCheckedChange={(checked) => handleSelectBranch(branch.id, checked as boolean)}
                                />
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setViewBranch(branch)} title="查看">
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditBranch(branch)} title="編輯">
                                    <Pencil className="w-4 h-4" />
                                  </Button>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeleteBranch(branch)} title="刪除">
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </TableCell>
                              <TableCell>{branch.bankCode} {branch.bankName}</TableCell>
                              <TableCell className="font-medium">{branch.code}</TableCell>
                              <TableCell>{branch.name}</TableCell>
                              <TableCell>{branch.phone}</TableCell>
                              <TableCell>{branch.establishmentDate}</TableCell>
                              <TableCell className="max-w-xs truncate">{branch.address}</TableCell>
                              <TableCell className="max-w-[150px] truncate">{branch.notes || '-'}</TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                  {/* 分頁控制 */}
                  {filteredBranchList.length > 0 && (
                    <div className="px-6 pb-6 border-t mt-4">
                      <div className="flex flex-col items-center gap-3 pt-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>
                            顯示第 {startIndexBranches + 1} - {Math.min(endIndexBranches, filteredBranchList.length)} 筆，共 {filteredBranchList.length} 筆
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handlePreviousPageBranches}
                            disabled={currentPageBranches === 1}
                          >
                            <ChevronLeft className="h-4 w-4 mr-1" />
                            上一頁
                          </Button>
                          <div className="flex items-center gap-2 text-sm">
                            <span>第</span>
                            <span className="font-medium">{currentPageBranches}</span>
                            <span>頁，共</span>
                            <span className="font-medium">{totalPagesBranches}</span>
                            <span>頁</span>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleNextPageBranches}
                            disabled={currentPageBranches === totalPagesBranches}
                          >
                            下一頁
                            <ChevronRight className="h-4 w-4 ml-1" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 檢視銀行 Dialog */}
      <Dialog open={!!viewBank} onOpenChange={() => setViewBank(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>檢視銀行</DialogTitle>
            <DialogDescription>
              檢視銀行詳細資訊
            </DialogDescription>
          </DialogHeader>
          {viewBank && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>銀行代碼</Label>
                  <Input value={viewBank.code} disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>銀行名稱</Label>
                  <Input value={viewBank.name} disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>國別</Label>
                  <Input value={viewBank.country} disabled className="bg-muted" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>SWIFT碼</Label>
                  <Input value={viewBank.swiftCode} disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>銀行電話</Label>
                  <Input value={viewBank.phone} disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>成立日期</Label>
                  <Input value={viewBank.establishmentDate} disabled className="bg-muted" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>銀行地址</Label>
                  <Textarea value={viewBank.address} disabled className="bg-muted" rows={2} />
                </div>
                <div className="space-y-2">
                  <Label>備註</Label>
                  <Textarea value={viewBank.notes || '-'} disabled className="bg-muted" rows={2} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>狀態</Label>
                <Input value={viewBank.status} disabled className="bg-muted" />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewBank(null)}>關閉</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 編輯銀行 Dialog */}
      <Dialog open={!!editBank} onOpenChange={() => {
        setEditBank(null);
        setEditBankFormData(null);
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>編輯銀行</DialogTitle>
            <DialogDescription>
              修改銀行資訊，完成後點擊儲存按鈕
            </DialogDescription>
          </DialogHeader>
          {editBank && editBankFormData && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>銀行代碼</Label>
                  <Input 
                    value={editBankFormData.code || ""} 
                    onChange={(e) => setEditBankFormData({ ...editBankFormData, code: e.target.value })}
                    disabled={updatingBank}
                  />
                </div>
                <div className="space-y-2">
                  <Label>銀行名稱</Label>
                  <Input 
                    value={editBankFormData.name || ""} 
                    onChange={(e) => setEditBankFormData({ ...editBankFormData, name: e.target.value })}
                    disabled={updatingBank}
                  />
                </div>
                <div className="space-y-2">
                  <Label>國別</Label>
                  <Input 
                    value={editBankFormData.country || ""} 
                    onChange={(e) => setEditBankFormData({ ...editBankFormData, country: e.target.value })}
                    disabled={updatingBank}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>SWIFT碼</Label>
                  <Input 
                    value={editBankFormData.swiftCode || ""} 
                    onChange={(e) => setEditBankFormData({ ...editBankFormData, swiftCode: e.target.value })}
                    disabled={updatingBank}
                  />
                </div>
                <div className="space-y-2">
                  <Label>銀行電話</Label>
                  <Input 
                    value={editBankFormData.phone || ""} 
                    onChange={(e) => setEditBankFormData({ ...editBankFormData, phone: e.target.value })}
                    disabled={updatingBank}
                  />
                </div>
                <div className="space-y-2">
                  <Label>成立日期</Label>
                  <Input 
                    type="date"
                    value={editBankFormData.establishmentDate || ""} 
                    onChange={(e) => setEditBankFormData({ ...editBankFormData, establishmentDate: e.target.value })}
                    disabled={updatingBank}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>銀行地址</Label>
                  <Textarea 
                    value={editBankFormData.address || ""} 
                    onChange={(e) => setEditBankFormData({ ...editBankFormData, address: e.target.value })}
                    rows={2}
                    disabled={updatingBank}
                  />
                </div>
                <div className="space-y-2">
                  <Label>備註</Label>
                  <Textarea 
                    value={editBankFormData.notes || ""} 
                    onChange={(e) => setEditBankFormData({ ...editBankFormData, notes: e.target.value })}
                    rows={2}
                    disabled={updatingBank}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>狀態</Label>
                <Select 
                  value={editBankFormData.status || "啟用"}
                  onValueChange={(value) => setEditBankFormData({ ...editBankFormData, status: value })}
                  disabled={updatingBank}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="啟用">啟用</SelectItem>
                    <SelectItem value="停用">停用</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setEditBank(null);
                setEditBankFormData(null);
              }}
              disabled={updatingBank}
            >
              取消
            </Button>
            <Button 
              onClick={handleUpdateBank}
              disabled={updatingBank || !editBankFormData}
            >
              {updatingBank ? "儲存中..." : "儲存"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 檢視分行 Dialog */}
      <Dialog open={!!viewBranch} onOpenChange={() => {
        setViewBranch(null);
        setBranchContacts([]);
      }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>檢視分行</DialogTitle>
            <DialogDescription>
              檢視分行詳細資訊
            </DialogDescription>
          </DialogHeader>
          {viewBranch && (
            <div className="space-y-4">
              {/* 基本資訊 */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>銀行代號</Label>
                  <Input value={`${viewBranch.bankCode || ""} ${viewBranch.bankName || ""}`} disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>分行代碼</Label>
                  <Input value={viewBranch.code || ""} disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>分行名稱</Label>
                  <Input value={viewBranch.name || ""} disabled className="bg-muted" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>分行電話</Label>
                  <Input value={viewBranch.phone || ""} disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>成立日期</Label>
                  <Input value={viewBranch.establishmentDate || ""} disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>狀態</Label>
                  <Input value={viewBranch.status || ""} disabled className="bg-muted" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>分行地址</Label>
                <Textarea value={viewBranch.address || ""} disabled className="bg-muted" rows={2} />
              </div>
              <div className="space-y-2">
                <Label>備註</Label>
                <Textarea value={viewBranch.notes || ""} disabled className="bg-muted" rows={2} />
              </div>

              {/* 聯絡人資訊 */}
              <div className="space-y-2 border-t pt-4">
                <Label className="text-base font-semibold">聯絡人資訊</Label>
                {loadingContacts ? (
                  <div className="text-sm text-muted-foreground py-4">載入中...</div>
                ) : branchContacts.length > 0 ? (
                  <div className="space-y-2">
                    {branchContacts.map((contact, index) => (
                      <Card key={contact.id} className="p-3">
                        <div className="grid grid-cols-4 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs text-muted-foreground">優先度</Label>
                            <Input value={contact.priority || ""} disabled className="bg-muted h-8 text-xs" />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs text-muted-foreground">聯絡人</Label>
                            <Input value={contact.name || ""} disabled className="bg-muted h-8 text-xs" />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs text-muted-foreground">聯絡電話</Label>
                            <Input value={contact.phone || ""} disabled className="bg-muted h-8 text-xs" />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs text-muted-foreground">聯絡備註</Label>
                            <Input value={contact.notes || ""} disabled className="bg-muted h-8 text-xs" />
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground py-4">無聯絡人資料</div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setViewBranch(null);
              setBranchContacts([]);
            }}>關閉</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 編輯分行 Dialog */}
      <Dialog open={!!editBranch} onOpenChange={() => {
        setEditBranch(null);
        setEditBranchFormData(null);
        setEditBranchContacts([]);
      }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>編輯分行</DialogTitle>
            <DialogDescription>
              修改分行資訊，完成後點擊儲存按鈕
            </DialogDescription>
          </DialogHeader>
          {editBranch && editBranchFormData && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>銀行代號 *</Label>
                  <Select 
                    value={editBranchFormData.bankCode || ""}
                    onValueChange={(value) => setEditBranchFormData({ ...editBranchFormData, bankCode: value })}
                    disabled={updatingBranch}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {banks.map((bank) => (
                        <SelectItem key={bank.id} value={bank.code}>
                          {bank.code} {bank.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>分行代碼 *</Label>
                  <Input 
                    value={editBranchFormData.code || ""} 
                    onChange={(e) => setEditBranchFormData({ ...editBranchFormData, code: e.target.value })}
                    disabled={updatingBranch}
                  />
                </div>
                <div className="space-y-2">
                  <Label>分行名稱 *</Label>
                  <Input 
                    value={editBranchFormData.name || ""} 
                    onChange={(e) => setEditBranchFormData({ ...editBranchFormData, name: e.target.value })}
                    disabled={updatingBranch}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>分行電話</Label>
                  <Input 
                    value={editBranchFormData.phone || ""} 
                    onChange={(e) => setEditBranchFormData({ ...editBranchFormData, phone: e.target.value })}
                    disabled={updatingBranch}
                  />
                </div>
                <div className="space-y-2">
                  <Label>分行成立日期</Label>
                  <Input 
                    type="date"
                    value={editBranchFormData.establishmentDate || ""} 
                    onChange={(e) => setEditBranchFormData({ ...editBranchFormData, establishmentDate: e.target.value })}
                    disabled={updatingBranch}
                  />
                </div>
                <div className="space-y-2">
                  <Label>狀態</Label>
                  <Select 
                    value={editBranchFormData.status || "啟用"}
                    onValueChange={(value) => setEditBranchFormData({ ...editBranchFormData, status: value })}
                    disabled={updatingBranch}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="啟用">啟用</SelectItem>
                      <SelectItem value="停用">停用</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>分行地址</Label>
                  <Textarea 
                    value={editBranchFormData.address || ""} 
                    onChange={(e) => setEditBranchFormData({ ...editBranchFormData, address: e.target.value })}
                    rows={2}
                    disabled={updatingBranch}
                  />
                </div>
                <div className="space-y-2">
                  <Label>分行備註</Label>
                  <Textarea 
                    value={editBranchFormData.notes || ""} 
                    onChange={(e) => setEditBranchFormData({ ...editBranchFormData, notes: e.target.value })}
                    rows={2}
                    disabled={updatingBranch}
                  />
                </div>
              </div>

              {/* 聯絡人資訊 */}
              <div className="space-y-2 border-t pt-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold">聯絡人資訊</Label>
                  {editBranchContacts.length < 3 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addEditContact}
                      className="flex items-center gap-1 h-7 text-xs"
                      disabled={updatingBranch || loadingEditContacts}
                    >
                      <Plus className="w-3 h-3" />
                      新增聯絡人
                    </Button>
                  )}
                </div>
                {loadingEditContacts ? (
                  <div className="text-sm text-muted-foreground py-4">載入中...</div>
                ) : (
                  <div className="space-y-2">
                    {editBranchContacts.map((contact, index) => (
                      <Card key={index} className="p-3">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium">聯絡人 {index + 1}</span>
                            {editBranchContacts.length > 1 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeEditContact(index)}
                                className="text-destructive hover:text-destructive h-6 w-6 p-0"
                                disabled={updatingBranch}
                              >
                                <X className="w-3 h-3" />
                              </Button>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-4 gap-2">
                            <div className="space-y-1">
                              <Label className="text-xs">優先度</Label>
                              <Input
                                value={contact.priority}
                                onChange={(e) => updateEditContact(index, "priority", e.target.value)}
                                placeholder="1"
                                maxLength={1}
                                className="h-7 text-xs"
                                disabled={updatingBranch}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">聯絡人</Label>
                              <Input
                                value={contact.name}
                                onChange={(e) => updateEditContact(index, "name", e.target.value)}
                                placeholder="請輸入聯絡人姓名"
                                className="h-7 text-xs"
                                disabled={updatingBranch}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">聯絡電話</Label>
                              <Input
                                value={contact.phone}
                                onChange={(e) => updateEditContact(index, "phone", e.target.value)}
                                placeholder="請輸入聯絡電話"
                                className="h-7 text-xs"
                                disabled={updatingBranch}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">聯絡備註</Label>
                              <Input
                                value={contact.notes}
                                onChange={(e) => updateEditContact(index, "notes", e.target.value)}
                                placeholder="請輸入備註資訊"
                                className="h-7 text-xs"
                                disabled={updatingBranch}
                              />
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setEditBranch(null);
                setEditBranchFormData(null);
                setEditBranchContacts([]);
              }}
              disabled={updatingBranch}
            >
              取消
            </Button>
            <Button 
              onClick={handleUpdateBranch}
              disabled={updatingBranch || !editBranchFormData}
            >
              {updatingBranch ? "儲存中..." : "儲存"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 檢視銀行帳戶 Dialog */}
      <Dialog open={!!viewAccount} onOpenChange={() => setViewAccount(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>檢視銀行帳戶</DialogTitle>
            <DialogDescription>
              檢視銀行帳戶詳細資訊
            </DialogDescription>
          </DialogHeader>
          {viewAccount && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label>帳號</Label>
                  <Input value={viewAccount.accountNumber} disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>戶名</Label>
                  <Input value={viewAccount.accountName} disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>帳戶類型</Label>
                  <Input value={getAccountTypeLabel(viewAccount.accountType)} disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>幣別</Label>
                  <Input value={viewAccount.currency} disabled className="bg-muted" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>所屬類型</Label>
                  <Input value={getOwnerTypeLabel(viewAccount.ownerType)} disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>所屬名稱</Label>
                  <Input value={viewAccount.ownerName} disabled className="bg-muted" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>銀行</Label>
                  <Input value={`${viewAccount.bankCode} ${viewAccount.bankName}`} disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>分行</Label>
                  <Input value={`${viewAccount.branchCode || ""} ${viewAccount.branchName || ""}`} disabled className="bg-muted" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>狀態</Label>
                <Input value={viewAccount.status} disabled className="bg-muted" />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewAccount(null)}>關閉</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 編輯銀行帳戶 Dialog */}
      <Dialog open={!!editAccount} onOpenChange={() => {
        setEditAccount(null);
        setEditAccountFormData(null);
      }}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>編輯銀行帳戶</DialogTitle>
            <DialogDescription>
              修改銀行帳戶資訊，完成後點擊儲存按鈕
            </DialogDescription>
          </DialogHeader>
          {editAccount && editAccountFormData && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label>帳號 *</Label>
                  <Input 
                    value={editAccountFormData.accountNumber || ""} 
                    onChange={(e) => setEditAccountFormData({ ...editAccountFormData, accountNumber: e.target.value })}
                    disabled={updatingAccount}
                  />
                </div>
                <div className="space-y-2">
                  <Label>戶名 *</Label>
                  <Input 
                    value={editAccountFormData.accountName || ""} 
                    onChange={(e) => setEditAccountFormData({ ...editAccountFormData, accountName: e.target.value })}
                    disabled={updatingAccount}
                  />
                </div>
                <div className="space-y-2">
                  <Label>帳戶類型 *</Label>
                  <Select 
                    value={editAccountFormData.accountType || ""}
                    onValueChange={(value) => setEditAccountFormData({ ...editAccountFormData, accountType: value })}
                    disabled={updatingAccount}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {accountTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>幣別 *</Label>
                  <Select 
                    value={editAccountFormData.currency || ""}
                    onValueChange={(value) => setEditAccountFormData({ ...editAccountFormData, currency: value })}
                    disabled={updatingAccount}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {currencies.map((currency) => (
                        <SelectItem key={currency.value} value={currency.value}>
                          {currency.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>所屬類型 *</Label>
                <div className="grid grid-cols-3 gap-4">
                  {ownerTypes.map((type) => {
                    const Icon = type.icon;
                    return (
                      <div
                        key={type.value}
                        className={cn(
                          "border-2 rounded-lg p-3 cursor-pointer transition-all",
                          editAccountFormData.ownerType === type.value
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50"
                        )}
                        onClick={() => {
                          if (!updatingAccount) {
                            setEditAccountFormData({ ...editAccountFormData, ownerType: type.value, ownerName: "" });
                            loadEditData(type.value, editAccountFormData.bankCode || "");
                          }
                        }}
                      >
                        <div className="flex flex-col items-center gap-1">
                          <Icon className={cn(
                            "w-6 h-6",
                            editAccountFormData.ownerType === type.value ? "text-primary" : "text-muted-foreground"
                          )} />
                          <span className={cn(
                            "text-sm font-medium",
                            editAccountFormData.ownerType === type.value ? "text-primary" : "text-foreground"
                          )}>
                            {type.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              {editAccountFormData.ownerType && (
                <div className="space-y-2">
                  <Label>
                    {editAccountFormData.ownerType === "company" ? "公司名稱" :
                     editAccountFormData.ownerType === "vendor" ? "廠商名稱" :
                     "客戶名稱"} *
                  </Label>
                  <Popover open={editCompanyOpen} onOpenChange={setEditCompanyOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className={cn(
                          "w-full h-9 justify-between border-2",
                          !editAccountFormData.ownerName && "text-muted-foreground"
                        )}
                        disabled={updatingAccount || loadingEditData || (
                          editAccountFormData.ownerType === "company" && editCompanies.length === 0 ||
                          editAccountFormData.ownerType === "vendor" && editVendors.length === 0 ||
                          editAccountFormData.ownerType === "customer" && editCustomers.length === 0
                        )}
                      >
                        {loadingEditData 
                          ? "載入中..." 
                          : editAccountFormData.ownerName || `請選擇${
                              editAccountFormData.ownerType === "company" ? "公司" :
                              editAccountFormData.ownerType === "vendor" ? "廠商" :
                              "客戶"
                            }`}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[400px] p-0 bg-background z-50">
                      <Command>
                        <CommandInput placeholder="搜尋代號或名稱..." />
                        <CommandList>
                          <CommandEmpty>
                            {loadingEditData 
                              ? "載入中..." 
                              : editAccountFormData.ownerType === "company" && editCompanies.length === 0
                              ? "沒有可用的公司資料"
                              : editAccountFormData.ownerType === "vendor" && editVendors.length === 0
                              ? "沒有可用的廠商資料"
                              : editAccountFormData.ownerType === "customer" && editCustomers.length === 0
                              ? "沒有可用的客戶資料"
                              : "沒有找到結果"}
                          </CommandEmpty>
                          <CommandGroup>
                            {editAccountFormData.ownerType === "company" && editCompanies.map((item) => (
                              <CommandItem
                                key={item.id}
                                value={`${item.companyCode || ""} ${item.companyName}`}
                                onSelect={() => {
                                  setEditAccountFormData({ ...editAccountFormData, ownerName: item.companyName });
                                  setEditCompanyOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    editAccountFormData.ownerName === item.companyName
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                <span>{item.companyCode ? `${item.companyCode} ` : ""}{item.companyName}</span>
                              </CommandItem>
                            ))}
                            {editAccountFormData.ownerType === "vendor" && editVendors.map((item) => (
                              <CommandItem
                                key={item.id}
                                value={`${item.companyCode || ""} ${item.companyName}`}
                                onSelect={() => {
                                  setEditAccountFormData({ ...editAccountFormData, ownerName: item.companyName });
                                  setEditCompanyOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    editAccountFormData.ownerName === item.companyName
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                <span>{item.companyCode ? `${item.companyCode} ` : ""}{item.companyName}</span>
                              </CommandItem>
                            ))}
                            {editAccountFormData.ownerType === "customer" && editCustomers.map((item) => (
                              <CommandItem
                                key={item.id}
                                value={`${item.companyCode || ""} ${item.companyName}`}
                                onSelect={() => {
                                  setEditAccountFormData({ ...editAccountFormData, ownerName: item.companyName });
                                  setEditCompanyOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    editAccountFormData.ownerName === item.companyName
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                <span>{item.companyCode ? `${item.companyCode} ` : ""}{item.companyName}</span>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>銀行 *</Label>
                  <Select 
                    value={editAccountFormData.bankCode || ""}
                    onValueChange={(value) => {
                      setEditAccountFormData({ ...editAccountFormData, bankCode: value, branchCode: "" });
                      loadEditBranches(value);
                    }}
                    disabled={updatingAccount}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {banks.map((bank) => (
                        <SelectItem key={bank.id} value={bank.code}>
                          {bank.code} {bank.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {editAccountFormData.bankCode && (
                  <div className="space-y-2">
                    <Label>分行 *</Label>
                    <Select 
                      value={editAccountFormData.branchCode || ""}
                      onValueChange={(value) => setEditAccountFormData({ ...editAccountFormData, branchCode: value })}
                      disabled={updatingAccount || loadingEditData || editBranches.length === 0}
                    >
                      <SelectTrigger>
                        <SelectValue 
                          placeholder={
                            loadingEditData 
                              ? "載入中..." 
                              : editBranches.length === 0
                              ? "沒有可用的分行"
                              : "請選擇分行"
                          } 
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {editBranches.map((branch) => (
                          <SelectItem key={branch.id} value={branch.code}>
                            {branch.code} {branch.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>手續費金額</Label>
                  <Input 
                    type="number" 
                    placeholder="請輸入手續費金額" 
                    min="0"
                    step="0.01"
                    value={editAccountFormData.feeAmount !== undefined && editAccountFormData.feeAmount !== null ? editAccountFormData.feeAmount.toString() : ""}
                    onChange={(e) => setEditAccountFormData({ 
                      ...editAccountFormData, 
                      feeAmount: e.target.value ? parseFloat(e.target.value) : undefined 
                    })}
                    disabled={updatingAccount}
                  />
                </div>
                <div className="space-y-2">
                  <Label>延遲入帳天數</Label>
                  <Input 
                    type="number" 
                    placeholder="請輸入延遲天數" 
                    min="0"
                    step="1"
                    value={editAccountFormData.delayDays !== undefined && editAccountFormData.delayDays !== null ? editAccountFormData.delayDays.toString() : ""}
                    onChange={(e) => setEditAccountFormData({ 
                      ...editAccountFormData, 
                      delayDays: e.target.value ? parseInt(e.target.value, 10) : undefined 
                    })}
                    disabled={updatingAccount}
                  />
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setEditAccount(null);
                setEditAccountFormData(null);
              }}
              disabled={updatingAccount}
            >
              取消
            </Button>
            <Button 
              onClick={handleUpdateAccount}
              disabled={updatingAccount || !editAccountFormData}
            >
              {updatingAccount ? "儲存中..." : "儲存"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 刪除銀行確認 */}
      <AlertDialog open={!!deleteBank} onOpenChange={() => setDeleteBank(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認刪除銀行</AlertDialogTitle>
            <AlertDialogDescription>
              確定要刪除「{deleteBank?.code} {deleteBank?.name}」嗎？此操作無法復原。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteBank} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">刪除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 刪除分行確認 */}
      <AlertDialog open={!!deleteBranch} onOpenChange={() => setDeleteBranch(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認刪除分行</AlertDialogTitle>
            <AlertDialogDescription>
              確定要刪除「{deleteBranch?.code} {deleteBranch?.name}」嗎？此操作無法復原。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteBranch} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">刪除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 刪除銀行帳戶確認 */}
      <AlertDialog open={!!deleteAccount} onOpenChange={() => setDeleteAccount(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認刪除銀行帳戶</AlertDialogTitle>
            <AlertDialogDescription>
              確定要刪除帳戶「{deleteAccount?.accountNumber}」嗎？此操作無法復原。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteAccount} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">刪除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bank Transactions Dialog */}
      <Dialog open={showTransactions} onOpenChange={setShowTransactions}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              銀行收支明細
              {selectedAccount && (
                <span className="text-base font-normal text-muted-foreground ml-3">
                  {accountList.find(acc => acc.id === selectedAccount)?.bankName} - {accountList.find(acc => acc.id === selectedAccount)?.accountNumber}
                </span>
              )}
            </DialogTitle>
            <DialogDescription>
              檢視銀行帳戶的交易明細記錄
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-3 pb-4 border-b">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("justify-start text-left font-normal bg-white", !dateFrom && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateFrom ? format(dateFrom, "yyyy/MM/dd") : "開始日期"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={dateFrom} onSelect={setDateFrom} initialFocus className="pointer-events-auto" />
                </PopoverContent>
              </Popover>
              <span className="text-muted-foreground">至</span>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("justify-start text-left font-normal bg-white", !dateTo && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateTo ? format(dateTo, "yyyy/MM/dd") : "結束日期"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={dateTo} onSelect={setDateTo} initialFocus className="pointer-events-auto" />
                </PopoverContent>
              </Popover>
              {(dateFrom || dateTo) && (
                <Button variant="ghost" size="sm" onClick={() => { setDateFrom(undefined); setDateTo(undefined); }}>清除</Button>
              )}
              <div className="flex-1" />
              <Button onClick={handleExportToExcel} className="flex items-center gap-2">
                <Download className="w-4 h-4" />
                輸出收支表
              </Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="text-center">日期</TableHead>
                    <TableHead className="text-center">摘要</TableHead>
                    <TableHead className="text-center">對象</TableHead>
                    <TableHead className="text-center">備註</TableHead>
                    <TableHead className="text-center">存入</TableHead>
                    <TableHead className="text-center">支出</TableHead>
                    <TableHead className="text-center">來源</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>{transaction.date}</TableCell>
                      <TableCell>{transaction.summary}</TableCell>
                      <TableCell>{transaction.target}</TableCell>
                      <TableCell>{transaction.location}</TableCell>
                      <TableCell className="text-right">{transaction.deposit > 0 ? transaction.deposit.toLocaleString() : ""}</TableCell>
                      <TableCell className="text-right">{transaction.expense > 0 ? transaction.expense.toLocaleString() : ""}</TableCell>
                      <TableCell>{transaction.status}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow style={{ backgroundColor: '#C4E1FF' }}>
                    <TableCell colSpan={4}>前期結餘： {previousBalance.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-medium">存入合計： {totalDeposit.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-medium">支出合計： {totalExpense.toLocaleString()}</TableCell>
                    <TableCell className="font-semibold">餘額： {balance.toLocaleString()}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button size="sm">第一頁</Button>
              <Button size="sm">上一頁</Button>
              <span className="text-sm text-muted-foreground">第 1 頁 / 共 1 頁</span>
              <Button size="sm">下一頁</Button>
              <Button size="sm">最末頁</Button>
              <Button size="sm">全部</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

/*
檢查修改記錄
日期: 2025-12-24
時間: 添加分頁功能

修改內容:
1. 為三個分頁（帳號、銀行、分行）分別添加分頁狀態管理
2. 根據"每頁多少筆"選項實現分頁邏輯
3. 為每個分頁添加分頁控件（上一頁、下一頁、頁數顯示），並置中顯示
4. 當每頁筆數改變時自動重置到第一頁
5. 當切換分頁時重置到第一頁
6. 顯示當前頁範圍和總筆數資訊

修改位置:
- 導入 ChevronLeft 和 ChevronRight 圖標
- 添加分頁狀態: currentPageAccounts, currentPageBanks, currentPageBranches
- 添加分頁計算邏輯和分頁控制函數
- 修改三個分頁的表格使用分頁後的數據
- 在每個分頁表格下方添加分頁控件 UI
*/
