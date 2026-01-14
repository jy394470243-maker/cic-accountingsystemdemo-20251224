import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ArrowLeft, ChevronsUpDown, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { AIAssistant } from "@/components/AIAssistant";
import { cn } from "@/lib/utils";
import { checkService } from "@/services/checkService";
import { bankAccountService, BankAccount } from "@/services/bankAccountService";
import { projectService, Project } from "@/services/projectService";

export default function AddCommonCheck() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [checkType, setCheckType] = useState("");
  const [bankAccountId, setBankAccountId] = useState("");
  const [bankAccountOpen, setBankAccountOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [projectId, setProjectId] = useState("");
  const [projectOpen, setProjectOpen] = useState(false);
  const [payee, setPayee] = useState("");
  const [description, setDescription] = useState("");
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);

  // 載入銀行帳戶和專案列表
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [accountsResponse, projectsResponse] = await Promise.all([
        bankAccountService.getBankAccounts(),
        projectService.getProjects()
      ]);
      
      if (accountsResponse.success && accountsResponse.data) {
        setBankAccounts(accountsResponse.data);
      }
      if (projectsResponse.success && projectsResponse.data) {
        setProjects(projectsResponse.data);
      }
    } catch (error) {
      toast.error("無法載入資料");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 驗證必填欄位
    if (!name || !checkType || !bankAccountId || !payee) {
      toast.error("請填寫所有必填欄位");
      return;
    }

    try {
      setLoading(true);
      const response = await checkService.createCommonCheck({
        name,
        checkType,
        bankAccountId,
        amount: amount ? parseFloat(amount) : null,
        payee,
        projectId: projectId || null,
        description: description || null,
      });

      if (response.success) {
        toast.success("常用支票新增成功");
        navigate("/common-checks");
      } else {
        throw new Error(response.message || "新增失敗");
      }
    } catch (error: any) {
      toast.error(error.message || "無法新增常用支票");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/common-checks");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="max-w-5xl mx-auto px-6 py-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/common-checks")}
            className="rounded-full hover:bg-primary/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold text-foreground">新增常用支票</h1>
            <p className="text-muted-foreground mt-1">建立常用支票範本</p>
          </div>
        </div>

        {/* Form */}
        <Card className="shadow-lg border-border/50">
          <CardHeader className="pb-6 border-b">
            <CardTitle className="text-xl">支票範本資訊</CardTitle>
            <CardDescription>設定常用支票的預設資訊，方便日後快速建立支票</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Row 1: 範本名稱 + 支票類型 */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-medium">範本名稱</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="例如：供應商A月結支票"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="checkType" className="text-sm font-medium">支票類型</Label>
                  <Select value={checkType} onValueChange={setCheckType} required>
                    <SelectTrigger id="checkType">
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
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="bankAccount" className="text-sm font-medium">銀行帳戶 <span className="text-destructive">*</span></Label>
                  <Popover open={bankAccountOpen} onOpenChange={setBankAccountOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className={cn(
                          "w-full justify-between",
                          !bankAccountId && "text-muted-foreground"
                        )}
                      >
                        {bankAccountId
                          ? (() => {
                              const account = bankAccounts.find((a) => a.id === bankAccountId);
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
                                  setBankAccountId(account.id);
                                  setBankAccountOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    bankAccountId === account.id ? "opacity-100" : "opacity-0"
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
                  <Label htmlFor="amount" className="text-sm font-medium">預設金額</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="請輸入預設金額（選填）"
                  />
                </div>
              </div>

              {/* Row 3: 專案 + 受款人/付款人 */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="project" className="text-sm font-medium">專案</Label>
                  <Popover open={projectOpen} onOpenChange={setProjectOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className={cn(
                          "w-full justify-between",
                          !projectId && "text-muted-foreground"
                        )}
                      >
                        {projectId
                          ? (() => {
                              const project = projects.find((p) => p.id === projectId);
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
                                  setProjectId(project.id);
                                  setProjectOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    projectId === project.id ? "opacity-100" : "opacity-0"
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
                  <Label htmlFor="payee" className="text-sm font-medium">受款人/付款人 <span className="text-destructive">*</span></Label>
                  <Input
                    id="payee"
                    value={payee}
                    onChange={(e) => setPayee(e.target.value)}
                    placeholder="請輸入受款人或付款人"
                    required
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-medium">範本說明</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="請輸入範本說明，例如：每月固定支票、月底收款支票等"
                  rows={4}
                />
              </div>

              {/* Info Box */}
              <div className="bg-muted/30 border border-muted rounded-lg p-4">
                <p className="text-sm text-muted-foreground">
                  💡 <span className="font-medium">提示：</span>常用支票範本可以幫助您快速建立重複性的支票記錄，節省時間並減少錯誤。
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-6 border-t mt-8">
                <Button type="button" variant="outline" onClick={handleCancel} className="min-w-[100px]" disabled={loading}>
                  取消
                </Button>
                <Button type="submit" className="min-w-[100px]" disabled={loading}>
                  {loading ? "儲存中..." : "儲存範本"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
      <AIAssistant />
    </div>
  );
}
