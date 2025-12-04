import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { projects, files } from "@/db/schema";
import { eq, or, like, and } from "drizzle-orm";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");

  if (!query || query.trim().length === 0) {
    return NextResponse.json({ results: [] });
  }

  const searchTerm = `%${query.trim()}%`;

  try {
    // Search in projects
    const projectResults = await db
      .select({
        id: projects.id,
        name: projects.name,
        type: projects.mainLanguage,
      })
      .from(projects)
      .where(and(eq(projects.userId, user.id), like(projects.name, searchTerm)))
      .limit(5);

    // Search in files across all user projects
    const fileResults = await db
      .select({
        fileId: files.id,
        fileName: files.name,
        filePath: files.path,
        projectId: files.projectId,
        projectName: projects.name,
        language: files.language,
      })
      .from(files)
      .innerJoin(projects, eq(files.projectId, projects.id))
      .where(
        and(
          eq(projects.userId, user.id),
          eq(files.isDirectory, false),
          or(like(files.name, searchTerm), like(files.path, searchTerm))
        )
      )
      .limit(10);

    // Format results
    const results = [
      ...projectResults.map((p) => ({
        id: p.id,
        type: "project" as const,
        title: p.name,
        subtitle: `Project · ${p.type || "Unknown"}`,
        url: `/projects/${p.id}/ide`,
      })),
      ...fileResults.map((f) => ({
        id: f.fileId,
        type: "file" as const,
        title: f.fileName,
        subtitle: `${f.projectName} · ${f.filePath}`,
        url: `/projects/${f.projectId}/ide?file=${encodeURIComponent(f.filePath)}`,
        projectId: f.projectId,
        filePath: f.filePath,
      })),
    ];

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
