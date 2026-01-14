import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus, ArrowLeft, ChevronsUpDown, Check } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { voucherService } from "@/services/voucherService";
import { projectService, Project } from "@/services/projectService";
import { accountService, AccountSubject } from "@/services/accountService";
import { phraseService, Phrase } from "@/services/phraseService";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface VoucherEntry {
  id: number;
  accountCode: string;
  accountName: string;
  description: string;
  debit: string;
  credit: string;
  projectId: string;
  accountCodeOpen?: boolean; // 用於控制 Popover 狀態
  descriptionOpen?: boolean; // 用於控制片語選擇 Popover 狀態
}

export default function AddCommonVoucher() {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [voucherCode, setVoucherCode] = useState("");
  const [voucherName, setVoucherName] = useState("");
  const [voucherRemark, setVoucherRemark] = useState("");
  const [entries, setEntries] = useState<VoucherEntry[]>([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("");
  const [autoTransfer, setAutoTransfer] = useState(false);
  const [transferDay, setTransferDay] = useState<number>(1);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [accountSubjects, setAccountSubjects] = useState<AccountSubject[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [saving, setSaving] = useState(false);
  const [phrasesList, setPhrasesList] = useState<Phrase[]>([]);
  const [loadingPhrases, setLoadingPhrases] = useState(true);
  
  // 快速新增片語對話框狀態
  const [addPhraseDialogOpen, setAddPhraseDialogOpen] = useState(false);
  const [currentEntryId, setCurrentEntryId] = useState<number>(0);
  const [newPhraseCode, setNewPhraseCode] = useState("");
  const [newPhraseContent, setNewPhraseContent] = useState("");
  const [newPhraseAccount, setNewPhraseAccount] = useState("general");

  // 載入專案列表
  useEffect(() => {
    loadProjects();
  }, []);

  // 載入會計科目列表
  useEffect(() => {
    loadAccountSubjects();
  }, []);

  // 載入片語列表
  useEffect(() => {
    loadPhrases();
  }, []);

  const loadProjects = async () => {
    try {
      setLoadingProjects(true);
      const response = await projectService.getProjects();
      if (response.success && response.data) {
        setProjects(response.data);
      }
    } catch (error) {
      toast({
        title: "載入專案失敗",
        description: "無法載入專案列表",
        variant: "destructive",
      });
    } finally {
      setLoadingProjects(false);
    }
  };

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

  const loadPhrases = async () => {
    try {
      setLoadingPhrases(true);
      const response = await phraseService.getPhrases();
      if (response.success && response.data) {
        setPhrasesList(response.data);
      }
    } catch (error) {
      console.error("載入片語列表失敗:", error);
      toast({
        title: "載入失敗",
        description: "無法載入片語列表",
        variant: "destructive",
      });
    } finally {
      setLoadingPhrases(false);
    }
  };

  const handleAddEntry = () => {
    const newEntry: VoucherEntry = {
      id: entries.length + 1,
      accountCode: "",
      accountName: "",
      description: "",
      debit: "",
      credit: "",
      projectId: selectedProject,
      accountCodeOpen: false, // 確保始終是 boolean，避免 controlled/uncontrolled 警告
      descriptionOpen: false, // 確保始終是 boolean
    };
    setEntries([...entries, newEntry]);
  };

  const handleDeleteEntry = (id: number) => {
    setEntries(entries.filter((entry) => entry.id !== id));
  };

  const handleAccountCodeChange = (id: number, accountCode: string) => {
    // 使用 fullcode 查找科目
    const selectedAccount = accountSubjects.find(acc => acc.fullcode === accountCode);
    setEntries(
      entries.map((entry) =>
        entry.id === id 
          ? { 
              ...entry, 
              accountCode: accountCode, // 使用 fullcode
              accountName: selectedAccount?.name || "", 
              accountCodeOpen: false // 確保是 boolean
            } 
          : entry
      )
    );
  };

  const toggleAccountCodePopover = (id: number, isOpen: boolean) => {
    setEntries(
      entries.map((entry) =>
        entry.id === id 
          ? { ...entry, accountCodeOpen: isOpen ?? false } // 確保始終是 boolean
          : { ...entry, accountCodeOpen: entry.accountCodeOpen ?? false } // 確保其他項目的狀態也是 boolean
      )
    );
  };

  const toggleDescriptionPopover = (id: number, isOpen: boolean) => {
    setEntries(
      entries.map((entry) =>
        entry.id === id 
          ? { ...entry, descriptionOpen: isOpen ?? false } // 確保始終是 boolean
          : { ...entry, descriptionOpen: entry.descriptionOpen ?? false } // 確保其他項目的狀態也是 boolean
      )
    );
  };

  const handlePhraseSelect = (id: number, phrase: Phrase) => {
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

  // 快速新增片語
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
        ? accountSubjects.find(a => a.fullcode === accountCode || a.code === accountCode)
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
        setPhrasesList([...phrasesList, newPhrase]);

        // 如果有当前分录ID，自动填入片语
        if (currentEntryId) {
          handlePhraseSelect(currentEntryId, newPhrase);
        }

        toast({
          title: "新增成功",
          description: `片語「${newPhraseContent}」已新增`,
        });

        // 重置表單
        setNewPhraseCode("");
        setNewPhraseContent("");
        setNewPhraseAccount("general"); // 重置為通用片語
        setCurrentEntryId(0);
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

  const handleEntryChange = (id: number, field: keyof VoucherEntry, value: string) => {
    setEntries(
      entries.map((entry) => {
        if (entry.id === id) {
          return { ...entry, [field]: value };
        }
        return entry;
      })
    );
  };

  const handleProjectChange = (projectId: string) => {
    const project = projects.find((p) => p.id === projectId);
    setSelectedProject(projectId);
    setSelectedCompany(project?.company || "");
    setEntries(
      entries.map((entry) => ({
        ...entry,
        projectId: projectId,
      }))
    );
  };

  const handleSaveVoucher = async () => {
    console.log('=== 開始儲存常用傳票 ===');
    console.log('saving 狀態:', saving);
    
    // 防止重複點擊
    if (saving) {
      console.log('正在儲存中，忽略重複點擊');
      return;
    }

    console.log('輸入資料:', { 
      voucherCode, 
      voucherName, 
      voucherRemark,
      autoTransfer,
      transferDay,
      entriesCount: entries.length 
    });
    
    if (!voucherCode.trim()) {
      console.log('驗證失敗: 缺少常用傳票代號');
      toast({
        title: "請輸入常用傳票代號",
        variant: "destructive",
      });
      return;
    }

    if (!voucherName.trim()) {
      console.log('驗證失敗: 缺少名稱');
      toast({
        title: "請輸入名稱",
        variant: "destructive",
      });
      return;
    }

    // 驗證分錄數量
    if (entries.length === 0) {
      console.log('驗證失敗: 至少需要一筆分錄');
      toast({
        title: "請至少新增一筆分錄",
        variant: "destructive",
      });
      return;
    }

    // 驗證所有分錄都有科目
    const hasEmptyAccount = entries.some(entry => !entry.accountCode || !entry.accountCode.trim());
    if (hasEmptyAccount) {
      console.log('驗證失敗: 有分錄未選擇科目');
      toast({
        title: "請選擇科目",
        description: "所有分錄都必須選擇會計科目",
        variant: "destructive",
      });
      return;
    }

    // 驗證借貸平衡
    const totalDebit = entries.reduce((sum, entry) => sum + (parseFloat(entry.debit as string) || 0), 0);
    const totalCredit = entries.reduce((sum, entry) => sum + (parseFloat(entry.credit as string) || 0), 0);

    if (totalDebit !== totalCredit) {
      console.log('驗證失敗: 借貸不平衡', { totalDebit, totalCredit });
      toast({
        title: "借貸不平衡",
        description: `借方金額 ${totalDebit.toLocaleString()} 與貸方金額 ${totalCredit.toLocaleString()} 不相等`,
        variant: "destructive",
      });
      return;
    }

    if (totalDebit === 0 && totalCredit === 0) {
      console.log('驗證失敗: 金額全為零');
      toast({
        title: "儲存失敗",
        description: "分錄金額不可全為零",
        variant: "destructive",
      });
      return;
    }

    console.log('驗證通過，開始發送請求...');
    setSaving(true);
    
    try {
      const entryData = entries.map(e => ({
        accountCode: e.accountCode,
        accountName: e.accountName,
        description: e.description || '',
        debit: parseFloat(e.debit as string) || 0,
        credit: parseFloat(e.credit as string) || 0,
        projectId: e.projectId || null,
      }));

      const requestData = {
        code: voucherCode,
        name: voucherName,
        remark: voucherRemark || null,
        autoTransfer: autoTransfer,
        transferDay: autoTransfer ? transferDay : null,
        entries: entryData,
      };

      console.log('準備發送資料:', requestData);
      console.log('發送 API 請求到: /api/common-vouchers (POST)');

      const response = await voucherService.createCommonVoucher(requestData);

      console.log('API 回應:', response);
      console.log('response.success:', response.success);

      if (response.success) {
        console.log('儲存成功！');
        toast({
          title: "儲存成功",
          description: autoTransfer 
            ? `常用傳票已新增，將於 ${transferDay} 日自動轉入傳票管理`
            : "常用傳票已新增",
        });
        console.log('準備導航到 /common-vouchers');
        navigate("/common-vouchers");
      } else {
        console.log('API 返回失敗:', response.error || response.message);
        // API 返回失敗
        toast({
          title: "儲存失敗",
          description: response.error || response.message || "無法新增常用傳票",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error('=== 儲存常用傳票發生錯誤 ===');
      console.error('錯誤物件:', error);
      console.error('錯誤訊息:', error.message);
      console.error('錯誤堆疊:', error.stack);
      toast({
        title: "儲存失敗",
        description: error.message || error.error || "無法新增常用傳票，請檢查網路連線或稍後再試",
        variant: "destructive",
      });
    } finally {
      console.log('儲存流程結束，重置 saving 狀態');
      setSaving(false);
    }
    console.log('=== 儲存流程完成 ===');
  };

  const totalDebit = entries.reduce((sum, entry) => sum + (parseFloat(entry.debit) || 0), 0);
  const totalCredit = entries.reduce((sum, entry) => sum + (parseFloat(entry.credit) || 0), 0);
  const difference = totalDebit - totalCredit;

  return (
    <div className="p-6 pt-4">
      <div className="max-w-[1400px] mx-auto space-y-6">
        <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/common-vouchers")}
              className="h-8 w-8"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="text-2xl font-semibold text-foreground">新增常用傳票</h1>
          </div>

          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="space-y-2 flex-1">
                    <Label htmlFor="voucherCode">常用傳票代號 <span className="text-destructive">*</span></Label>
                    <Input
                      id="voucherCode"
                      value={voucherCode}
                      onChange={(e) => setVoucherCode(e.target.value)}
                      placeholder="請輸入代號"
                    />
                  </div>
                  <div className="space-y-2 flex-[2]">
                    <Label htmlFor="voucherName">名稱 <span className="text-destructive">*</span></Label>
                    <Input
                      id="voucherName"
                      value={voucherName}
                      onChange={(e) => setVoucherName(e.target.value)}
                      placeholder="請輸入名稱"
                    />
                  </div>
                  <div className="flex items-end gap-4 flex-1">
                    <div className="flex items-center space-x-2 pb-2">
                      <Checkbox 
                        id="autoTransfer"
                        checked={autoTransfer}
                        onCheckedChange={(checked) => setAutoTransfer(checked as boolean)}
                      />
                      <Label htmlFor="autoTransfer" className="cursor-pointer whitespace-nowrap">
                        自動轉出傳票
                      </Label>
                    </div>
                    {autoTransfer && (
                      <div className="space-y-2">
                        <Label htmlFor="transferDay">轉出日期</Label>
                        <Select 
                          value={transferDay.toString()} 
                          onValueChange={(value) => setTransferDay(Number(value))}
                        >
                          <SelectTrigger id="transferDay" className="w-[100px]">
                            <SelectValue placeholder="選擇日期" />
                          </SelectTrigger>
                          <SelectContent className="max-h-[200px]">
                            {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                              <SelectItem key={day} value={day.toString()}>
                                {day}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="voucherRemark">備註</Label>
                  <Textarea
                    id="voucherRemark"
                    value={voucherRemark}
                    onChange={(e) => setVoucherRemark(e.target.value)}
                    placeholder="請輸入備註"
                    className="min-h-[80px]"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-end gap-4">
                <div className="space-y-2 flex-1">
                  <Label>專案名稱</Label>
                  <Select 
                    value={selectedProject} 
                    onValueChange={handleProjectChange}
                    disabled={loadingProjects}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={loadingProjects ? "載入中..." : "選擇專案"} />
                    </SelectTrigger>
                    <SelectContent>
                      {projects.length === 0 && !loadingProjects ? (
                        <SelectItem value="" disabled>無可用專案</SelectItem>
                      ) : (
                        projects.map((project) => (
                          <SelectItem key={project.id} value={project.id}>
                            {project.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 flex-1">
                  <Label>公司名稱</Label>
                  <Input value={selectedCompany} disabled />
                </div>
                <Button onClick={handleAddEntry} size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  新增分錄
                </Button>
              </div>

              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">序號</TableHead>
                      <TableHead>科目編號</TableHead>
                      <TableHead>科目名稱</TableHead>
                      <TableHead>摘要說明</TableHead>
                      <TableHead className="text-right">借方金額</TableHead>
                      <TableHead className="text-right">貸方金額</TableHead>
                      <TableHead className="w-[100px]">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {entries.map((entry, index) => (
                      <TableRow key={entry.id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>
                          <Popover 
                            open={entry.accountCodeOpen ?? false} 
                            onOpenChange={(open) => toggleAccountCodePopover(entry.id, open ?? false)}
                          >
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                className={cn(
                                  "w-24 h-9 justify-between",
                                  !entry.accountCode && "text-muted-foreground"
                                )}
                                disabled={loadingAccounts}
                              >
                                {entry.accountCode || (loadingAccounts ? "載入中..." : "選擇")}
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
                                <CommandInput placeholder="搜尋科目代號或名稱..." className="flex-1" />
                                <CommandList>
                                  <CommandEmpty>沒有找到科目</CommandEmpty>
                                  <CommandGroup>
                                    {accountSubjects.map((account) => (
                                      <CommandItem
                                        key={account.id || account.fullcode}
                                        value={`${account.fullcode} ${account.name}`}
                                        onSelect={() => handleAccountCodeChange(entry.id, account.fullcode)}
                                      >
                                        <Check
                                          className={cn(
                                            "mr-2 h-4 w-4",
                                            entry.accountCode === account.fullcode ? "opacity-100" : "opacity-0"
                                          )}
                                        />
                                        {account.fullcode} - {account.name}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </TableCell>
                        <TableCell>
                          <Input value={entry.accountName} disabled />
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Input
                              value={entry.description}
                              onChange={(e) => handleEntryChange(entry.id, "description", e.target.value)}
                              placeholder="摘要說明"
                              className="flex-1"
                            />
                            <Popover 
                              open={entry.descriptionOpen ?? false} 
                              onOpenChange={(open) => toggleDescriptionPopover(entry.id, open ?? false)}
                            >
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-9 w-9 shrink-0"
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
                                        // 自動生成片語代號
                                        setNewPhraseCode(generatePhraseCode());
                                        // 如果當前分錄有選擇科目，則預設為該科目，否則為通用片語
                                        setNewPhraseAccount(entry.accountCode || "general");
                                        setNewPhraseContent("");
                                        setAddPhraseDialogOpen(true);
                                        toggleDescriptionPopover(entry.id, false);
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
                                          onSelect={() => handlePhraseSelect(entry.id, phrase)}
                                        >
                                          <Check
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
                            onChange={(e) => handleEntryChange(entry.id, "debit", e.target.value)}
                            placeholder="0"
                            className="text-right"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={entry.credit}
                            onChange={(e) => handleEntryChange(entry.id, "credit", e.target.value)}
                            placeholder="0"
                            className="text-right"
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteEntry(entry.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="flex justify-end gap-6 text-sm font-medium">
                <div>借方合計: <span className="text-primary">{totalDebit.toLocaleString()}</span></div>
                <div>貸方合計: <span className="text-primary">{totalCredit.toLocaleString()}</span></div>
                <div>
                  平衡差額: 
                  <span className={difference === 0 ? "text-green-600" : "text-destructive"}>
                    {difference.toLocaleString()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-center gap-3">
            <Button variant="secondary" onClick={() => navigate("/common-vouchers")}>
              取消
            </Button>
            <Button onClick={handleSaveVoucher} disabled={saving}>
              {saving ? "儲存中..." : "確認"}
            </Button>
          </div>
      </div>

      {/* 快速新增片語對話框（與 Phrases 頁面功能一致） */}
      <Dialog open={addPhraseDialogOpen} onOpenChange={(open) => {
        setAddPhraseDialogOpen(open);
        if (!open) {
          // 對話框關閉時重置表單
          setNewPhraseCode("");
          setNewPhraseContent("");
          setNewPhraseAccount("general");
          setCurrentEntryId(0);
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
                  {accountSubjects.map((account) => (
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
              setCurrentEntryId(0);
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
    </div>
  );
}