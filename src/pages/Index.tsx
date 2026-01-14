import { StatCard } from "@/components/StatCard";
import { TransactionCard } from "@/components/TransactionCard";
import { QuickAction } from "@/components/QuickAction";
import { AIAssistant } from "@/components/AIAssistant";
import { 
  DollarSign, 
  TrendingDown, 
  TrendingUp, 
  Wallet, 
  Plus, 
  FileText, 
  Users, 
  Clock
} from "lucide-react";
import { useEffect, useState } from "react";
import { voucherService } from "@/services/voucherService";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [cashBalance, setCashBalance] = useState<number>(0);
  const [totalIncome, setTotalIncome] = useState<number>(0);
  const [totalExpense, setTotalExpense] = useState<number>(0);
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await voucherService.getVouchers();
        if (response.success && response.data) {
          // 已審核包含 "審核通過" 與 "已過帳"
          const auditedStatuses = ["審核通過", "已過帳"];
          const now = new Date();
          const currentYear = now.getFullYear();
          const currentMonth = now.getMonth();
          
          let balance = 0;
          let income = 0;
          let expense = 0;

          response.data.forEach(voucher => {
            const voucherDate = new Date(voucher.date);
            // 確保日期比較是基於本地時間的年月份
            const isThisMonth = voucherDate.getFullYear() === currentYear && voucherDate.getMonth() === currentMonth;

            if (voucher.entries) {
              voucher.entries.forEach(entry => {
                const debit = Number(entry.debit || entry.debitAmount || 0);
                const credit = Number(entry.credit || entry.creditAmount || 0);
                const accCode = (entry.accountCode || "").trim();

                // 已審核狀態 (審核通過 或 已過帳)
                const isAudited = auditedStatuses.includes(voucher.status);

                // 現金餘額 (1101) - 不限月份，需為已審核
                if (isAudited && accCode === "1101") {
                  balance += (debit - credit);
                }

                if (isThisMonth && accCode) {
                  // 本月總收入 (已審核，科目4開頭)
                  if (isAudited && accCode.startsWith("4")) {
                    income += (credit - debit);
                  }

                  // 本月總支出 (僅限「審核通過」，科目5開頭)
                  if (voucher.status === "審核通過" && accCode.startsWith("5")) {
                    expense += (debit - credit);
                  }
                }
              });
            }
          });
          setCashBalance(balance);
          setTotalIncome(income);
          setTotalExpense(expense);

          // 最近 5 筆傳票
          const latestVouchers = response.data
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 5)
            .map(v => ({
              title: v.remarks || "無摘要",
              date: v.date,
              amount: `NT$ ${(v.amount || 0).toLocaleString()}`,
              isIncome: v.status === "審核通過" || v.status === "已過帳",
              category: v.status,
              company: v.projectName || "一般傳票"
            }));
          setRecentTransactions(latestVouchers);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // 統計數據
  const stats = [
    {
      title: "總收入",
      value: `NT$ ${totalIncome.toLocaleString()}`,
      change: "",
      changeType: "positive" as const,
      icon: <DollarSign className="w-6 h-6" />,
      hideComparison: true
    },
    {
      title: "總支出",
      value: `NT$ ${totalExpense.toLocaleString()}`,
      change: "",
      changeType: "positive" as const,
      icon: <TrendingDown className="w-6 h-6" />,
      hideComparison: true
    },
    {
      title: "淨利潤",
      value: `NT$ ${(totalIncome - totalExpense).toLocaleString()}`,
      change: "",
      changeType: "positive" as const,
      icon: <TrendingUp className="w-6 h-6" />,
      hideComparison: true
    },
    {
      title: "現金餘額",
      value: `NT$ ${cashBalance.toLocaleString()}`,
      change: "",
      changeType: "positive" as const,
      icon: <Wallet className="w-6 h-6" />,
      hideComparison: true
    }
  ];

  // 快速操作
  const quickActions = [
    {
      icon: <Plus className="w-5 h-5" />,
      title: "新增傳票",
      description: "建立新的會計傳票",
      onClick: () => navigate("/add-voucher")
    },
    {
      icon: <FileText className="w-5 h-5" />,
      title: "新增開立支票",
      description: "建立新的開立支票",
      onClick: () => navigate("/add-check")
    },
    {
      icon: <Users className="w-5 h-5" />,
      title: "新增收受支票",
      description: "建立新的收受支票",
      onClick: () => navigate("/receive-check")
    }
  ];

  return (
    <div className="p-6 pt-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-semibold text-foreground">儀表板</h1>
          <p className="text-muted-foreground mt-1">查看您的財務概況</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading ? (
            <div className="col-span-4 text-center py-8 text-muted-foreground">
              載入中...
            </div>
          ) : stats.length === 0 ? (
            <div className="col-span-4 text-center py-8 text-muted-foreground">
              暫無統計資料
            </div>
          ) : (
            stats.map((stat, index) => (
              <StatCard key={index} {...stat} />
            ))
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Transactions */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">最近交易</h2>
            </div>
            <div className="space-y-4">
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">
                  載入中...
                </div>
              ) : recentTransactions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  暫無交易記錄
                </div>
              ) : (
                recentTransactions.map((transaction, index) => (
                  <TransactionCard key={index} {...transaction} />
                ))
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">快速操作</h2>
            </div>
            <div className="space-y-4">
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">
                  載入中...
                </div>
              ) : quickActions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  暫無快速操作
                </div>
              ) : (
                quickActions.map((action, index) => (
                  <QuickAction key={index} {...action} />
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
