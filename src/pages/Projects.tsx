import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pencil, Trash2, Plus, X, ArrowUpDown, ArrowUp, ArrowDown, ChevronsUpDown, Check, Calendar as CalendarIcon, Download, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";
import { useEffect } from "react";
import { projectService, type Project } from "@/services/projectService";
import { userService, type User } from "@/services/userService";
import { customerService, type Customer } from "@/services/customerService";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

type ProjectStatus = "規劃中" | "進行中" | "已結案" | "已暫停";

const Projects = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [searchField, setSearchField] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | "all">("進行中");
  const [filters, setFilters] = useState<Array<{ id: number; field: string; value: string }>>([]);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [editedProject, setEditedProject] = useState<Project | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [viewingProject, setViewingProject] = useState<Project | null>(null);
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [selectedProjects, setSelectedProjects] = useState<Set<string>>(new Set());
  const [isBatchDeleteDialogOpen, setIsBatchDeleteDialogOpen] = useState(false);

  // 編輯表單的狀態
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [dateOpen, setDateOpen] = useState(false);
  const [companyOpen, setCompanyOpen] = useState(false);
  const [projectManagerOpen, setProjectManagerOpen] = useState(false);
  const [accountingManagerOpen, setAccountingManagerOpen] = useState(false);
  const [accountingSupervisorOpen, setAccountingSupervisorOpen] = useState(false);
  const [payerOpen, setPayerOpen] = useState(false);
  const [payeeOpen, setPayeeOpen] = useState(false);
  const [collectionStaffOpen, setCollectionStaffOpen] = useState(false);

  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [projectRes, userRes, customerRes] = await Promise.all([
        projectService.getProjects(),
        userService.getUsers(),
        customerService.getCustomers()
      ]);

      if (projectRes.success && projectRes.data) {
        setProjects(projectRes.data);
      }
      if (userRes.success && userRes.data) {
        setUsers(userRes.data);
      }
      if (customerRes.success && customerRes.data) {
        setCustomers(customerRes.data);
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

  // 格式化日期，只顯示日期部分（去掉時間）
  const formatDateOnly = (dateString: string | undefined | null): string => {
    if (!dateString) return '-';
    
    // 如果是 ISO 格式（包含 T），只取日期部分
    if (dateString.includes('T')) {
      return dateString.split('T')[0];
    }
    
    // 如果已經是 YYYY-MM-DD 格式，直接返回
    if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
      return dateString;
    }
    
    // 嘗試解析為日期
    try {
      const date = new Date(dateString);
      if (!isNaN(date.getTime())) {
        return date.toISOString().split('T')[0];
      }
    } catch (e) {
      // 解析失敗，返回原值
    }
    
    return dateString;
  };

  const getStatusBadgeVariant = (status: ProjectStatus) => {
    switch (status) {
      case "規劃中":
        return "secondary";
      case "進行中":
        return "default";
      case "已結案":
        return "outline";
      case "已暫停":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const getSortIcon = (field: string) => {
    if (sortField !== field) {
      return <ArrowUpDown className="ml-2 h-4 w-4" />;
    }
    return sortDirection === "asc" ? <ArrowUp className="ml-2 h-4 w-4" /> : <ArrowDown className="ml-2 h-4 w-4" />;
  };

  const [perPage, setPerPage] = useState("10");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredProjects = projects.filter((project) => {
    const searchLower = searchTerm.toLowerCase();

    // 根據選擇的欄位進行搜尋
    let matchesSearch = true;
    if (searchTerm) {
      if (!searchField || searchField === "all") {
        // 全選：搜尋所有欄位
        matchesSearch =
          project.code.toLowerCase().includes(searchLower) ||
          project.name.toLowerCase().includes(searchLower) ||
          project.company.toLowerCase().includes(searchLower) ||
          project.projectManager.toLowerCase().includes(searchLower) ||
          project.accountingManager.toLowerCase().includes(searchLower) ||
          project.collectionStaff.toLowerCase().includes(searchLower);
      } else if (searchField === "code") {
        matchesSearch = project.code.toLowerCase().includes(searchLower);
      } else if (searchField === "name") {
        matchesSearch = project.name.toLowerCase().includes(searchLower);
      } else if (searchField === "company") {
        matchesSearch = project.company.toLowerCase().includes(searchLower);
      } else if (searchField === "projectManager") {
        matchesSearch = project.projectManager.toLowerCase().includes(searchLower);
      } else if (searchField === "accountingManager") {
        matchesSearch = project.accountingManager.toLowerCase().includes(searchLower);
      } else if (searchField === "collectionStaff") {
        matchesSearch = project.collectionStaff.toLowerCase().includes(searchLower);
      }
    }

    const matchesStatus = statusFilter === "all" || project.status === statusFilter;

    return matchesSearch && matchesStatus;
  }).sort((a, b) => {
    if (!sortField) return 0;

    let aValue: any = a[sortField as keyof Project];
    let bValue: any = b[sortField as keyof Project];

    if (sortDirection === "asc") {
      return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
    } else {
      return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
    }
  });

  // 分頁計算邏輯
  const itemsPerPage = parseInt(perPage, 10);
  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedProjects = filteredProjects.slice(startIndex, endIndex);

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

  const handleDelete = async (id: string) => {
    try {
      const response = await projectService.deleteProject(id);
      if (response.success) {
        setProjects(projects.filter(p => p.id !== id));
        toast({
          title: "刪除成功",
          description: "專案已成功刪除",
        });
      } else {
        toast({
          title: "刪除失敗",
          description: response.error || "無法刪除專案",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "刪除出錯",
        description: "操作時發生錯誤",
        variant: "destructive",
      });
    }
  };

  const handleView = (project: Project) => {
    setViewingProject(project);
    setViewDialogOpen(true);
  };

  const handleEdit = (project: Project) => {
    setCurrentProject(project);
    setEditedProject({ ...project });
    // 設置日期範圍
    if (project.startDate && project.endDate) {
      setDateRange({
        from: new Date(project.startDate),
        to: new Date(project.endDate)
      });
    } else if (project.startDate) {
      setDateRange({
        from: new Date(project.startDate),
        to: new Date(project.startDate)
      });
    }
    setEditDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (editedProject && dateRange?.from) {
      const updatedData = {
        ...editedProject,
        startDate: format(dateRange.from, "yyyy-MM-dd"),
        endDate: dateRange.to ? format(dateRange.to, "yyyy-MM-dd") : format(dateRange.from, "yyyy-MM-dd")
      };

      try {
        const response = await projectService.updateProject(updatedData.id, updatedData);
        if (response.success && response.data) {
          setProjects(projects.map(p =>
            p.id === updatedData.id ? response.data! : p
          ));
          toast({
            title: "更新成功",
            description: "專案資訊已更新",
          });
          setEditDialogOpen(false);
          setEditedProject(null);
          setCurrentProject(null);
          setDateRange(undefined);
        } else {
          toast({
            title: "更新失敗",
            description: response.error || "無法更新專案",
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

  const handleEditFieldChange = (field: keyof Project, value: any) => {
    if (editedProject) {
      setEditedProject({ ...editedProject, [field]: value });
    }
  };

  return (
    <>
      <div className="p-6 pt-4 w-full min-w-0">
        <div className="space-y-4 w-full min-w-0">
          {/* 頁面標題與按鈕 */}
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="shrink-0">
              <h1 className="text-2xl font-semibold text-foreground">專案管理</h1>
              <p className="text-muted-foreground mt-1">管理和查看所有專案記錄</p>
            </div>
            <div className="flex gap-3 flex-wrap">
              <Button onClick={() => navigate("/add-project")}>
                <Plus className="mr-2 h-4 w-4" />
                新增
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  if (selectedProjects.size === 0) {
                    toast({
                      title: "請選擇專案",
                      description: "請至少選擇一個專案進行刪除",
                      variant: "destructive",
                    });
                    return;
                  }
                  // 檢查是否有已結案的專案
                  const selectedItems = projects.filter(p => selectedProjects.has(p.id));
                  const hasCompleted = selectedItems.some(p => p.status === "已結案");
                  if (hasCompleted) {
                    toast({
                      title: "無法刪除",
                      description: "已結案的專案無法刪除，請取消勾選已結案專案後再試",
                      variant: "destructive",
                    });
                    return;
                  }
                  setIsBatchDeleteDialogOpen(true);
                }}
                disabled={selectedProjects.size === 0}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                刪除
              </Button>
            </div>
          </div>

          {/* 篩選區塊 */}
          <div className="w-full bg-card border border-border rounded-lg p-4">
            <div className="flex flex-col gap-2">
              <div className="flex gap-3 items-center">
                <Select value={searchField} onValueChange={setSearchField}>
                  <SelectTrigger className="w-[140px] border-2">
                    <SelectValue placeholder="搜尋欄位" />
                  </SelectTrigger>
                  <SelectContent className="bg-background z-50">
                    <SelectItem value="all">全選</SelectItem>
                    <SelectItem value="code">專案代號</SelectItem>
                    <SelectItem value="name">專案名稱</SelectItem>
                    <SelectItem value="company">公司</SelectItem>
                    <SelectItem value="projectManager">專案負責人</SelectItem>
                    <SelectItem value="accountingManager">會計負責人</SelectItem>
                    <SelectItem value="collectionStaff">收納人員</SelectItem>
                  </SelectContent>
                </Select>
                <div className="relative w-[300px]">
                  <Input
                    placeholder="請輸入搜尋條件..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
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
                <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as ProjectStatus | "all")}>
                  <SelectTrigger className="w-[140px] border-2">
                    <SelectValue placeholder="狀態" />
                  </SelectTrigger>
                  <SelectContent className="bg-background z-50">
                    <SelectItem value="all">全部狀態</SelectItem>
                    <SelectItem value="進行中">進行中</SelectItem>
                    <SelectItem value="已結案">已結案</SelectItem>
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
                    <SelectTrigger className="w-[140px] border-2">
                      <SelectValue placeholder="搜尋欄位" />
                    </SelectTrigger>
                    <SelectContent className="bg-background z-50">
                      <SelectItem value="code">專案代號</SelectItem>
                      <SelectItem value="name">專案名稱</SelectItem>
                      <SelectItem value="company">公司</SelectItem>
                      <SelectItem value="projectManager">專案負責人</SelectItem>
                      <SelectItem value="accountingManager">會計負責人</SelectItem>
                      <SelectItem value="collectionStaff">收納人員</SelectItem>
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

          {/* 表格區塊 */}
          <Card className="w-full">
            <CardContent className="p-6">
              <Table className="min-w-max">
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="w-[50px]">
                      <Checkbox
                        checked={filteredProjects.length > 0 && filteredProjects.every(p => selectedProjects.has(p.id))}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedProjects(new Set(filteredProjects.map(p => p.id)));
                          } else {
                            setSelectedProjects(new Set());
                          }
                        }}
                      />
                    </TableHead>
                    <TableHead className="w-[120px] whitespace-nowrap">操作</TableHead>
                    <TableHead className="min-w-[140px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort("code")}
                        className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                      >
                        專案代號
                        {getSortIcon("code")}
                      </Button>
                    </TableHead>
                    <TableHead className="min-w-[200px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort("name")}
                        className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                      >
                        專案名稱
                        {getSortIcon("name")}
                      </Button>
                    </TableHead>
                    <TableHead className="min-w-[140px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort("company")}
                        className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                      >
                        公司
                        {getSortIcon("company")}
                      </Button>
                    </TableHead>
                    <TableHead className="min-w-[140px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort("projectManager")}
                        className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                      >
                        專案負責人
                        {getSortIcon("projectManager")}
                      </Button>
                    </TableHead>
                    <TableHead className="min-w-[140px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort("accountingManager")}
                        className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                      >
                        會計負責人
                        {getSortIcon("accountingManager")}
                      </Button>
                    </TableHead>
                    <TableHead className="min-w-[140px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort("collectionStaff")}
                        className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                      >
                        收納人員
                        {getSortIcon("collectionStaff")}
                      </Button>
                    </TableHead>
                    <TableHead className="min-w-[120px]">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort("status")}
                        className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                      >
                        狀態
                        {getSortIcon("status")}
                      </Button>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProjects.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                        沒有找到符合的專案
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedProjects.map((project) => (
                      <TableRow key={project.id} className="hover:bg-muted/30">
                        <TableCell>
                          <Checkbox
                            checked={selectedProjects.has(project.id)}
                            onCheckedChange={(checked) => {
                              const newSelected = new Set(selectedProjects);
                              if (checked) {
                                newSelected.add(project.id);
                              } else {
                                newSelected.delete(project.id);
                              }
                              setSelectedProjects(newSelected);
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleView(project)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleEdit(project)}
                              disabled={project.status === "已結案"}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-destructive hover:text-destructive"
                                  disabled={project.status === "已結案"}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>確認刪除</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    確定要刪除此專案嗎？此操作無法復原。
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>取消</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(project.id)}>
                                    確認刪除
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{project.code}</TableCell>
                        <TableCell>{project.name}</TableCell>
                        <TableCell>{project.company}</TableCell>
                        <TableCell>{project.projectManager}</TableCell>
                        <TableCell>{project.accountingManager}</TableCell>
                        <TableCell>{project.collectionStaff}</TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(project.status as ProjectStatus)}>
                            {project.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              {/* 分頁控制 */}
              {!isLoading && filteredProjects.length > 0 && (
                <div className="px-6 pb-6 border-t mt-4">
                  <div className="flex flex-col items-center gap-3 pt-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>
                        顯示第 {startIndex + 1} - {Math.min(endIndex, filteredProjects.length)} 筆，共 {filteredProjects.length} 筆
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
      </div>

      {/* 編輯對話框 */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>編輯專案</DialogTitle>
            <DialogDescription className="sr-only">編輯專案資訊</DialogDescription>
          </DialogHeader>
          {editedProject && (
            <div className="space-y-4">
              <Card>
                <CardContent className="p-6 space-y-4">
                  {/* 第一列：專案代號、專案名稱、專案負責人 */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="code" className="text-sm">
                        專案代號 <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="code"
                        value={editedProject.code}
                        disabled
                        className="bg-muted border-2 h-9"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="name" className="text-sm">
                        專案名稱 <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="name"
                        value={editedProject.name}
                        onChange={(e) => handleEditFieldChange("name", e.target.value)}
                        className="border-2 h-9"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="projectManager" className="text-sm">
                        專案負責人 <span className="text-destructive">*</span>
                      </Label>
                      <Popover open={projectManagerOpen} onOpenChange={setProjectManagerOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            className={cn(
                              "w-full h-9 justify-between border-2",
                              !editedProject.projectManager && "text-muted-foreground"
                            )}
                          >
                            {editedProject.projectManager || "選擇專案負責人"}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0 bg-background z-50">
                          <Command>
                            <CommandInput placeholder="搜尋代號或姓名..." />
                            <CommandList>
                              <CommandEmpty>沒有找到人員</CommandEmpty>
                              <CommandGroup>
                                {users.map((user) => (
                                  <CommandItem
                                    key={user.id}
                                    value={`${user.userCode} ${user.username}`}
                                    onSelect={() => {
                                      handleEditFieldChange("projectManager", user.username);
                                      setProjectManagerOpen(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        editedProject.projectManager === user.username
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                    <div className="flex flex-col">
                                      <span>{user.username}</span>
                                      <span className="text-xs text-muted-foreground">
                                        {user.userCode}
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

                  {/* 第二列：公司、專案日期、狀態 */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="company" className="text-sm">
                        公司 <span className="text-destructive">*</span>
                      </Label>
                      <Popover open={companyOpen} onOpenChange={setCompanyOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            className={cn(
                              "w-full h-9 justify-between border-2",
                              !editedProject.company && "text-muted-foreground"
                            )}
                          >
                            {editedProject.company || "選擇公司"}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0 bg-background z-50">
                          <Command>
                            <CommandInput placeholder="搜尋代號或名稱..." />
                            <CommandList>
                              <CommandEmpty>沒有找到公司</CommandEmpty>
                              <CommandGroup>
                                {customers.map((customer) => (
                                  <CommandItem
                                    key={customer.id}
                                    value={`${customer.companyCode || ""} ${customer.companyName}`}
                                    onSelect={() => {
                                      handleEditFieldChange("company", customer.companyName);
                                      setCompanyOpen(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        editedProject.company === customer.companyName
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                    <div className="flex flex-col">
                                      <span>{customer.companyName}</span>
                                      <span className="text-xs text-muted-foreground">
                                        {customer.companyCode} - {customer.companyCategory}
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
                    <div className="space-y-1">
                      <Label className="text-sm">
                        專案日期 <span className="text-destructive">*</span>
                      </Label>
                      <Popover open={dateOpen} onOpenChange={setDateOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full h-9 justify-start text-left font-normal border-2",
                              !dateRange && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {dateRange?.from ? (
                              dateRange.to && dateRange.from.getTime() !== dateRange.to.getTime() ? (
                                <>
                                  {format(dateRange.from, "yyyy/MM/dd")} -{" "}
                                  {format(dateRange.to, "yyyy/MM/dd")}
                                </>
                              ) : (
                                format(dateRange.from, "yyyy/MM/dd")
                              )
                            ) : (
                              <span>選擇日期或日期區間</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 bg-background z-50" align="start">
                          <Calendar
                            initialFocus
                            mode="range"
                            defaultMonth={dateRange?.from}
                            selected={dateRange}
                            onSelect={setDateRange}
                            numberOfMonths={2}
                            className="pointer-events-auto"
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="status" className="text-sm">
                        狀態 <span className="text-destructive">*</span>
                      </Label>
                      <Select
                        value={editedProject.status}
                        onValueChange={(value: ProjectStatus) => handleEditFieldChange("status", value)}
                      >
                        <SelectTrigger id="status" className="border-2 h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-background z-50">
                          <SelectItem value="規劃中">規劃中</SelectItem>
                          <SelectItem value="進行中">進行中</SelectItem>
                          <SelectItem value="已結案">已結案</SelectItem>
                          <SelectItem value="已暫停">已暫停</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* 第三列：會計主管、會計人員、收納人員 */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="accountingSupervisor" className="text-sm">
                        會計主管 <span className="text-destructive">*</span>
                      </Label>
                      <Popover open={accountingSupervisorOpen} onOpenChange={setAccountingSupervisorOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            className={cn(
                              "w-full h-9 justify-between border-2",
                              !editedProject.accountingSupervisor && "text-muted-foreground"
                            )}
                          >
                            {editedProject.accountingSupervisor || "選擇會計主管"}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0 bg-background z-50">
                          <Command>
                            <CommandInput placeholder="搜尋代號或姓名..." />
                            <CommandList>
                              <CommandEmpty>沒有找到人員</CommandEmpty>
                              <CommandGroup>
                                {users.map((user) => (
                                  <CommandItem
                                    key={user.id}
                                    value={`${user.userCode} ${user.username}`}
                                    onSelect={() => {
                                      handleEditFieldChange("accountingSupervisor", user.username);
                                      setAccountingSupervisorOpen(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        editedProject.accountingSupervisor === user.username
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                    <div className="flex flex-col">
                                      <span>{user.username}</span>
                                      <span className="text-xs text-muted-foreground">
                                        {user.userCode}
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
                    <div className="space-y-1">
                      <Label htmlFor="accountingManager" className="text-sm">
                        會計人員 <span className="text-destructive">*</span>
                      </Label>
                      <Popover open={accountingManagerOpen} onOpenChange={setAccountingManagerOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            className={cn(
                              "w-full h-9 justify-between border-2",
                              !editedProject.accountingManager && "text-muted-foreground"
                            )}
                          >
                            {editedProject.accountingManager || "選擇會計人員"}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0 bg-background z-50">
                          <Command>
                            <CommandInput placeholder="搜尋代號或姓名..." />
                            <CommandList>
                              <CommandEmpty>沒有找到人員</CommandEmpty>
                              <CommandGroup>
                                {users.map((user) => (
                                  <CommandItem
                                    key={user.id}
                                    value={`${user.userCode} ${user.username}`}
                                    onSelect={() => {
                                      handleEditFieldChange("accountingManager", user.username);
                                      setAccountingManagerOpen(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        editedProject.accountingManager === user.username
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                    <div className="flex flex-col">
                                      <span>{user.username}</span>
                                      <span className="text-xs text-muted-foreground">
                                        {user.userCode}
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
                    <div className="space-y-1">
                      <Label htmlFor="collectionStaff" className="text-sm">
                        收納人員 <span className="text-destructive">*</span>
                      </Label>
                      <Popover open={collectionStaffOpen} onOpenChange={setCollectionStaffOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            className={cn(
                              "w-full h-9 justify-between border-2",
                              !editedProject.collectionStaff && "text-muted-foreground"
                            )}
                          >
                            {editedProject.collectionStaff || "選擇收納人員"}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0 bg-background z-50">
                          <Command>
                            <CommandInput placeholder="搜尋代號或姓名..." />
                            <CommandList>
                              <CommandEmpty>沒有找到人員</CommandEmpty>
                              <CommandGroup>
                                {users.map((user) => (
                                  <CommandItem
                                    key={user.id}
                                    value={`${user.userCode} ${user.username}`}
                                    onSelect={() => {
                                      handleEditFieldChange("collectionStaff", user.username);
                                      setCollectionStaffOpen(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        editedProject.collectionStaff === user.username
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                    <div className="flex flex-col">
                                      <span>{user.username}</span>
                                      <span className="text-xs text-muted-foreground">
                                        {user.userCode}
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

                  {/* 第四列：收款人員、付款人員 */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="payee" className="text-sm">
                        收款人員 <span className="text-destructive">*</span>
                      </Label>
                      <Popover open={payeeOpen} onOpenChange={setPayeeOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            className={cn(
                              "w-full h-9 justify-between border-2",
                              !editedProject.payee && "text-muted-foreground"
                            )}
                          >
                            {editedProject.payee || "選擇收款人員"}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0 bg-background z-50">
                          <Command>
                            <CommandInput placeholder="搜尋代號或姓名..." />
                            <CommandList>
                              <CommandEmpty>沒有找到人員</CommandEmpty>
                              <CommandGroup>
                                {users.map((user) => (
                                  <CommandItem
                                    key={user.id}
                                    value={`${user.userCode} ${user.username}`}
                                    onSelect={() => {
                                      handleEditFieldChange("payee", user.username);
                                      setPayeeOpen(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        editedProject.payee === user.username
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                    <div className="flex flex-col">
                                      <span>{user.username}</span>
                                      <span className="text-xs text-muted-foreground">
                                        {user.userCode}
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
                    <div className="space-y-1">
                      <Label htmlFor="payer" className="text-sm">
                        付款人員 <span className="text-destructive">*</span>
                      </Label>
                      <Popover open={payerOpen} onOpenChange={setPayerOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            className={cn(
                              "w-full h-9 justify-between border-2",
                              !editedProject.payer && "text-muted-foreground"
                            )}
                          >
                            {editedProject.payer || "選擇付款人員"}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0 bg-background z-50">
                          <Command>
                            <CommandInput placeholder="搜尋代號或姓名..." />
                            <CommandList>
                              <CommandEmpty>沒有找到人員</CommandEmpty>
                              <CommandGroup>
                                {users.map((user) => (
                                  <CommandItem
                                    key={user.id}
                                    value={`${user.userCode} ${user.username}`}
                                    onSelect={() => {
                                      handleEditFieldChange("payer", user.username);
                                      setPayerOpen(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        editedProject.payer === user.username
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                    <div className="flex flex-col">
                                      <span>{user.username}</span>
                                      <span className="text-xs text-muted-foreground">
                                        {user.userCode}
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
                </CardContent>
              </Card>
            </div>
          )}
          <DialogFooter className="justify-center sm:justify-center">
            <Button variant="secondary" onClick={() => setEditDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSaveEdit}>
              確認
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 檢視對話框 */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>檢視專案</DialogTitle>
            <DialogDescription className="sr-only">專案詳細資訊</DialogDescription>
          </DialogHeader>
          {viewingProject && (
            <div className="space-y-4">
              <Card>
                <CardContent className="p-6 space-y-4">
                  {/* 第一列：專案代號、專案名稱、專案負責人 */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-sm">專案代號</Label>
                      <Input value={viewingProject.code} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">專案名稱</Label>
                      <Input value={viewingProject.name} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">專案負責人</Label>
                      <Input value={viewingProject.projectManager} disabled className="bg-muted border-2 h-9" />
                    </div>
                  </div>

                  {/* 第二列：公司、專案日期、狀態 */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-sm">公司</Label>
                      <Input value={viewingProject.company} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">專案日期</Label>
                      <Input value={`${formatDateOnly(viewingProject.startDate)} - ${formatDateOnly(viewingProject.endDate)}`} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">狀態</Label>
                      <Input value={viewingProject.status} disabled className="bg-muted border-2 h-9" />
                    </div>
                  </div>

                  {/* 第三列：會計主管、會計人員、收納人員 */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-sm">會計主管</Label>
                      <Input value={viewingProject.accountingSupervisor} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">會計人員</Label>
                      <Input value={viewingProject.accountingManager} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">收納人員</Label>
                      <Input value={viewingProject.collectionStaff} disabled className="bg-muted border-2 h-9" />
                    </div>
                  </div>

                  {/* 第四列：收款人員、付款人員 */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-sm">收款人員</Label>
                      <Input value={viewingProject.payee} disabled className="bg-muted border-2 h-9" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-sm">付款人員</Label>
                      <Input value={viewingProject.payer} disabled className="bg-muted border-2 h-9" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          <DialogFooter className="justify-center sm:justify-center">
            <Button variant="secondary" onClick={() => setViewDialogOpen(false)}>
              關閉
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 批次刪除對話框 */}
      <AlertDialog open={isBatchDeleteDialogOpen} onOpenChange={setIsBatchDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認刪除</AlertDialogTitle>
            <AlertDialogDescription>
              確定要刪除選中的 {selectedProjects.size} 個專案嗎？此操作無法復原。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={() => {
              setProjects(projects.filter(p => !selectedProjects.has(p.id)));
              setSelectedProjects(new Set());
              setIsBatchDeleteDialogOpen(false);
              toast({
                title: "刪除成功",
                description: `已成功刪除 ${selectedProjects.size} 個專案`,
              });
            }}>
              確認刪除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default Projects;
