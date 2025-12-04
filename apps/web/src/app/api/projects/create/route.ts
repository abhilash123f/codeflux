import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { slugify, getProjectPath } from "@/lib/file-utils";
import { parseProjectFiles } from "@/lib/project-parser";
import fs from "fs/promises";
import path from "path";
import AdmZip from "adm-zip";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const name = formData.get("name") as string;
    const zipFile = formData.get("zipFile") as File;

    if (!name || !zipFile) {
      return NextResponse.json({ error: "Name and ZIP file are required" }, { status: 400 });
    }

    // Create project in DB
    const slug = slugify(name);
    const newProject = await db
      .insert(projects)
      .values({
        userId: user.id,
        name,
        slug,
      })
      .returning();

    const project = newProject[0];

    // Create project directory
    const projectPath = getProjectPath(project.id);
    await fs.mkdir(projectPath, { recursive: true });

    // Save and extract ZIP
    const bytes = await zipFile.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const zip = new AdmZip(buffer);
    zip.extractAllTo(projectPath, true);

    // Parse files and store in DB
    await parseProjectFiles(project.id, projectPath);

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    console.error("Error creating project:", error);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}
