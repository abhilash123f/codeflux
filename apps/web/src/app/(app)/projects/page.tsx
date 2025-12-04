import { db } from "@/lib/db";
import { projects, files } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { eq, count } from "drizzle-orm";
import { redirect } from "next/navigation";
import { ProjectsList } from "@/components/app/projects-list";

export default async function ProjectsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const userProjects = await db
    .select({
      id: projects.id,
      name: projects.name,
      slug: projects.slug,
      mainLanguage: projects.mainLanguage,
      createdAt: projects.createdAt,
      fileCount: count(files.id),
    })
    .from(projects)
    .leftJoin(files, eq(files.projectId, projects.id))
    .where(eq(projects.userId, user.id))
    .groupBy(projects.id)
    .orderBy(projects.createdAt);

  return <ProjectsList projects={userProjects} />;
}


