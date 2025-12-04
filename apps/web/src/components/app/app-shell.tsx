import { ReactNode } from "react";
import { SidebarNav } from "@/components/app/sidebar-nav";
import { TopBar } from "@/components/app/top-bar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MobileMenu } from "@/components/app/mobile-menu";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <div className="hidden w-72 border-r lg:block">
        <SidebarNav />
      </div>

      <div className="flex flex-1 flex-col">
        {/* Mobile Header with Logo and Menu */}
        <MobileMenu />

        <TopBar />
        <ScrollArea className="flex-1">
          <main className="mx-auto w-full max-w-6xl px-6 py-8">{children}</main>
        </ScrollArea>
      </div>
    </div>
  );
}


