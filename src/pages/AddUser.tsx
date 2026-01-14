import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, X, ArrowUp, ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { userService, roleService, type Role } from "@/services";

// 移除 mockRoles

export default function AddUser() {
  const navigate = useNavigate();
  const topRef = useRef<HTMLDivElement>(null);

  const [roles, setRoles] = useState<Role[]>([]);
  const [formData, setFormData] = useState({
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
    status: "已啟用" as any,
  });

  useEffect(() => {
    const fetchRoles = async () => {
      const res = await roleService.getRoles();
      if (res.success && res.data) {
        setRoles(res.data);
      }
    };
    fetchRoles();
  }, []);

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToBottom = () => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleRoleChange = (index: number, value: string) => {
    setFormData(prev => {
      const newRoleIds = [...prev.roleIds];
      newRoleIds[index] = value;
      return { ...prev, roleIds: newRoleIds };
    });
  };

  const addRole = () => {
    setFormData(prev => ({
      ...prev,
      roleIds: [...prev.roleIds, ""]
    }));
  };

  const removeRole = (index: number) => {
    if (formData.roleIds.length > 1) {
      setFormData(prev => ({
        ...prev,
        roleIds: prev.roleIds.filter((_, i) => i !== index)
      }));
    }
  };

  const getAvailableRoles = (currentIndex: number) => {
    const selectedRoleIds = formData.roleIds.filter((_, i) => i !== currentIndex);
    return roles.filter(role => !selectedRoleIds.includes(role.id));
  };

  const handleSubmit = async () => {
    // 驗證必填欄位
    if (!formData.userCode.trim()) {
      toast.error("請輸入使用者代號");
      return;
    }
    if (!formData.username.trim()) {
      toast.error("請輸入使用者名稱");
      return;
    }
    if (!formData.password.trim()) {
      toast.error("請輸入密碼");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error("密碼與確認密碼不一致");
      return;
    }
    const validRoleIds = formData.roleIds.filter(id => id.trim() !== "");
    if (validRoleIds.length === 0) {
      toast.error("請至少選擇一個角色");
      return;
    }

    // 驗證 email 格式
    if (formData.email && !formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      toast.error("Email 格式不正確");
      return;
    }

    try {
      const res = await userService.createUser(formData);
      if (res.success) {
        toast.success("新增使用者成功");
        navigate("/user-management");
      }
    } catch (error) {
      toast.error("新增使用者失敗");
    }
  };

  return (
    <div className="p-6 pt-4">
      {/* 快捷按鈕 */}
      <div className="fixed right-8 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-2">
        <Button
          variant="default"
          size="icon"
          onClick={scrollToTop}
          title="回到最上方"
          className="shadow-lg hover-scale"
        >
          <ArrowUp className="h-4 w-4" />
        </Button>
        <Button
          variant="default"
          size="icon"
          onClick={scrollToBottom}
          title="移到最下方"
          className="shadow-lg hover-scale"
        >
          <ArrowDown className="h-4 w-4" />
        </Button>
      </div>

      <div className="max-w-5xl mx-auto space-y-6">
        {/* 頁面標題 */}
        <div ref={topRef} className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/user-management")}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold text-foreground">新增使用者</h1>
            <p className="text-muted-foreground mt-1">建立新的系統使用者帳號</p>
          </div>
        </div>

        {/* 表單內容 */}
        <Card>
          <CardContent className="p-6 space-y-6">
            {/* 基本資料 */}
            <div>
              <h3 className="text-lg font-semibold mb-4">基本資料</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="userCode">
                    使用者代號 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="userCode"
                    value={formData.userCode}
                    onChange={(e) => handleInputChange("userCode", e.target.value)}
                    placeholder="請輸入使用者代號"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="username">
                    使用者名稱 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="username"
                    value={formData.username}
                    onChange={(e) => handleInputChange("username", e.target.value)}
                    placeholder="請輸入使用者名稱"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">
                    密碼 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                    placeholder="請輸入密碼"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">
                    確認密碼 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                    placeholder="請再次輸入密碼"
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
                      onClick={addRole}
                      disabled={formData.roleIds.length >= roles.length}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      新增角色
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {formData.roleIds.map((roleId, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Select
                          value={roleId}
                          onValueChange={(value) => handleRoleChange(index, value)}
                        >
                          <SelectTrigger className="flex-1">
                            <SelectValue placeholder="請選擇角色" />
                          </SelectTrigger>
                          <SelectContent className="bg-background z-50">
                            {getAvailableRoles(index).map(role => (
                              <SelectItem key={role.id} value={role.id}>
                                {role.roleName} ({role.roleCode})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {formData.roleIds.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeRole(index)}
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
                  <Label htmlFor="status">狀態</Label>
                  <Select value={formData.status} onValueChange={(value) => handleInputChange("status", value)}>
                    <SelectTrigger id="status">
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

            {/* 部門與職稱 */}
            <div>
              <h3 className="text-lg font-semibold mb-4">部門資訊</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="department">部門</Label>
                  <Input
                    id="department"
                    value={formData.department}
                    onChange={(e) => handleInputChange("department", e.target.value)}
                    placeholder="請輸入部門"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="position">職稱</Label>
                  <Input
                    id="position"
                    value={formData.position}
                    onChange={(e) => handleInputChange("position", e.target.value)}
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
                  <Label htmlFor="phone">電話</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    placeholder="例：02-12345678"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="extension">分機</Label>
                  <Input
                    id="extension"
                    value={formData.extension}
                    onChange={(e) => handleInputChange("extension", e.target.value)}
                    placeholder="請輸入分機號碼"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fax">傳真</Label>
                  <Input
                    id="fax"
                    value={formData.fax}
                    onChange={(e) => handleInputChange("fax", e.target.value)}
                    placeholder="例：02-12345679"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mobile">行動電話</Label>
                  <Input
                    id="mobile"
                    value={formData.mobile}
                    onChange={(e) => handleInputChange("mobile", e.target.value)}
                    placeholder="例：0912345678"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="backupPhone">備用電話</Label>
                  <Input
                    id="backupPhone"
                    value={formData.backupPhone}
                    onChange={(e) => handleInputChange("backupPhone", e.target.value)}
                    placeholder="請輸入備用電話"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    placeholder="example@company.com"
                  />
                </div>
              </div>
            </div>

            {/* 備註 */}
            <div>
              <h3 className="text-lg font-semibold mb-4">其他資訊</h3>
              <div className="space-y-2">
                <Label htmlFor="remark">備註</Label>
                <Textarea
                  id="remark"
                  value={formData.remark}
                  onChange={(e) => handleInputChange("remark", e.target.value)}
                  placeholder="請輸入備註"
                  rows={4}
                />
              </div>
            </div>

            {/* 操作按鈕 */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => navigate("/user-management")}
              >
                取消
              </Button>
              <Button onClick={handleSubmit}>
                儲存
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}