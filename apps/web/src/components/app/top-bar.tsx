import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlobalSearch } from "@/components/app/global-search";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ProjectSwitcher } from "@/components/app/project-switcher";
import { ModeToggle } from "@/components/app/mode-toggle";
import { DownloadProjectButton } from "@/components/app/download-project-button";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

interface TopBarProps {
  currentProjectId?: string;
}

export async function TopBar({ currentProjectId }: TopBarProps = {}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  // Extract initials from email
  const emailLocal = user.email.split("@")[0];
  const initials = emailLocal
    .split(/[._-]/)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="flex items-center justify-between gap-6 border-b border-border/60 bg-background/80 px-6 py-4 backdrop-blur">
      <div className="flex flex-1 items-center gap-3">
        <ProjectSwitcher currentProjectId={currentProjectId} />
        <div className="hidden flex-1 md:block">
          <GlobalSearch />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <ModeToggle />
        <DownloadProjectButton projectId={currentProjectId} />
        <DropdownMenu>
          <DropdownMenuTrigger className="rounded-full outline-none">
            <Avatar>
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                {initials}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              {user.email}
              <p className="text-xs font-normal text-muted-foreground">Account</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <a href="/profile">Profile</a>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a href="/settings">Settings</a>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <form action="/api/auth/logout" method="POST">
              <DropdownMenuItem asChild>
                <button type="submit" className="w-full text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </button>
              </DropdownMenuItem>
            </form>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}


