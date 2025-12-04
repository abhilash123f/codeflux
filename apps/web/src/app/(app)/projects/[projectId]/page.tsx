import { db } from "@/lib/db";
import { projects, files } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { eq, count, and } from "drizzle-orm";
import { redirect, notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Code2, Calendar, FileText, FolderTree, Download } from "lucide-react";
import { DownloadProjectButton } from "@/components/app/download-project-button";

export default async function ProjectOverviewPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const project = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);

  if (!project[0] || project[0].userId !== user.id) {
    notFound();
  }

  const projectData = project[0];

  const fileStats = await db
    .select({
      totalFiles: count(),
    })
    .from(files)
    .where(and(eq(files.projectId, projectId), eq(files.isDirectory, false)));

  const totalFiles = fileStats[0]?.totalFiles || 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.4em] text-muted-foreground">Project</p>
          <h1 className="text-3xl font-semibold text-foreground">{projectData.name}</h1>
          <p className="text-muted-foreground">Slug: {projectData.slug}</p>
        </div>
        <Button
          asChild
          size="lg"
          className="rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
        >
          <Link href={`/projects/${projectId}/ide`}>
            <Code2 className="mr-2 h-5 w-5" />
            Open IDE
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="rounded-2xl border-border/60 bg-card/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Files</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalFiles}</div>
            <p className="text-xs text-muted-foreground">Excluding directories</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/60 bg-card/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Created</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Date(projectData.createdAt).toLocaleDateString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {new Date(projectData.createdAt).toLocaleTimeString()}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/60 bg-card/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Language</CardTitle>
            <FolderTree className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {projectData.mainLanguage || "Multiple"}
            </div>
            <p className="text-xs text-muted-foreground">Primary language</p>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-border/60 bg-card/60">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild variant="outline" className="rounded-2xl">
            <Link href={`/projects/${projectId}/ide`}>
              <Code2 className="mr-2 h-4 w-4" />
              Open in IDE
            </Link>
          </Button>
          <DownloadProjectButton projectId={projectId} variant="outline" showText />
          <Button asChild variant="outline" className="rounded-2xl">
            <Link href="/projects">Back to Projects</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
