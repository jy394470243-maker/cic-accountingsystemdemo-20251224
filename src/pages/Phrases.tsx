import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Eye, Pencil, Trash2, Plus, Download, ArrowUpDown, ArrowUp, ArrowDown, X, Loader2, ChevronsUpDown, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { phraseService, Phrase } from "@/services/phraseService";
import { accountService, AccountSubject } from "@/services/accountService";
import { cn } from "@/lib/utils";

const initialPhrases: Phrase[] = [
  {
    id: "1",
    code: "PHR001",
    content: "銷售商品收入",
    accountCode: "4101",
    accountName: "營業收入",
    createdAt: "2025-01-15",
  },
  {
    id: "2",
    code: "PHR002",
    content: "辦公用品採購",
    accountCode: "5101",
    accountName: "營業成本",
    createdAt: "2025-01-16",
  },
  {
    id: "3",
    code: "PHR003",
    content: "客戶應收款項",
    accountCode: "1144",
    accountName: "應收帳款",
    createdAt: "2025-01-17",
  },
  {
    id: "4",
    code: "PHR004",
    content: "供應商應付款",
    accountCode: "2141",
    accountName: "應付帳款",
    createdAt: "2025-01-18",
  },
  {
    id: "5",
    code: "PHR005",
    content: "銀行存款利息收入",
    accountCode: "1102",
    accountName: "銀行存款",
    createdAt: "2025-01-19",
  },
  {
    id: "6",
    code: "PHR006",
    content: "現金支付費用",
    accountCode: "1101",
    accountName: "現金",
    createdAt: "2025-01-20",
  },
  {
    id: "7",
    code: "PHR007",
    content: "一般業務費用",
    accountCode: "general",
    accountName: "通用片語",
    createdAt: "2025-01-21",
  },
  {
    id: "8",
    code: "PHR008",
    content: "退款處理",
    accountCode: "general",
    accountName: "通用片語",
    createdAt: "2025-01-22",
  },
];


export default function Phrases() {
  const { toast } = useToast();
  const [phrases, setPhrases] = useState<Phrase[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchField, setSearchField] = useState<string>("all");
  const [filters, setFilters] = useState<Array<{ id: number; field: string; value: string }>>([]);
  const [selectedPhrases, setSelectedPhrases] = useState<string[]>([]);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [batchDeleteDialogOpen, setBatchDeleteDialogOpen] = useState(false);
  const [selectedPhrase, setSelectedPhrase] = useState<Phrase | null>(null);
  const [perPage, setPerPage] = useState("10");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [accountSubjects, setAccountSubjects] = useState<AccountSubject[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(false);

  // 表單狀態
  const [formCode, setFormCode] = useState(""); // 系統自動產生
  const [formContent, setFormContent] = useState("");
  const [formAccountCode, setFormAccountCode] = useState("");
  const [accountSearchOpen, setAccountSearchOpen] = useState(false);
  const [accountSearchQuery, setAccountSearchQuery] = useState("");

  // 排序處理
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  useEffect(() => {
    fetchPhrases();
    loadAccountSubjects();
  }, []);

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
        setAccountSubjects(flatAccounts);
      }
    } catch (error) {
      toast({
        title: "載入會計科目失敗",
        description: "無法載入會計科目列表",
        variant: "destructive",
      });
    } finally {
      setLoadingAccounts(false);
    }
  };

  const fetchPhrases = async () => {
    setIsLoading(true);
    try {
      const response = await phraseService.getPhrases();
      if (response.success) {
        setPhrases(response.data);
      } else {
        toast({
          title: "載入失敗",
          description: response.error || "無法取得片語資料",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "載入出錯",
        description: "連線伺服器時發生錯誤",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getSortIcon = (field: string) => {
    if (sortField !== field) {
      return <ArrowUpDown className="ml-2 h-4 w-4" />;
    }
    return sortDirection === "asc" ? <ArrowUp className="ml-2 h-4 w-4" /> : <ArrowDown className="ml-2 h-4 w-4" />;
  };

  // 生成新的片語代號
  const generatePhraseCode = () => {
    if (!phrases || phrases.length === 0) return "PHR001";

    const maxCode = phrases.reduce((max, phrase) => {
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

  const filteredPhrases = phrases.filter((phrase) => {
    const searchLower = searchQuery.toLowerCase();

    // 根據選擇的欄位進行搜尋
    let matchesSearch = true;
    if (searchQuery) {
      if (!searchField || searchField === "all") {
        // 全選：搜尋所有欄位
        matchesSearch =
          phrase.code.toLowerCase().includes(searchLower) ||
          phrase.content.toLowerCase().includes(searchLower) ||
          phrase.accountCode.toLowerCase().includes(searchLower) ||
          phrase.accountName.toLowerCase().includes(searchLower);
      } else if (searchField === "code") {
        matchesSearch = phrase.code.toLowerCase().includes(searchLower);
      } else if (searchField === "accountCode") {
        matchesSearch = phrase.accountCode.toLowerCase().includes(searchLower);
      } else if (searchField === "accountName") {
        matchesSearch = phrase.accountName.toLowerCase().includes(searchLower);
      } else if (searchField === "content") {
        matchesSearch = phrase.content.toLowerCase().includes(searchLower);
      }
    }

    // 額外篩選條件
    const matchesFilters = filters.every((filter) => {
      if (!filter.value) return true;
      const filterLower = filter.value.toLowerCase();
      if (filter.field === "code") {
        return phrase.code.toLowerCase().includes(filterLower);
      } else if (filter.field === "accountCode") {
        return phrase.accountCode.toLowerCase().includes(filterLower);
      } else if (filter.field === "accountName") {
        return phrase.accountName.toLowerCase().includes(filterLower);
      } else if (filter.field === "content") {
        return phrase.content.toLowerCase().includes(filterLower);
      }
      return true;
    });

    return matchesSearch && matchesFilters;
  }).sort((a, b) => {
    if (!sortField) return 0;

    let aValue: any = a[sortField as keyof Phrase];
    let bValue: any = b[sortField as keyof Phrase];

    if (sortDirection === "asc") {
      return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
    } else {
      return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
    }
  });

  // 分頁計算邏輯
  const itemsPerPage = parseInt(perPage, 10);
  const totalPages = Math.ceil(filteredPhrases.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedPhrases = filteredPhrases.slice(startIndex, endIndex);

  // 當每頁筆數改變時，重置到第一頁
  useEffect(() => {
    setCurrentPage(1);
  }, [perPage]);

  // 當過濾結果改變導致當前頁超出總頁數時，自動調整
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  // 分頁控制函數
  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePageClick = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedPhrases(filteredPhrases.map((p) => p.id));
    } else {
      setSelectedPhrases([]);
    }
  };

  const handleSelectPhrase = (phraseId: string, checked: boolean) => {
    if (checked) {
      setSelectedPhrases([...selectedPhrases, phraseId]);
    } else {
      setSelectedPhrases(selectedPhrases.filter((id) => id !== phraseId));
    }
  };

  const handleView = (phrase: Phrase) => {
    setSelectedPhrase(phrase);
    setViewDialogOpen(true);
  };

  const handleAdd = () => {
    setFormCode(generatePhraseCode());
    setFormContent("");
    setFormAccountCode("");
    setAccountSearchOpen(false);
    setAccountSearchQuery("");
    setAddDialogOpen(true);
  };

  const handleEdit = (phrase: Phrase) => {
    setSelectedPhrase(phrase);
    setFormCode(phrase.code);
    setFormContent(phrase.content);
    setFormAccountCode(phrase.accountCode);
    setAccountSearchOpen(false);
    setAccountSearchQuery("");
    setEditDialogOpen(true);
  };

  const handleDelete = (phrase: Phrase) => {
    setSelectedPhrase(phrase);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (selectedPhrase) {
      try {
        const response = await phraseService.deletePhrase(selectedPhrase.id);
        if (response.success) {
          setPhrases(phrases.filter(p => p.id !== selectedPhrase.id));
          toast({
            title: "刪除成功",
            description: `片語「${selectedPhrase.content}」已刪除`,
          });
        } else {
          toast({
            title: "刪除失敗",
            description: response.error || "無法刪除片語",
            variant: "destructive",
          });
        }
      } catch (error) {
        toast({
          title: "刪除出錯",
          description: "操作時發生錯誤",
          variant: "destructive",
        });
      } finally {
        setDeleteDialogOpen(false);
        setSelectedPhrase(null);
      }
    }
  };

  const handleBatchDelete = () => {
    if (selectedPhrases.length === 0) {
      toast({
        title: "請選擇資料",
        description: "請先勾選要刪除的片語",
        variant: "destructive",
      });
      return;
    }
    setBatchDeleteDialogOpen(true);
  };

  const confirmBatchDelete = () => {
    setPhrases(phrases.filter(p => !selectedPhrases.includes(p.id)));
    toast({
      title: "刪除成功",
      description: `已刪除 ${selectedPhrases.length} 筆片語`,
    });
    setSelectedPhrases([]);
    setBatchDeleteDialogOpen(false);
  };

  const handleExport = () => {
    toast({
      title: "匯出成功",
      description: "片語資料已匯出",
    });
  };

  const handleSaveAdd = async () => {
    if (!formContent.trim() || !formAccountCode) {
      toast({
        title: "請填寫所有欄位",
        description: "請輸入片語內容並選擇適用科目",
        variant: "destructive",
      });
      return;
    }

    // 檢查片語代號唯一性
    if (phrases.some(p => p.code === formCode)) {
      toast({
        title: "片語代號重複",
        description: "此片語代號已存在，請重新生成",
        variant: "destructive",
      });
      setFormCode(generatePhraseCode());
      return;
    }

    const accountName = formAccountCode === "general"
      ? "通用片語"
      : getAccountName(formAccountCode);

    try {
      const response = await phraseService.createPhrase({
        code: formCode,
        content: formContent,
        accountCode: formAccountCode,
        accountName: accountName,
      });

      if (response.success) {
        setPhrases([...phrases, response.data]);
        toast({
          title: "新增成功",
          description: `片語「${formCode} - ${formContent}」已新增`,
        });
        setAddDialogOpen(false);
        setFormCode("");
        setFormContent("");
        setFormAccountCode("");
      } else {
        toast({
          title: "新增失敗",
          description: response.error || "無法新增片語",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "新增出錯",
        description: "操作時發生錯誤",
        variant: "destructive",
      });
    }
  };

  const handleSaveEdit = async () => {
    if (!formContent.trim() || !formAccountCode) {
      toast({
        title: "請填寫所有欄位",
        description: "請輸入片語內容並選擇適用科目",
        variant: "destructive",
      });
      return;
    }

    if (selectedPhrase) {
      const accountName = formAccountCode === "general"
        ? "通用片語"
        : getAccountName(formAccountCode);

      try {
        const response = await phraseService.updatePhrase(selectedPhrase.id, {
          content: formContent,
          accountCode: formAccountCode,
          accountName: accountName,
        });

        if (response.success) {
          setPhrases(phrases.map(p =>
            p.id === selectedPhrase.id
              ? { ...p, content: formContent, accountCode: formAccountCode, accountName: accountName }
              : p
          ));

          toast({
            title: "更新成功",
            description: `片語「${formContent}」已更新`,
          });
          setEditDialogOpen(false);
          setSelectedPhrase(null);
        } else {
          toast({
            title: "更新失敗",
            description: response.error || "無法更新片語",
            variant: "destructive",
          });
        }
      } catch (error) {
        toast({
          title: "更新出錯",
          description: "操作時發生錯誤",
          variant: "destructive",
        });
      }
    }
  };

  const getAccountName = (code: string) => {
    return accountSubjects.find(a => a.fullcode === code || a.code === code)?.name || "";
  };

  return (
    <>
      <div className="p-6 pt-4 w-full min-w-0 flex flex-col space-y-6">
        {/* Header - 標題與按鈕同列，無白色區塊 */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="shrink-0">
            <h1 className="text-2xl font-semibold text-foreground">片語管理</h1>
            <p className="text-muted-foreground mt-1">管理常用片語，提升輸入效率</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <Button onClick={handleAdd}>
              <Plus className="mr-2 h-4 w-4" />
              新增
            </Button>
            <Button variant="destructive" onClick={handleBatchDelete}>
              <Trash2 className="mr-2 h-4 w-4" />
              刪除
            </Button>
            <Button variant="secondary" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              匯出
            </Button>
          </div>
        </div>

        {/* 篩選區塊 - 白色區塊 */}
        <div className="w-full bg-card border border-border rounded-lg p-4">
          <div className="flex flex-col gap-2">
            <div className="flex gap-3 items-center">
              <Select value={searchField} onValueChange={setSearchField}>
                <SelectTrigger className="w-[160px] border-2">
                  <SelectValue placeholder="搜尋欄位" />
                </SelectTrigger>
                <SelectContent className="bg-background z-50">
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="code">片語代號</SelectItem>
                  <SelectItem value="accountCode">適用科目代號</SelectItem>
                  <SelectItem value="accountName">適用科目名稱</SelectItem>
                  <SelectItem value="content">片語內容</SelectItem>
                </SelectContent>
              </Select>
              <div className="relative w-[300px]">
                <Input
                  placeholder="請輸入搜尋條件..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-background border-2 pr-10"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                  onClick={() => {
                    const maxFilters = 4;
                    if (filters.length < maxFilters) {
                      setFilters([...filters, { id: Date.now(), field: "code", value: "" }]);
                    } else {
                      toast({
                        title: "已達上限",
                        description: "篩選條件數量已達上限",
                        variant: "destructive",
                      });
                    }
                  }}
                  disabled={filters.length >= 4}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <Select value={perPage} onValueChange={setPerPage}>
                <SelectTrigger className="w-[150px] border-2">
                  <SelectValue placeholder="每頁顯示" />
                </SelectTrigger>
                <SelectContent className="bg-background z-50">
                  <SelectItem value="10">每頁 10 筆</SelectItem>
                  <SelectItem value="20">每頁 20 筆</SelectItem>
                  <SelectItem value="50">每頁 50 筆</SelectItem>
                  <SelectItem value="100">每頁 100 筆</SelectItem>
                </SelectContent>
              </Select>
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
                    <SelectItem value="code">片語代號</SelectItem>
                    <SelectItem value="accountCode">適用科目代號</SelectItem>
                    <SelectItem value="accountName">適用科目名稱</SelectItem>
                    <SelectItem value="content">片語內容</SelectItem>
                  </SelectContent>
                </Select>
                <div className="relative w-[300px]">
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
              </div>
            ))}
          </div>
        </div>

        {/* 片語清單 */}
        <Card>
          <CardContent className="p-6">
            <div className="border rounded-lg overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">
                      <Checkbox
                        checked={selectedPhrases.length === filteredPhrases.length && filteredPhrases.length > 0}
                        onCheckedChange={handleSelectAll}
                      />
                    </TableHead>
                    <TableHead className="w-[120px]">操作</TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        onClick={() => handleSort("code")}
                        className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                      >
                        片語代號
                        {getSortIcon("code")}
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        onClick={() => handleSort("accountCode")}
                        className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                      >
                        適用科目代號
                        {getSortIcon("accountCode")}
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        onClick={() => handleSort("accountName")}
                        className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                      >
                        適用科目名稱
                        {getSortIcon("accountName")}
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        onClick={() => handleSort("content")}
                        className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                      >
                        片語內容
                        {getSortIcon("content")}
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        onClick={() => handleSort("createdAt")}
                        className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                      >
                        建立日期
                        {getSortIcon("createdAt")}
                      </Button>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                        <p className="mt-2 text-muted-foreground">載入中...</p>
                      </TableCell>
                    </TableRow>
                  ) : filteredPhrases.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                        暫無資料
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedPhrases.map((phrase) => (
                      <TableRow key={phrase.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedPhrases.includes(phrase.id)}
                            onCheckedChange={(checked) => handleSelectPhrase(phrase.id, checked as boolean)}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleView(phrase)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(phrase)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              onClick={() => handleDelete(phrase)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{phrase.code}</TableCell>
                        <TableCell>{phrase.accountCode}</TableCell>
                        <TableCell>{phrase.accountName}</TableCell>
                        <TableCell className="font-medium">{phrase.content}</TableCell>
                        <TableCell>{phrase.createdAt || '-'}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
            {/* 分頁控制 */}
            {!isLoading && filteredPhrases.length > 0 && (
              <div className="px-6 pb-6 border-t mt-4">
                <div className="flex flex-col items-center gap-3 pt-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>
                      顯示第 {startIndex + 1} - {Math.min(endIndex, filteredPhrases.length)} 筆，共 {filteredPhrases.length} 筆
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handlePreviousPage}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      上一頁
                    </Button>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1)
                        .filter((page) => page !== 1)
                        .map((page) => (
                          <Button
                            key={page}
                            variant={currentPage === page ? "default" : "outline"}
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={() => handlePageClick(page)}
                          >
                            {page}
                          </Button>
                        ))}
                    </div>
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
                      onClick={handleNextPage}
                      disabled={currentPage === totalPages}
                    >
                      下一頁
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 檢視對話框 */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader>
            <DialogTitle>檢視片語</DialogTitle>
            <DialogDescription className="sr-only">檢視片語的詳細資訊</DialogDescription>
          </DialogHeader>
          {selectedPhrase && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm">片語代號</Label>
                <Input value={selectedPhrase.code} disabled className="bg-muted border-2" />
              </div>
              <div className="space-y-2">
                <Label className="text-sm">片語類型</Label>
                <Input value={selectedPhrase.accountCode === "general" ? "通用片語" : `${selectedPhrase.accountCode} - ${selectedPhrase.accountName}`} disabled className="bg-muted border-2" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm">適用科目代號</Label>
                  <Input value={selectedPhrase.accountCode} disabled className="bg-muted border-2" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm">適用科目名稱</Label>
                  <Input value={selectedPhrase.accountName} disabled className="bg-muted border-2" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm">片語內容</Label>
                <Input value={selectedPhrase.content} disabled className="bg-muted border-2" />
              </div>
              <div className="space-y-2">
                <Label className="text-sm">建立日期</Label>
                <Input value={selectedPhrase.createdAt || '-'} disabled className="bg-muted border-2" />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="secondary" onClick={() => setViewDialogOpen(false)}>
              關閉
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 新增對話框 */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader>
            <DialogTitle>新增片語</DialogTitle>
            <DialogDescription className="sr-only">新增片語的詳細資訊</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm">片語代號</Label>
              <Input value={formCode} disabled className="bg-muted border-2" />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">片語類型 <span className="text-destructive">*</span></Label>
              <Popover open={accountSearchOpen} onOpenChange={setAccountSearchOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className={cn(
                      "w-full justify-between",
                      !formAccountCode && "text-muted-foreground"
                    )}
                  >
                    {formAccountCode === "general" 
                      ? "通用片語"
                      : formAccountCode 
                        ? `${formAccountCode} - ${getAccountName(formAccountCode)}`
                        : "請選擇片語類型"}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[400px] p-0">
                  <Command>
                    <CommandInput 
                      placeholder="搜尋科目代號或名稱..." 
                      value={accountSearchQuery}
                      onValueChange={setAccountSearchQuery}
                    />
                    <CommandList>
                      <CommandEmpty>沒有找到科目</CommandEmpty>
                      <CommandGroup>
                        {/* 通用片語選項，始終顯示 */}
                        <CommandItem
                          value="general 通用片語"
                          onSelect={() => {
                            setFormAccountCode("general");
                            setAccountSearchOpen(false);
                            setAccountSearchQuery("");
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              formAccountCode === "general" ? "opacity-100" : "opacity-0"
                            )}
                          />
                          通用片語
                        </CommandItem>
                        {/* 科目選項，根據查詢過濾 */}
                        {accountSubjects
                          .filter((account) => {
                            if (!accountSearchQuery) return true;
                            const query = accountSearchQuery.toLowerCase();
                            return (
                              (account.fullcode || account.code || "").toLowerCase().includes(query) ||
                              (account.name || "").toLowerCase().includes(query)
                            );
                          })
                          .map((account) => (
                            <CommandItem
                              key={account.fullcode || account.code}
                              value={`${account.fullcode || account.code} ${account.name}`}
                              onSelect={() => {
                                setFormAccountCode(account.fullcode || account.code || "");
                                setAccountSearchOpen(false);
                                setAccountSearchQuery("");
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  formAccountCode === (account.fullcode || account.code) ? "opacity-100" : "opacity-0"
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
            </div>
            <div className="space-y-2">
              <Label className="text-sm">片語內容 <span className="text-destructive">*</span></Label>
              <Input
                value={formContent}
                onChange={(e) => setFormContent(e.target.value)}
                placeholder="請輸入片語內容"
                className="border-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setAddDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSaveAdd}>
              確認
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 編輯對話框 */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader>
            <DialogTitle>編輯片語</DialogTitle>
            <DialogDescription className="sr-only">編輯片語的詳細資訊</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm">片語代號</Label>
              <Input value={formCode} disabled className="bg-muted border-2" />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">片語類型 <span className="text-destructive">*</span></Label>
              <Popover open={accountSearchOpen} onOpenChange={setAccountSearchOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className={cn(
                      "w-full justify-between",
                      !formAccountCode && "text-muted-foreground"
                    )}
                  >
                    {formAccountCode === "general" 
                      ? "通用片語"
                      : formAccountCode 
                        ? `${formAccountCode} - ${getAccountName(formAccountCode)}`
                        : "請選擇片語類型"}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[400px] p-0">
                  <Command>
                    <CommandInput 
                      placeholder="搜尋科目代號或名稱..." 
                      value={accountSearchQuery}
                      onValueChange={setAccountSearchQuery}
                    />
                    <CommandList>
                      <CommandEmpty>沒有找到科目</CommandEmpty>
                      <CommandGroup>
                        {/* 通用片語選項，始終顯示 */}
                        <CommandItem
                          value="general 通用片語"
                          onSelect={() => {
                            setFormAccountCode("general");
                            setAccountSearchOpen(false);
                            setAccountSearchQuery("");
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              formAccountCode === "general" ? "opacity-100" : "opacity-0"
                            )}
                          />
                          通用片語
                        </CommandItem>
                        {/* 科目選項，根據查詢過濾 */}
                        {accountSubjects
                          .filter((account) => {
                            if (!accountSearchQuery) return true;
                            const query = accountSearchQuery.toLowerCase();
                            return (
                              (account.fullcode || account.code || "").toLowerCase().includes(query) ||
                              (account.name || "").toLowerCase().includes(query)
                            );
                          })
                          .map((account) => (
                            <CommandItem
                              key={account.fullcode || account.code}
                              value={`${account.fullcode || account.code} ${account.name}`}
                              onSelect={() => {
                                setFormAccountCode(account.fullcode || account.code || "");
                                setAccountSearchOpen(false);
                                setAccountSearchQuery("");
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  formAccountCode === (account.fullcode || account.code) ? "opacity-100" : "opacity-0"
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
            </div>
            <div className="space-y-2">
              <Label className="text-sm">片語內容 <span className="text-destructive">*</span></Label>
              <Input
                value={formContent}
                onChange={(e) => setFormContent(e.target.value)}
                placeholder="請輸入片語內容"
                className="border-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setEditDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSaveEdit}>
              確認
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
              確定要刪除片語「{selectedPhrase?.content}」嗎？此操作無法復原。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>確認刪除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 批次刪除確認對話框 */}
      <AlertDialog open={batchDeleteDialogOpen} onOpenChange={setBatchDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認刪除</AlertDialogTitle>
            <AlertDialogDescription>
              確定要刪除選取的 {selectedPhrases.length} 筆片語嗎？此操作無法復原。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmBatchDelete}>確認刪除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
