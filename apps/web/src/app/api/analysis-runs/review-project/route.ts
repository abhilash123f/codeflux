import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { analysisRuns, projects, files } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { eq, and } from "drizzle-orm";
import { reviewFile } from "@/lib/ai-client";
import fs from "fs/promises";
import path from "path";
import { getProjectPath } from "@/lib/file-utils";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { projectId } = body;

    if (!projectId) {
      return NextResponse.json({ error: "Missing projectId" }, { status: 400 });
    }

    // Verify project ownership
    const project = await db
      .select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project[0] || project[0].userId !== user.id) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Create analysis run
    const newRun = await db
      .insert(analysisRuns)
      .values({
        userId: user.id,
        projectId,
        type: "REVIEW_PROJECT",
        status: "RUNNING",
      })
      .returning();

    const runId = newRun[0].id;

    // Get reviewable files (limit to first 10 for now)
    const projectFiles = await db
      .select()
      .from(files)
      .where(
        and(
          eq(files.projectId, projectId),
          eq(files.isDirectory, false),
        ),
      )
      .limit(10);

    let totalIssues = 0;
    const reviewedFiles: string[] = [];
    const projectPath = getProjectPath(projectId);

    // Review each file
    for (const file of projectFiles) {
      try {
        // Read file content
        const fullPath = path.join(projectPath, file.path);
        const content = await fs.readFile(fullPath, "utf-8");

        // Call AI review
        const result = await reviewFile(file.path, content, file.language || "plaintext");

        totalIssues += result.issues.length;
        reviewedFiles.push(file.path);
      } catch (error) {
        console.error(`Error reviewing file ${file.path}:`, error);
      }
    }

    // Update analysis run with results
    const summary = `Reviewed ${reviewedFiles.length} file(s). Found ${totalIssues} issue(s).`;

    await db
      .update(analysisRuns)
      .set({
        status: "COMPLETED",
        summary,
        issuesFound: totalIssues,
        updatedAt: new Date(),
      })
      .where(eq(analysisRuns.id, runId));

    return NextResponse.json({
      runId,
      summary,
      issuesFound: totalIssues,
      filesReviewed: reviewedFiles.length,
    });
  } catch (error) {
    console.error("Error running project review:", error);
    return NextResponse.json({ error: "Failed to run project review" }, { status: 500 });
  }
}
