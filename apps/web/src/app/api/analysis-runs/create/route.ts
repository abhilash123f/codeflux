import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { analysisRuns, projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { projectId, type, targetFilePath } = body;

    if (!projectId || !type) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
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
        type,
        targetFilePath: targetFilePath || null,
        status: "PENDING",
      })
      .returning();

    return NextResponse.json({ run: newRun[0] }, { status: 201 });
  } catch (error) {
    console.error("Error creating analysis run:", error);
    return NextResponse.json({ error: "Failed to create analysis run" }, { status: 500 });
  }
}
