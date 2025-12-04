import fs from "fs/promises";
import path from "path";
import { db } from "@/lib/db";
import { files } from "@/db/schema";
import { getLanguageFromExtension, shouldIgnoreDir } from "./file-utils";
import { eq } from "drizzle-orm";

interface FileEntry {
  path: string;
  name: string;
  extension: string;
  language: string;
  sizeBytes: number;
  isDirectory: boolean;
}

export async function parseProjectFiles(
  projectId: string,
  projectPath: string,
): Promise<void> {
  // Clear existing files for this project
  await db.delete(files).where(eq(files.projectId, projectId));

  const fileEntries: FileEntry[] = [];

  async function walkDirectory(dir: string, relativePath: string = "") {
    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const relPath = relativePath ? `${relativePath}/${entry.name}` : entry.name;

      if (entry.isDirectory()) {
        if (shouldIgnoreDir(entry.name)) {
          continue;
        }

        // Store directory
        fileEntries.push({
          path: relPath,
          name: entry.name,
          extension: "",
          language: "",
          sizeBytes: 0,
          isDirectory: true,
        });

        // Recurse
        await walkDirectory(fullPath, relPath);
      } else {
        const stats = await fs.stat(fullPath);
        const ext = path.extname(entry.name);
        const language = getLanguageFromExtension(ext);

        fileEntries.push({
          path: relPath,
          name: entry.name,
          extension: ext,
          language,
          sizeBytes: stats.size,
          isDirectory: false,
        });
      }
    }
  }

  await walkDirectory(projectPath);

  // Batch insert files
  if (fileEntries.length > 0) {
    await db.insert(files).values(
      fileEntries.map((entry) => ({
        projectId,
        path: entry.path,
        name: entry.name,
        extension: entry.extension,
        language: entry.language,
        sizeBytes: entry.sizeBytes,
        isDirectory: entry.isDirectory,
      })),
    );
  }
}
