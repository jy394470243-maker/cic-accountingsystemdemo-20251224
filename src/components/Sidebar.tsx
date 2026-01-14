import { cn } from "@/lib/utils";
import { BarChart3, CreditCard, LayoutDashboard, BookText, FileText, FolderKanban, Receipt, FileClock, FileCheck, MessageSquare, FileSpreadsheet, Building2, Users, UserCog, Shield, Package, Lock } from "lucide-react";
import { useLocation, Link } from "react-router-dom";

interface SidebarItem {
  icon: React.ReactNode;
  label: string;
  href: string;
  active?: boolean;
}

const sidebarItems: SidebarItem[] = [
  {
    icon: <LayoutDashboard className="w-5 h-5" />,
    label: "儀表板",
    href: "/",
    active: true,
  },
  {
    icon: <CreditCard className="w-5 h-5" />,
    label: "銀行帳戶",
    href: "/bank-accounts",
  },
  {
    icon: <Receipt className="w-5 h-5" />,
    label: "支票管理",
    href: "/checks",
  },
  {
    icon: <FileCheck className="w-5 h-5" />,
    label: "常用支票管理",
    href: "/common-checks",
  },
  {
    icon: <BookText className="w-5 h-5" />,
    label: "會計科目維護",
    href: "/account-subjects",
  },
  {
    icon: <FileText className="w-5 h-5" />,
    label: "傳票管理",
    href: "/vouchers",
  },
  {
    icon: <FileClock className="w-5 h-5" />,
    label: "常用傳票管理",
    href: "/common-vouchers",
  },
  {
    icon: <MessageSquare className="w-5 h-5" />,
    label: "片語管理",
    href: "/phrases",
  },
  {
    icon: <FolderKanban className="w-5 h-5" />,
    label: "專案管理",
    href: "/projects",
  },
  {
    icon: <Package className="w-5 h-5" />,
    label: "固定資產管理",
    href: "/fixed-assets",
  },
  {
    icon: <Lock className="w-5 h-5" />,
    label: "關帳及結轉",
    href: "/period-closing",
  },
];

const basicDataItems: SidebarItem[] = [
  {
    icon: <Building2 className="w-5 h-5" />,
    label: "廠商資料",
    href: "/vendors",
  },
  {
    icon: <Users className="w-5 h-5" />,
    label: "客戶資料",
    href: "/customers",
  },
  {
    icon: <UserCog className="w-5 h-5" />,
    label: "使用者管理",
    href: "/user-management",
  },
  {
    icon: <Shield className="w-5 h-5" />,
    label: "角色權限管理",
    href: "/role-management",
  },
];

const reportItems: SidebarItem[] = [
  {
    icon: <FileSpreadsheet className="w-5 h-5" />,
    label: "資產負債表",
    href: "/balance-sheet",
  },
  {
    icon: <FileSpreadsheet className="w-5 h-5" />,
    label: "綜合損益表",
    href: "/income-statement",
  },
  {
    icon: <FileSpreadsheet className="w-5 h-5" />,
    label: "試算表",
    href: "/trial-balance",
  },
  {
    icon: <FileSpreadsheet className="w-5 h-5" />,
    label: "資金預估表",
    href: "/fund-forecast",
  },
];

export function Sidebar() {
  const location = useLocation();
  const currentPath = location.pathname;

  const updatedSidebarItems = sidebarItems.map(item => ({
    ...item,
    active: currentPath === item.href
  }));

  const updatedBasicDataItems = basicDataItems.map(item => ({
    ...item,
    active: currentPath === item.href
  }));

  const updatedReportItems = reportItems.map(item => ({
    ...item,
    active: currentPath === item.href
  }));

  return (
    <div className="w-64 shrink-0 h-full bg-card border-r border-border flex flex-col overflow-hidden">
      {/* Logo */}
      <div className="px-4 h-[49px] flex items-center border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-primary-foreground" />
          </div>
          <h1 className="text-lg font-bold text-foreground">會計系統</h1>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-6">
          {/* 主要功能 */}
          <div className="space-y-2">
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              主要功能
            </h2>
            {updatedSidebarItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                  item.active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
          </div>

          {/* 基本資料 */}
          <div className="space-y-2">
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              基本資料
            </h2>
            {updatedBasicDataItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                  item.active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
          </div>

          {/* 報表 */}
          <div className="space-y-2">
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              報表
            </h2>
            {updatedReportItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                  item.active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
}