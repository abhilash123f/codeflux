import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { analysisRuns, projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Get recent analysis runs with project info
    const runs = await db
      .select({
        id: analysisRuns.id,
        type: analysisRuns.type,
        targetFilePath: analysisRuns.targetFilePath,
        status: analysisRuns.status,
        summary: analysisRuns.summary,
        issuesFound: analysisRuns.issuesFound,
        createdAt: analysisRuns.createdAt,
        updatedAt: analysisRuns.updatedAt,
        projectId: analysisRuns.projectId,
        projectName: projects.name,
      })
      .from(analysisRuns)
      .innerJoin(projects, eq(analysisRuns.projectId, projects.id))
      .where(eq(analysisRuns.userId, user.id))
      .orderBy(desc(analysisRuns.createdAt))
      .limit(20);

    return NextResponse.json({ runs });
  } catch (error) {
    console.error("Error fetching analysis runs:", error);
    return NextResponse.json({ error: "Failed to fetch analysis runs" }, { status: 500 });
  }
}
