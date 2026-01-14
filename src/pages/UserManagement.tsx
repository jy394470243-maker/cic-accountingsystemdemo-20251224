import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Eye, Pencil, Trash2, X, Plus, ArrowUpDown, ArrowUp, ArrowDown, ChevronDown, Download, ToggleLeft, ChevronsUp, ChevronsDown, Shield, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import * as XLSX from 'xlsx';
import { userService, roleService, type User, type Role, type UserStatus } from "@/services";

// 移除本地 roles 宣告，改由 API 取得

interface SearchCondition {
  id: string;
  field: string;
  value: string;
}

// 移除 mockUsers 宣告

const searchFields = [
  { value: "userCode", label: "使用者代號" },
  { value: "username", label: "使用者名稱" },
  { value: "department", label: "部門" },
  { value: "position", label: "職稱" },
  { value: "roleName", label: "角色" },
];

type SortField = "userCode" | "username" | "department" | "position" | "roleName" | "status";
type SortOrder = "asc" | "desc" | null;

const UserManagement = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchConditions, setSearchConditions] = useState<SearchCondition[]>([
    { id: "1", field: "userCode", value: "" }
  ]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [viewUser, setViewUser] = useState<User | null>(null);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>(null);
  const [batchStatusDialogOpen, setBatchStatusDialogOpen] = useState(false);
  const [batchStatusValue, setBatchStatusValue] = useState<UserStatus>("已啟用");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [editFormData, setEditFormData] = useState({
    userCode: "",
    username: "",
    password: "",
    confirmPassword: "",
    roleIds: [""] as string[],
    department: "",
    position: "",
    phone: "",
    extension: "",
    fax: "",
    mobile: "",
    backupPhone: "",
    email: "",
    remark: "",
    status: "已啟用" as UserStatus,
  });
  const [roleSearchQuery, setRoleSearchQuery] = useState("");
  const [viewRolePermissionsDialog, setViewRolePermissionsDialog] = useState(false);
  const [selectedRoleForPermissions, setSelectedRoleForPermissions] = useState<Role | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const [userRes, roleRes] = await Promise.all([
        userService.getUsers(),
        roleService.getRoles()
      ]);

      if (userRes.success && userRes.data) {
        setUsers(userRes.data);
        setFilteredUsers(userRes.data);
      }

      if (roleRes.success && roleRes.data) {
        setRoles(roleRes.data);
      }
    } catch (error) {
      console.error("Fetch error:", error);
      toast({
        title: "讀取失敗",
        description: "無法取得使用者或角色資料",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // 搜尋與篩選邏輯
  const handleSearch = useCallback(() => {
    let filtered = users;

    // 狀態篩選
    if (statusFilter !== "all") {
      filtered = filtered.filter(user => user.status === statusFilter);
    }

    // 搜尋條件篩選
    searchConditions.forEach(condition => {
      if (condition.value.trim()) {
        filtered = filtered.filter(user => {
          const searchValue = condition.value.toLowerCase();
          
          // 特殊處理 roleName（陣列欄位）
          if (condition.field === "roleName") {
            return user.roleNames?.some(roleName => 
              roleName.toLowerCase().includes(searchValue)
            ) || false;
          }
          
          // 一般欄位搜尋
          const fieldValue = user[condition.field as keyof User];
          if (fieldValue === null || fieldValue === undefined) {
            return false;
          }
          
          // 處理陣列欄位（如 roleIds）
          if (Array.isArray(fieldValue)) {
            return fieldValue.some(item => 
              item.toString().toLowerCase().includes(searchValue)
            );
          }
          
          return fieldValue.toString().toLowerCase().includes(searchValue);
        });
      }
    });

    setFilteredUsers(filtered);
  }, [users, statusFilter, searchConditions]);

  // 當搜尋條件或狀態篩選改變時，自動觸發搜尋
  useEffect(() => {
    handleSearch();
  }, [handleSearch]);

  // 添加搜尋條件
  const addSearchCondition = () => {
    const newId = (searchConditions.length + 1).toString();
    setSearchConditions([
      ...searchConditions,
      { id: newId, field: "userCode", value: "" }
    ]);
  };

  // 移除搜尋條件
  const removeSearchCondition = (id: string) => {
    if (searchConditions.length > 1) {
      setSearchConditions(searchConditions.filter(c => c.id !== id));
    }
  };

  // 更新搜尋條件
  const updateSearchCondition = (id: string, field: string, value: string) => {
    setSearchConditions(searchConditions.map(c =>
      c.id === id ? { ...c, [field]: value } : c
    ));
  };

  // 清除所有搜尋條件
  const clearAllSearchConditions = () => {
    setSearchConditions([{ id: "1", field: "userCode", value: "" }]);
    setStatusFilter("all");
    setFilteredUsers(users);
  };

  // 排序邏輯
  const handleSort = (field: SortField) => {
    let newOrder: SortOrder = "asc";

    if (sortField === field) {
      if (sortOrder === "asc") {
        newOrder = "desc";
      } else if (sortOrder === "desc") {
        newOrder = null;
      }
    }

    setSortField(newOrder ? field : null);
    setSortOrder(newOrder);

    if (newOrder) {
      const sorted = [...filteredUsers].sort((a, b) => {
        const aValue = a[field]?.toString().toLowerCase() || "";
        const bValue = b[field]?.toString().toLowerCase() || "";

        if (newOrder === "asc") {
          return aValue.localeCompare(bValue, 'zh-TW');
        } else {
          return bValue.localeCompare(aValue, 'zh-TW');
        }
      });
      setFilteredUsers(sorted);
    } else {
      handleSearch();
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="ml-2 h-4 w-4" />;
    }
    return sortOrder === "asc" ? <ArrowUp className="ml-2 h-4 w-4" /> : <ArrowDown className="ml-2 h-4 w-4" />;
  };

  // 勾選邏輯
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedUsers(filteredUsers.map(u => u.id));
    } else {
      setSelectedUsers([]);
    }
  };

  const handleSelectUser = (userId: string, checked: boolean) => {
    if (checked) {
      setSelectedUsers([...selectedUsers, userId]);
    } else {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
    }
  };

  // 刪除使用者
  const handleDeleteUser = (user: User) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (userToDelete) {
      try {
        const res = await userService.deleteUser(userToDelete.id);
        if (res.success) {
          toast({
            title: "刪除成功",
            description: `已刪除使用者：${userToDelete.username}`,
          });
          fetchUsers();
        }
      } catch (error) {
        toast({
          title: "刪除失敗",
          description: "刪除使用者時發生錯誤",
          variant: "destructive",
        });
      }
    }
    setDeleteDialogOpen(false);
    setUserToDelete(null);
  };

  // 檢視使用者
  const handleViewUser = (user: User) => {
    setViewUser(user);
    setViewDialogOpen(true);
  };

  // 編輯使用者
  const handleEditUser = (user: User) => {
    setEditUser(user);
    setEditFormData({
      userCode: user.userCode || "",
      username: user.username || "",
      password: "",
      confirmPassword: "",
      roleIds: user.roleIds?.length > 0 ? [...user.roleIds] : [""],
      department: user.department || "",
      position: user.position || "",
      phone: user.phone || "",
      extension: user.extension || "",
      fax: user.fax || "",
      mobile: user.mobile || "",
      backupPhone: user.backupPhone || "",
      email: user.email || "",
      remark: user.remark || "",
      status: user.status,
    });
    setEditDialogOpen(true);
  };

  const handleEditInputChange = (field: string, value: string) => {
    setEditFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleEditRoleChange = (index: number, value: string) => {
    setEditFormData(prev => {
      const newRoleIds = [...prev.roleIds];
      newRoleIds[index] = value;
      return { ...prev, roleIds: newRoleIds };
    });
  };

  const addEditRole = () => {
    setEditFormData(prev => ({
      ...prev,
      roleIds: [...prev.roleIds, ""]
    }));
  };

  const removeEditRole = (index: number) => {
    if (editFormData.roleIds.length > 1) {
      setEditFormData(prev => ({
        ...prev,
        roleIds: prev.roleIds.filter((_, i) => i !== index)
      }));
    }
  };

  const getAvailableEditRoles = (currentIndex: number) => {
    const selectedRoleIds = editFormData.roleIds.filter((_, i) => i !== currentIndex);
    return roles
      .filter(role => !selectedRoleIds.includes(role.id))
      .filter(role =>
        roleSearchQuery === "" ||
        role.roleName.toLowerCase().includes(roleSearchQuery.toLowerCase()) ||
        role.roleCode.toLowerCase().includes(roleSearchQuery.toLowerCase())
      );
  };

  const handleViewRolePermissions = (roleId: string) => {
    const role = roles.find(r => r.id === roleId);
    if (role) {
      setSelectedRoleForPermissions(role);
      setViewRolePermissionsDialog(true);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToBottom = () => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };

  const confirmEdit = async () => {
    if (!editUser) return;

    // 驗證必填欄位
    if (!editFormData.userCode.trim()) {
      toast({
        title: "驗證失敗",
        description: "請輸入使用者代號",
        variant: "destructive",
      });
      return;
    }
    if (!editFormData.username.trim()) {
      toast({
        title: "驗證失敗",
        description: "請輸入使用者名稱",
        variant: "destructive",
      });
      return;
    }
    const validRoleIds = editFormData.roleIds.filter(id => id.trim() !== "");
    if (validRoleIds.length === 0) {
      toast({
        title: "驗證失敗",
        description: "請至少選擇一個角色",
        variant: "destructive",
      });
      return;
    }

    // 如果有輸入密碼，需要驗證確認密碼
    if (editFormData.password && editFormData.password !== editFormData.confirmPassword) {
      toast({
        title: "驗證失敗",
        description: "密碼與確認密碼不一致",
        variant: "destructive",
      });
      return;
    }

    // 驗證 email 格式
    if (editFormData.email && !editFormData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      toast({
        title: "驗證失敗",
        description: "Email 格式不正確",
        variant: "destructive",
      });
      return;
    }

    try {
      const res = await userService.updateUser(editUser.id, editFormData);
      if (res.success) {
        toast({
          title: "編輯成功",
          description: `已更新使用者：${editFormData.username}`,
        });
        fetchUsers();
        setEditDialogOpen(false);
        setEditUser(null);
      }
    } catch (error) {
      toast({
        title: "編輯失敗",
        description: "更新使用者時發生錯誤",
        variant: "destructive",
      });
    }
  };

  // 匯出Excel
  const handleExport = () => {
    const exportData = filteredUsers.map(user => ({
      '使用者代號': user.userCode,
      '使用者名稱': user.username,
      '部門': user.department,
      '職稱': user.position,
      '角色': user.roleNames.join(', '),
      '電話': user.phone,
      '分機': user.extension,
      '傳真': user.fax,
      '行動電話': user.mobile,
      '備用電話': user.backupPhone,
      'E-mail': user.email,
      '備註': user.remark,
      '狀態': user.status,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "使用者資料");
    XLSX.writeFile(wb, `使用者資料_${new Date().toISOString().split('T')[0]}.xlsx`);

    toast({
      title: "匯出成功",
      description: "使用者資料已匯出為 Excel 檔案",
    });
  };

  // 批次更新狀態
  const handleBatchStatusUpdate = () => {
    if (selectedUsers.length === 0) {
      toast({
        title: "請選擇使用者",
        description: "請至少選擇一個使用者進行批次操作",
        variant: "destructive",
      });
      return;
    }
    setBatchStatusDialogOpen(true);
  };

  const confirmBatchStatusUpdate = async () => {
    try {
      await Promise.all(selectedUsers.map(id =>
        userService.updateUser(id, { status: batchStatusValue })
      ));

      toast({
        title: "批次更新成功",
        description: `已將 ${selectedUsers.length} 個使用者狀態更新為「${batchStatusValue}」`,
      });
      fetchUsers();
      setSelectedUsers([]);
      setBatchStatusDialogOpen(false);
    } catch (error) {
      toast({
        title: "更新失敗",
        description: "批次更新狀態時發生錯誤",
        variant: "destructive",
      });
    }
  };

  const [perPage, setPerPage] = useState("10");
  const [currentPage, setCurrentPage] = useState(1);

  // 分頁計算邏輯
  const itemsPerPage = parseInt(perPage, 10);
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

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
      <div className="p-6 pt-4 min-w-0 w-full overflow-hidden">
        <div className="space-y-4 w-full min-w-0">
          {/* 頁面標題與按鈕 */}
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="shrink-0">
              <h1 className="text-2xl font-semibold text-foreground">使用者管理</h1>
              <p className="text-muted-foreground mt-1">管理系統使用者帳號與權限</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button onClick={() => navigate("/add-user")}>
                <Plus className="mr-2 h-4 w-4" />
                新增
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  if (selectedUsers.length === 0) {
                    toast({ title: "請選擇使用者", description: "請至少選擇一個使用者進行刪除", variant: "destructive" });
                    return;
                  }
                  // batch delete logic can be added here
                }}
                disabled={selectedUsers.length === 0}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                刪除
              </Button>
              <Button
                variant="secondary"
                onClick={handleBatchStatusUpdate}
                disabled={selectedUsers.length === 0}
              >
                <ToggleLeft className="mr-2 h-4 w-4" />
                調整
              </Button>
              <Button variant="secondary" onClick={handleExport}>
                <Download className="mr-2 h-4 w-4" />
                匯出
              </Button>
            </div>
          </div>

          {/* 篩選區塊 */}
          <div className="w-full bg-card border border-border rounded-lg p-4">
            <div className="flex flex-col gap-2">
              <div className="flex gap-3 items-center">
                <Select
                  value={searchConditions[0].field}
                  onValueChange={(value) => updateSearchCondition(searchConditions[0].id, "field", value)}
                >
                  <SelectTrigger className="w-[180px] border-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-background z-50">
                    {searchFields.map(field => (
                      <SelectItem key={field.value} value={field.value}>
                        {field.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="relative w-[300px]">
                  <Input
                    placeholder="請輸入搜尋條件..."
                    value={searchConditions[0].value}
                    onChange={(e) => updateSearchCondition(searchConditions[0].id, "value", e.target.value)}
                    className="bg-background border-2 pr-20"
                  />
                  <div className="absolute right-0 top-0 h-full flex items-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-full px-3 hover:bg-transparent"
                      onClick={addSearchCondition}
                      disabled={searchConditions.length >= 3}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-full px-3 hover:bg-transparent"
                      onClick={clearAllSearchConditions}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[140px] border-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-background z-50">
                    <SelectItem value="all">全部狀態</SelectItem>
                    <SelectItem value="已啟用">已啟用</SelectItem>
                    <SelectItem value="未啟用">未啟用</SelectItem>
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

              {/* 額外搜尋條件 */}
              {searchConditions.slice(1).map((condition) => (
                <div key={condition.id} className="flex items-center gap-3">
                  <Select
                    value={condition.field}
                    onValueChange={(value) => updateSearchCondition(condition.id, "field", value)}
                  >
                    <SelectTrigger className="w-[180px] border-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-background z-50">
                      {searchFields.map(field => (
                        <SelectItem key={field.value} value={field.value}>
                          {field.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="relative w-[300px]">
                    <Input
                      placeholder="請輸入搜尋條件..."
                      value={condition.value}
                      onChange={(e) => updateSearchCondition(condition.id, "value", e.target.value)}
                      className="bg-background border-2 pr-10"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => removeSearchCondition(condition.id)}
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
              {/* 使用者列表 - 可橫向滾動 */}
              <div className="border rounded-lg overflow-auto">
                <Table className="min-w-max">
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="w-[50px]">
                        <Checkbox
                          checked={selectedUsers.length === paginatedUsers.length && paginatedUsers.length > 0 && selectedUsers.length > 0 && paginatedUsers.every(u => selectedUsers.includes(u.id))}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              const pageUserIds = paginatedUsers.map(u => u.id);
                              setSelectedUsers([...new Set([...selectedUsers, ...pageUserIds])]);
                            } else {
                              const pageUserIds = paginatedUsers.map(u => u.id);
                              setSelectedUsers(selectedUsers.filter(id => !pageUserIds.includes(id)));
                            }
                          }}
                        />
                      </TableHead>
                      <TableHead className="w-[120px]">操作</TableHead>
                      <TableHead className="min-w-[140px]">
                        <Button
                          variant="ghost"
                          onClick={() => handleSort("userCode")}
                          className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                        >
                          使用者代號
                          {getSortIcon("userCode")}
                        </Button>
                      </TableHead>
                      <TableHead className="min-w-[140px]">
                        <Button
                          variant="ghost"
                          onClick={() => handleSort("username")}
                          className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                        >
                          使用者名稱
                          {getSortIcon("username")}
                        </Button>
                      </TableHead>
                      <TableHead className="min-w-[140px] whitespace-nowrap">使用者密碼</TableHead>
                      <TableHead className="min-w-[120px]">
                        <Button
                          variant="ghost"
                          onClick={() => handleSort("department")}
                          className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                        >
                          部門
                          {getSortIcon("department")}
                        </Button>
                      </TableHead>
                      <TableHead className="min-w-[120px]">
                        <Button
                          variant="ghost"
                          onClick={() => handleSort("position")}
                          className="h-8 px-2 hover:bg-transparent whitespace-nowrap"
                        >
                          職稱
                          {getSortIcon("position")}
                        </Button>
                      </TableHead>
                      <TableHead className="min-w-[150px] whitespace-nowrap">角色</TableHead>
                      <TableHead className="min-w-[140px] whitespace-nowrap">電話</TableHead>
                      <TableHead className="min-w-[100px] whitespace-nowrap">分機</TableHead>
                      <TableHead className="min-w-[140px] whitespace-nowrap">傳真</TableHead>
                      <TableHead className="min-w-[140px] whitespace-nowrap">行動電話</TableHead>
                      <TableHead className="min-w-[140px] whitespace-nowrap">備用電話</TableHead>
                      <TableHead className="min-w-[200px]">E-mail</TableHead>
                      <TableHead className="min-w-[200px] whitespace-nowrap">備註</TableHead>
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
                    {filteredUsers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={16} className="text-center text-muted-foreground py-8">
                          無符合條件的使用者資料
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedUsers.map((user) => (
                        <TableRow key={user.id} className="hover:bg-muted/30">
                          <TableCell>
                            <Checkbox
                              checked={selectedUsers.includes(user.id)}
                              onCheckedChange={(checked) =>
                                handleSelectUser(user.id, checked as boolean)
                              }
                            />
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleViewUser(user)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleEditUser(user)}
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleDeleteUser(user)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                          <TableCell>{user.userCode}</TableCell>
                          <TableCell>{user.username}</TableCell>
                          <TableCell>{user.password}</TableCell>
                          <TableCell>{user.department}</TableCell>
                          <TableCell>{user.position}</TableCell>
                          <TableCell>{user.roleNames.join(', ')}</TableCell>
                          <TableCell>{user.phone}</TableCell>
                          <TableCell>{user.extension}</TableCell>
                          <TableCell>{user.fax}</TableCell>
                          <TableCell>{user.mobile}</TableCell>
                          <TableCell>{user.backupPhone}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>{user.remark}</TableCell>
                          <TableCell>
                            <Badge variant={user.status === "已啟用" ? "default" : "secondary"}>
                              {user.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              {/* 分頁控制 */}
              {!loading && filteredUsers.length > 0 && (
                <div className="px-6 pb-6 border-t mt-4">
                  <div className="flex flex-col items-center gap-3 pt-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>
                        顯示第 {startIndex + 1} - {Math.min(endIndex, filteredUsers.length)} 筆，共 {filteredUsers.length} 筆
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


      {/* 檢視對話框 */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>檢視使用者資料</DialogTitle>
          </DialogHeader>
          {viewUser && (
            <div className="space-y-6 py-4">
              {/* 基本資料 */}
              <div>
                <h3 className="text-lg font-semibold mb-4">基本資料</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">使用者代號</Label>
                    <p className="mt-1 font-medium">{viewUser.userCode}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">使用者名稱</Label>
                    <p className="mt-1 font-medium">{viewUser.username}</p>
                  </div>
                  <div className="col-span-2">
                    <Label className="text-muted-foreground">角色</Label>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {viewUser.roleNames.map((roleName, idx) => (
                        <Badge key={idx} variant="secondary">{roleName}</Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">狀態</Label>
                    <div className="mt-1">
                      <Badge variant={viewUser.status === "已啟用" ? "default" : "secondary"}>
                        {viewUser.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {/* 部門資訊 */}
              <div>
                <h3 className="text-lg font-semibold mb-4">部門資訊</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">部門</Label>
                    <p className="mt-1 font-medium">{viewUser.department || "-"}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">職稱</Label>
                    <p className="mt-1 font-medium">{viewUser.position || "-"}</p>
                  </div>
                </div>
              </div>

              {/* 聯絡資訊 */}
              <div>
                <h3 className="text-lg font-semibold mb-4">聯絡資訊</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">電話</Label>
                    <p className="mt-1 font-medium">{viewUser.phone || "-"}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">分機</Label>
                    <p className="mt-1 font-medium">{viewUser.extension || "-"}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">傳真</Label>
                    <p className="mt-1 font-medium">{viewUser.fax || "-"}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">行動電話</Label>
                    <p className="mt-1 font-medium">{viewUser.mobile || "-"}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">備用電話</Label>
                    <p className="mt-1 font-medium">{viewUser.backupPhone || "-"}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">E-mail</Label>
                    <p className="mt-1 font-medium">{viewUser.email || "-"}</p>
                  </div>
                </div>
              </div>

              {/* 其他資訊 */}
              <div>
                <h3 className="text-lg font-semibold mb-4">其他資訊</h3>
                <div>
                  <Label className="text-muted-foreground">備註</Label>
                  <p className="mt-1 font-medium whitespace-pre-wrap">{viewUser.remark || "-"}</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
              關閉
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
              確定要刪除使用者「{userToDelete?.username}」嗎？此操作無法復原。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>刪除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 批次調整狀態對話框 */}
      <Dialog open={batchStatusDialogOpen} onOpenChange={setBatchStatusDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>批次調整狀態</DialogTitle>
            <DialogDescription>
              將選中的 {selectedUsers.length} 個使用者狀態調整為：
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label>選擇狀態</Label>
            <Select value={batchStatusValue} onValueChange={(value: UserStatus) => setBatchStatusValue(value)}>
              <SelectTrigger className="w-full mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="已啟用">已啟用</SelectItem>
                <SelectItem value="未啟用">未啟用</SelectItem>
              </SelectContent>
            </Select>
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

      {/* 編輯使用者對話框 */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>編輯使用者</DialogTitle>
            <DialogDescription>
              修改使用者帳號資訊
            </DialogDescription>
          </DialogHeader>
          {editUser && (
            <div className="space-y-6 py-4">
              {/* 基本資料 */}
              <div>
                <h3 className="text-lg font-semibold mb-4">基本資料</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-userCode">
                      使用者代號 <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="edit-userCode"
                      value={editFormData.userCode}
                      onChange={(e) => handleEditInputChange("userCode", e.target.value)}
                      placeholder="請輸入使用者代號"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-username">
                      使用者名稱 <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="edit-username"
                      value={editFormData.username}
                      onChange={(e) => handleEditInputChange("username", e.target.value)}
                      placeholder="請輸入使用者名稱"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-password">
                      新密碼 <span className="text-muted-foreground text-sm">(留空則不變更)</span>
                    </Label>
                    <Input
                      id="edit-password"
                      type="password"
                      value={editFormData.password}
                      onChange={(e) => handleEditInputChange("password", e.target.value)}
                      placeholder="請輸入新密碼"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-confirmPassword">
                      確認新密碼
                    </Label>
                    <Input
                      id="edit-confirmPassword"
                      type="password"
                      value={editFormData.confirmPassword}
                      onChange={(e) => handleEditInputChange("confirmPassword", e.target.value)}
                      placeholder="請再次輸入新密碼"
                    />
                  </div>

                  <div className="col-span-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>
                        角色 <span className="text-destructive">*</span>
                      </Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addEditRole}
                        disabled={editFormData.roleIds.length >= roles.length}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        新增角色
                      </Button>
                    </div>
                    <div className="space-y-2">
                      <div className="relative mb-2">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="搜尋角色..."
                          value={roleSearchQuery}
                          onChange={(e) => setRoleSearchQuery(e.target.value)}
                          className="pl-9"
                        />
                      </div>
                      {editFormData.roleIds.map((roleId, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <Select
                            value={roleId}
                            onValueChange={(value) => handleEditRoleChange(index, value)}
                          >
                            <SelectTrigger className="flex-1">
                              <SelectValue placeholder="請選擇角色" />
                            </SelectTrigger>
                            <SelectContent className="bg-background z-50">
                              {getAvailableEditRoles(index).map(role => (
                                <SelectItem key={role.id} value={role.id}>
                                  {role.roleName} ({role.roleCode})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {roleId && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => handleViewRolePermissions(roleId)}
                              title="檢視權限"
                            >
                              <Shield className="h-4 w-4" />
                            </Button>
                          )}
                          {editFormData.roleIds.length > 1 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeEditRole(index)}
                              className="text-destructive hover:text-destructive"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-status">狀態</Label>
                    <Select value={editFormData.status} onValueChange={(value) => handleEditInputChange("status", value)}>
                      <SelectTrigger id="edit-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-background z-50">
                        <SelectItem value="已啟用">已啟用</SelectItem>
                        <SelectItem value="未啟用">未啟用</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* 部門資訊 */}
              <div>
                <h3 className="text-lg font-semibold mb-4">部門資訊</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-department">部門</Label>
                    <Input
                      id="edit-department"
                      value={editFormData.department}
                      onChange={(e) => handleEditInputChange("department", e.target.value)}
                      placeholder="請輸入部門"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-position">職稱</Label>
                    <Input
                      id="edit-position"
                      value={editFormData.position}
                      onChange={(e) => handleEditInputChange("position", e.target.value)}
                      placeholder="請輸入職稱"
                    />
                  </div>
                </div>
              </div>

              {/* 聯絡資訊 */}
              <div>
                <h3 className="text-lg font-semibold mb-4">聯絡資訊</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-phone">電話</Label>
                    <Input
                      id="edit-phone"
                      value={editFormData.phone}
                      onChange={(e) => handleEditInputChange("phone", e.target.value)}
                      placeholder="例：02-12345678"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-extension">分機</Label>
                    <Input
                      id="edit-extension"
                      value={editFormData.extension}
                      onChange={(e) => handleEditInputChange("extension", e.target.value)}
                      placeholder="請輸入分機號碼"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-fax">傳真</Label>
                    <Input
                      id="edit-fax"
                      value={editFormData.fax}
                      onChange={(e) => handleEditInputChange("fax", e.target.value)}
                      placeholder="例：02-12345679"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-mobile">行動電話</Label>
                    <Input
                      id="edit-mobile"
                      value={editFormData.mobile}
                      onChange={(e) => handleEditInputChange("mobile", e.target.value)}
                      placeholder="例：0912345678"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-backupPhone">備用電話</Label>
                    <Input
                      id="edit-backupPhone"
                      value={editFormData.backupPhone}
                      onChange={(e) => handleEditInputChange("backupPhone", e.target.value)}
                      placeholder="請輸入備用電話"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-email">E-mail</Label>
                    <Input
                      id="edit-email"
                      type="email"
                      value={editFormData.email}
                      onChange={(e) => handleEditInputChange("email", e.target.value)}
                      placeholder="example@company.com"
                    />
                  </div>
                </div>
              </div>

              {/* 其他資訊 */}
              <div>
                <h3 className="text-lg font-semibold mb-4">其他資訊</h3>
                <div className="space-y-2">
                  <Label htmlFor="edit-remark">備註</Label>
                  <Textarea
                    id="edit-remark"
                    value={editFormData.remark}
                    onChange={(e) => handleEditInputChange("remark", e.target.value)}
                    placeholder="請輸入備註"
                    rows={4}
                  />
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={confirmEdit}>
              儲存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 角色權限檢視對話框 */}
      <Dialog open={viewRolePermissionsDialog} onOpenChange={setViewRolePermissionsDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>角色權限</DialogTitle>
            <DialogDescription>
              {selectedRoleForPermissions?.roleName} ({selectedRoleForPermissions?.roleCode})
            </DialogDescription>
          </DialogHeader>
          {selectedRoleForPermissions && (
            <div className="space-y-2">
              <Label>擁有的權限：</Label>
              <div className="flex flex-wrap gap-2">
                {selectedRoleForPermissions.permissions.map((perm, idx) => (
                  <Badge key={idx} variant="secondary">{perm}</Badge>
                ))}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewRolePermissionsDialog(false)}>
              關閉
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default UserManagement;
