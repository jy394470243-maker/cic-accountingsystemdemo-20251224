import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Eye, Pencil, Trash2, Plus, X, Search, Download, ChevronDown, ArrowUpDown, ArrowUp, ArrowDown, ToggleLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import * as XLSX from 'xlsx';

import { useEffect, useCallback } from "react";
import { roleService, Role, Permission, RoleStatus } from "@/services/roleService";

const searchFields = [
  { value: "roleCode", label: "角色代號" },
  { value: "roleName", label: "角色名稱" },
  { value: "description", label: "角色描述" },
];

type SearchCondition = {
  id: string;
  field: string;
  value: string;
};

type SortField = keyof Role | null;
type SortOrder = 'asc' | 'desc';

const RoleManagement = () => {
  const navigate = useNavigate();
  const [roles, setRoles] = useState<Role[]>([]);
  const [filteredRoles, setFilteredRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [searchConditions, setSearchConditions] = useState<SearchCondition[]>([]);
  const [statusFilter, setStatusFilter] = useState<RoleStatus | "全部">("全部");
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [batchStatusDialogOpen, setBatchStatusDialogOpen] = useState(false);
  const [batchStatusValue, setBatchStatusValue] = useState<RoleStatus>("已啟用");
  const [currentRole, setCurrentRole] = useState<Role | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [sortField, setSortField] = useState<SortField>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  // 初始化數據
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [rolesRes, permissionsRes] = await Promise.all([
        roleService.getRoles(),
        roleService.getPermissions()
      ]);

      if (rolesRes.success && rolesRes.data) {
        setRoles(rolesRes.data);
        setFilteredRoles(rolesRes.data);
      }
      if (permissionsRes.success && permissionsRes.data) {
        setPermissions(permissionsRes.data);
      }
    } catch (error) {
      toast.error("載入資料失敗");
    }
  };

  // 搜尋處理
  const handleSearch = useCallback(() => {
    let filtered = [...roles];

    // 狀態篩選
    if (statusFilter !== "全部") {
      filtered = filtered.filter(role => role.status === statusFilter);
    }

    // 搜尋條件
    if (searchConditions.length > 0) {
      filtered = filtered.filter(role => {
        return searchConditions.every(condition => {
          if (!condition.field || !condition.value.trim()) return true;
          const fieldValue = String(role[condition.field as keyof Role] || '').toLowerCase();
          return fieldValue.includes(condition.value.toLowerCase().trim());
        });
      });
    }

    setFilteredRoles(filtered);
  }, [roles, statusFilter, searchConditions]);

  // 當搜尋條件或狀態篩選改變時，自動觸發搜尋
  useEffect(() => {
    handleSearch();
  }, [handleSearch]);

  // 新增搜尋條件
  const addSearchCondition = () => {
    setSearchConditions([...searchConditions, { id: Date.now().toString(), field: "", value: "" }]);
  };

  // 移除搜尋條件
  const removeSearchCondition = (id: string) => {
    setSearchConditions(searchConditions.filter(c => c.id !== id));
  };

  // 更新搜尋條件
  const updateSearchCondition = (id: string, field: string, value: string) => {
    setSearchConditions(searchConditions.map(c =>
      c.id === id ? { ...c, [field]: value } : c
    ));
  };

  // 清除所有搜尋條件
  const clearAllSearchConditions = () => {
    setSearchConditions([]);
    setStatusFilter("全部");
    setFilteredRoles(roles);
  };

  // 排序處理
  const handleSort = (field: SortField) => {
    if (field === sortField) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="w-4 h-4" />;
    return sortOrder === 'asc' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />;
  };

  // 應用排序
  const sortedRoles = [...filteredRoles].sort((a, b) => {
    if (!sortField) return 0;

    const aValue = a[sortField];
    const bValue = b[sortField];

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortOrder === 'asc'
        ? aValue.localeCompare(bValue, 'zh-TW')
        : bValue.localeCompare(aValue, 'zh-TW');
    }

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
    }

    return 0;
  });

  // 全選/取消全選
  const handleSelectAll = (checked: boolean) => {
    setSelectedRoles(checked ? sortedRoles.map(r => r.id) : []);
  };

  // 選擇單一角色
  const handleSelectRole = (id: string, checked: boolean) => {
    setSelectedRoles(checked
      ? [...selectedRoles, id]
      : selectedRoles.filter(rid => rid !== id)
    );
  };

  // 查看角色
  const handleViewRole = (role: Role) => {
    setCurrentRole(role);
    setIsViewMode(true);
    setViewDialogOpen(true);
  };

  // 編輯角色
  const handleEditRole = (role: Role) => {
    setCurrentRole({ ...role });
    setIsViewMode(false);
    setEditDialogOpen(true);
  };

  // 新增角色
  const handleAddRole = () => {
    const newRole: Role = {
      id: Date.now().toString(),
      roleCode: "",
      roleName: "",
      description: "",
      permissions: [],
      status: "已啟用",
      userCount: 0,
      createdDate: new Date().toISOString().split('T')[0],
      updatedDate: new Date().toISOString().split('T')[0],
    };
    setCurrentRole(newRole);
    setIsViewMode(false);
    setEditDialogOpen(true);
  };

  // 儲存角色
  const handleSaveRole = async () => {
    if (!currentRole) return;

    if (!currentRole.roleCode || !currentRole.roleName) {
      toast.error("請填寫必填欄位");
      return;
    }

    try {
      if (currentRole.id && roles.some(r => r.id === currentRole.id)) {
        // Update
        const res = await roleService.updateRole(currentRole.id, currentRole);
        if (res.success) {
          toast.success("角色已更新");
          fetchData(); // Reload data
        } else {
          toast.error(res.error || "更新失敗");
        }
      } else {
        // Create
        const res = await roleService.createRole(currentRole);
        if (res.success) {
          toast.success("角色已新增");
          fetchData(); // Reload data
        } else {
          toast.error(res.error || "新增失敗");
        }
      }
      setEditDialogOpen(false);
      setCurrentRole(null);
    } catch (error) {
      toast.error("儲存失敗");
    }
  };

  // 刪除角色
  const handleDeleteRole = (role: Role) => {
    setCurrentRole(role);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!currentRole) return;

    if (currentRole.userCount > 0) {
      toast.error(`無法刪除，目前有 ${currentRole.userCount} 位使用者使用此角色`);
      setDeleteDialogOpen(false);
      return;
    }

    try {
      const res = await roleService.deleteRole(currentRole.id);
      if (res.success) {
        toast.success("角色已刪除");
        fetchData();
      } else {
        toast.error(res.error || "刪除失敗");
      }
    } catch (error) {
      toast.error("刪除失敗");
    }
    setDeleteDialogOpen(false);
    setCurrentRole(null);
  };

  // 批次狀態更新
  const handleBatchStatusUpdate = () => {
    if (selectedRoles.length === 0) {
      toast.error("請先選擇要更新的角色");
      return;
    }
    setBatchStatusDialogOpen(true);
  };

  const confirmBatchStatusUpdate = () => {
    const updatedRoles = roles.map(role =>
      selectedRoles.includes(role.id)
        ? { ...role, status: batchStatusValue, updatedDate: new Date().toISOString().split('T')[0] }
        : role
    );
    setRoles(updatedRoles);
    setFilteredRoles(updatedRoles);
    setSelectedRoles([]);
    toast.success(`已更新 ${selectedRoles.length} 個角色狀態為「${batchStatusValue}」`);
    setBatchStatusDialogOpen(false);
  };

  // 匯出Excel
  const handleExport = () => {
    const exportData = sortedRoles.map(role => ({
      '角色代號': role.roleCode,
      '角色名稱': role.roleName,
      '角色描述': role.description,
      '使用人數': role.userCount,
      '狀態': role.status,
      '建立日期': role.createdDate,
      '更新日期': role.updatedDate,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "角色清單");
    XLSX.writeFile(wb, `角色清單_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success("已匯出Excel檔案");
  };

  // 權限分類
  const permissionsByCategory = permissions.reduce((acc, permission) => {
    if (!acc[permission.category]) {
      acc[permission.category] = [];
    }
    acc[permission.category].push(permission);
    return acc;
  }, {} as Record<string, Permission[]>);

  const [perPage, setPerPage] = useState("10");
  const [currentPage, setCurrentPage] = useState(1);

  // 分頁計算邏輯
  const itemsPerPage = parseInt(perPage, 10);
  const totalPages = Math.ceil(sortedRoles.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedRoles = sortedRoles.slice(startIndex, endIndex);

  // 當每頁筆數改變時，重置到第一頁
  useEffect(() => {
    setCurrentPage(1);
  }, [perPage]);

  // 當過濾結果改變導致當前頁超出總頁數時，自動調整
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    } else if (totalPages === 0) {
      setCurrentPage(1);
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

  return (
    <>
      <main className="p-6 pt-4 min-w-0 w-full">
        <div className="space-y-4 w-full min-w-0">
          {/* 頁面標題與按鈕 */}
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="shrink-0">
              <h1 className="text-2xl font-semibold text-foreground">角色權限管理</h1>
              <p className="text-muted-foreground mt-1">管理系統角色與功能權限</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button onClick={handleAddRole}>
                <Plus className="mr-2 h-4 w-4" />
                新增
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  if (selectedRoles.length === 0) {
                    toast.error("請先選擇要刪除的角色");
                    return;
                  }
                  // batch delete can be added
                }}
                disabled={selectedRoles.length === 0}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                刪除
              </Button>
              <Button
                variant="secondary"
                onClick={handleBatchStatusUpdate}
                disabled={selectedRoles.length === 0}
              >
                <ToggleLeft className="mr-2 h-4 w-4" />
                調整
              </Button>
              <Button onClick={handleExport} variant="secondary">
                <Download className="mr-2 h-4 w-4" />
                匯出
              </Button>
            </div>
          </div>

          {/* 篩選區塊 */}
          <div className="w-full bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Select
                value={searchConditions[0]?.field || ""}
                onValueChange={(value) => {
                  if (searchConditions.length === 0) {
                    setSearchConditions([{ id: Date.now().toString(), field: value, value: "" }]);
                  } else {
                    updateSearchCondition(searchConditions[0].id, 'field', value);
                  }
                }}
              >
                <SelectTrigger className="w-[180px] border-2">
                  <SelectValue placeholder="搜尋欄位" />
                </SelectTrigger>
                <SelectContent>
                  {searchFields.map(field => (
                    <SelectItem key={field.value} value={field.value}>
                      {field.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input
                placeholder="輸入搜尋內容"
                value={searchConditions[0]?.value || ""}
                onChange={(e) => {
                  if (searchConditions.length === 0) {
                    setSearchConditions([{ id: Date.now().toString(), field: "", value: e.target.value }]);
                  } else {
                    updateSearchCondition(searchConditions[0].id, 'value', e.target.value);
                  }
                }}
                className="w-64 border-2"
              />

              <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as RoleStatus | "全部")}>
                <SelectTrigger className="w-[140px] border-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部狀態</SelectItem>
                  <SelectItem value="已啟用">已啟用</SelectItem>
                  <SelectItem value="未啟用">未啟用</SelectItem>
                </SelectContent>
              </Select>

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

          {/* 角色清單 */}
          <div className="w-full bg-card border border-border rounded-lg overflow-hidden">
            <div className="overflow-auto">
              <Table className="min-w-max">
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[60px] whitespace-nowrap">
                      <Checkbox
                        checked={selectedRoles.length === paginatedRoles.length && paginatedRoles.length > 0 && selectedRoles.length > 0 && paginatedRoles.every(r => selectedRoles.includes(r.id))}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            const pageRoleIds = paginatedRoles.map(r => r.id);
                            setSelectedRoles([...new Set([...selectedRoles, ...pageRoleIds])]);
                          } else {
                            const pageRoleIds = paginatedRoles.map(r => r.id);
                            setSelectedRoles(selectedRoles.filter(id => !pageRoleIds.includes(id)));
                          }
                        }}
                      />
                    </TableHead>
                    <TableHead className="min-w-[120px] whitespace-nowrap">操作</TableHead>
                    <TableHead className="min-w-[120px] whitespace-nowrap cursor-pointer" onClick={() => handleSort('roleCode')}>
                      <div className="flex items-center gap-2">
                        角色代號
                        {getSortIcon('roleCode')}
                      </div>
                    </TableHead>
                    <TableHead className="min-w-[150px] whitespace-nowrap cursor-pointer" onClick={() => handleSort('roleName')}>
                      <div className="flex items-center gap-2">
                        角色名稱
                        {getSortIcon('roleName')}
                      </div>
                    </TableHead>
                    <TableHead className="min-w-[250px] whitespace-nowrap">角色描述</TableHead>
                    <TableHead className="min-w-[100px] whitespace-nowrap cursor-pointer" onClick={() => handleSort('userCount')}>
                      <div className="flex items-center gap-2">
                        使用人數
                        {getSortIcon('userCount')}
                      </div>
                    </TableHead>
                    <TableHead className="min-w-[100px] whitespace-nowrap cursor-pointer" onClick={() => handleSort('status')}>
                      <div className="flex items-center gap-2">
                        狀態
                        {getSortIcon('status')}
                      </div>
                    </TableHead>
                    <TableHead className="min-w-[120px] whitespace-nowrap">建立日期</TableHead>
                    <TableHead className="min-w-[120px] whitespace-nowrap">更新日期</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedRoles.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                        無符合條件的角色資料
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedRoles.map((role) => (
                      <TableRow key={role.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedRoles.includes(role.id)}
                            onCheckedChange={(checked) => handleSelectRole(role.id, checked as boolean)}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleViewRole(role)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEditRole(role)}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteRole(role)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell>{role.roleCode}</TableCell>
                        <TableCell>{role.roleName}</TableCell>
                        <TableCell>{role.description}</TableCell>
                        <TableCell>{role.userCount}</TableCell>
                        <TableCell>
                          <span className={role.status === "已啟用" ? "text-green-600" : "text-red-600"}>
                            {role.status}
                          </span>
                        </TableCell>
                        <TableCell>{role.createdDate}</TableCell>
                        <TableCell>{role.updatedDate}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
            {/* 分頁控制 */}
            {sortedRoles.length > 0 && (
              <div className="px-6 pb-6 border-t mt-4">
                <div className="flex flex-col items-center gap-3 pt-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>
                      顯示第 {startIndex + 1} - {Math.min(endIndex, sortedRoles.length)} 筆，共 {sortedRoles.length} 筆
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
          </div>
        </div>
      </main>

      {/* 查看對話框 */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>查看角色</DialogTitle>
            <DialogDescription>角色詳細資訊</DialogDescription>
          </DialogHeader>
          {currentRole && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>角色代號</Label>
                  <Input value={currentRole.roleCode} disabled />
                </div>
                <div className="space-y-2">
                  <Label>角色名稱</Label>
                  <Input value={currentRole.roleName} disabled />
                </div>
              </div>
              <div className="space-y-2">
                <Label>角色描述</Label>
                <Textarea value={currentRole.description || ""} disabled rows={3} />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>使用人數</Label>
                  <Input value={currentRole.userCount} disabled />
                </div>
                <div className="space-y-2">
                  <Label>狀態</Label>
                  <Input value={currentRole.status} disabled />
                </div>
              </div>
              <div className="space-y-2">
                <Label>權限設定</Label>
                <div className="border rounded-lg p-4 space-y-4 bg-muted/50">
                  {Object.entries(permissionsByCategory).map(([category, permissions]) => (
                    <div key={category} className="space-y-2">
                      <h4 className="font-semibold text-sm">{category}</h4>
                      <div className="grid grid-cols-2 gap-2 pl-4">
                        {permissions.map(permission => (
                          <div key={permission.id} className="flex items-center space-x-2">
                            <Checkbox
                              checked={currentRole.permissions.includes(permission.id)}
                              disabled
                            />
                            <label className="text-sm">{permission.name}</label>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 編輯/新增對話框 */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{currentRole?.id && roles.find(r => r.id === currentRole.id) ? '編輯角色' : '新增角色'}</DialogTitle>
            <DialogDescription>設定角色資訊與權限</DialogDescription>
          </DialogHeader>
          {currentRole && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>角色代號 *</Label>
                  <Input
                    value={currentRole.roleCode}
                    onChange={(e) => setCurrentRole({ ...currentRole, roleCode: e.target.value })}
                    placeholder="請輸入角色代號"
                  />
                </div>
                <div className="space-y-2">
                  <Label>角色名稱 *</Label>
                  <Input
                    value={currentRole.roleName}
                    onChange={(e) => setCurrentRole({ ...currentRole, roleName: e.target.value })}
                    placeholder="請輸入角色名稱"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>角色描述</Label>
                <Textarea
                  value={currentRole.description || ""}
                  onChange={(e) => setCurrentRole({ ...currentRole, description: e.target.value })}
                  placeholder="請輸入角色描述"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>狀態</Label>
                <Select
                  value={currentRole.status}
                  onValueChange={(value) => setCurrentRole({ ...currentRole, status: value as RoleStatus })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="已啟用">已啟用</SelectItem>
                    <SelectItem value="未啟用">未啟用</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>權限設定</Label>
                <div className="border rounded-lg p-4 space-y-4">
                  {Object.entries(permissionsByCategory).map(([category, permissions]) => (
                    <div key={category} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-sm">{category}</h4>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const categoryPermissionIds = permissions.map(p => p.id);
                            const allSelected = categoryPermissionIds.every(id => currentRole.permissions.includes(id));
                            if (allSelected) {
                              setCurrentRole({
                                ...currentRole,
                                permissions: currentRole.permissions.filter(id => !categoryPermissionIds.includes(id))
                              });
                            } else {
                              setCurrentRole({
                                ...currentRole,
                                permissions: [...new Set([...currentRole.permissions, ...categoryPermissionIds])]
                              });
                            }
                          }}
                        >
                          {permissions.every(p => currentRole.permissions.includes(p.id)) ? '取消全選' : '全選'}
                        </Button>
                      </div>
                      <div className="grid grid-cols-2 gap-2 pl-4">
                        {permissions.map(permission => (
                          <div key={permission.id} className="flex items-center space-x-2">
                            <Checkbox
                              checked={currentRole.permissions.includes(permission.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setCurrentRole({
                                    ...currentRole,
                                    permissions: [...currentRole.permissions, permission.id]
                                  });
                                } else {
                                  setCurrentRole({
                                    ...currentRole,
                                    permissions: currentRole.permissions.filter(id => id !== permission.id)
                                  });
                                }
                              }}
                            />
                            <label className="text-sm cursor-pointer" onClick={() => {
                              const checked = currentRole.permissions.includes(permission.id);
                              if (checked) {
                                setCurrentRole({
                                  ...currentRole,
                                  permissions: currentRole.permissions.filter(id => id !== permission.id)
                                });
                              } else {
                                setCurrentRole({
                                  ...currentRole,
                                  permissions: [...currentRole.permissions, permission.id]
                                });
                              }
                            }}>
                              {permission.name}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>取消</Button>
            <Button onClick={handleSaveRole}>儲存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 刪除確認對話框 */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確認刪除</AlertDialogTitle>
            <AlertDialogDescription>
              確定要刪除角色「{currentRole?.roleName}」嗎？此操作無法復原。
              {currentRole && currentRole.userCount > 0 && (
                <div className="mt-2 text-destructive">
                  注意：目前有 {currentRole.userCount} 位使用者使用此角色，無法刪除。
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} disabled={currentRole ? currentRole.userCount > 0 : false}>
              刪除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 批次狀態更新對話框 */}
      <Dialog open={batchStatusDialogOpen} onOpenChange={setBatchStatusDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>批次調整狀態</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              將選中的 {selectedRoles.length} 個角色狀態調整為：
            </p>
            <div className="space-y-2">
              <Label>選擇狀態</Label>
              <Select value={batchStatusValue} onValueChange={(value: RoleStatus) => setBatchStatusValue(value)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="已啟用">已啟用</SelectItem>
                  <SelectItem value="未啟用">未啟用</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBatchStatusDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={confirmBatchStatusUpdate}>
              確認調整
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default RoleManagement;