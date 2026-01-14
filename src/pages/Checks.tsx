import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "react-router-dom";
import { useState, useMemo, useEffect } from "react";
import { format } from "date-fns";
import { checkService, Check as CheckType } from "@/services/checkService";
import { projectService, Project } from "@/services/projectService";
import { accountService, AccountSubject } from "@/services/accountService";
import { phraseService, Phrase } from "@/services/phraseService";
import { cn } from "@/lib/utils";
import { Calendar as CalendarIcon, X, ChevronDown, Eye, Pencil, Trash2, CheckCircle, Plus, ChevronsUpDown, Check as CheckIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from 'xlsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type CheckStatus = "草稿" | "審核中" | "審核通過" | "已列印" | "已退回";
type CashingStatus = "未兌現" | "審核中" | "審核通過" | "已退回" | "已兌現";

interface VoucherEntry {
  id?: string | number;
  accountId?: string;  // 資料庫欄位（儲存用）
  accountCode: string;  // 顯示用
  accountName: string;  // 顯示用
  description: string;
  debit: number | string;
  credit: number | string;
  accountCodeOpen?: boolean; // 用於控制科目選擇 Popover 狀態
  projectId?: string | null;  // 資料庫欄位
  sequence?: number;  // 資料庫欄位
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

interface ReviewInfo {
  accountantApproved: boolean;
  accountantReviewTime?: string;
  supervisorApproved: boolean;
  supervisorReviewTime?: string;
  rejectReason?: string;
}

interface Check {
  id: string;
  checkNumber: string;
  checkType: "開立" | "收受";  // 資料庫欄位
  type?: "開立" | "收受";  // 顯示用（對應 checkType，後端會自動轉換）
  bankAccountId?: string;  // 資料庫欄位（儲存用）
  bankAccount: string;  // 顯示用（從後端 JOIN 取得）
  bankDelayDays?: number; // 銀行延遲入帳天數（從 BankAccounts 取得）
  amount: number;
  issueDate: string;
  dueDate: string;
  payee: string;
  projectId?: string | null;  // 資料庫欄位（儲存用）
  project: string;  // 顯示用（從後端 JOIN 取得）
  status: CheckStatus;
  cashingStatus?: CashingStatus;  // 可選（資料庫可能沒有此欄位）
  isConsignment?: boolean;  // 資料庫欄位
  receiveVoucher?: string;  // 可選（資料庫可能沒有此欄位）
  cashVoucher?: string;  // 可選（資料庫可能沒有此欄位）
  issueEntries?: VoucherEntry[];  // 開立分錄（對應 CheckEntries，entryType = 'Issue'）
  cashEntries?: VoucherEntry[];  // 兌現分錄（對應 CheckEntries，entryType = 'Cash'）
  checkReview?: ReviewInfo; // 支票審核資訊（可選）
  cashingReview?: ReviewInfo; // 兌現審核資訊（可選）
  cashingApprovedDate?: string; // 兌現審核通過日期（可選）
  cashingDate?: string; // 實際兌現日期（可選）
  notes?: string;  // 資料庫欄位
  createdAt?: string;
  updatedAt?: string;
}

const mockChecks: Check[] = [
  {
    id: "1",
    checkNumber: "CH001",
    checkType: "開立",
    type: "開立",
    bankAccount: "台灣銀行 - 123456789",
    bankDelayDays: 3,
    amount: 150000,
    issueDate: "2024-01-15",
    dueDate: "2024-03-15",
    payee: "ABC供應商",
    project: "A專案",
    status: "草稿",
    cashingStatus: "未兌現",
    receiveVoucher: "V001",
    cashVoucher: "",
    issueEntries: [
      { id: 1, accountCode: "2101", accountName: "應付帳款", description: "開立分錄", debit: 150000, credit: 0 },
      { id: 2, accountCode: "2103", accountName: "應付票據", description: "開立分錄", debit: 0, credit: 150000 },
    ],
    cashEntries: [
      { id: 1, accountCode: "2103", accountName: "應付票據", description: "兌現分錄", debit: 150000, credit: 0 },
      { id: 2, accountCode: "1102", accountName: "銀行存款", description: "兌現分錄", debit: 0, credit: 150000 },
    ],
  },
  {
    id: "2",
    checkNumber: "CH002",
    checkType: "開立",
    type: "開立",
    bankAccount: "台灣銀行 - 123456789",
    bankDelayDays: 3,
    amount: 80000,
    issueDate: "2024-01-20",
    dueDate: "2024-03-20",
    payee: "XYZ公司",
    project: "B專案",
    status: "審核中",
    cashingStatus: "未兌現",
    receiveVoucher: "V002",
    cashVoucher: "",
    issueEntries: [
      { id: 1, accountCode: "2101", accountName: "應付帳款", description: "開立分錄", debit: 80000, credit: 0 },
      { id: 2, accountCode: "2103", accountName: "應付票據", description: "開立分錄", debit: 0, credit: 80000 },
    ],
    cashEntries: [
      { id: 1, accountCode: "2103", accountName: "應付票據", description: "兌現分錄", debit: 80000, credit: 0 },
      { id: 2, accountCode: "1102", accountName: "銀行存款", description: "兌現分錄", debit: 0, credit: 80000 },
    ],
    checkReview: {
      accountantApproved: true,
      accountantReviewTime: "2024-01-21T10:30:00",
      supervisorApproved: false,
      supervisorReviewTime: undefined,
    },
  },
  {
    id: "9",
    checkNumber: "CH009",
    checkType: "開立",
    type: "開立",
    bankAccount: "中國信託 - 456789123",
    bankDelayDays: 2,
    amount: 160000,
    issueDate: "2024-01-12",
    dueDate: "2024-03-12",
    payee: "TUV企業",
    project: "H專案",
    status: "已列印",
    cashingStatus: "未兌現",
    receiveVoucher: "V011",
    cashVoucher: "",
    issueEntries: [
      { id: 1, accountCode: "2101", accountName: "應付帳款", description: "開立分錄", debit: 160000, credit: 0 },
      { id: 2, accountCode: "2103", accountName: "應付票據", description: "開立分錄", debit: 0, credit: 160000 },
    ],
    cashEntries: [
      { id: 1, accountCode: "2103", accountName: "應付票據", description: "兌現分錄", debit: 160000, credit: 0 },
      { id: 2, accountCode: "1102", accountName: "銀行存款", description: "兌現分錄", debit: 0, credit: 160000 },
    ],
    checkReview: {
      accountantApproved: true,
      accountantReviewTime: "2024-01-13T09:00:00",
      supervisorApproved: true,
      supervisorReviewTime: "2024-01-13T14:00:00",
    },
  },
  {
    id: "10",
    checkNumber: "CH010",
    checkType: "開立",
    type: "開立",
    bankAccount: "玉山銀行 - 987654321",
    bankDelayDays: 4,
    amount: 220000,
    issueDate: "2024-01-18",
    dueDate: "2024-03-18",
    payee: "WXY供應商",
    project: "I專案",
    status: "已列印",
    cashingStatus: "未兌現",
    receiveVoucher: "V012",
    cashVoucher: "",
    issueEntries: [
      { id: 1, accountCode: "2101", accountName: "應付帳款", description: "開立分錄", debit: 220000, credit: 0 },
      { id: 2, accountCode: "2103", accountName: "應付票據", description: "開立分錄", debit: 0, credit: 220000 },
    ],
    cashEntries: [
      { id: 1, accountCode: "2103", accountName: "應付票據", description: "兌現分錄", debit: 220000, credit: 0 },
      { id: 2, accountCode: "1102", accountName: "銀行存款", description: "兌現分錄", debit: 0, credit: 220000 },
    ],
    checkReview: {
      accountantApproved: true,
      accountantReviewTime: "2024-01-19T10:30:00",
      supervisorApproved: true,
      supervisorReviewTime: "2024-01-19T15:00:00",
    },
  },
  {
    id: "3",
    checkNumber: "CH003",
    checkType: "收受",
    type: "收受",
    bankAccount: "玉山銀行 - 987654321",
    bankDelayDays: 4,
    amount: 200000,
    issueDate: "2023-12-10",
    dueDate: "2024-02-10",
    payee: "DEF客戶",
    project: "C專案",
    status: "審核通過",
    cashingStatus: "已兌現",
    receiveVoucher: "V003",
    cashVoucher: "V010",
    checkReview: {
      accountantApproved: true,
      accountantReviewTime: "2023-12-11T09:00:00",
      supervisorApproved: true,
      supervisorReviewTime: "2023-12-11T14:00:00",
    },
    cashingReview: {
      accountantApproved: true,
      accountantReviewTime: "2024-02-11T09:00:00",
      supervisorApproved: true,
      supervisorReviewTime: "2024-02-11T14:00:00",
    },
    cashingApprovedDate: "2024-02-11",
    cashingDate: "2024-02-15",
  },
  {
    id: "4",
    checkNumber: "CH004",
    checkType: "收受",
    type: "收受",
    bankAccount: "玉山銀行 - 987654321",
    bankDelayDays: 4,
    amount: 95000,
    issueDate: "2024-01-05",
    dueDate: "2024-03-05",
    payee: "GHI企業",
    project: "D專案",
    status: "已退回",
    cashingStatus: "未兌現",
    receiveVoucher: "V004",
    cashVoucher: "",
    checkReview: {
      accountantApproved: true,
      accountantReviewTime: "2024-01-06T10:00:00",
      supervisorApproved: false,
      rejectReason: "支票號碼有誤，請重新確認",
    },
  },
  {
    id: "5",
    checkNumber: "CH005",
    checkType: "開立",
    type: "開立",
    bankAccount: "中國信託 - 456789123",
    bankDelayDays: 2,
    amount: 120000,
    issueDate: "2024-01-10",
    dueDate: "2024-03-10",
    payee: "JKL廠商",
    project: "A專案",
    status: "草稿",
    cashingStatus: "未兌現",
    receiveVoucher: "",
    cashVoucher: "",
  },
  {
    id: "6",
    checkNumber: "CH006",
    checkType: "開立",
    type: "開立",
    bankAccount: "台灣銀行 - 123456789",
    bankDelayDays: 3,
    amount: 180000,
    issueDate: "2024-01-25",
    dueDate: "2024-03-25",
    payee: "MNO公司",
    project: "E專案",
    status: "審核通過",
    cashingStatus: "未兌現",
    receiveVoucher: "V005",
    cashVoucher: "",
    checkReview: {
      accountantApproved: true,
      accountantReviewTime: "2024-01-26T09:30:00",
      supervisorApproved: true,
      supervisorReviewTime: "2024-01-26T15:00:00",
    },
  },
  {
    id: "7",
    checkNumber: "CH007",
    checkType: "收受",
    type: "收受",
    bankAccount: "中國信託 - 456789123",
    bankDelayDays: 2,
    amount: 250000,
    issueDate: "2024-02-01",
    dueDate: "2024-04-01",
    payee: "PQR企業",
    project: "F專案",
    status: "審核中",
    cashingStatus: "未兌現",
    receiveVoucher: "V006",
    cashVoucher: "",
    checkReview: {
      accountantApproved: false,
      supervisorApproved: false,
    },
  },
  {
    id: "8",
    checkNumber: "CH008",
    checkType: "收受",
    type: "收受",
    bankAccount: "玉山銀行 - 987654321",
    bankDelayDays: 4,
    amount: 130000,
    issueDate: "2024-02-05",
    dueDate: "2024-04-05",
    payee: "STU公司",
    project: "G專案",
    status: "已退回",
    cashingStatus: "未兌現",
    receiveVoucher: "V007",
    cashVoucher: "",
    checkReview: {
      accountantApproved: true,
      accountantReviewTime: "2024-02-06T10:00:00",
      supervisorApproved: false,
      rejectReason: "金額與合約不符",
    },
  },
];

const getStatusBadgeVariant = (status: CheckStatus) => {
  switch (status) {
    case "草稿":
      return "secondary";
    case "審核中":
      return "default";
    case "審核通過":
      return "outline";
    case "已列印":
      return "default";
    case "已退回":
      return "destructive";
    default:
      return "secondary";
  }
};

const getCashingStatusBadgeVariant = (status: CashingStatus) => {
  switch (status) {
    case "未兌現":
      return "secondary";
    case "審核中":
      return "default";
    case "審核通過":
      return "outline";
    case "已退回":
      return "destructive";
    case "已兌現":
      return "default";
    default:
      return "secondary";
  }
};

export default function Checks() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchField, setSearchField] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [filters, setFilters] = useState<Array<{ id: number; field: string; value: string }>>([]);
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  });
  const [tempDateRange, setTempDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  });
  const [datePopoverOpen, setDatePopoverOpen] = useState(false);
  const [selectedChecks, setSelectedChecks] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"issued" | "received">("issued");
  
  // 資料載入狀態
  const [checks, setChecks] = useState<Check[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Dialog states
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [reviewType, setReviewType] = useState<"check" | "cashing">("check"); // 審核類型
  const [selectedCheck, setSelectedCheck] = useState<Check | null>(null);
  const [accountantApproved, setAccountantApproved] = useState(false);
  const [supervisorApproved, setSupervisorApproved] = useState(false);
  const [accountantReviewTime, setAccountantReviewTime] = useState("");
  const [supervisorReviewTime, setSupervisorReviewTime] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [accountantName, setAccountantName] = useState("");
  const [supervisorName, setSupervisorName] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [saving, setSaving] = useState(false);
  const [accountSubjectsList, setAccountSubjectsList] = useState<AccountSubject[]>([]);
  
  // 編輯分錄狀態
  const [editIssueEntries, setEditIssueEntries] = useState<VoucherEntry[]>([]);
  const [editCashEntries, setEditCashEntries] = useState<VoucherEntry[]>([]);
  
  // 編輯表單狀態
  const [editAmount, setEditAmount] = useState("");
  const [editIssueDate, setEditIssueDate] = useState("");
  const [editDueDate, setEditDueDate] = useState("");
  const [editPayee, setEditPayee] = useState("");
  const [editProject, setEditProject] = useState("");
  const [editBankAccountId, setEditBankAccountId] = useState("");
  const [editing, setEditing] = useState(false);

  // 片語相關狀態
  const [phrasesList, setPhrasesList] = useState<Phrase[]>([]);
  const [addPhraseDialogOpen, setAddPhraseDialogOpen] = useState(false);
  const [currentEntryId, setCurrentEntryId] = useState<string | number | null>(null);
  const [isCashEntry, setIsCashEntry] = useState(false); // 標記是否為兌現分錄
  const [currentEntries, setCurrentEntries] = useState<VoucherEntry[]>([]);
  const [setCurrentEntriesFn, setSetCurrentEntriesFn] = useState<React.Dispatch<React.SetStateAction<VoucherEntry[]>> | null>(null);
  const [newPhraseCode, setNewPhraseCode] = useState("");
  const [newPhraseContent, setNewPhraseContent] = useState("");
  const [newPhraseAccount, setNewPhraseAccount] = useState("general");

  // 新增科目對話框狀態
  const [addAccountDialogOpen, setAddAccountDialogOpen] = useState(false);
  const [currentAccountEntryId, setCurrentAccountEntryId] = useState<string | number | null>(null);
  const [isCashEntryForAccount, setIsCashEntryForAccount] = useState(false);
  const [currentAccountEntries, setCurrentAccountEntries] = useState<VoucherEntry[]>([]);
  const [setCurrentAccountEntriesFn, setSetCurrentAccountEntriesFn] = useState<React.Dispatch<React.SetStateAction<VoucherEntry[]>> | null>(null);
  const [newAccountCode, setNewAccountCode] = useState("");
  const [newAccountName, setNewAccountName] = useState("");

  // 載入資料
  useEffect(() => {
    loadChecks();
    loadProjects();
    loadAccountSubjects();
    loadPhrases();
  }, []);

  const loadPhrases = async () => {
    try {
      const response = await phraseService.getPhrases();
      if (response.success && response.data) {
        setPhrasesList(response.data);
      }
    } catch (error) {
      console.error("載入片語列表失敗:", error);
    }
  };

  const loadProjects = async () => {
    try {
      const response = await projectService.getProjects();
      if (response.success && response.data) {
        setProjects(response.data);
      }
    } catch (error) {
      console.error("載入專案資料失敗:", error);
    }
  };

  const loadAccountSubjects = async () => {
    try {
      const response = await accountService.getAccountSubjects();
      if (response.success && response.data) {
        // 將樹狀結構轉換為平鋪列表（遞迴展開）
        const flattenAccounts = (accounts: any[]): AccountSubject[] => {
          const result: AccountSubject[] = [];
          accounts.forEach(account => {
            if (account.id && (account.code || account.fullcode)) {
              result.push(account);
            }
            if (account.children && account.children.length > 0) {
              result.push(...flattenAccounts(account.children));
            }
          });
          return result;
        };
        setAccountSubjectsList(flattenAccounts(response.data));
      }
    } catch (error) {
      console.error("載入會計科目資料失敗:", error);
    }
  };

  const loadChecks = async () => {
    try {
      setLoading(true);
      const response = await checkService.getChecks();
      if (response.success && response.data) {
        // 轉換資料格式，確保 type 欄位正確
        const convertedChecks: Check[] = response.data.map((check: CheckType) => {
          // 解析 notes 中的審核資訊
          let checkReview, cashingReview;
          let cashingStatus: CashingStatus | undefined;
          let receiveVoucher: string | undefined;
          let cashVoucher: string | undefined;
          try {
            if (check.notes) {
              const notesData = JSON.parse(check.notes);
              checkReview = notesData.checkReview;
              cashingReview = notesData.cashingReview;
              cashingStatus = notesData.cashingStatus;
              receiveVoucher = notesData.receiveVoucher;
              cashVoucher = notesData.cashVoucher;
            }
          } catch (e) {
            // 如果 notes 不是 JSON，則忽略
          }
          
          return {
            ...check,
            checkType: check.checkType, // 確保 checkType 欄位存在
            type: check.type || check.checkType, // 確保 type 欄位存在
            bankAccount: check.bankAccount || '', // 確保 bankAccount 欄位存在
            project: check.project || '', // 確保 project 欄位存在
            status: check.status as CheckStatus, // 確保 status 類型正確
            cashingStatus: cashingStatus || '未兌現', // 預設值
            receiveVoucher: receiveVoucher || '', // 預設值
            cashVoucher: cashVoucher || '', // 預設值
            checkReview, // 從 notes 解析的審核資訊
            cashingReview, // 從 notes 解析的兌現審核資訊
            // 轉換分錄格式
            issueEntries: check.issueEntries?.map(entry => ({
              id: entry.id || 0,
              accountId: entry.accountId,
              accountCode: entry.accountCode || '',
              accountName: entry.accountName || '',
              description: entry.description || '',
              debit: entry.debit,
              credit: entry.credit,
              projectId: entry.projectId,
              sequence: entry.sequence
            })) || [],
            cashEntries: check.cashEntries?.map(entry => ({
              id: entry.id || 0,
              accountId: entry.accountId,
              accountCode: entry.accountCode || '',
              accountName: entry.accountName || '',
              description: entry.description || '',
              debit: entry.debit,
              credit: entry.credit,
              projectId: entry.projectId,
              sequence: entry.sequence
            })) || []
          };
        });
        setChecks(convertedChecks);
      } else {
        toast({
          title: "載入失敗",
          description: response.message || "無法載入支票資料",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("載入支票資料失敗:", error);
      toast({
        title: "載入失敗",
        description: "無法載入支票資料，請稍後再試",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 編輯分錄處理函數
  // 科目選擇相關函數
  const handleEditAccountCodeChange = (entries: VoucherEntry[], setEntries: React.Dispatch<React.SetStateAction<VoucherEntry[]>>, id: string | number, accountCode: string) => {
    // 使用 fullcode 或 code 查找科目
    const selectedAccount = accountSubjectsList.find(acc => acc.fullcode === accountCode || acc.code === accountCode);
    setEntries(
      entries.map((entry) =>
        entry.id === id 
          ? { 
              ...entry, 
              accountCode: selectedAccount?.fullcode || selectedAccount?.code || accountCode, // 優先使用 fullcode
              accountName: selectedAccount?.name || "", 
              accountId: selectedAccount?.id || entry.accountId || "",
              accountCodeOpen: false // 確保是 boolean
            } 
          : entry
      )
    );
  };

  const toggleEditAccountCodePopover = (entries: VoucherEntry[], setEntries: React.Dispatch<React.SetStateAction<VoucherEntry[]>>, id: string | number, isOpen: boolean) => {
    setEntries(
      entries.map((entry) =>
        entry.id === id 
          ? { ...entry, accountCodeOpen: isOpen ?? false } // 確保始終是 boolean
          : { ...entry, accountCodeOpen: entry.accountCodeOpen ?? false } // 確保其他項目的狀態也是 boolean
      )
    );
  };

  const handleEditEntryChange = (entries: VoucherEntry[], setEntries: React.Dispatch<React.SetStateAction<VoucherEntry[]>>, id: string | number, field: keyof VoucherEntry, value: string | boolean) => {
    setEntries(
      entries.map((entry) => {
        if (entry.id === id) {
          if (field === "accountCode") {
            // 先從 accountSubjectsList 查找（完整列表，有 id）
            let account = accountSubjectsList.find((acc) => acc.code === value || acc.fullcode === value);
            // 如果找不到，再從硬編碼的 accountSubjects 查找（僅用於顯示）
            if (!account) {
              const hardcodedAccount = accountSubjects.find((acc) => acc.code === value);
              if (hardcodedAccount) {
                // 如果硬編碼列表中有，但 accountSubjectsList 中沒有，保留原有的 accountId
                return {
                  ...entry,
                  accountCode: value as string,
                  accountName: hardcodedAccount.name || "",
                  // 保留原有的 accountId（如果存在）
                };
              }
            }
            return {
              ...entry,
              accountCode: value as string,
              accountName: account?.name || "",
              accountId: account?.id || entry.accountId || "", // 優先使用找到的 account.id
            };
          }
          if (field === "debit" || field === "credit") {
            return { ...entry, [field]: value };
          }
          return { ...entry, [field]: value };
        }
        return entry;
      })
    );
  };

  // 片語選擇相關函數
  const toggleDescriptionPopover = (entries: VoucherEntry[], setEntries: React.Dispatch<React.SetStateAction<VoucherEntry[]>>, id: string | number, isOpen: boolean) => {
    setEntries(
      entries.map((entry) =>
        entry.id === id 
          ? { ...entry, descriptionOpen: isOpen ?? false }
          : { ...entry, descriptionOpen: entry.descriptionOpen ?? false }
      )
    );
  };

  const handlePhraseSelect = (entries: VoucherEntry[], setEntries: React.Dispatch<React.SetStateAction<VoucherEntry[]>>, id: string | number, phrase: Phrase) => {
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
      toast({
        title: "請填寫完整資訊",
        description: "科目代號和名稱不能為空",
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
    } as AccountSubject;

    setAccountSubjectsList([...accountSubjectsList, newAccount]);
    
    // 更新当前分录的科目
    if (currentAccountEntryId !== null && setCurrentAccountEntriesFn) {
      handleEditAccountCodeChange(currentAccountEntries, setCurrentAccountEntriesFn, currentAccountEntryId, newAccountCode);
    }

    toast({
      title: "新增成功",
      description: `科目「${newAccountCode} - ${newAccountName}」已新增（臨時）`,
    });

    setNewAccountCode("");
    setNewAccountName("");
    setCurrentAccountEntryId(null);
    setIsCashEntryForAccount(false);
    setCurrentAccountEntries([]);
    setSetCurrentAccountEntriesFn(null);
    setAddAccountDialogOpen(false);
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
        if (currentEntryId !== null && setCurrentEntriesFn) {
          // 使用動態方式更新分錄列表
          setCurrentEntriesFn((prevEntries) =>
            prevEntries.map((entry) =>
              entry.id === currentEntryId 
                ? { ...entry, description: newPhrase.content, descriptionOpen: false } 
                : entry
            )
          );
        }

        toast({
          title: "新增成功",
          description: `片語「${newPhraseContent}」已新增`,
        });

        // 重置表單
        setNewPhraseCode("");
        setNewPhraseContent("");
        setNewPhraseAccount("general"); // 重置為通用片語
        setCurrentEntryId(null);
        setIsCashEntry(false);
        setCurrentEntries([]);
        setSetCurrentEntriesFn(null);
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

  const handleAddEditEntry = (entries: VoucherEntry[], setEntries: React.Dispatch<React.SetStateAction<VoucherEntry[]>>) => {
    const maxId = entries.length > 0 ? Math.max(...entries.map(e => typeof e.id === 'number' ? e.id : 0)) : 0;
    const newEntry: VoucherEntry = {
      id: maxId + 1,
      accountCode: "",
      accountName: "",
      description: "",
      debit: "",
      credit: "",
      descriptionOpen: false,
    };
    setEntries([...entries, newEntry]);
  };

  const handleDeleteEditEntry = (entries: VoucherEntry[], setEntries: React.Dispatch<React.SetStateAction<VoucherEntry[]>>, id: string | number) => {
    setEntries(entries.filter((entry) => entry.id !== id));
  };

  const getEntryNumericValue = (value: number | string): number => {
    if (typeof value === 'number') return value;
    return parseFloat(value) || 0;
  };

  const calculateTotals = (entries: VoucherEntry[] | null | undefined) => {
    if (!entries || !Array.isArray(entries)) {
      return { totalDebit: 0, totalCredit: 0, difference: 0 };
    }
    const totalDebit = entries.reduce((sum, entry) => sum + getEntryNumericValue(entry.debit), 0);
    const totalCredit = entries.reduce((sum, entry) => sum + getEntryNumericValue(entry.credit), 0);
    const difference = totalDebit - totalCredit;
    return { totalDebit, totalCredit, difference };
  };

  // 當打開編輯對話框時初始化分錄和表單
  const initializeEditEntries = (check: Check) => {
    // 初始化分錄
    if (check.issueEntries && Array.isArray(check.issueEntries) && check.issueEntries.length > 0) {
      setEditIssueEntries(check.issueEntries.map((e, idx) => ({
        ...e,
        id: e.id || idx + 1,
        debit: e.debit,
        credit: e.credit,
        accountCodeOpen: false,
        descriptionOpen: false,
      })));
    } else {
      setEditIssueEntries([]);
    }
    if (check.cashEntries && Array.isArray(check.cashEntries) && check.cashEntries.length > 0) {
      setEditCashEntries(check.cashEntries.map((e, idx) => ({
        ...e,
        id: e.id || idx + 1,
        debit: e.debit,
        credit: e.credit,
        accountCodeOpen: false,
        descriptionOpen: false,
      })));
    } else {
      setEditCashEntries([]);
    }
    
    // 初始化表單欄位
    setEditAmount(check.amount.toString());
    // 確保日期格式為 YYYY-MM-DD（HTML date input 需要的格式）
    const formatDateForInput = (dateStr: string) => {
      if (!dateStr) return "";
      // 如果已經是 YYYY-MM-DD 格式，直接返回
      if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
        return dateStr;
      }
      // 嘗試解析其他格式
      const date = new Date(dateStr);
      if (!isNaN(date.getTime())) {
        return date.toISOString().split('T')[0];
      }
      return dateStr;
    };
    setEditIssueDate(formatDateForInput(check.issueDate));
    setEditDueDate(formatDateForInput(check.dueDate));
    setEditPayee(check.payee);
    setEditProject(check.project || "");
    setEditBankAccountId(check.bankAccountId || "");
  };

  const filterAndSortChecks = (checkType: "開立" | "收受") => {
    let filtered = checks.filter(check => (check.type || check.checkType) === checkType);

    // 搜尋過濾
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((check) => {
        if (!searchField || searchField === "all") {
          return (
            check.checkNumber.toLowerCase().includes(query) ||
            check.bankAccount.toLowerCase().includes(query) ||
            check.payee.toLowerCase().includes(query) ||
            check.status.toLowerCase().includes(query)
          );
        } else if (searchField === "checkNumber") {
          return check.checkNumber.toLowerCase().includes(query);
        } else if (searchField === "bankAccount") {
          return check.bankAccount.toLowerCase().includes(query);
        } else if (searchField === "payee") {
          return check.payee.toLowerCase().includes(query);
        } else if (searchField === "status") {
          return check.status.toLowerCase().includes(query);
        }
        return true;
      });
    }

    // 額外篩選條件過濾
    filters.forEach(filter => {
      if (filter.value) {
        const query = filter.value.toLowerCase();
        filtered = filtered.filter((check) => {
          if (filter.field === "checkNumber") {
            return check.checkNumber.toLowerCase().includes(query);
          } else if (filter.field === "bankAccount") {
            return check.bankAccount.toLowerCase().includes(query);
          } else if (filter.field === "payee") {
            return check.payee.toLowerCase().includes(query);
          } else if (filter.field === "status") {
            return check.status.toLowerCase().includes(query);
          }
          return true;
        });
      }
    });

    // 狀態過濾
    if (statusFilter && statusFilter !== "all") {
      filtered = filtered.filter((check) => check.status === statusFilter);
    }

    // 日期區間過濾
    if (dateRange.from || dateRange.to) {
      filtered = filtered.filter((check) => {
        const checkDate = new Date(check.issueDate);
        checkDate.setHours(0, 0, 0, 0);
        
        if (dateRange.from && dateRange.to) {
          const fromDate = new Date(dateRange.from);
          fromDate.setHours(0, 0, 0, 0);
          const toDate = new Date(dateRange.to);
          toDate.setHours(0, 0, 0, 0);
          return checkDate >= fromDate && checkDate <= toDate;
        } else if (dateRange.from) {
          const fromDate = new Date(dateRange.from);
          fromDate.setHours(0, 0, 0, 0);
          return checkDate >= fromDate;
        } else if (dateRange.to) {
          const toDate = new Date(dateRange.to);
          toDate.setHours(0, 0, 0, 0);
          return checkDate <= toDate;
        }
        return true;
      });
    }

    // 排序
    if (sortBy) {
      filtered.sort((a, b) => {
        switch (sortBy) {
          case "issueDate-desc":
            return new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime();
          case "issueDate-asc":
            return new Date(a.issueDate).getTime() - new Date(b.issueDate).getTime();
          case "dueDate-desc":
            return new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime();
          case "dueDate-asc":
            return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
          case "amount-desc":
            return b.amount - a.amount;
          case "amount-asc":
            return a.amount - b.amount;
          default:
            return 0;
        }
      });
    }

    return filtered;
  };

  const issuedChecks = useMemo(() => filterAndSortChecks("開立"), [checks, searchQuery, searchField, statusFilter, sortBy, dateRange, filters]);
  const receivedChecks = useMemo(() => filterAndSortChecks("收受"), [checks, searchQuery, searchField, statusFilter, sortBy, dateRange, filters]);

  const handleSelectAll = (checked: boolean, checks: Check[]) => {
    if (checked) {
      setSelectedChecks(checks.map((c) => c.id));
    } else {
      setSelectedChecks([]);
    }
  };

  const handleSelectCheck = (checkId: string, checked: boolean) => {
    if (checked) {
      setSelectedChecks([...selectedChecks, checkId]);
    } else {
      setSelectedChecks(selectedChecks.filter((id) => id !== checkId));
    }
  };

  const handleBatchExport = () => {
    if (selectedChecks.length === 0) {
      toast({
        title: "請選擇支票",
        description: "請至少選擇一個支票進行匯出",
        variant: "destructive",
      });
      return;
    }

    const selectedData = checks.filter((c) => selectedChecks.includes(c.id));
    const exportData = selectedData.map((c) => ({
      支票號碼: c.checkNumber,
      類型: c.type,
      銀行帳戶: c.bankAccount,
      金額: c.amount,
      開票日期: c.issueDate,
      到期日: c.dueDate,
      受款人: c.payee,
      狀態: c.status,
      收受傳票: c.receiveVoucher || "-",
      兌現傳票: c.cashVoucher || "-",
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "支票");
    XLSX.writeFile(wb, `支票匯出_${new Date().toLocaleDateString()}.xlsx`);

    toast({
      title: "匯出成功",
      description: `已匯出 ${selectedChecks.length} 個支票`,
    });
  };

  const handleBatchOperation = (operation: string) => {
    if (selectedChecks.length === 0) {
      toast({
        title: "請選擇支票",
        description: "請至少選擇一個支票進行操作",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "批次作業完成",
      description: `已對 ${selectedChecks.length} 個支票執行${operation}`,
    });
  };

  const handleBatchCash = () => {
    if (selectedChecks.length === 0) {
      toast({
        title: "請選擇支票",
        description: "請至少選擇一個支票進行兌現",
        variant: "destructive",
      });
      return;
    }
    
    const checksToProcess = checks.filter(check => 
      selectedChecks.includes(check.id) && check.status === "審核通過"
    );
    
    if (checksToProcess.length === 0) {
      toast({
        title: "沒有可兌現的支票",
        description: "所選支票中沒有已審核通過的支票可以兌現",
        variant: "destructive",
      });
      return;
    }
    
    if (checksToProcess.length !== selectedChecks.length) {
      toast({
        title: "部分支票已兌現",
        description: `已選擇 ${selectedChecks.length} 張支票，但只有 ${checksToProcess.length} 張已審核通過可兌現`,
      });
    } else {
      toast({
        title: "批次兌現成功",
        description: `共處理 ${checksToProcess.length} 張支票`,
      });
    }
    
    setSelectedChecks([]);
  };

  const handleView = (check: Check) => {
    setSelectedCheck(check);
    setViewDialogOpen(true);
  };

  const handleReview = (check: Check, type: "check" | "cashing" = "check") => {
    setSelectedCheck(check);
    setReviewType(type);
    
    // 根據審核類型載入已有的審核資訊
    const reviewInfo = type === "check" ? check.checkReview : check.cashingReview;
    setAccountantApproved(reviewInfo?.accountantApproved || false);
    setSupervisorApproved(reviewInfo?.supervisorApproved || false);
    setAccountantReviewTime(reviewInfo?.accountantReviewTime || "");
    setSupervisorReviewTime(reviewInfo?.supervisorReviewTime || "");
    setRejectReason(reviewInfo?.rejectReason || "");
    
    // 從專案資訊中獲取審核人姓名
    if (check.projectId) {
      const project = projects.find(p => p.id === check.projectId);
      if (project) {
        setAccountantName(project.accountingManager || "");
        setSupervisorName(project.accountingSupervisor || project.projectManager || "");
      } else {
        setAccountantName("");
        setSupervisorName("");
      }
    } else {
      setAccountantName("");
      setSupervisorName("");
    }
    
    setReviewDialogOpen(true);
  };

  const handleEdit = (check: Check) => {
    // 只有草稿和已退回狀態可以編輯
    if (check.status !== "草稿" && check.status !== "已退回") {
      toast({
        title: "無法編輯",
        description: "只有草稿或已退回的支票可以編輯",
        variant: "destructive",
      });
      return;
    }
    setSelectedCheck(check);
    initializeEditEntries(check);
    setEditDialogOpen(true);
  };

  const handleDelete = (check: Check) => {
    setSelectedCheck(check);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedCheck) return;

    try {
      const response = await checkService.deleteCheck(selectedCheck.id);
      
      if (response.success) {
        toast({
          title: "刪除成功",
          description: `支票 ${selectedCheck.checkNumber} 已刪除`,
        });
        setDeleteDialogOpen(false);
        setSelectedCheck(null);
        // 重新載入支票列表
        loadChecks();
      } else {
        toast({
          title: "刪除失敗",
          description: response.message || "無法刪除支票",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("刪除支票失敗:", error);
      toast({
        title: "刪除失敗",
        description: error.message || "無法刪除支票，請稍後再試",
        variant: "destructive",
      });
    }
  };

  const handleAccountantApprove = () => {
    if (!accountantApproved) {
      setAccountantApproved(true);
      setAccountantReviewTime(new Date().toISOString().slice(0, 16));
      toast({
        title: "審核成功",
        description: "會計人員已審核",
      });
    }
  };

  const handleSupervisorApprove = () => {
    if (!supervisorApproved) {
      setSupervisorApproved(true);
      setSupervisorReviewTime(new Date().toISOString().slice(0, 16));
      toast({
        title: "審核成功",
        description: "主管人員已審核",
      });
    }
  };

  const handleSaveReview = async () => {
    if (!selectedCheck) return;
    
    try {
      setSaving(true);
      
      // 構建審核資訊 JSON
      const reviewInfo = {
        accountantApproved,
        supervisorApproved,
        accountantReviewTime: accountantApproved ? accountantReviewTime : null,
        supervisorReviewTime: supervisorApproved ? supervisorReviewTime : null,
        accountantName: accountantApproved ? accountantName : null,
        supervisorName: supervisorApproved ? supervisorName : null,
        rejectReason: rejectReason || null,
        reviewType
      };
      
      // 解析現有的 notes（如果存在）
      let existingNotes = {};
      try {
        if (selectedCheck.notes) {
          existingNotes = JSON.parse(selectedCheck.notes);
        }
      } catch (e) {
        // 如果 notes 不是 JSON，則保留原始值
        existingNotes = { original: selectedCheck.notes };
      }
      
      // 合併審核資訊
      const updatedNotes = {
        ...existingNotes,
        [reviewType === "check" ? "checkReview" : "cashingReview"]: reviewInfo
      };
      
      // 決定狀態更新
      let newStatus = selectedCheck.status;
      if (accountantApproved && supervisorApproved) {
        // 雙重審核通過
        if (reviewType === "check") {
          newStatus = "審核通過";
        }
        // 如果是兌現審核，狀態保持不變或根據業務邏輯更新
      }
      
      // 調用 API 更新支票
      const response = await checkService.updateCheck(selectedCheck.id, {
        status: newStatus,
        notes: JSON.stringify(updatedNotes)
      });
      
      if (response.success) {
        if (accountantApproved && supervisorApproved) {
          toast({
            title: "審核通過",
            description: `支票 ${selectedCheck.checkNumber} 審核通過`,
          });
        } else {
          toast({
            title: "審核資訊已儲存",
            description: "審核資訊已更新",
          });
        }
        setReviewDialogOpen(false);
        setRejectReason("");
        // 重新載入支票列表
        loadChecks();
      } else {
        toast({
          title: "儲存失敗",
          description: response.message || "無法儲存審核資訊",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("儲存審核資訊失敗:", error);
      toast({
        title: "儲存失敗",
        description: error.message || "無法儲存審核資訊，請稍後再試",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      toast({
        title: "請輸入退回原因",
        description: "退回原因不能為空",
        variant: "destructive",
      });
      return;
    }
    
    if (!selectedCheck) return;
    
    try {
      setSaving(true);
      
      // 構建審核資訊 JSON（包含退回原因）
      const reviewInfo = {
        accountantApproved: false,
        supervisorApproved: false,
        accountantReviewTime: null,
        supervisorReviewTime: null,
        accountantName: null,
        supervisorName: null,
        rejectReason: rejectReason,
        reviewType,
        rejectedAt: new Date().toISOString()
      };
      
      // 解析現有的 notes（如果存在）
      let existingNotes = {};
      try {
        if (selectedCheck.notes) {
          existingNotes = JSON.parse(selectedCheck.notes);
        }
      } catch (e) {
        // 如果 notes 不是 JSON，則保留原始值
        existingNotes = { original: selectedCheck.notes };
      }
      
      // 合併審核資訊
      const updatedNotes = {
        ...existingNotes,
        [reviewType === "check" ? "checkReview" : "cashingReview"]: reviewInfo
      };
      
      // 更新狀態為已退回
      const newStatus = reviewType === "check" ? "已退回" : selectedCheck.status;
      
      // 調用 API 更新支票
      const response = await checkService.updateCheck(selectedCheck.id, {
        status: newStatus,
        notes: JSON.stringify(updatedNotes)
      });
      
      if (response.success) {
        if (reviewType === "check") {
          toast({
            title: "已退回",
            description: `支票 ${selectedCheck.checkNumber} 已退回，可重新編輯`,
          });
        } else {
          toast({
            title: "兌現已退回",
            description: `支票 ${selectedCheck.checkNumber} 兌現資料已退回`,
          });
        }
        setReviewDialogOpen(false);
        setRejectReason("");
        // 重新載入支票列表
        loadChecks();
      } else {
        toast({
          title: "退回失敗",
          description: response.message || "無法退回支票",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("退回支票失敗:", error);
      toast({
        title: "退回失敗",
        description: error.message || "無法退回支票，請稍後再試",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };
  
  const handleBatchPrint = () => {
    if (selectedChecks.length === 0) {
      toast({
        title: "請選擇支票",
        description: "請至少選擇一個支票進行列印",
        variant: "destructive",
      });
      return;
    }
    
    const checksToPrint = checks.filter(check => 
      selectedChecks.includes(check.id) && 
      check.status === "審核通過" && 
      (check.type || check.checkType) === "開立"
    );
    
    if (checksToPrint.length === 0) {
      toast({
        title: "沒有可列印的支票",
        description: "只有已審核通過的開立支票可以列印",
        variant: "destructive",
      });
      return;
    }
    
    // 在實際應用中，這裡應該：
    // 1. 調用列印功能
    // 2. 將支票狀態更新為「已列印」
    toast({
      title: "批次列印成功",
      description: `已列印 ${checksToPrint.length} 張支票，狀態已更新為「已列印」`,
    });
    
    setSelectedChecks([]);
  };
  
  const handleConfirmEdit = async () => {
    if (!selectedCheck) return;
    
    try {
      setEditing(true);
      
      // 驗證必填欄位
      if (!editAmount || !editIssueDate || !editDueDate || !editPayee) {
        toast({
          title: "請填寫所有必填欄位",
          description: "金額、開票日期、到期日和受款人/付款人為必填",
          variant: "destructive",
        });
        return;
      }
      
      // 驗證借貸平衡
      const issueTotals = calculateTotals(editIssueEntries);
      if (issueTotals.difference !== 0) {
        toast({
          title: "開立分錄借貸不平衡",
          description: `差額：${issueTotals.difference.toLocaleString()}`,
          variant: "destructive",
        });
        return;
      }
      
      const cashTotals = calculateTotals(editCashEntries);
      if (cashTotals.difference !== 0) {
        toast({
          title: "兌現分錄借貸不平衡",
          description: `差額：${cashTotals.difference.toLocaleString()}`,
          variant: "destructive",
        });
        return;
      }
      
      // 轉換分錄格式
      const convertEntry = (entry: VoucherEntry, entryType: "Issue" | "Cash") => {
        // 優先使用 entry.accountId（如果存在且有效）
        let accountId = entry.accountId;
        
        // 如果 accountId 不存在，嘗試從 accountCode 查找
        if (!accountId || accountId.trim() === '') {
          if (!entry.accountCode || entry.accountCode.trim() === '') {
            throw new Error(`分錄缺少會計科目代號。請選擇科目。`);
          }
          
          // 從 accountSubjectsList 查找對應的 accountId
          const account = accountSubjectsList.find(
            acc => acc.code === entry.accountCode || acc.fullcode === entry.accountCode
          );
          
          if (account && account.id) {
            accountId = account.id;
          } else {
            throw new Error(`找不到會計科目 ID。科目代號：${entry.accountCode}。請重新選擇科目。`);
          }
        }
        
        return {
          accountId: accountId,
          description: entry.description || "",
          debit: getEntryNumericValue(entry.debit),
          credit: getEntryNumericValue(entry.credit),
          projectId: entry.projectId || null,
          sequence: entry.sequence || 0
        };
      };
      
      const issueEntries = (editIssueEntries || []).map((entry, idx) => ({
        ...convertEntry(entry, "Issue"),
        sequence: idx + 1
      }));
      
      const cashEntries = (editCashEntries || []).map((entry, idx) => ({
        ...convertEntry(entry, "Cash"),
        sequence: idx + 1
      }));
      
      // 構建更新資料
      const updateData: any = {
        amount: parseFloat(editAmount),
        issueDate: editIssueDate,
        dueDate: editDueDate,
        payee: editPayee,
        issueEntries,
        cashEntries
      };
      
      if (editBankAccountId) {
        updateData.bankAccountId = editBankAccountId;
      }
      
      // 如果狀態是草稿或已退回，提交後改為審核中
      if (selectedCheck.status === "草稿" || selectedCheck.status === "已退回") {
        updateData.status = "審核中";
      }
      
      // 調用 API 更新支票
      const response = await checkService.updateCheck(selectedCheck.id, updateData);
      
      if (response.success) {
        toast({
          title: "提交審核",
          description: `支票 ${selectedCheck.checkNumber} 已提交審核`,
        });
        setEditDialogOpen(false);
        setSelectedCheck(null);
        // 重新載入支票列表
        loadChecks();
      } else {
        toast({
          title: "更新失敗",
          description: response.message || "無法更新支票",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("更新支票失敗:", error);
      toast({
        title: "更新失敗",
        description: error.message || "無法更新支票，請稍後再試",
        variant: "destructive",
      });
    } finally {
      setEditing(false);
    }
  };
  
  const handleSaveDraft = async () => {
    if (!selectedCheck) return;
    
    try {
      setEditing(true);
      
      // 驗證必填欄位
      if (!editAmount || !editIssueDate || !editDueDate || !editPayee) {
        toast({
          title: "請填寫所有必填欄位",
          description: "金額、開票日期、到期日和受款人/付款人為必填",
          variant: "destructive",
        });
        return;
      }
      
      // 轉換分錄格式
      const convertEntry = (entry: VoucherEntry, entryType: "Issue" | "Cash") => {
        // 優先使用 entry.accountId（如果存在且有效）
        let accountId = entry.accountId;
        
        // 如果 accountId 不存在，嘗試從 accountCode 查找
        if (!accountId || accountId.trim() === '') {
          if (!entry.accountCode || entry.accountCode.trim() === '') {
            throw new Error(`分錄缺少會計科目代號。請選擇科目。`);
          }
          
          // 從 accountSubjectsList 查找對應的 accountId
          const account = accountSubjectsList.find(
            acc => acc.code === entry.accountCode || acc.fullcode === entry.accountCode
          );
          
          if (account && account.id) {
            accountId = account.id;
          } else {
            throw new Error(`找不到會計科目 ID。科目代號：${entry.accountCode}。請重新選擇科目。`);
          }
        }
        
        return {
          accountId: accountId,
          description: entry.description || "",
          debit: getEntryNumericValue(entry.debit),
          credit: getEntryNumericValue(entry.credit),
          projectId: entry.projectId || null,
          sequence: entry.sequence || 0
        };
      };
      
      const issueEntries = (editIssueEntries || []).map((entry, idx) => ({
        ...convertEntry(entry, "Issue"),
        sequence: idx + 1
      }));
      
      const cashEntries = (editCashEntries || []).map((entry, idx) => ({
        ...convertEntry(entry, "Cash"),
        sequence: idx + 1
      }));
      
      // 構建更新資料
      const updateData: any = {
        amount: parseFloat(editAmount),
        issueDate: editIssueDate,
        dueDate: editDueDate,
        payee: editPayee,
        status: "草稿", // 保持為草稿
        issueEntries,
        cashEntries
      };
      
      if (editBankAccountId) {
        updateData.bankAccountId = editBankAccountId;
      }
      
      // 調用 API 更新支票
      const response = await checkService.updateCheck(selectedCheck.id, updateData);
      
      if (response.success) {
        toast({
          title: "暫存成功",
          description: `支票 ${selectedCheck.checkNumber} 已儲存為草稿`,
        });
        setEditDialogOpen(false);
        setSelectedCheck(null);
        // 重新載入支票列表
        loadChecks();
      } else {
        toast({
          title: "儲存失敗",
          description: response.message || "無法儲存支票",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("儲存支票失敗:", error);
      toast({
        title: "儲存失敗",
        description: error.message || "無法儲存支票，請稍後再試",
        variant: "destructive",
      });
    } finally {
      setEditing(false);
    }
  };

  const renderCheckTable = (
    checks: Check[], 
    allChecks: Check[],
    currentPage: number,
    totalPages: number,
    startIndex: number,
    endIndex: number,
    onPreviousPage: () => void,
    onNextPage: () => void
  ) => (
    <>
      <div className="border rounded-lg overflow-auto">
        <Table className="min-w-max">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">
                <Checkbox
                  checked={selectedChecks.length === allChecks.length && allChecks.length > 0}
                  onCheckedChange={(checked) => handleSelectAll(checked as boolean, allChecks)}
                />
              </TableHead>
              <TableHead className="w-[150px] whitespace-nowrap">操作</TableHead>
              <TableHead className="min-w-[140px] whitespace-nowrap">支票號碼</TableHead>
              <TableHead className="min-w-[200px] whitespace-nowrap">銀行帳戶</TableHead>
              <TableHead className="min-w-[140px] whitespace-nowrap">金額</TableHead>
              <TableHead className="min-w-[140px] whitespace-nowrap">開票日期</TableHead>
              <TableHead className="min-w-[140px] whitespace-nowrap">到期日</TableHead>
              <TableHead className="min-w-[140px] whitespace-nowrap">專案</TableHead>
              <TableHead className="min-w-[140px] whitespace-nowrap">{activeTab === "issued" ? "收款人員" : "付款人員"}</TableHead>
              <TableHead className="min-w-[120px] whitespace-nowrap">兌現狀態</TableHead>
              <TableHead className="min-w-[120px] whitespace-nowrap">支票狀態</TableHead>
              <TableHead className="min-w-[140px] whitespace-nowrap">傳票</TableHead>
              <TableHead className="min-w-[140px] whitespace-nowrap">兌現傳票</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={13} className="text-center text-muted-foreground py-8">
                  載入中...
                </TableCell>
              </TableRow>
            ) : checks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={13} className="text-center text-muted-foreground py-8">
                  暫無資料
                </TableCell>
              </TableRow>
            ) : (
              checks.map((check) => (
                <TableRow key={check.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedChecks.includes(check.id)}
                      onCheckedChange={(checked) => handleSelectCheck(check.id, checked as boolean)}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleView(check)} title="查看">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleEdit(check)}
                        disabled={check.status !== "草稿" && check.status !== "已退回"}
                        title="編輯"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleReview(check, "check")}
                        disabled={check.status !== "審核中"}
                        title="審核支票"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDelete(check)}
                        disabled={check.status === "已列印" || check.status === "審核通過"}
                        title="刪除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{check.checkNumber}</TableCell>
                  <TableCell>{check.bankAccount}</TableCell>
                  <TableCell>NT$ {check.amount.toLocaleString()}</TableCell>
                  <TableCell>{check.issueDate}</TableCell>
                  <TableCell>{check.dueDate}</TableCell>
                  <TableCell>{check.project}</TableCell>
                  <TableCell>{check.payee}</TableCell>
                  <TableCell>
                    <Badge variant={getCashingStatusBadgeVariant(check.cashingStatus)}>
                      {check.cashingStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={getStatusBadgeVariant(check.status)}
                      className={
                        check.status === "審核通過" 
                          ? "bg-yellow-500 text-white hover:bg-yellow-600" 
                          : check.status === "已列印"
                          ? "bg-blue-500 text-white hover:bg-blue-600"
                          : ""
                      }
                    >
                      {check.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{check.receiveVoucher || "-"}</TableCell>
                  <TableCell>{check.cashVoucher || "-"}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      {/* 分頁控制 */}
      {!loading && allChecks.length > 0 && (
        <div className="px-6 pb-6 border-t mt-4">
          <div className="flex flex-col items-center gap-3 pt-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>
                顯示第 {startIndex + 1} - {Math.min(endIndex, allChecks.length)} 筆，共 {allChecks.length} 筆
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onPreviousPage}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                上一頁
              </Button>
              <div className="flex items-center gap-2 text-sm">
                <span>第</span>
                <span className="font-medium">{currentPage}</span>
                <span>頁，共</span>
                <span className="font-medium">{totalPages}</span>
                <span>頁</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={onNextPage}
                disabled={currentPage === totalPages}
              >
                下一頁
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  const [perPage, setPerPage] = useState("10");
  
  // 分頁狀態 - 為兩個分頁分別管理
  const [currentPageIssued, setCurrentPageIssued] = useState(1);
  const [currentPageReceived, setCurrentPageReceived] = useState(1);

  // 分頁計算邏輯
  const itemsPerPage = parseInt(perPage, 10);
  
  // 開立支票分頁
  const totalPagesIssued = Math.ceil(issuedChecks.length / itemsPerPage);
  const startIndexIssued = (currentPageIssued - 1) * itemsPerPage;
  const endIndexIssued = startIndexIssued + itemsPerPage;
  const paginatedIssuedChecks = issuedChecks.slice(startIndexIssued, endIndexIssued);
  
  // 收受支票分頁
  const totalPagesReceived = Math.ceil(receivedChecks.length / itemsPerPage);
  const startIndexReceived = (currentPageReceived - 1) * itemsPerPage;
  const endIndexReceived = startIndexReceived + itemsPerPage;
  const paginatedReceivedChecks = receivedChecks.slice(startIndexReceived, endIndexReceived);

  // 當每頁筆數改變時，重置到第一頁
  useEffect(() => {
    setCurrentPageIssued(1);
    setCurrentPageReceived(1);
  }, [perPage]);

  // 當切換標籤頁時，重置分頁
  useEffect(() => {
    setCurrentPageIssued(1);
    setCurrentPageReceived(1);
  }, [activeTab]);

  // 當過濾結果改變導致當前頁超出總頁數時，自動調整
  useEffect(() => {
    if (totalPagesIssued > 0 && currentPageIssued > totalPagesIssued) {
      setCurrentPageIssued(totalPagesIssued);
    }
  }, [totalPagesIssued, currentPageIssued]);

  useEffect(() => {
    if (totalPagesReceived > 0 && currentPageReceived > totalPagesReceived) {
      setCurrentPageReceived(totalPagesReceived);
    }
  }, [totalPagesReceived, currentPageReceived]);

  // 分頁控制函數
  const handlePreviousPageIssued = () => {
    if (currentPageIssued > 1) {
      setCurrentPageIssued(currentPageIssued - 1);
    }
  };

  const handleNextPageIssued = () => {
    if (currentPageIssued < totalPagesIssued) {
      setCurrentPageIssued(currentPageIssued + 1);
    }
  };

  const handlePreviousPageReceived = () => {
    if (currentPageReceived > 1) {
      setCurrentPageReceived(currentPageReceived - 1);
    }
  };

  const handleNextPageReceived = () => {
    if (currentPageReceived < totalPagesReceived) {
      setCurrentPageReceived(currentPageReceived + 1);
    }
  };

  return (
    <>
      <div className="p-6 pt-4 w-full">
        <div className="space-y-4 w-full">
          {/* 頁面標題與按鈕 */}
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="shrink-0">
              <h1 className="text-2xl font-semibold text-foreground">支票管理</h1>
              <p className="text-muted-foreground mt-1">管理所有支票記錄</p>
            </div>
            <div className="flex gap-3 flex-wrap">
              <Button onClick={() => navigate("/cash-flow")}>
                圖表
              </Button>
              <Button onClick={() => navigate("/add-check")}>
                新增開立支票
              </Button>
              <Button onClick={() => navigate("/receive-check")}>
                新增收受支票
              </Button>
              <Button onClick={() => navigate("/cash-issued-check")}>
                兌現開立支票
              </Button>
              <Button onClick={() => navigate("/cash-received-check")}>
                兌現收受支票
              </Button>
            </div>
          </div>

          {/* 篩選區塊 */}
          <div className="w-full bg-card border border-border rounded-lg p-4 space-y-4">

            <div className="flex flex-col gap-3">
                <div className="flex gap-3 items-center">
                  <Select value={searchField} onValueChange={setSearchField}>
                    <SelectTrigger className="w-[160px] border-2">
                      <SelectValue placeholder="搜尋欄位" />
                    </SelectTrigger>
                    <SelectContent className="bg-background z-50">
                      <SelectItem value="all">全部欄位</SelectItem>
                      <SelectItem value="checkNumber">支票號碼</SelectItem>
                      <SelectItem value="bankAccount">銀行帳戶</SelectItem>
                      <SelectItem value="payee">收款人員/付款人員</SelectItem>
                      <SelectItem value="status">狀態</SelectItem>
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
                            setFilters([...filters, { id: Date.now(), field: "checkNumber", value: "" }]);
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

                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[150px] border-2">
                      <SelectValue placeholder="狀態篩選" />
                    </SelectTrigger>
                    <SelectContent className="bg-background z-50">
                      <SelectItem value="all">全部狀態</SelectItem>
                      <SelectItem value="草稿">草稿</SelectItem>
                      <SelectItem value="審核中">審核中</SelectItem>
                      <SelectItem value="審核通過">審核通過</SelectItem>
                      <SelectItem value="已退回">已退回</SelectItem>
                    </SelectContent>
                  </Select>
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
                      <SelectItem value="issueDate-desc">開票日期 (新到舊)</SelectItem>
                      <SelectItem value="issueDate-asc">開票日期 (舊到新)</SelectItem>
                      <SelectItem value="dueDate-desc">到期日 (新到舊)</SelectItem>
                      <SelectItem value="dueDate-asc">到期日 (舊到新)</SelectItem>
                      <SelectItem value="amount-desc">金額 (高到低)</SelectItem>
                      <SelectItem value="amount-asc">金額 (低到高)</SelectItem>
                    </SelectContent>
                  </Select>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="default" disabled={selectedChecks.length === 0}>
                        批次作業 <ChevronDown className="ml-2 h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-background z-50" align="end">
                      <DropdownMenuItem onClick={handleBatchCash}>
                        批次兌現
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleBatchExport}>
                        匯出 Excel
                      </DropdownMenuItem>
                      {activeTab === "issued" && (
                        <DropdownMenuItem onClick={handleBatchPrint}>
                          批次列印
                        </DropdownMenuItem>
                      )}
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
                        <SelectItem value="checkNumber">支票號碼</SelectItem>
                        <SelectItem value="bankAccount">銀行帳戶</SelectItem>
                        <SelectItem value="payee">收款人員/付款人員</SelectItem>
                        <SelectItem value="status">狀態</SelectItem>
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
                    <div className="w-[180px]"></div>
                    <div className="w-[126px]"></div>
                  </div>
                ))}
              </div>
          </div>

          {/* 支票清單 - 分為開立和收受兩個標籤 */}
          <Card>
            <CardHeader>
              <CardTitle>支票清單</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "issued" | "received")}>
                <TabsList className="grid w-[400px] grid-cols-2">
                  <TabsTrigger value="issued">開立支票</TabsTrigger>
                  <TabsTrigger value="received">收受支票</TabsTrigger>
                </TabsList>
                <TabsContent value="issued" className="mt-4">
                  {renderCheckTable(
                    paginatedIssuedChecks,
                    issuedChecks,
                    currentPageIssued,
                    totalPagesIssued,
                    startIndexIssued,
                    endIndexIssued,
                    handlePreviousPageIssued,
                    handleNextPageIssued
                  )}
                </TabsContent>
                <TabsContent value="received" className="mt-4">
                  {renderCheckTable(
                    paginatedReceivedChecks,
                    receivedChecks,
                    currentPageReceived,
                    totalPagesReceived,
                    startIndexReceived,
                    endIndexReceived,
                    handlePreviousPageReceived,
                    handleNextPageReceived
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 檢視對話框 */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-[1000px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>檢視支票</DialogTitle>
            <DialogDescription className="sr-only">檢視支票的詳細資訊</DialogDescription>
          </DialogHeader>
          {selectedCheck && (
            <div className="space-y-4">
              <Card>
                <CardContent className="p-6 space-y-3">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <Label className="text-sm">支票號碼</Label>
                      <Input value={selectedCheck.checkNumber} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">類型</Label>
                      <Input value={selectedCheck.type} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">金額</Label>
                      <Input value={`NT$ ${selectedCheck.amount.toLocaleString()}`} disabled className="bg-muted border-2 h-9" />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <Label className="text-sm">銀行帳戶</Label>
                      <Input value={selectedCheck.bankAccount} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">開票日期</Label>
                      <Input value={selectedCheck.issueDate} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">到期日</Label>
                      <Input value={selectedCheck.dueDate} disabled className="bg-muted border-2 h-9" />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <Label className="text-sm">專案</Label>
                      <Input value={selectedCheck.project} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">{selectedCheck.type === "開立" ? "受款人" : "付款人"}</Label>
                      <Input value={selectedCheck.payee} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">狀態</Label>
                      <Input value={selectedCheck.status} disabled className="bg-muted border-2 h-9" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 開立分錄/收受分錄 */}
              {selectedCheck.issueEntries && selectedCheck.issueEntries.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">{selectedCheck.type === "開立" ? "開立分錄" : "收受分錄"}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[100px]">科目代號</TableHead>
                          <TableHead>科目名稱</TableHead>
                          <TableHead>交易摘要</TableHead>
                          <TableHead className="text-right">借方金額</TableHead>
                          <TableHead className="text-right">貸方金額</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedCheck.issueEntries.map((entry, index) => (
                          <TableRow key={index}>
                            <TableCell>{entry.accountCode}</TableCell>
                            <TableCell>{entry.accountName}</TableCell>
                            <TableCell>{entry.description}</TableCell>
                            <TableCell className="text-right">{getEntryNumericValue(entry.debit) > 0 ? getEntryNumericValue(entry.debit).toLocaleString() : ""}</TableCell>
                            <TableCell className="text-right">{getEntryNumericValue(entry.credit) > 0 ? getEntryNumericValue(entry.credit).toLocaleString() : ""}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}

              {/* 兌現分錄 */}
              {selectedCheck.cashEntries && selectedCheck.cashEntries.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">兌現分錄</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[100px]">科目代號</TableHead>
                          <TableHead>科目名稱</TableHead>
                          <TableHead>交易摘要</TableHead>
                          <TableHead className="text-right">借方金額</TableHead>
                          <TableHead className="text-right">貸方金額</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedCheck.cashEntries.map((entry, index) => (
                          <TableRow key={index}>
                            <TableCell>{entry.accountCode}</TableCell>
                            <TableCell>{entry.accountName}</TableCell>
                            <TableCell>{entry.description}</TableCell>
                            <TableCell className="text-right">{getEntryNumericValue(entry.debit) > 0 ? getEntryNumericValue(entry.debit).toLocaleString() : ""}</TableCell>
                            <TableCell className="text-right">{getEntryNumericValue(entry.credit) > 0 ? getEntryNumericValue(entry.credit).toLocaleString() : ""}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
          <DialogFooter className="justify-center sm:justify-center">
            <Button variant="secondary" onClick={() => setViewDialogOpen(false)}>
              關閉
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 審核對話框 */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="max-w-[1000px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{reviewType === "check" ? "審核支票" : "審核兌現"}</DialogTitle>
            <DialogDescription className="sr-only">{reviewType === "check" ? "審核支票的詳細資訊" : "審核支票兌現資訊"}</DialogDescription>
          </DialogHeader>
          {selectedCheck && (
            <div className="space-y-6">
              <Card>
                <CardContent className="p-6 space-y-3">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <Label className="text-sm">支票號碼</Label>
                      <Input value={selectedCheck.checkNumber} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">類型</Label>
                      <Input value={selectedCheck.type} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">金額</Label>
                      <Input value={`NT$ ${selectedCheck.amount.toLocaleString()}`} disabled className="bg-muted border-2 h-9" />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <Label className="text-sm">銀行帳戶</Label>
                      <Input value={selectedCheck.bankAccount} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">開票日期</Label>
                      <Input value={selectedCheck.issueDate} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">到期日</Label>
                      <Input value={selectedCheck.dueDate} disabled className="bg-muted border-2 h-9" />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <Label className="text-sm">專案</Label>
                      <Input value={selectedCheck.project} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">{selectedCheck.type === "開立" ? "受款人" : "付款人"}</Label>
                      <Input value={selectedCheck.payee} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">狀態</Label>
                      <Input value={selectedCheck.status} disabled className="bg-muted border-2 h-9" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 開立分錄/收受分錄 */}
              {selectedCheck.issueEntries && selectedCheck.issueEntries.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">{selectedCheck.type === "開立" ? "開立分錄" : "收受分錄"}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[100px]">科目代號</TableHead>
                          <TableHead>科目名稱</TableHead>
                          <TableHead>交易摘要</TableHead>
                          <TableHead className="text-right">借方金額</TableHead>
                          <TableHead className="text-right">貸方金額</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedCheck.issueEntries.map((entry, index) => (
                          <TableRow key={index}>
                            <TableCell>{entry.accountCode}</TableCell>
                            <TableCell>{entry.accountName}</TableCell>
                            <TableCell>{entry.description}</TableCell>
                            <TableCell className="text-right">{getEntryNumericValue(entry.debit) > 0 ? getEntryNumericValue(entry.debit).toLocaleString() : ""}</TableCell>
                            <TableCell className="text-right">{getEntryNumericValue(entry.credit) > 0 ? getEntryNumericValue(entry.credit).toLocaleString() : ""}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}

              {/* 兌現分錄 */}
              {selectedCheck.cashEntries && selectedCheck.cashEntries.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">兌現分錄</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[100px]">科目代號</TableHead>
                          <TableHead>科目名稱</TableHead>
                          <TableHead>交易摘要</TableHead>
                          <TableHead className="text-right">借方金額</TableHead>
                          <TableHead className="text-right">貸方金額</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedCheck.cashEntries.map((entry, index) => (
                          <TableRow key={index}>
                            <TableCell>{entry.accountCode}</TableCell>
                            <TableCell>{entry.accountName}</TableCell>
                            <TableCell>{entry.description}</TableCell>
                            <TableCell className="text-right">{getEntryNumericValue(entry.debit) > 0 ? getEntryNumericValue(entry.debit).toLocaleString() : ""}</TableCell>
                            <TableCell className="text-right">{getEntryNumericValue(entry.credit) > 0 ? getEntryNumericValue(entry.credit).toLocaleString() : ""}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardContent className="p-6">
                  <div className="space-y-3">
                    <div className="flex gap-6 items-end">
                      <Button 
                        onClick={handleAccountantApprove} 
                        disabled={accountantApproved}
                        className="h-9 w-20 shrink-0"
                      >
                        審核
                      </Button>
                      <Button 
                        onClick={handleReject}
                        variant="destructive"
                        className="h-9 w-20 shrink-0"
                      >
                        退回
                      </Button>
                      <div className="grid grid-cols-2 gap-6 flex-1">
                        <div className="space-y-1">
                          <Label className="text-sm">會計人員</Label>
                          <Input 
                            value={accountantApproved ? accountantName : ""} 
                            disabled 
                            className="bg-muted border-2 h-9" 
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-sm">覆核時間</Label>
                          <Input 
                            value={accountantApproved ? accountantReviewTime : ""} 
                            disabled 
                            className="bg-muted border-2 h-9" 
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-6 items-end">
                      <Button 
                        onClick={handleSupervisorApprove}
                        disabled={supervisorApproved || !accountantApproved}
                        className="h-9 w-20 shrink-0"
                      >
                        審核
                      </Button>
                      <Button 
                        onClick={handleReject}
                        variant="destructive"
                        disabled={!accountantApproved}
                        className="h-9 w-20 shrink-0"
                      >
                        退回
                      </Button>
                      <div className="grid grid-cols-2 gap-6 flex-1">
                        <div className="space-y-1">
                          <Label className="text-sm">主管人員</Label>
                          <Input 
                            value={supervisorApproved ? supervisorName : ""} 
                            disabled 
                            className="bg-muted border-2 h-9" 
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-sm">覆核時間</Label>
                          <Input 
                            value={supervisorApproved ? supervisorReviewTime : ""} 
                            disabled 
                            className="bg-muted border-2 h-9" 
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-6 items-start">
                      <div className="w-40 shrink-0">
                        <Label className="text-sm">退回原因</Label>
                      </div>
                      <div className="flex-1">
                        <Textarea 
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="請輸入退回原因..."
                          className="border-2 min-h-[80px]"
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          <DialogFooter className="justify-center sm:justify-center">
            <Button variant="secondary" onClick={() => setReviewDialogOpen(false)} disabled={saving}>
              關閉
            </Button>
            <Button onClick={handleSaveReview} disabled={saving}>
              {saving ? "儲存中..." : "儲存"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 編輯對話框 */}
      <Dialog open={editDialogOpen} onOpenChange={(open) => {
        setEditDialogOpen(open);
        if (!open) {
          // 對話框關閉時重置狀態
          setEditIssueEntries([]);
          setEditCashEntries([]);
          setSelectedCheck(null);
        }
      }}>
        <DialogContent className="max-w-[1000px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>編輯支票</DialogTitle>
            <DialogDescription className="sr-only">編輯支票的詳細資訊</DialogDescription>
          </DialogHeader>
          {selectedCheck && (
            <div className="space-y-4">
              <Card>
                <CardContent className="p-6 space-y-3">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <Label className="text-sm">支票號碼</Label>
                      <Input defaultValue={selectedCheck.checkNumber} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">類型</Label>
                      <Input defaultValue={selectedCheck.type} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">金額</Label>
                      <Input 
                        type="number"
                        value={editAmount} 
                        onChange={(e) => setEditAmount(e.target.value)}
                        className="border-2 h-9" 
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <Label className="text-sm">銀行帳戶</Label>
                      <Select value={editBankAccountId} onValueChange={setEditBankAccountId}>
                        <SelectTrigger className="border-2 h-9">
                          <SelectValue placeholder="選擇銀行帳戶" />
                        </SelectTrigger>
                        <SelectContent>
                          {/* TODO: 從 API 載入銀行帳戶列表 */}
                          <SelectItem value={selectedCheck.bankAccountId || ""}>
                            {selectedCheck.bankAccount}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">開票日期</Label>
                      <Input 
                        type="date" 
                        value={editIssueDate} 
                        onChange={(e) => setEditIssueDate(e.target.value)}
                        className="border-2 h-9" 
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">到期日</Label>
                      <Input 
                        type="date" 
                        value={editDueDate} 
                        onChange={(e) => setEditDueDate(e.target.value)}
                        className="border-2 h-9" 
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-sm">專案</Label>
                      <Input 
                        value={editProject} 
                        onChange={(e) => setEditProject(e.target.value)}
                        className="border-2 h-9" 
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">{selectedCheck.type === "開立" ? "受款人" : "付款人"}</Label>
                      <Input 
                        value={editPayee} 
                        onChange={(e) => setEditPayee(e.target.value)}
                        className="border-2 h-9" 
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 開立分錄/收受分錄 - 可編輯 */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between py-3">
                  <CardTitle className="text-base">{selectedCheck.type === "開立" ? "開立分錄" : "收受分錄"}</CardTitle>
                  <Button type="button" onClick={() => handleAddEditEntry(editIssueEntries, setEditIssueEntries)} size="sm" variant="outline">
                    <Plus className="mr-2 h-4 w-4" />
                    新增分錄
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/50">
                          <TableHead className="w-[50px]">NO</TableHead>
                          <TableHead className="w-[120px]">科目代號</TableHead>
                          <TableHead>科目名稱</TableHead>
                          <TableHead>交易摘要</TableHead>
                          <TableHead className="text-right w-[120px]">借方金額</TableHead>
                          <TableHead className="text-right w-[120px]">貸方金額</TableHead>
                          <TableHead className="w-[60px]">操作</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(editIssueEntries || []).map((entry, index) => (
                          <TableRow key={entry.id}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell>
                              <Popover 
                                open={entry.accountCodeOpen ?? false} 
                                onOpenChange={(open) => toggleEditAccountCodePopover(editIssueEntries, setEditIssueEntries, entry.id, open ?? false)}
                              >
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    role="combobox"
                                    className={cn(
                                      "w-24 h-8 justify-between",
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
                                          setCurrentAccountEntries(editIssueEntries);
                                          setSetCurrentAccountEntriesFn(setEditIssueEntries);
                                          setNewAccountCode("");
                                          setNewAccountName("");
                                          setAddAccountDialogOpen(true);
                                          toggleEditAccountCodePopover(editIssueEntries, setEditIssueEntries, entry.id, false);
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
                                            onSelect={() => handleEditAccountCodeChange(editIssueEntries, setEditIssueEntries, entry.id, account.fullcode || account.code)}
                                          >
                                            <CheckIcon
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
                              <Input value={entry.accountName} disabled className="bg-muted h-8" />
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Input
                                  value={entry.description}
                                  onChange={(e) => handleEditEntryChange(editIssueEntries, setEditIssueEntries, entry.id, "description", e.target.value)}
                                  placeholder="摘要"
                                  className="h-8 flex-1"
                                />
                                <Popover 
                                  open={entry.descriptionOpen ?? false} 
                                  onOpenChange={(open) => toggleDescriptionPopover(editIssueEntries, setEditIssueEntries, entry.id, open ?? false)}
                                >
                                  <PopoverTrigger asChild>
                                    <Button
                                      variant="outline"
                                      size="icon"
                                      className="h-8 w-8 shrink-0"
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
                                            setCurrentEntries(editIssueEntries);
                                            setSetCurrentEntriesFn(setEditIssueEntries);
                                            // 自動生成片語代號
                                            setNewPhraseCode(generatePhraseCode());
                                            // 如果當前分錄有選擇科目，則預設為該科目，否則為通用片語
                                            setNewPhraseAccount(entry.accountCode || "general");
                                            setNewPhraseContent("");
                                            setAddPhraseDialogOpen(true);
                                            toggleDescriptionPopover(editIssueEntries, setEditIssueEntries, entry.id, false);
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
                                              onSelect={() => handlePhraseSelect(editIssueEntries, setEditIssueEntries, entry.id, phrase)}
                                            >
                                              <CheckIcon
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
                                onChange={(e) => handleEditEntryChange(editIssueEntries, setEditIssueEntries, entry.id, "debit", e.target.value)}
                                placeholder="0"
                                className="text-right h-8"
                              />
                            </TableCell>
                            <TableCell>
                              <Input
                                type="number"
                                value={entry.credit}
                                onChange={(e) => handleEditEntryChange(editIssueEntries, setEditIssueEntries, entry.id, "credit", e.target.value)}
                                placeholder="0"
                                className="text-right h-8"
                              />
                            </TableCell>
                            <TableCell>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteEditEntry(editIssueEntries, setEditIssueEntries, entry.id)}
                                className="h-8 w-8 p-0"
                              >
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                        <TableRow className="bg-muted/30">
                          <TableCell colSpan={4} className="text-right font-semibold">合計</TableCell>
                          <TableCell className="text-right font-semibold">{calculateTotals(editIssueEntries).totalDebit.toLocaleString()}</TableCell>
                          <TableCell className="text-right font-semibold">{calculateTotals(editIssueEntries).totalCredit.toLocaleString()}</TableCell>
                          <TableCell></TableCell>
                        </TableRow>
                        {calculateTotals(editIssueEntries).difference !== 0 && (
                          <TableRow>
                            <TableCell colSpan={7} className="text-center text-destructive font-medium">
                              借貸不平衡，差額：{calculateTotals(editIssueEntries).difference.toLocaleString()}
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>

              {/* 兌現分錄 - 可編輯 */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between py-3">
                  <CardTitle className="text-base">兌現分錄</CardTitle>
                  <Button type="button" onClick={() => handleAddEditEntry(editCashEntries, setEditCashEntries)} size="sm" variant="outline">
                    <Plus className="mr-2 h-4 w-4" />
                    新增分錄
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/50">
                          <TableHead className="w-[50px]">NO</TableHead>
                          <TableHead className="w-[120px]">科目代號</TableHead>
                          <TableHead>科目名稱</TableHead>
                          <TableHead>交易摘要</TableHead>
                          <TableHead className="text-right w-[120px]">借方金額</TableHead>
                          <TableHead className="text-right w-[120px]">貸方金額</TableHead>
                          <TableHead className="w-[60px]">操作</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(editCashEntries || []).map((entry, index) => (
                          <TableRow key={entry.id}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell>
                              <Popover 
                                open={entry.accountCodeOpen ?? false} 
                                onOpenChange={(open) => toggleEditAccountCodePopover(editCashEntries, setEditCashEntries, entry.id, open ?? false)}
                              >
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    role="combobox"
                                    className={cn(
                                      "w-24 h-8 justify-between",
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
                                          setCurrentAccountEntries(editCashEntries);
                                          setSetCurrentAccountEntriesFn(setEditCashEntries);
                                          setNewAccountCode("");
                                          setNewAccountName("");
                                          setAddAccountDialogOpen(true);
                                          toggleEditAccountCodePopover(editCashEntries, setEditCashEntries, entry.id, false);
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
                                            onSelect={() => handleEditAccountCodeChange(editCashEntries, setEditCashEntries, entry.id, account.fullcode || account.code)}
                                          >
                                            <CheckIcon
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
                              <Input value={entry.accountName} disabled className="bg-muted h-8" />
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Input
                                  value={entry.description}
                                  onChange={(e) => handleEditEntryChange(editCashEntries, setEditCashEntries, entry.id, "description", e.target.value)}
                                  placeholder="摘要"
                                  className="h-8 flex-1"
                                />
                                <Popover 
                                  open={entry.descriptionOpen ?? false} 
                                  onOpenChange={(open) => toggleDescriptionPopover(editCashEntries, setEditCashEntries, entry.id, open ?? false)}
                                >
                                  <PopoverTrigger asChild>
                                    <Button
                                      variant="outline"
                                      size="icon"
                                      className="h-8 w-8 shrink-0"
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
                                            setCurrentEntries(editCashEntries);
                                            setSetCurrentEntriesFn(setEditCashEntries);
                                            // 自動生成片語代號
                                            setNewPhraseCode(generatePhraseCode());
                                            // 如果當前分錄有選擇科目，則預設為該科目，否則為通用片語
                                            setNewPhraseAccount(entry.accountCode || "general");
                                            setNewPhraseContent("");
                                            setAddPhraseDialogOpen(true);
                                            toggleDescriptionPopover(editCashEntries, setEditCashEntries, entry.id, false);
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
                                              onSelect={() => handlePhraseSelect(editCashEntries, setEditCashEntries, entry.id, phrase)}
                                            >
                                              <CheckIcon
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
                                onChange={(e) => handleEditEntryChange(editCashEntries, setEditCashEntries, entry.id, "debit", e.target.value)}
                                placeholder="0"
                                className="text-right h-8"
                              />
                            </TableCell>
                            <TableCell>
                              <Input
                                type="number"
                                value={entry.credit}
                                onChange={(e) => handleEditEntryChange(editCashEntries, setEditCashEntries, entry.id, "credit", e.target.value)}
                                placeholder="0"
                                className="text-right h-8"
                              />
                            </TableCell>
                            <TableCell>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteEditEntry(editCashEntries, setEditCashEntries, entry.id)}
                                className="h-8 w-8 p-0"
                              >
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                        <TableRow className="bg-muted/30">
                          <TableCell colSpan={4} className="text-right font-semibold">合計</TableCell>
                          <TableCell className="text-right font-semibold">{calculateTotals(editCashEntries).totalDebit.toLocaleString()}</TableCell>
                          <TableCell className="text-right font-semibold">{calculateTotals(editCashEntries).totalCredit.toLocaleString()}</TableCell>
                          <TableCell></TableCell>
                        </TableRow>
                        {calculateTotals(editCashEntries).difference !== 0 && (
                          <TableRow>
                            <TableCell colSpan={7} className="text-center text-destructive font-medium">
                              借貸不平衡，差額：{calculateTotals(editCashEntries).difference.toLocaleString()}
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          <DialogFooter className="justify-center sm:justify-center gap-2">
            <Button variant="secondary" onClick={() => setEditDialogOpen(false)} disabled={editing}>
              取消
            </Button>
            <Button variant="outline" onClick={handleSaveDraft} disabled={editing}>
              {editing ? "儲存中..." : "暫存"}
            </Button>
            <Button onClick={handleConfirmEdit} disabled={editing}>
              {editing ? "提交中..." : "確認"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 刪除確認對話框 */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認刪除</AlertDialogTitle>
            <AlertDialogDescription>
              確定要刪除支票 {selectedCheck?.checkNumber} 嗎？此操作無法復原。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              確認刪除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 快速新增科目對話框 */}
      <Dialog open={addAccountDialogOpen} onOpenChange={(open) => {
        setAddAccountDialogOpen(open);
        if (!open) {
          // 對話框關閉時重置表單
          setNewAccountCode("");
          setNewAccountName("");
          setCurrentAccountEntryId(null);
          setIsCashEntryForAccount(false);
          setCurrentAccountEntries([]);
          setSetCurrentAccountEntriesFn(null);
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
              setCurrentAccountEntries([]);
              setSetCurrentAccountEntriesFn(null);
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
          setIsCashEntry(false);
          setCurrentEntries([]);
          setSetCurrentEntriesFn(null);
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
              setCurrentEntries([]);
              setSetCurrentEntriesFn(null);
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
    </>
  );
}
