import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Building, ChartBar, Users, ChevronsUpDown, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { AIAssistant } from "@/components/AIAssistant";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { companyService, type Company } from "@/services/companyService";
import { vendorService, type Vendor } from "@/services/vendorService";
import { customerService, type Customer } from "@/services/customerService";
import { bankService, type Bank } from "@/services/bankService";
import { branchService, type Branch } from "@/services/branchService";
import { bankAccountService } from "@/services/bankAccountService";

const ownerTypes = [
  { value: "company", label: "公司", icon: Building },
  { value: "vendor", label: "廠商", icon: ChartBar },
  { value: "customer", label: "客戶", icon: Users }
];

const accountTypes = [
  { value: "checking", label: "甲存" },
  { value: "savings", label: "活期" },
  { value: "salary", label: "薪轉" },
  { value: "term", label: "定存" },
  { value: "foreign", label: "外幣" }
];

const currencies = [
  { value: "TWD", label: "TWD 新台幣" },
  { value: "USD", label: "USD 美金" },
  { value: "JPY", label: "JPY 日圓" },
  { value: "EUR", label: "EUR 歐元" },
  { value: "CNY", label: "CNY 人民幣" },
  { value: "HKD", label: "HKD 港幣" }
];

// 移除硬編碼的資料，改為從 API 載入

// 移除硬編碼的銀行資料，改為從 API 載入

// 移除硬編碼的分行資料，改為從 API 載入

// 移除硬編碼的現有帳號檢查，改為由後端 API 檢查

export default function AddBankAccount() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedOwnerType, setSelectedOwnerType] = useState("");
  const [selectedAccountType, setSelectedAccountType] = useState("");
  const [selectedCurrency, setSelectedCurrency] = useState("");
  const [selectedBank, setSelectedBank] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [companyOpen, setCompanyOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState("");
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [bankOpen, setBankOpen] = useState(false);
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [feeAmount, setFeeAmount] = useState("");
  const [delayDays, setDelayDays] = useState("");
  
  // 從 API 載入的資料
  const [companies, setCompanies] = useState<Company[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingBranches, setLoadingBranches] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 載入公司、廠商、客戶、銀行資料
  useEffect(() => {
    loadData();
  }, []);

  // 當選擇銀行時，載入該銀行的分行列表
  useEffect(() => {
    if (selectedBank) {
      loadBranches(selectedBank);
    } else {
      setBranches([]);
      setSelectedBranch("");
    }
  }, [selectedBank]);

  const loadData = async () => {
    setLoading(true);
    try {
      // 載入公司列表（從 SQL Table Companies）
      const companiesResponse = await companyService.getCompanies();
      if (companiesResponse.success && companiesResponse.data) {
        setCompanies(companiesResponse.data);
      }

      // 載入廠商列表（從 SQL Table Vendors）
      const vendorsResponse = await vendorService.getVendors();
      if (vendorsResponse.success && vendorsResponse.data) {
        setVendors(vendorsResponse.data);
      }

      // 載入客戶列表（從 SQL Table Customers）
      const customersResponse = await customerService.getCustomers();
      if (customersResponse.success && customersResponse.data) {
        setCustomers(customersResponse.data);
      }

      // 載入銀行列表（從 SQL Table Banks）
      const banksResponse = await bankService.getBanks();
      if (banksResponse.success && banksResponse.data) {
        setBanks(banksResponse.data);
      }
    } catch (error) {
      console.error("載入資料失敗:", error);
      toast({
        title: "載入失敗",
        description: "無法載入資料，請檢查網路連線",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // 載入分行列表（根據銀行代碼）
  const loadBranches = async (bankCode: string) => {
    setLoadingBranches(true);
    setSelectedBranch(""); // 重置分行選擇
    try {
      const branchesResponse = await branchService.getBranchesByBankCode(bankCode);
      if (branchesResponse.success && branchesResponse.data) {
        setBranches(branchesResponse.data);
      } else {
        setBranches([]);
      }
    } catch (error) {
      console.error("載入分行資料失敗:", error);
      toast({
        title: "載入失敗",
        description: "無法載入分行資料，請檢查網路連線",
        variant: "destructive",
      });
      setBranches([]);
    } finally {
      setLoadingBranches(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 基本驗證
    if (!accountNumber.trim()) {
      toast({
        title: "驗證失敗",
        description: "請輸入帳號",
        variant: "destructive",
      });
      return;
    }

    if (!accountName.trim()) {
      toast({
        title: "驗證失敗",
        description: "請輸入戶名",
        variant: "destructive",
      });
      return;
    }

    if (!selectedAccountType) {
      toast({
        title: "驗證失敗",
        description: "請選擇帳戶類型",
        variant: "destructive",
      });
      return;
    }

    if (!selectedCurrency) {
      toast({
        title: "驗證失敗",
        description: "請選擇幣別",
        variant: "destructive",
      });
      return;
    }

    if (!selectedBank) {
      toast({
        title: "驗證失敗",
        description: "請選擇銀行",
        variant: "destructive",
      });
      return;
    }

    if (!selectedBranch) {
      toast({
        title: "驗證失敗",
        description: "請選擇分行",
        variant: "destructive",
      });
      return;
    }

    if (!selectedOwnerType) {
      toast({
        title: "驗證失敗",
        description: "請選擇所屬類型",
        variant: "destructive",
      });
      return;
    }

    if (!selectedCompany) {
      toast({
        title: "驗證失敗",
        description: "請選擇公司/廠商/客戶",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      // 準備提交資料
      const accountData: any = {
        bankCode: selectedBank,
        branchCode: selectedBranch,
        accountNumber: accountNumber.trim(),
        accountName: accountName.trim(),
        accountType: selectedAccountType,
        currency: selectedCurrency,
        ownerType: selectedOwnerType, // 後端會自動轉換為中文
        ownerName: selectedCompany, // 後端會根據 ownerType 和 ownerName 查找 ownerId
        balance: 0, // 新增時預設為 0
        status: "正常", // 新增時預設為正常
      };

      // 可選欄位
      if (feeAmount.trim()) {
        accountData.feeAmount = parseFloat(feeAmount);
      }

      if (delayDays.trim()) {
        accountData.delayDays = parseInt(delayDays, 10);
      }

      // 呼叫 API 新增銀行帳戶
      const response = await bankAccountService.createBankAccount(accountData);

      if (response.success) {
        toast({
          title: "新增成功",
          description: "銀行帳戶已成功新增",
        });
        navigate("/bank-accounts");
      } else {
        toast({
          title: "新增失敗",
          description: response.error || "無法新增銀行帳戶",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("新增銀行帳戶失敗:", error);
      toast({
        title: "新增失敗",
        description: error?.message || "無法新增銀行帳戶，請檢查網路連線",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate("/bank-accounts");
  };

  return (
    <div className="min-h-screen bg-background py-1">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/bank-accounts")}
            className="rounded-full"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold text-foreground">新增銀行帳戶</h1>
            <p className="text-muted-foreground">建立新的銀行帳戶資訊</p>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader className="pb-3">
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Account Number, Account Name, Account Type and Currency */}
              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="accountNumber">帳號 *</Label>
                  <Input 
                    id="accountNumber" 
                    placeholder="請輸入帳號" 
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    required 
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="accountName">戶名 *</Label>
                  <Input 
                    id="accountName" 
                    placeholder="請輸入戶名" 
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    required 
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="accountType">帳戶類型 *</Label>
                  <Select 
                    value={selectedAccountType} 
                    onValueChange={setSelectedAccountType} 
                    required
                    disabled={submitting}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="請選擇帳戶類型" />
                    </SelectTrigger>
                    <SelectContent>
                      {accountTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="currency">幣別 *</Label>
                  <Select 
                    value={selectedCurrency} 
                    onValueChange={setSelectedCurrency} 
                    required
                    disabled={submitting}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="請選擇幣別" />
                    </SelectTrigger>
                    <SelectContent>
                      {currencies.map((currency) => (
                        <SelectItem key={currency.value} value={currency.value}>
                          {currency.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Owner Type Categories */}
              <div className="space-y-2">
                <Label>所屬類型 *</Label>
                <div className="grid grid-cols-3 gap-4">
                  {ownerTypes.map((type) => {
                    const Icon = type.icon;
                    return (
                      <div
                        key={type.value}
                        className={`
                          border-2 rounded-lg p-4 cursor-pointer transition-all
                          ${selectedOwnerType === type.value 
                            ? "border-primary bg-primary/5" 
                            : "border-border hover:border-primary/50"
                          }
                        `}
                        onClick={() => setSelectedOwnerType(type.value)}
                      >
                        <div className="flex flex-col items-center gap-2">
                          <Icon className={`w-8 h-8 ${
                            selectedOwnerType === type.value ? "text-primary" : "text-muted-foreground"
                          }`} />
                          <span className={`text-sm font-medium ${
                            selectedOwnerType === type.value ? "text-primary" : "text-foreground"
                          }`}>
                            {type.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Owner Name Selection */}
              {selectedOwnerType && (
                <div className="space-y-1">
                  <Label htmlFor="ownerName">
                    {selectedOwnerType === "company" ? "公司名稱" :
                     selectedOwnerType === "vendor" ? "廠商名稱" :
                     "客戶名稱"} *
                  </Label>
                  <Popover open={companyOpen} onOpenChange={setCompanyOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className={cn(
                          "w-full h-9 justify-between border-2",
                          !selectedCompany && "text-muted-foreground"
                        )}
                        disabled={loading || (
                          selectedOwnerType === "company" && companies.length === 0 ||
                          selectedOwnerType === "vendor" && vendors.length === 0 ||
                          selectedOwnerType === "customer" && customers.length === 0
                        )}
                      >
                        {loading 
                          ? "載入中..." 
                          : selectedCompany || `請選擇${
                              selectedOwnerType === "company" ? "公司" :
                              selectedOwnerType === "vendor" ? "廠商" :
                              "客戶"
                            }`}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[400px] p-0 bg-background z-50">
                      <Command>
                        <CommandInput placeholder="搜尋代號或名稱..." />
                        <CommandList>
                          <CommandEmpty>
                            {loading 
                              ? "載入中..." 
                              : selectedOwnerType === "company" && companies.length === 0
                              ? "沒有可用的公司資料"
                              : selectedOwnerType === "vendor" && vendors.length === 0
                              ? "沒有可用的廠商資料"
                              : selectedOwnerType === "customer" && customers.length === 0
                              ? "沒有可用的客戶資料"
                              : "沒有找到結果"}
                          </CommandEmpty>
                          <CommandGroup>
                            {selectedOwnerType === "company" && companies.map((item) => (
                              <CommandItem
                                key={item.id}
                                value={`${item.companyCode || ""} ${item.companyName}`}
                                onSelect={() => {
                                  setSelectedCompany(item.companyName);
                                  setSelectedCompanyId(item.id);
                                  setCompanyOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    selectedCompany === item.companyName
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                <span>{item.companyCode ? `${item.companyCode} ` : ""}{item.companyName}</span>
                              </CommandItem>
                            ))}
                            {selectedOwnerType === "vendor" && vendors.map((item) => (
                              <CommandItem
                                key={item.id}
                                value={`${item.companyCode || ""} ${item.companyName}`}
                                onSelect={() => {
                                  setSelectedCompany(item.companyName);
                                  setSelectedCompanyId(item.id);
                                  setCompanyOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    selectedCompany === item.companyName
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                <span>{item.companyCode ? `${item.companyCode} ` : ""}{item.companyName}</span>
                              </CommandItem>
                            ))}
                            {selectedOwnerType === "customer" && customers.map((item) => (
                              <CommandItem
                                key={item.id}
                                value={`${item.companyCode || ""} ${item.companyName}`}
                                onSelect={() => {
                                  setSelectedCompany(item.companyName);
                                  setSelectedCompanyId(item.id);
                                  setCompanyOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    selectedCompany === item.companyName
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                <span>{item.companyCode ? `${item.companyCode} ` : ""}{item.companyName}</span>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
              )}

              {/* Bank and Branch Selection */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="bank">銀行 *</Label>
                  <Popover open={bankOpen} onOpenChange={setBankOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className={cn(
                          "w-full h-9 justify-between border-2",
                          !selectedBank && "text-muted-foreground"
                        )}
                        disabled={loading || banks.length === 0}
                      >
                        {loading 
                          ? "載入中..." 
                          : selectedBank 
                          ? banks.find(b => b.code === selectedBank) 
                            ? `${banks.find(b => b.code === selectedBank)?.code} ${banks.find(b => b.code === selectedBank)?.name}`
                            : "請選擇銀行"
                          : "請選擇銀行"}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[400px] p-0 bg-background z-50">
                      <Command>
                        <CommandInput placeholder="搜尋銀行代號或名稱..." />
                        <CommandList>
                          <CommandEmpty>
                            {loading 
                              ? "載入中..." 
                              : banks.length === 0
                              ? "沒有可用的銀行資料"
                              : "沒有找到銀行"}
                          </CommandEmpty>
                          <CommandGroup>
                            {banks.map((bank) => (
                              <CommandItem
                                key={bank.id}
                                value={`${bank.code} ${bank.name}`}
                                onSelect={() => {
                                  setSelectedBank(bank.code);
                                  setSelectedBranch(""); // Reset branch selection when bank changes
                                  setBankOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    selectedBank === bank.code
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                <span>{bank.code} {bank.name}</span>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
                {selectedBank && (
                  <div className="space-y-1">
                    <Label htmlFor="branch">分行 *</Label>
                    <Select 
                      value={selectedBranch} 
                      onValueChange={setSelectedBranch} 
                      required
                      disabled={loadingBranches || branches.length === 0}
                    >
                      <SelectTrigger>
                        <SelectValue 
                          placeholder={
                            loadingBranches 
                              ? "載入中..." 
                              : branches.length === 0
                              ? "沒有可用的分行"
                              : "請選擇分行"
                          } 
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {branches.map((branch) => (
                          <SelectItem key={branch.id} value={branch.code}>
                            {branch.code} {branch.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              {/* Fee Amount and Delay Days */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="feeAmount">手續費金額</Label>
                  <Input 
                    id="feeAmount" 
                    type="number" 
                    placeholder="請輸入手續費金額" 
                    min="0"
                    step="0.01"
                    value={feeAmount}
                    onChange={(e) => setFeeAmount(e.target.value)}
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="delayDays">延遲入帳天數</Label>
                  <Input 
                    id="delayDays" 
                    type="number" 
                    placeholder="請輸入延遲天數" 
                    min="0"
                    step="1"
                    value={delayDays}
                    onChange={(e) => setDelayDays(e.target.value)}
                    disabled={submitting}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={handleCancel}>
                  取消
                </Button>
                <Button 
                  type="submit" 
                  className="bg-primary hover:bg-primary/90"
                  disabled={submitting}
                >
                  {submitting ? "儲存中..." : "新增帳戶"}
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