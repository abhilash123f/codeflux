import { db } from "@/lib/db";
import { projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { eq, desc } from "drizzle-orm";
import { ProjectSwitcherClient } from "./project-switcher-client";

interface ProjectSwitcherProps {
  currentProjectId?: string;
}

export async function ProjectSwitcher({ currentProjectId }: ProjectSwitcherProps) {
  const user = await getCurrentUser();
  
  if (!user) {
    return null;
  }

  // Fetch user's projects
  const userProjects = await db
    .select({
      id: projects.id,
      name: projects.name,
      mainLanguage: projects.mainLanguage,
      updatedAt: projects.updatedAt,
    })
    .from(projects)
    .where(eq(projects.userId, user.id))
    .orderBy(desc(projects.updatedAt))
    .limit(20);

  return (
    <ProjectSwitcherClient
      projects={userProjects}
      currentProjectId={currentProjectId}
    />
  );
}


