"use client";

import { useEffect, useRef } from "react";
import { X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import dynamic from "next/dynamic";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

interface OpenFile {
  path: string;
  name: string;
  language: string;
  content: string;
}

interface CodeEditorProps {
  openFiles: OpenFile[];
  activeFile: string | null;
  activeFileContent?: OpenFile;
  isLoading: boolean;
  onFileChange: (path: string) => void;
  onFileClose: (path: string) => void;
}

export function CodeEditor({
  openFiles,
  activeFile,
  activeFileContent,
  isLoading,
  onFileChange,
  onFileClose,
}: CodeEditorProps) {
  if (openFiles.length === 0) {
    return (
      <div className="flex h-full items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-lg text-muted-foreground">No file open</p>
          <p className="text-sm text-muted-foreground">Select a file from the tree to start</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-background">
      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-border bg-muted/30 px-2">
        {openFiles.map((file) => (
          <div
            key={file.path}
            className={cn(
              "group flex items-center gap-2 border-b-2 px-3 py-2 text-sm transition-colors",
              activeFile === file.path
                ? "border-primary bg-background"
                : "border-transparent hover:bg-accent",
            )}
          >
            <button
              onClick={() => onFileChange(file.path)}
              className="truncate hover:text-foreground"
            >
              {file.name}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onFileClose(file.path);
              }}
              className="rounded p-0.5 opacity-0 hover:bg-muted group-hover:opacity-100"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>

      {/* Editor */}
      <div className="relative flex-1">
        {isLoading ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : activeFileContent ? (
          <MonacoEditor
            height="100%"
            language={activeFileContent.language}
            value={activeFileContent.content}
            theme="vs-dark"
            options={{
              readOnly: true,
              minimap: { enabled: true },
              fontSize: 14,
              lineNumbers: "on",
              scrollBeyondLastLine: false,
              automaticLayout: true,
            }}
          />
        ) : null}
      </div>
    </div>
  );
}
