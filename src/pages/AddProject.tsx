import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, ChevronsUpDown, Check, Calendar as CalendarIcon } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";
import { projectService } from "@/services/projectService";
import { userService, type User } from "@/services/userService";
import { customerService, type Customer } from "@/services/customerService";

type ProjectStatus = "規劃中" | "進行中" | "已結案" | "已暫停";

// 移除本地 mockProjects

const AddProject = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get("id");

  const [formKey, setFormKey] = useState(0);
  const [projectCode, setProjectCode] = useState("");
  const [projectName, setProjectName] = useState("");
  const [company, setCompany] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [dateOpen, setDateOpen] = useState(false);
  const [projectManager, setProjectManager] = useState("");
  const [accountingManager, setAccountingManager] = useState("");
  const [accountingSupervisor, setAccountingSupervisor] = useState("");
  const [payer, setPayer] = useState("");
  const [payee, setPayee] = useState("");
  const [collectionStaff, setCollectionStaff] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("進行中");
  const [codeError, setCodeError] = useState("");
  const [companyOpen, setCompanyOpen] = useState(false);
  const [projectManagerOpen, setProjectManagerOpen] = useState(false);
  const [accountingManagerOpen, setAccountingManagerOpen] = useState(false);
  const [accountingSupervisorOpen, setAccountingSupervisorOpen] = useState(false);
  const [payerOpen, setPayerOpen] = useState(false);
  const [payeeOpen, setPayeeOpen] = useState(false);
  const [collectionStaffOpen, setCollectionStaffOpen] = useState(false);

  // 移除本地 mock 資料
  const [users, setUsers] = useState<User[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  // 移除本地 staffOptions

  // 載入使用者資料與現有專案資料
  useEffect(() => {
    const fetchData = async () => {
      try {
        // 取得使用者列表
        const userResponse = await userService.getUsers();
        if (userResponse.success && userResponse.data) {
          setUsers(userResponse.data);
        }

        // 取得客戶列表
        const customerResponse = await customerService.getCustomers();
        if (customerResponse.success && customerResponse.data) {
          setCustomers(customerResponse.data);
        }

        // 若為編輯模式，取得專案詳情
        if (projectId) {
          const projectResponse = await projectService.getProjectById(projectId);
          if (projectResponse.success && projectResponse.data) {
            const project = projectResponse.data;
            setProjectCode(project.code);
            setProjectName(project.name);
            setCompany(project.company);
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
            setProjectManager(project.projectManager);
            setAccountingManager(project.accountingManager);
            setAccountingSupervisor(project.accountingSupervisor);
            setPayer(project.payer);
            setPayee(project.payee);
            setCollectionStaff(project.collectionStaff);
            setStatus(project.status as ProjectStatus);
          }
        }
      } catch (error) {
        console.error("Failed to fetch data", error);
      }
    };
    fetchData();
  }, [projectId]);

  // 驗證專案代號唯一性
  const validateProjectCode = async (code: string) => {
    if (!code.trim()) {
      setCodeError("專案代號不可為空");
      return false;
    }

    // 編輯模式下若代號沒變則跳過檢查
    // 此處暫時僅前端簡單檢查，實際應由後端返回錯誤

    setCodeError("");
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!projectCode.trim()) {
      setCodeError("專案代號不可為空");
      return;
    }

    if (!dateRange?.from) {
      toast({
        title: "請選擇日期",
        description: "請選擇專案日期或日期區間",
        variant: "destructive",
      });
      return;
    }

    const projectData = {
      code: projectCode,
      name: projectName,
      company,
      startDate: format(dateRange.from, "yyyy-MM-dd"),
      endDate: dateRange.to ? format(dateRange.to, "yyyy-MM-dd") : format(dateRange.from, "yyyy-MM-dd"),
      projectManager,
      accountingManager,
      accountingSupervisor,
      payer,
      payee,
      collectionStaff,
      status,
    };

    try {
      let response;
      if (projectId) {
        response = await projectService.updateProject(projectId, projectData);
      } else {
        response = await projectService.createProject(projectData);
      }

      if (response.success) {
        const action = projectId ? "更新" : "新增";
        toast({
          title: `${action}成功`,
          description: `專案資料已${action}`,
        });
        navigate("/projects");
      } else {
        toast({
          title: "儲存失敗",
          description: response.error || "儲存專案時發生錯誤",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "儲存出錯",
        description: "連線伺服器時發生錯誤",
        variant: "destructive",
      });
    }
  };

  const handleCancel = () => {
    navigate("/projects");
  };

  return (
    <div className="p-6 pt-4">
      <div className="max-w-[1400px] mx-auto space-y-4">
        {/* 標題列 */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/projects")}
            className="rounded-full"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              {projectId ? "編輯專案" : "新增專案"}
            </h1>
            <p className="text-muted-foreground mt-1">
              {projectId ? "修改專案資訊" : "填寫專案基本資料"}
            </p>
          </div>
        </div>

        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* 第一列：專案代號、專案名稱、專案負責人 */}
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="projectCode" className="text-sm">
                    專案代號 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="projectCode"
                    placeholder="請輸入專案代號"
                    value={projectCode}
                    onChange={(e) => {
                      setProjectCode(e.target.value);
                      setCodeError("");
                    }}
                    onBlur={() => validateProjectCode(projectCode)}
                    className={cn("border-2 h-9", codeError && "border-destructive")}
                    required
                  />
                  {codeError && (
                    <p className="text-xs text-destructive">{codeError}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <Label htmlFor="projectName" className="text-sm">
                    專案名稱 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="projectName"
                    placeholder="請輸入專案名稱"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    className="border-2 h-9"
                    required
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
                          !projectManager && "text-muted-foreground"
                        )}
                      >
                        {projectManager || "選擇專案負責人"}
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
                                  setProjectManager(user.username);
                                  setProjectManagerOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    projectManager === user.username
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
                          !company && "text-muted-foreground"
                        )}
                      >
                        {company || "選擇公司"}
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
                                  setCompany(customer.companyName);
                                  setCompanyOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    company === customer.companyName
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
                  <Select value={status} onValueChange={(value: ProjectStatus) => setStatus(value)}>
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
                          !accountingSupervisor && "text-muted-foreground"
                        )}
                      >
                        {accountingSupervisor || "選擇會計主管"}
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
                                  setAccountingSupervisor(user.username);
                                  setAccountingSupervisorOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    accountingSupervisor === user.username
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
                          !accountingManager && "text-muted-foreground"
                        )}
                      >
                        {accountingManager || "選擇會計人員"}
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
                                  setAccountingManager(user.username);
                                  setAccountingManagerOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    accountingManager === user.username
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
                          !collectionStaff && "text-muted-foreground"
                        )}
                      >
                        {collectionStaff || "選擇收納人員"}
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
                                  setCollectionStaff(user.username);
                                  setCollectionStaffOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    collectionStaff === user.username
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
                          !payee && "text-muted-foreground"
                        )}
                      >
                        {payee || "選擇收款人員"}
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
                                  setPayee(user.username);
                                  setPayeeOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    payee === user.username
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
                          !payer && "text-muted-foreground"
                        )}
                      >
                        {payer || "選擇付款人員"}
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
                                  setPayer(user.username);
                                  setPayerOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    payer === user.username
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

              {/* 按鈕列 */}
              <div className="flex gap-2 justify-end pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                >
                  取消
                </Button>
                <Button type="submit">
                  {projectId ? "更新" : "新增"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AddProject;
