"use client";

import { useState } from "react";
import { FileTree } from "./file-tree";
import { CodeEditorWithAI } from "./code-editor-with-ai";
import { IDESidebarWithAI } from "./ide-sidebar-with-ai";
import { DownloadProjectButton } from "./download-project-button";
import { IDEWithRunner } from "./ide-with-runner";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import type { AIIssue } from "@/lib/ai-client";

interface File {
  id: string;
  projectId: string;
  path: string;
  name: string;
  extension: string | null;
  language: string | null;
  sizeBytes: number;
  isDirectory: boolean;
  createdAt: Date;
}

interface IDEShellProps {
  projectId: string;
  projectName: string;
  files: File[];
}

export interface OpenFile {
  path: string;
  name: string;
  language: string;
  content: string;
  isDirty?: boolean;
  originalContent?: string;
}

export function IDEShell({ projectId, projectName, files }: IDEShellProps) {
  const [openFiles, setOpenFiles] = useState<OpenFile[]>([]);
  const [activeFile, setActiveFile] = useState<string | null>(null);
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [issues, setIssues] = useState<AIIssue[]>([]);
  const [dirtyFiles, setDirtyFiles] = useState<Set<string>>(new Set());

  const handleFileSelect = async (file: File) => {
    if (file.isDirectory) return;

    // Check if file is already open
    const existingFile = openFiles.find((f) => f.path === file.path);
    if (existingFile) {
      setActiveFile(file.path);
      return;
    }

    // Load file content
    setIsLoadingFile(true);
    try {
      const response = await fetch(
        `/api/projects/${projectId}/file?path=${encodeURIComponent(file.path)}`,
      );

      if (!response.ok) {
        throw new Error("Failed to load file");
      }

      const { content } = await response.json();

      const newFile: OpenFile = {
        path: file.path,
        name: file.name,
        language: file.language || "plaintext",
        content,
        isDirty: false,
        originalContent: content,
      };

      setOpenFiles([...openFiles, newFile]);
      setActiveFile(file.path);
    } catch (error) {
      console.error("Error loading file:", error);
    } finally {
      setIsLoadingFile(false);
    }
  };

  const handleCloseFile = (path: string) => {
    const newOpenFiles = openFiles.filter((f) => f.path !== path);
    setOpenFiles(newOpenFiles);

    if (activeFile === path) {
      setActiveFile(newOpenFiles.length > 0 ? newOpenFiles[0].path : null);
    }
  };

  const handleFileUpdate = (path: string, newContent: string, markDirty: boolean = true) => {
    setOpenFiles((prev) =>
      prev.map((f) => {
        if (f.path === path) {
          const isDirty = markDirty && newContent !== f.originalContent;
          return { ...f, content: newContent, isDirty };
        }
        return f;
      }),
    );

    if (markDirty) {
      setDirtyFiles((prev) => {
        const file = openFiles.find((f) => f.path === path);
        if (file && newContent !== file.originalContent) {
          return new Set(prev).add(path);
        } else {
          const newSet = new Set(prev);
          newSet.delete(path);
          return newSet;
        }
      });
    }
  };

  const handleFileSaved = (path: string, content: string) => {
    setOpenFiles((prev) =>
      prev.map((f) => {
        if (f.path === path) {
          return { ...f, content, originalContent: content, isDirty: false };
        }
        return f;
      }),
    );
    setDirtyFiles((prev) => {
      const newSet = new Set(prev);
      newSet.delete(path);
      return newSet;
    });
  };

  const handleReloadFile = async (path: string) => {
    try {
      const response = await fetch(
        `/api/projects/${projectId}/file?path=${encodeURIComponent(path)}`,
      );
      if (response.ok) {
        const { content } = await response.json();
        handleFileSaved(path, content);
      }
    } catch (error) {
      console.error("Error reloading file:", error);
    }
  };

  const activeFileContent = openFiles.find((f) => f.path === activeFile);

  return (
    <div className="fixed inset-0 top-16 flex flex-col bg-background">
      <div className="border-b border-border px-4 py-2 flex items-center justify-between">
        <h1 className="text-lg font-semibold">{projectName}</h1>
        <DownloadProjectButton projectId={projectId} />
      </div>

      <IDEWithRunner projectId={projectId} activeFileContent={activeFileContent}>
        <ResizablePanelGroup direction="horizontal" className="h-full">
          <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
            <FileTree files={files} onFileSelect={handleFileSelect} />
          </ResizablePanel>

          <ResizableHandle withHandle />

          <ResizablePanel defaultSize={60} minSize={30}>
            <CodeEditorWithAI
              projectId={projectId}
              openFiles={openFiles}
              activeFile={activeFile}
              activeFileContent={activeFileContent}
              isLoading={isLoadingFile}
              onFileChange={setActiveFile}
              onFileClose={handleCloseFile}
              onFileUpdate={handleFileUpdate}
              onFileSaved={handleFileSaved}
              onReloadFile={handleReloadFile}
              onIssuesUpdate={setIssues}
            />
          </ResizablePanel>

          <ResizableHandle withHandle />

          <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
            <IDESidebarWithAI
              projectId={projectId}
              issues={issues}
              currentFile={activeFileContent?.path}
            />
          </ResizablePanel>
        </ResizablePanelGroup>
      </IDEWithRunner>
    </div>
  );
}
