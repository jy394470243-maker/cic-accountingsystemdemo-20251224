import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout";
import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import Index from "./pages/Index";
import BankAccounts from "./pages/BankAccounts";
import AddBankAccount from "./pages/AddBankAccount";
import AddBank from "./pages/AddBank";
import AddBranch from "./pages/AddBranch";
import AccountSubjects from "./pages/AccountSubjects";
import Vouchers from "./pages/Vouchers";
import AddVoucher from "./pages/AddVoucher";
import Projects from "./pages/Projects";
import AddProject from "./pages/AddProject";
import Checks from "./pages/Checks";
import AddCheck from "./pages/AddCheck";
import ReceiveCheck from "./pages/ReceiveCheck";
import CheckMaturity from "./pages/CheckMaturity";
import CashFlow from "./pages/CashFlow";
import CashIssuedCheck from "./pages/CashIssuedCheck";
import CashReceivedCheck from "./pages/CashReceivedCheck";
import CommonVouchers from "./pages/CommonVouchers";
import AddCommonVoucher from "./pages/AddCommonVoucher";
import CommonChecks from "./pages/CommonChecks";
import AddCommonCheck from "./pages/AddCommonCheck";
import Phrases from "./pages/Phrases";
import BalanceSheet from "./pages/BalanceSheet";
import IncomeStatement from "./pages/IncomeStatement";
import TrialBalance from "./pages/TrialBalance";
import FundForecast from "./pages/FundForecast";
import Vendors from "./pages/Vendors";
import AddVendor from "./pages/AddVendor";
import Customers from "./pages/Customers";
import AddCustomer from "./pages/AddCustomer";
import UserManagement from "./pages/UserManagement";
import RoleManagement from "./pages/RoleManagement";
import AddUser from "./pages/AddUser";
import FixedAssets from "./pages/FixedAssets";
import AddFixedAsset from "./pages/AddFixedAsset";
import AssetInventory from "./pages/AssetInventory";
import PeriodClosing from "./pages/PeriodClosing";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/" element={<Index />} />
            <Route path="/bank-accounts" element={<BankAccounts />} />
            <Route path="/add-bank-account" element={<AddBankAccount />} />
            <Route path="/add-bank" element={<AddBank />} />
            <Route path="/add-branch" element={<AddBranch />} />
            <Route path="/account-subjects" element={<AccountSubjects />} />
            <Route path="/vouchers" element={<Vouchers />} />
            <Route path="/add-voucher" element={<AddVoucher />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/add-project" element={<AddProject />} />
            <Route path="/checks" element={<Checks />} />
            <Route path="/add-check" element={<AddCheck />} />
            <Route path="/receive-check" element={<ReceiveCheck />} />
            <Route path="/check-maturity" element={<CheckMaturity />} />
            <Route path="/cash-flow" element={<CashFlow />} />
            <Route path="/cash-issued-check" element={<CashIssuedCheck />} />
            <Route path="/cash-received-check" element={<CashReceivedCheck />} />
            <Route path="/common-vouchers" element={<CommonVouchers />} />
            <Route path="/add-common-voucher" element={<AddCommonVoucher />} />
            <Route path="/common-checks" element={<CommonChecks />} />
            <Route path="/add-common-check" element={<AddCommonCheck />} />
            <Route path="/phrases" element={<Phrases />} />
            <Route path="/balance-sheet" element={<BalanceSheet />} />
            <Route path="/income-statement" element={<IncomeStatement />} />
            <Route path="/trial-balance" element={<TrialBalance />} />
            <Route path="/fund-forecast" element={<FundForecast />} />
            <Route path="/vendors" element={<Vendors />} />
            <Route path="/add-vendor" element={<AddVendor />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/add-customer" element={<AddCustomer />} />
            <Route path="/user-management" element={<UserManagement />} />
            <Route path="/add-user" element={<AddUser />} />
            <Route path="/role-management" element={<RoleManagement />} />
            <Route path="/fixed-assets" element={<FixedAssets />} />
            <Route path="/add-fixed-asset" element={<AddFixedAsset />} />
            <Route path="/asset-inventory" element={<AssetInventory />} />
            <Route path="/period-closing" element={<PeriodClosing />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
