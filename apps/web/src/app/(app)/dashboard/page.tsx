import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, FolderOpen, Calendar, FileText, Activity, Clock, TrendingUp } from "lucide-react";
import { db } from "@/lib/db";
import { projects, files, analysisRuns } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { eq, count, desc, and, sql } from "drizzle-orm";
import Link from "next/link";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  // Get total projects count
  const projectsCount = await db
    .select({ count: count() })
    .from(projects)
    .where(eq(projects.userId, user.id));

  const totalProjects = projectsCount[0]?.count || 0;

  // Get total AI actions count
  const aiActionsCount = await db
    .select({ count: count() })
    .from(analysisRuns)
    .where(eq(analysisRuns.userId, user.id));

  const totalAiActions = aiActionsCount[0]?.count || 0;

  // Get recent projects (last 3)
  const recentProjects = await db
    .select({
      id: projects.id,
      name: projects.name,
      createdAt: projects.createdAt,
      fileCount: count(files.id),
    })
    .from(projects)
    .leftJoin(files, eq(files.projectId, projects.id))
    .where(eq(projects.userId, user.id))
    .groupBy(projects.id)
    .orderBy(desc(projects.createdAt))
    .limit(3);

  // Get last project created date
  const lastProject = recentProjects[0];

  // Get recent AI actions (last 5)
  const recentAiActions = await db
    .select({
      id: analysisRuns.id,
      type: analysisRuns.type,
      status: analysisRuns.status,
      targetFilePath: analysisRuns.targetFilePath,
      createdAt: analysisRuns.createdAt,
      projectId: analysisRuns.projectId,
      projectName: projects.name,
    })
    .from(analysisRuns)
    .leftJoin(projects, eq(analysisRuns.projectId, projects.id))
    .where(eq(analysisRuns.userId, user.id))
    .orderBy(desc(analysisRuns.createdAt))
    .limit(5);

  // Get last AI run
  const lastAiRun = recentAiActions[0];

  // Get most active project (project with most AI runs)
  const mostActiveProjectData = await db
    .select({
      projectId: analysisRuns.projectId,
      projectName: projects.name,
      runCount: count(analysisRuns.id),
    })
    .from(analysisRuns)
    .leftJoin(projects, eq(analysisRuns.projectId, projects.id))
    .where(eq(analysisRuns.userId, user.id))
    .groupBy(analysisRuns.projectId)
    .orderBy(desc(count(analysisRuns.id)))
    .limit(1);

  const mostActiveProject = mostActiveProjectData[0];

  // Extract user initials from email
  const emailLocal = user.email.split("@")[0];
  const initials = emailLocal
    .split(/[._-]/)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.4em] text-muted-foreground">Overview</p>
          <h1 className="text-3xl font-semibold text-foreground">
            Welcome back, {initials}
          </h1>
          <p className="text-muted-foreground">
            {totalProjects === 0
              ? "Create your first project to get started"
              : `You have ${totalProjects} project${totalProjects === 1 ? "" : "s"}`}
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild className="rounded-2xl">
            <Link href="/projects">
              <FolderOpen className="mr-2 h-4 w-4" />
              New Project
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="rounded-2xl border-border/70 bg-card/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Projects
            </CardTitle>
            <FolderOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{totalProjects}</div>
            <p className="text-xs text-muted-foreground">
              {totalProjects === 0 ? "No projects yet" : "Active workspaces"}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-card/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              AI Actions
            </CardTitle>
            <Sparkles className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{totalAiActions}</div>
            <p className="text-xs text-muted-foreground">
              {totalAiActions === 0 ? "No AI runs yet" : "Total AI operations"}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-card/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Last Created
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">
              {lastProject ? new Date(lastProject.createdAt).toLocaleDateString() : "—"}
            </div>
            <p className="text-xs text-muted-foreground">
              {lastProject ? lastProject.name : "No projects yet"}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-card/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Files
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">
              {recentProjects.reduce((sum, p) => sum + p.fileCount, 0)}
            </div>
            <p className="text-xs text-muted-foreground">Across all projects</p>
          </CardContent>
        </Card>
      </div>

      {/* AI Activity Summary */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="rounded-2xl border-border/70 bg-card/60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Last AI Run
            </CardTitle>
          </CardHeader>
          <CardContent>
            {lastAiRun ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{formatAiActionType(lastAiRun.type)}</span>
                  <Badge variant={getStatusVariant(lastAiRun.status)}>
                    {lastAiRun.status}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {lastAiRun.projectName}
                  {lastAiRun.targetFilePath && ` • ${lastAiRun.targetFilePath}`}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatRelativeTime(lastAiRun.createdAt)}
                </p>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground">No AI activity yet</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Run a file review from the IDE or Actions page
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-card/60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Most Active Project
            </CardTitle>
          </CardHeader>
          <CardContent>
            {mostActiveProject ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{mostActiveProject.projectName}</span>
                  <Badge variant="secondary">{mostActiveProject.runCount} runs</Badge>
                </div>
                <Button asChild variant="ghost" size="sm" className="w-full text-primary">
                  <Link href={`/projects/${mostActiveProject.projectId}/ide`}>
                    Open in IDE
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground">No AI activity yet</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Start analyzing your projects
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="rounded-2xl border-border/70 bg-card/60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderOpen className="h-5 w-5" />
              Recent Projects
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentProjects.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <FolderOpen className="mb-4 h-12 w-12 text-muted-foreground/50" />
                <h3 className="mb-2 text-sm font-semibold">No projects yet</h3>
                <p className="mb-4 text-xs text-muted-foreground">
                  Create your first project to start analyzing code
                </p>
                <Button asChild className="rounded-2xl" size="sm">
                  <Link href="/projects">Create Project</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                {recentProjects.map((project) => (
                  <div
                    key={project.id}
                    className="flex items-center justify-between rounded-xl border border-border/60 bg-background/70 p-3 transition hover:border-border"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{project.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {project.fileCount} files · {new Date(project.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Button asChild variant="ghost" size="sm" className="text-primary shrink-0">
                      <Link href={`/projects/${project.id}/ide`}>Open</Link>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-card/60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Recent AI Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentAiActions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Sparkles className="mb-4 h-12 w-12 text-muted-foreground/50" />
                <h3 className="mb-2 text-sm font-semibold">No AI activity yet</h3>
                <p className="mb-4 text-xs text-muted-foreground">
                  {totalProjects === 0
                    ? "Create a project first, then use AI features"
                    : "Run a file review from the IDE or Actions page"}
                </p>
                {totalProjects > 0 && (
                  <Button asChild className="rounded-2xl" size="sm">
                    <Link href="/actions">Go to Actions</Link>
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {recentAiActions.map((action) => (
                  <div
                    key={action.id}
                    className="flex items-start justify-between rounded-xl border border-border/60 bg-background/70 p-3 transition hover:border-border"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium">{formatAiActionType(action.type)}</span>
                        <Badge variant={getStatusVariant(action.status)} className="text-xs">
                          {action.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {action.projectName}
                        {action.targetFilePath && ` • ${action.targetFilePath.split("/").pop()}`}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatRelativeTime(action.createdAt)}
                      </p>
                    </div>
                    <Button
                      asChild
                      variant="ghost"
                      size="sm"
                      className="text-primary shrink-0 ml-2"
                    >
                      <Link href={`/projects/${action.projectId}/ide`}>View</Link>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Helper functions
function formatAiActionType(type: string): string {
  const typeMap: Record<string, string> = {
    REVIEW_FILE: "File Review",
    REVIEW_PROJECT: "Project Review",
    EXPLAIN: "Code Explanation",
    REFACTOR: "Code Refactor",
    GENERATE_TESTS: "Test Generation",
    CHAT: "AI Chat",
  };
  return typeMap[type] || type;
}

function getStatusVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  const variantMap: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    PENDING: "outline",
    RUNNING: "default",
    COMPLETED: "secondary",
    FAILED: "destructive",
  };
  return variantMap[status] || "default";
}

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - new Date(date).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} minute${diffMins === 1 ? "" : "s"} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
  return new Date(date).toLocaleDateString();
}


