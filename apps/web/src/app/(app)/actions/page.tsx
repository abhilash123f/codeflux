import { db } from "@/lib/db";
import { analysisRuns, projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { eq, desc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { ActionsPageClient } from "@/components/app/actions-page-client";

export default async function ActionsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  // Get user's projects
  const userProjects = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, user.id))
    .orderBy(desc(projects.createdAt));

  // Get recent analysis runs
  const recentRuns = await db
    .select({
      id: analysisRuns.id,
      type: analysisRuns.type,
      targetFilePath: analysisRuns.targetFilePath,
      status: analysisRuns.status,
      summary: analysisRuns.summary,
      issuesFound: analysisRuns.issuesFound,
      createdAt: analysisRuns.createdAt,
      projectId: analysisRuns.projectId,
      projectName: projects.name,
    })
    .from(analysisRuns)
    .innerJoin(projects, eq(analysisRuns.projectId, projects.id))
    .where(eq(analysisRuns.userId, user.id))
    .orderBy(desc(analysisRuns.createdAt))
    .limit(10);

  return <ActionsPageClient projects={userProjects} recentRuns={recentRuns} />;
}


