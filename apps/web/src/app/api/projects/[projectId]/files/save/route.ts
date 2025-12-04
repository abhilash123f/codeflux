import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { getProjectPath } from "@/lib/file-utils";
import { eq } from "drizzle-orm";
import fs from "fs/promises";
import path from "path";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { file_path, content } = body;

    if (!file_path || content === undefined) {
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

    // Write file to disk
    const projectPath = getProjectPath(projectId);
    const fullPath = path.join(projectPath, file_path);

    // Security: ensure path is within project directory
    const resolvedPath = path.resolve(fullPath);
    const resolvedProjectPath = path.resolve(projectPath);
    if (!resolvedPath.startsWith(resolvedProjectPath)) {
      return NextResponse.json({ error: "Invalid file path" }, { status: 400 });
    }

    // Ensure directory exists
    await fs.mkdir(path.dirname(fullPath), { recursive: true });

    // Write content to file
    await fs.writeFile(fullPath, content, "utf-8");

    return NextResponse.json({ 
      success: true, 
      message: "File saved successfully",
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Error saving file:", error);
    return NextResponse.json(
      { error: "Failed to save file", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    );
  }
}
