"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, FolderOpen, Calendar } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { NewProjectDialog } from "./new-project-dialog";

interface Project {
  id: string;
  name: string;
  slug: string;
  mainLanguage: string | null;
  createdAt: Date;
  fileCount: number;
}

interface ProjectsListProps {
  projects: Project[];
}

export function ProjectsList({ projects }: ProjectsListProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.4em] text-muted-foreground">Workspaces</p>
          <h1 className="text-3xl font-semibold text-foreground">Projects</h1>
          <p className="text-muted-foreground">
            Upload a repo zip to begin analysis and open the IDE.
          </p>
        </div>
        <Button
          onClick={() => setIsDialogOpen(true)}
          className="rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
        >
          <Plus className="mr-2 h-4 w-4" />
          New Project
        </Button>
      </div>

      {projects.length === 0 ? (
        <Card className="rounded-2xl border-border/60 bg-card/60">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FolderOpen className="mb-4 h-16 w-16 text-muted-foreground/50" />
            <h3 className="mb-2 text-xl font-semibold">No projects yet</h3>
            <p className="mb-4 text-muted-foreground">
              Create your first project to get started
            </p>
            <Button
              onClick={() => setIsDialogOpen(true)}
              className="rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-white"
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Project
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Card key={project.id} className="rounded-2xl border-border/60 bg-card/60">
              <CardHeader>
                <CardTitle className="text-xl">{project.name}</CardTitle>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  {new Date(project.createdAt).toLocaleDateString()}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Files</span>
                  <span className="font-semibold">{project.fileCount}</span>
                </div>
                {project.mainLanguage && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Language</span>
                    <span className="font-semibold">{project.mainLanguage}</span>
                  </div>
                )}
                <div className="flex gap-2">
                  <Button asChild variant="outline" className="flex-1 rounded-2xl">
                    <Link href={`/projects/${project.id}`}>View</Link>
                  </Button>
                  <Button
                    asChild
                    className="flex-1 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                  >
                    <Link href={`/projects/${project.id}/ide`}>Open IDE</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <NewProjectDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
    </div>
  );
}
