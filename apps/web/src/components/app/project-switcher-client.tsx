"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ChevronsUpDown, FolderKanban, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface Project {
  id: string;
  name: string;
  mainLanguage: string | null;
  updatedAt: Date;
}

interface ProjectSwitcherClientProps {
  projects: Project[];
  currentProjectId?: string;
}

export function ProjectSwitcherClient({
  projects,
  currentProjectId: propCurrentProjectId,
}: ProjectSwitcherClientProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // Try to detect current project from URL if not provided
  const urlProjectId = pathname?.match(/\/projects\/([^\/]+)/)?.[1];
  const currentProjectId = propCurrentProjectId || urlProjectId;

  const currentProject = projects.find((p) => p.id === currentProjectId);

  const handleSelectProject = (projectId: string) => {
    setOpen(false);
    router.push(`/projects/${projectId}/ide`);
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - new Date(date).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return new Date(date).toLocaleDateString();
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className="flex min-w-[220px] items-center justify-between rounded-xl border border-border bg-card px-4 py-2.5 text-left text-sm font-medium text-foreground shadow-sm transition hover:border-foreground/40"
          aria-label="Select project"
        >
          <span className="flex flex-col">
            <span className="text-xs uppercase tracking-wide text-muted-foreground/70">
              Active project
            </span>
            <span className="truncate">
              {currentProject?.name ?? (projects.length > 0 ? "Select project" : "No projects")}
            </span>
          </span>
          <ChevronsUpDown className="h-4 w-4 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[320px] p-0" align="start">
        <Command>
          <CommandInput placeholder="Search projects..." />
          <CommandList>
            <CommandEmpty>
              <div className="py-6 text-center">
                <p className="text-sm text-muted-foreground">No projects found</p>
              </div>
            </CommandEmpty>
            {projects.length > 0 && (
              <CommandGroup heading="Your Projects">
                {projects.map((project) => (
                  <CommandItem
                    key={project.id}
                    onSelect={() => handleSelectProject(project.id)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm cursor-pointer",
                      currentProjectId === project.id &&
                        "bg-muted/60 text-foreground shadow-inner"
                    )}
                  >
                    <FolderKanban className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div className="flex flex-col flex-1 min-w-0">
                      <span className="font-medium truncate">{project.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {project.mainLanguage || "Unknown"} · {formatTimeAgo(project.updatedAt)}
                      </span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
          <div className="border-t p-2">
            <Button
              asChild
              variant="ghost"
              className="w-full justify-start gap-2 text-sm"
              onClick={() => setOpen(false)}
            >
              <Link href="/projects">
                <Plus className="h-4 w-4" />
                View All Projects
              </Link>
            </Button>
          </div>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
