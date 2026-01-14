import { ReactNode } from "react";
import { Bell } from "lucide-react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "@/components/Sidebar";
import { UserMenu } from "@/components/UserMenu";
import { Button } from "@/components/ui/button";
import { AIAssistant } from "@/components/AIAssistant";

interface LayoutProps {
  children?: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex h-screen bg-background w-full overflow-hidden">
      <Sidebar />
      
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Header - Fixed */}
        <header className="shrink-0 z-10 px-4 h-[49px] flex items-center justify-end gap-2 bg-background border-b border-border">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
              3
            </span>
          </Button>
          <UserMenu />
        </header>
        
        {/* Main Content - Scrollable */}
        <main className="flex-1 overflow-auto min-w-0">
          {children || <Outlet />}
        </main>
      </div>
      
      {/* AI Assistant - Top Layer */}
      <AIAssistant />
    </div>
  );
}
