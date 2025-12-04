import { db } from "@/lib/db";
import { projects, files } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { redirect, notFound } from "next/navigation";
import { IDEShell } from "@/components/app/ide-shell";

export default async function IDEPage({ params }: { params: Promise<{ projectId: string }> }) {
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

  const projectFiles = await db
    .select()
    .from(files)
    .where(eq(files.projectId, projectId))
    .orderBy(files.path);

  return (
    <IDEShell
      projectId={projectId}
      projectName={project[0].name}
      files={projectFiles}
    />
  );
}
