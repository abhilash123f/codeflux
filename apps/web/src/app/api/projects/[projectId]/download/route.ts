import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { projects } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import archiver from "archiver";
import { createReadStream, existsSync, statSync } from "fs";
import { join } from "path";
import { Readable } from "stream";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await params;

  // Verify project exists and belongs to user
  const project = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, user.id)))
    .limit(1);

  if (!project || project.length === 0) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const projectData = project[0];
  const projectPath = join(process.cwd(), "data", "projects", projectId);

  // Check if project directory exists
  if (!existsSync(projectPath)) {
    return NextResponse.json(
      { error: "Project files not found" },
      { status: 404 }
    );
  }

  // Check if directory is empty
  const stats = statSync(projectPath);
  if (!stats.isDirectory()) {
    return NextResponse.json(
      { error: "Invalid project directory" },
      { status: 500 }
    );
  }

  try {
    // Create a zip archive
    const archive = archiver("zip", {
      zlib: { level: 9 }, // Maximum compression
    });

    // Create a readable stream from the archive
    const stream = new ReadableStream({
      start(controller) {
        archive.on("data", (chunk) => {
          controller.enqueue(chunk);
        });

        archive.on("end", () => {
          controller.close();
        });

        archive.on("error", (err) => {
          controller.error(err);
        });

        // Add the project directory to the archive
        archive.directory(projectPath, projectData.name || "project");

        // Finalize the archive
        archive.finalize();
      },
    });

    // Generate filename
    const filename = `${projectData.name || "project"}-${projectId.slice(0, 8)}.zip`;

    // Return the zip file as a download
    return new NextResponse(stream, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Error creating zip:", error);
    return NextResponse.json(
      { error: "Failed to create zip file" },
      { status: 500 }
    );
  }
}
