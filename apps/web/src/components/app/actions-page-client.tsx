"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sparkles, Wand2, FileCode, TestTube, RefreshCw, Loader2, Clock, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { ModelSelector } from "@/components/app/model-selector";
import { useModel } from "@/contexts/model-context";

interface Project {
  id: string;
  name: string;
  slug: string;
}

interface AnalysisRun {
  id: string;
  type: string;
  targetFilePath: string | null;
  status: string;
  summary: string | null;
  issuesFound: number | null;
  createdAt: Date;
  projectId: string;
  projectName: string;
}

interface ActionsPageClientProps {
  projects: Project[];
  recentRuns: AnalysisRun[];
}

const actionTypes = [
  {
    id: "REVIEW_PROJECT",
    title: "Review Entire Project",
    description: "AI-powered code review across all files",
    icon: Sparkles,
    duration: "≈ 3-5 min",
  },
  {
    id: "REVIEW_FILE",
    title: "Review Single File",
    description: "Quick review of a specific file",
    icon: FileCode,
    duration: "≈ 30 sec",
    requiresFile: true,
  },
  {
    id: "GENERATE_TESTS",
    title: "Generate Unit Tests",
    description: "Auto-generate test cases",
    icon: TestTube,
    duration: "≈ 1 min",
    requiresFile: true,
  },
  {
    id: "REFACTOR",
    title: "Refactor Code",
    description: "Improve code quality and structure",
    icon: RefreshCw,
    duration: "≈ 2 min",
    requiresFile: true,
  },
];

const statusConfig = {
  PENDING: { icon: Clock, color: "text-yellow-500", label: "Pending" },
  RUNNING: { icon: Loader2, color: "text-blue-500", label: "Running" },
  COMPLETED: { icon: CheckCircle2, color: "text-green-500", label: "Completed" },
  FAILED: { icon: XCircle, color: "text-red-500", label: "Failed" },
};

export function ActionsPageClient({ projects, recentRuns }: ActionsPageClientProps) {
  const router = useRouter();
  const [selectedProject, setSelectedProject] = useState<string>("");
  const [isLaunching, setIsLaunching] = useState<string | null>(null);
  const { selectedModel, setSelectedModel } = useModel();

  const handleLaunchAction = async (actionId: string) => {
    if (!selectedProject) {
      alert("Please select a project first");
      return;
    }

    const action = actionTypes.find((a) => a.id === actionId);
    if (!action) return;

    // For file-level actions, redirect to IDE
    if (action.requiresFile) {
      router.push(`/projects/${selectedProject}/ide`);
      return;
    }

    // For project-level actions, run in background
    if (actionId === "REVIEW_PROJECT") {
      setIsLaunching(actionId);
      try {
        const response = await fetch("/api/analysis-runs/review-project", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ projectId: selectedProject }),
        });

        if (response.ok) {
          // Refresh the page to show new run
          router.refresh();
        } else {
          alert("Failed to start project review");
        }
      } catch (error) {
        console.error("Error launching action:", error);
        alert("Failed to start project review");
      } finally {
        setIsLaunching(null);
      }
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString();
  };

  const getActionLabel = (type: string) => {
    const labels: Record<string, string> = {
      REVIEW_PROJECT: "Project Review",
      REVIEW_FILE: "File Review",
      EXPLAIN: "Explain Code",
      REFACTOR: "Refactor",
      GENERATE_TESTS: "Generate Tests",
      CHAT: "Chat",
    };
    return labels[type] || type;
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.4em] text-muted-foreground">Automations</p>
          <h1 className="text-3xl font-semibold text-foreground">AI Actions</h1>
          <p className="text-muted-foreground">
            Launch AI-powered workflows on your projects
          </p>
        </div>
      </div>

      {/* Project & Model Selector */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="rounded-2xl border-border/60 bg-card/60">
          <CardHeader>
            <CardTitle>Select Project</CardTitle>
          </CardHeader>
          <CardContent>
            {projects.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No projects yet.{" "}
                <Link href="/projects" className="text-primary hover:underline">
                  Create a project
                </Link>{" "}
                to get started.
              </p>
            ) : (
              <Select value={selectedProject} onValueChange={setSelectedProject}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose a project..." />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/60 bg-card/60">
          <CardHeader>
            <CardTitle>AI Model</CardTitle>
          </CardHeader>
          <CardContent>
            <ModelSelector
              selectedModel={selectedModel}
              onModelChange={setSelectedModel}
            />
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="mb-4 text-xl font-semibold">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {actionTypes.map((action) => {
            const Icon = action.icon;
            const isLoading = isLaunching === action.id;

            return (
              <Card key={action.id} className="rounded-2xl border-border/60 bg-card/60">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Icon className="h-4 w-4 text-primary" />
                    {action.title}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">{action.description}</p>
                </CardHeader>
                <CardContent className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    <p className="text-xs uppercase tracking-wide">Estimated</p>
                    <p className="text-base font-semibold text-foreground">{action.duration}</p>
                  </div>
                  <Button
                    variant="outline"
                    className="rounded-2xl"
                    onClick={() => handleLaunchAction(action.id)}
                    disabled={!selectedProject || isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Running...
                      </>
                    ) : (
                      "Launch"
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Recent Runs */}
      <div>
        <h2 className="mb-4 text-xl font-semibold">Recent AI Runs</h2>
        {recentRuns.length === 0 ? (
          <Card className="rounded-2xl border-border/60 bg-card/60">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="mb-4 h-12 w-12 text-muted-foreground/50" />
              <h3 className="mb-2 font-semibold">No AI runs yet</h3>
              <p className="text-sm text-muted-foreground">
                Launch an AI action above to see results here
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {recentRuns.map((run) => {
              const StatusIcon = statusConfig[run.status as keyof typeof statusConfig]?.icon || Clock;
              const statusColor = statusConfig[run.status as keyof typeof statusConfig]?.color || "text-gray-500";

              return (
                <Card key={run.id} className="rounded-2xl border-border/60 bg-card/60">
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-4">
                      <StatusIcon className={`h-5 w-5 ${statusColor} ${run.status === "RUNNING" ? "animate-spin" : ""}`} />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{getActionLabel(run.type)}</p>
                          <Badge variant="outline" className="text-xs">
                            {run.projectName}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {run.summary || "Processing..."}
                          {run.targetFilePath && ` • ${run.targetFilePath}`}
                        </p>
                        <p className="text-xs text-muted-foreground">{formatDate(run.createdAt)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {run.issuesFound !== null && run.issuesFound > 0 && (
                        <Badge variant="secondary">{run.issuesFound} issues</Badge>
                      )}
                      <Button
                        asChild
                        variant="ghost"
                        size="sm"
                        className="rounded-2xl"
                      >
                        <Link href={`/projects/${run.projectId}/ide`}>View</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
