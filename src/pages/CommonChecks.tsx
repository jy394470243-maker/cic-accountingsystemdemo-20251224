import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Eye, Pencil, Trash2, ChevronsUpDown, Check, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { checkService, CommonCheck } from "@/services/checkService";
import { bankAccountService, BankAccount } from "@/services/bankAccountService";
import { projectService, Project } from "@/services/projectService";

export default function CommonChecks() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [checkTypeFilter, setCheckTypeFilter] = useState<string>("all");
  const [selectedChecks, setSelectedChecks] = useState<string[]>([]);
  const [commonChecks, setCommonChecks] = useState<CommonCheck[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog states
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCheck, setSelectedCheck] = useState<CommonCheck | null>(null);

  // Edit form states
  const [editName, setEditName] = useState("");
  const [editCheckType, setEditCheckType] = useState("");
  const [editBankAccountId, setEditBankAccountId] = useState("");
  const [editBankAccountOpen, setEditBankAccountOpen] = useState(false);
  const [editAmount, setEditAmount] = useState("");
  const [editProjectId, setEditProjectId] = useState("");
  const [editProjectOpen, setEditProjectOpen] = useState(false);
  const [editPayee, setEditPayee] = useState("");
  const [editDescription, setEditDescription] = useState("");

  // 載入資料
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [checksResponse, accountsResponse, projectsResponse] = await Promise.all([
        checkService.getCommonChecks(),
        bankAccountService.getBankAccounts(),
        projectService.getProjects()
      ]);

      if (checksResponse.success && checksResponse.data) {
        setCommonChecks(checksResponse.data);
      }
      if (accountsResponse.success && accountsResponse.data) {
        setBankAccounts(accountsResponse.data);
      }
      if (projectsResponse.success && projectsResponse.data) {
        setProjects(projectsResponse.data);
      }
    } catch (error) {
      toast({
        title: "載入失敗",
        description: "無法載入常用支票資料",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 取得銀行帳戶顯示名稱
  const getBankAccountDisplay = (check: CommonCheck) => {
    if (check.bankName && check.bankAccountNumber) {
      return `${check.bankName} - ${check.bankAccountNumber}`;
    }
    if (check.bankAccountName && check.bankAccountNumber) {
      return `${check.bankAccountName} - ${check.bankAccountNumber}`;
    }
    return check.bankAccountId;
  };

  const filteredChecks = commonChecks.filter((check) => {
    const matchesSearch = 
      check.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      check.payee.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = checkTypeFilter === "all" || check.checkType === checkTypeFilter;
    return matchesSearch && matchesType;
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedChecks(filteredChecks.map((c) => c.id));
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

  const handleView = (check: CommonCheck) => {
    setSelectedCheck(check);
    setViewDialogOpen(true);
  };

  const handleEdit = (check: CommonCheck) => {
    setSelectedCheck(check);
    setEditName(check.name);
    setEditCheckType(check.checkType);
    setEditBankAccountId(check.bankAccountId);
    setEditAmount(check.amount?.toString() || "");
    setEditProjectId(check.projectId || "");
    setEditPayee(check.payee);
    setEditDescription(check.description || "");
    setEditDialogOpen(true);
  };

  const handleDelete = (check: CommonCheck) => {
    setSelectedCheck(check);
    setDeleteDialogOpen(true);
  };

  const handleConfirmEdit = async () => {
    if (!selectedCheck) return;

    try {
      const response = await checkService.updateCommonCheck(selectedCheck.id, {
        name: editName,
        checkType: editCheckType,
        bankAccountId: editBankAccountId,
        amount: editAmount ? parseFloat(editAmount) : null,
        payee: editPayee,
        projectId: editProjectId || null,
        description: editDescription || null,
      });

      if (response.success) {
        toast({
          title: "編輯成功",
          description: `常用支票「${editName}」已更新`,
        });
        setEditDialogOpen(false);
        loadData();
      } else {
        throw new Error(response.message || "更新失敗");
      }
    } catch (error: any) {
      toast({
        title: "編輯失敗",
        description: error.message || "無法更新常用支票",
        variant: "destructive",
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedCheck) return;

    try {
      const response = await checkService.deleteCommonCheck(selectedCheck.id);
      if (response.success) {
        toast({
          title: "刪除成功",
          description: `常用支票「${selectedCheck.name}」已刪除`,
        });
        setDeleteDialogOpen(false);
        loadData();
      } else {
        throw new Error(response.message || "刪除失敗");
      }
    } catch (error: any) {
      toast({
        title: "刪除失敗",
        description: error.message || "無法刪除常用支票",
        variant: "destructive",
      });
    }
  };

  const [perPage, setPerPage] = useState("10");
  
  // 分頁狀態
  const [currentPage, setCurrentPage] = useState(1);

  // 分頁計算邏輯
  const itemsPerPage = parseInt(perPage, 10);
  const totalPages = Math.ceil(filteredChecks.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedChecks = filteredChecks.slice(startIndex, endIndex);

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

  return (
    <>
      <div className="p-6 pt-4 w-full min-w-0">
        <div className="space-y-4 w-full min-w-0">
          {/* 頁面標題與按鈕 */}
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="shrink-0">
              <h1 className="text-2xl font-semibold text-foreground">常用支票管理</h1>
              <p className="text-muted-foreground mt-1">管理常用支票範本</p>
            </div>
            <div className="flex gap-3 flex-wrap">
              <Button onClick={() => navigate("/add-common-check")}>
                <Plus className="mr-2 h-4 w-4" />
                新增
              </Button>
            </div>
          </div>

          {/* 篩選區塊 */}
          <div className="w-full bg-card border border-border rounded-lg p-4">
            <div className="flex gap-3 items-center">
              <Select value={checkTypeFilter} onValueChange={setCheckTypeFilter}>
                <SelectTrigger className="w-[140px] border-2">
                  <SelectValue placeholder="支票類型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部類型</SelectItem>
                  <SelectItem value="開立">開立</SelectItem>
                  <SelectItem value="收受">收受</SelectItem>
                </SelectContent>
              </Select>
              <Input
                placeholder="搜尋名稱或受款人..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-[300px] border-2"
              />
              <Select value={perPage} onValueChange={setPerPage}>
                <SelectTrigger className="w-[120px] border-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">每頁 10 筆</SelectItem>
                  <SelectItem value="20">每頁 20 筆</SelectItem>
                  <SelectItem value="50">每頁 50 筆</SelectItem>
                  <SelectItem value="100">每頁 100 筆</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* 支票清單 */}
          <div className="w-full border rounded-lg bg-white overflow-auto">
            <Table className="min-w-max">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">
                    <Checkbox
                      checked={selectedChecks.length === filteredChecks.length && filteredChecks.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead className="w-[120px] whitespace-nowrap">操作</TableHead>
                  <TableHead className="min-w-[200px] whitespace-nowrap">名稱</TableHead>
                  <TableHead className="min-w-[100px] whitespace-nowrap">類型</TableHead>
                  <TableHead className="min-w-[200px] whitespace-nowrap">銀行帳戶</TableHead>
                  <TableHead className="min-w-[140px] whitespace-nowrap">金額</TableHead>
                  <TableHead className="min-w-[140px] whitespace-nowrap">受款人/付款人</TableHead>
                  <TableHead className="min-w-[200px] whitespace-nowrap">說明</TableHead>
                  <TableHead className="min-w-[150px] whitespace-nowrap">建立時間</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                      載入中...
                    </TableCell>
                  </TableRow>
                ) : paginatedChecks.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                      暫無資料
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedChecks.map((check) => (
                    <TableRow key={check.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedChecks.includes(check.id)}
                          onCheckedChange={(checked) => handleSelectCheck(check.id, checked as boolean)}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" onClick={() => handleView(check)}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(check)}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(check)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{check.name}</TableCell>
                      <TableCell>{check.checkType}</TableCell>
                      <TableCell>{getBankAccountDisplay(check)}</TableCell>
                      <TableCell>{check.amount ? `NT$ ${check.amount.toLocaleString()}` : "-"}</TableCell>
                      <TableCell>{check.payee}</TableCell>
                      <TableCell className="text-muted-foreground">{check.description || "-"}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {check.createdAt ? new Date(check.createdAt).toLocaleDateString('zh-TW') : "-"}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          {/* 分頁控制 */}
          {!loading && filteredChecks.length > 0 && (
            <div className="px-6 pb-6 border-t mt-4">
              <div className="flex flex-col items-center gap-3 pt-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>
                    顯示第 {startIndex + 1} - {Math.min(endIndex, filteredChecks.length)} 筆，共 {filteredChecks.length} 筆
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
        </div>
      </div>

      {/* 檢視對話框 */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader>
            <DialogTitle>檢視常用支票</DialogTitle>
            <DialogDescription className="sr-only">檢視常用支票的詳細資訊</DialogDescription>
          </DialogHeader>
          {selectedCheck && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-sm text-muted-foreground">範本名稱</Label>
                  <p className="font-medium">{selectedCheck.name}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-sm text-muted-foreground">支票類型</Label>
                  <p className="font-medium">{selectedCheck.checkType}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-sm text-muted-foreground">銀行帳戶</Label>
                  <p className="font-medium">{getBankAccountDisplay(selectedCheck)}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-sm text-muted-foreground">金額</Label>
                  <p className="font-medium">{selectedCheck.amount ? `NT$ ${selectedCheck.amount.toLocaleString()}` : "-"}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-sm text-muted-foreground">專案</Label>
                  <p className="font-medium">{selectedCheck.projectName || selectedCheck.projectCode || "-"}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-sm text-muted-foreground">受款人/付款人</Label>
                  <p className="font-medium">{selectedCheck.payee}</p>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-sm text-muted-foreground">說明</Label>
                <p className="font-medium">{selectedCheck.description || "-"}</p>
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

      {/* 編輯對話框 */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-[700px]">
          <DialogHeader>
            <DialogTitle>編輯常用支票</DialogTitle>
            <DialogDescription className="sr-only">編輯常用支票的詳細資訊</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Row 1: 範本名稱 + 支票類型 */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="editName" className="text-sm font-medium">範本名稱</Label>
                <Input
                  id="editName"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="例如：供應商A月結支票"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editCheckType" className="text-sm font-medium">支票類型</Label>
                <Select value={editCheckType} onValueChange={setEditCheckType}>
                  <SelectTrigger id="editCheckType">
                    <SelectValue placeholder="選擇支票類型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="開立">開立</SelectItem>
                    <SelectItem value="收受">收受</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Row 2: 銀行帳戶 + 金額 */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="editBankAccount" className="text-sm font-medium">銀行帳戶</Label>
                <Popover open={editBankAccountOpen} onOpenChange={setEditBankAccountOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      className={cn(
                        "w-full justify-between",
                        !editBankAccountId && "text-muted-foreground"
                      )}
                    >
                      {editBankAccountId
                        ? (() => {
                            const account = bankAccounts.find((a) => a.id === editBankAccountId);
                            return account
                              ? `${account.bankName || ""} - ${account.accountNumber}`
                              : "選擇銀行帳戶";
                          })()
                        : "選擇銀行帳戶"}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[400px] p-0 bg-background z-50">
                    <Command>
                      <CommandInput placeholder="搜尋銀行帳戶..." />
                      <CommandList>
                        <CommandEmpty>沒有找到銀行帳戶</CommandEmpty>
                        <CommandGroup>
                          {bankAccounts.map((account) => (
                            <CommandItem
                              key={account.id}
                              value={`${account.bankName || ""} ${account.accountNumber} ${account.accountName}`}
                              onSelect={() => {
                                setEditBankAccountId(account.id);
                                setEditBankAccountOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  editBankAccountId === account.id ? "opacity-100" : "opacity-0"
                                )}
                              />
                              <div className="flex flex-col">
                                <span className="font-medium">
                                  {account.bankName || ""} - {account.accountNumber}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {account.accountName}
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
              <div className="space-y-2">
                <Label htmlFor="editAmount" className="text-sm font-medium">預設金額</Label>
                <Input
                  id="editAmount"
                  type="number"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  placeholder="請輸入預設金額（選填）"
                />
              </div>
            </div>

            {/* Row 3: 專案 + 受款人/付款人 */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="editProject" className="text-sm font-medium">專案</Label>
                <Popover open={editProjectOpen} onOpenChange={setEditProjectOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      className={cn(
                        "w-full justify-between",
                        !editProjectId && "text-muted-foreground"
                      )}
                    >
                      {editProjectId
                        ? (() => {
                            const project = projects.find((p) => p.id === editProjectId);
                            return project
                              ? `${project.code} - ${project.name}`
                              : "選擇專案";
                          })()
                        : "選擇專案"}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[400px] p-0 bg-background z-50">
                    <Command>
                      <CommandInput placeholder="搜尋專案..." />
                      <CommandList>
                        <CommandEmpty>沒有找到專案</CommandEmpty>
                        <CommandGroup>
                          {projects.map((project) => (
                            <CommandItem
                              key={project.id}
                              value={`${project.code} ${project.name} ${project.company || ""}`}
                              onSelect={() => {
                                setEditProjectId(project.id);
                                setEditProjectOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  editProjectId === project.id ? "opacity-100" : "opacity-0"
                                )}
                              />
                              <div className="flex flex-col">
                                <span className="font-medium">
                                  {project.code} - {project.name}
                                </span>
                                {project.company && (
                                  <span className="text-xs text-muted-foreground">
                                    {project.company}
                                  </span>
                                )}
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="editPayee" className="text-sm font-medium">受款人/付款人</Label>
                <Input
                  id="editPayee"
                  value={editPayee}
                  onChange={(e) => setEditPayee(e.target.value)}
                  placeholder="請輸入受款人或付款人"
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="editDescription" className="text-sm font-medium">範本說明</Label>
              <Textarea
                id="editDescription"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="請輸入範本說明"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="secondary" onClick={() => setEditDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleConfirmEdit}>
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
              確定要刪除常用支票「{selectedCheck?.name}」嗎？此操作無法復原。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              確認刪除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}