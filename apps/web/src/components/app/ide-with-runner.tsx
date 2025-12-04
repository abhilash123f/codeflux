"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Play, Loader2, Eye } from "lucide-react";
import { CodeRunnerPanel, type RunResult } from "./code-runner-panel";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { useToast } from "@/hooks/use-toast";

interface IDEWithRunnerProps {
  projectId: string;
  activeFileContent?: {
    path: string;
    name: string;
    language: string;
    content: string;
  };
  children: React.ReactNode;
}

export function IDEWithRunner({ projectId, activeFileContent, children }: IDEWithRunnerProps) {
  const [mounted, setMounted] = useState(false);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const { toast } = useToast();

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const getLanguageFromExtension = (filename: string): string | null => {
    const ext = filename.split(".").pop()?.toLowerCase();
    const languageMap: Record<string, string> = {
      js: "javascript",
      ts: "javascript",
      jsx: "javascript",
      tsx: "javascript",
      py: "python",
      c: "c",
      cpp: "cpp",
      cc: "cpp",
      cxx: "cpp",
      java: "java",
      go: "go",
    };
    return ext ? languageMap[ext] || null : null;
  };

  const handleRun = async () => {
    if (!activeFileContent) {
      toast({
        title: "No File Selected",
        description: "Please open a file to run",
        variant: "destructive",
      });
      return;
    }

    const language = getLanguageFromExtension(activeFileContent.name);
    if (!language) {
      toast({
        title: "Unsupported File Type",
        description: `Cannot run ${activeFileContent.name}. Supported: .js, .ts, .py, .c, .cpp, .java, .go`,
        variant: "destructive",
      });
      return;
    }

    // Check file size (200 KB limit)
    const fileSize = new Blob([activeFileContent.content]).size;
    if (fileSize > 200 * 1024) {
      toast({
        title: "File Too Large",
        description: `File size (${Math.round(fileSize / 1024)}KB) exceeds 200KB limit`,
        variant: "destructive",
      });
      return;
    }

    setIsRunning(true);
    setRunResult(null);

    try {
      const response = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          code: activeFileContent.content,
          stdin: null,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to execute code");
      }

      const result: RunResult = await response.json();
      setRunResult(result);

      if (result.exit_code === 0 && !result.timed_out) {
        toast({
          title: "Execution Complete",
          description: `Completed in ${result.runtime_ms}ms`,
        });
      }
    } catch (error) {
      console.error("Run error:", error);
      toast({
        title: "Execution Failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
      setRunResult({
        stdout: "",
        stderr: error instanceof Error ? error.message : "Unknown error",
        runtime_ms: 0,
        exit_code: -1,
        timed_out: false,
        error: "Failed to execute code",
      });
    } finally {
      setIsRunning(false);
    }
  };

  // Keyboard shortcut: Ctrl+Enter to run
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "Enter") {
        e.preventDefault();
        handleRun();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeFileContent]);

  const canRun = activeFileContent && getLanguageFromExtension(activeFileContent.name) !== null;

  if (!mounted) {
    return <div className="flex h-full items-center justify-center">Loading...</div>;
  }

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex items-center gap-2 border-b border-border bg-muted/30 px-4 py-2">
        <Button
          onClick={handleRun}
          disabled={!canRun || isRunning}
          size="sm"
          className="gap-2"
          title="Run code (Ctrl+Enter)"
        >
          {isRunning ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Running...
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              Run
            </>
          )}
        </Button>
        <Button
          onClick={() => setShowPreview(!showPreview)}
          variant="outline"
          size="sm"
          className="gap-2"
          title="Toggle live preview"
        >
          <Eye className="h-4 w-4" />
          Preview
        </Button>
        {activeFileContent && (
          <span className="text-xs text-muted-foreground ml-auto">
            {activeFileContent.name}
            {canRun && (
              <span className="ml-2 text-primary">
                ({getLanguageFromExtension(activeFileContent.name)})
              </span>
            )}
          </span>
        )}
      </div>

      {/* Main Content with Bottom Panel */}
      <ResizablePanelGroup direction="vertical" className="flex-1">
        <ResizablePanel defaultSize={70} minSize={30}>
          {children}
        </ResizablePanel>

        <ResizableHandle withHandle />

        <ResizablePanel defaultSize={30} minSize={20} maxSize={50}>
          {showPreview ? (
            <div className="h-full border-t border-border bg-background">
              <div className="flex items-center justify-between border-b border-border bg-muted/30 px-4 py-2">
                <span className="text-sm font-medium">Live Preview</span>
                <span className="text-xs text-muted-foreground">
                  http://localhost:8501/projects/{projectId}
                </span>
              </div>
              <iframe
                src={`http://localhost:8501/projects/${projectId}`}
                className="h-full w-full"
                title="Live Preview"
                sandbox="allow-scripts allow-same-origin"
              />
            </div>
          ) : (
            <CodeRunnerPanel result={runResult} isRunning={isRunning} />
          )}
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
