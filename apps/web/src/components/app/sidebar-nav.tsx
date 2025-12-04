"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/app/logo";
import {
  Gauge,
  Layers,
  Settings,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: Gauge },
  { label: "Projects", href: "/projects", icon: Layers },
  { label: "AI Tasks", href: "/actions", icon: Sparkles },
  { label: "Security", href: "/security", icon: ShieldCheck },
  { label: "Profile", href: "/profile", icon: User },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function SidebarNav() {
  const pathname = usePathname();
  const [projectCount, setProjectCount] = useState<number>(0);

  useEffect(() => {
    fetch("/api/user/stats")
      .then((res) => res.json())
      .then((data) => setProjectCount(data.projectCount))
      .catch(console.error);
  }, []);

  return (
    <aside className="flex h-full w-full flex-col justify-between border-r bg-card/40">
      <div className="space-y-6 p-6">
        <Logo />



        <nav className="space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200",
                pathname.startsWith(item.href)
                  ? "bg-gradient-to-r from-blue-500/10 to-purple-500/10 text-primary shadow-sm"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              <span className="flex items-center gap-3">
                <item.icon className="h-4 w-4" />
                {item.label}
              </span>
              {item.label === "Projects" && projectCount > 0 && (
                <Badge variant="secondary" className="rounded-full px-2 py-0 text-[11px]">
                  {projectCount}
                </Badge>
              )}
            </Link>
          ))}
        </nav>
      </div>

      <div className="space-y-4 border-t border-border/60 p-6">
        <div className="text-xs uppercase tracking-wide text-muted-foreground/60">
          Workspace
        </div>
        <div className="rounded-xl border border-dashed border-border/80 bg-muted/30 p-4">
          <p className="text-sm font-medium text-foreground">CodeFlux Studio</p>
          <p className="text-xs text-muted-foreground">Personal workspace</p>
        </div>
      </div>
    </aside>
  );
}


