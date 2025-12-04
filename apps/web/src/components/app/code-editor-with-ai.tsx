"use client";

import { useState } from "react";
import { X, Loader2, Sparkles, FileCode, TestTube, RefreshCw, Save } from "lucide-react";
import React from "react";
import { cn } from "@/lib/utils";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { reviewFile, explainCode, refactorCode, generateTests, type AIIssue } from "@/lib/ai-client";
import { DiffModal } from "./diff-modal";
import { ExplainModal } from "./explain-modal";
import { TestsModal } from "./tests-modal";
import { ModelSelector } from "./model-selector";
import { useModel } from "@/contexts/model-context";
import type { OpenFile } from "./ide-shell";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

interface CodeEditorWithAIProps {
  projectId: string;
  openFiles: OpenFile[];
  activeFile: string | null;
  activeFileContent?: OpenFile;
  isLoading: boolean;
  onFileChange: (path: string) => void;
  onFileClose: (path: string) => void;
  onFileUpdate: (path: string, newContent: string, markDirty?: boolean) => void;
  onFileSaved: (path: string, content: string) => void;
  onReloadFile: (path: string) => void;
  onIssuesUpdate: (issues: AIIssue[]) => void;
}

export function CodeEditorWithAI({
  projectId,
  openFiles,
  activeFile,
  activeFileContent,
  isLoading,
  onFileChange,
  onFileClose,
  onFileUpdate,
  onFileSaved,
  onReloadFile,
  onIssuesUpdate,
}: CodeEditorWithAIProps) {
  const { toast } = useToast();
  const { selectedModel, setSelectedModel } = useModel();
  const [isReviewing, setIsReviewing] = useState(false);
  const [isExplaining, setIsExplaining] = useState(false);
  const [isRefactoring, setIsRefactoring] = useState(false);
  const [isGeneratingTests, setIsGeneratingTests] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [diffModalOpen, setDiffModalOpen] = useState(false);
  const [diffData, setDiffData] = useState<{ original: string; modified: string } | null>(null);
  const [refactorExplanation, setRefactorExplanation] = useState("");

  const [explainModalOpen, setExplainModalOpen] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [isMockExplanation, setIsMockExplanation] = useState(false);

  const [testsModalOpen, setTestsModalOpen] = useState(false);
  const [generatedTests, setGeneratedTests] = useState("");
  const [testFramework, setTestFramework] = useState("");
  const [isMockTests, setIsMockTests] = useState(false);

  const handleReviewFile = async () => {
    if (!activeFileContent) {
      toast({ title: "No file open", variant: "destructive" });
      return;
    }

    setIsReviewing(true);
    try {
      const result = await reviewFile(
        activeFileContent.path,
        activeFileContent.content,
        activeFileContent.language,
        selectedModel,
      );

      // Debug: Log the issues to see what we're getting
      console.log("Review result:", result);
      console.log("Issues:", result.issues);
      if (result.issues.length > 0) {
        console.log("First issue description type:", typeof result.issues[0].description);
        console.log("First issue description:", result.issues[0].description);
      }

      onIssuesUpdate(result.issues);

      toast({
        title: result.mock ? "Mock Review Complete" : "Review Complete",
        description: `Found ${result.issues.length} issue${result.issues.length === 1 ? "" : "s"}${result.mock ? " (mock mode)" : ""}`,
      });
    } catch (error) {
      toast({
        title: "Review Failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsReviewing(false);
    }
  };

  const handleExplain = async () => {
    if (!activeFileContent) {
      toast({ title: "No file open", variant: "destructive" });
      return;
    }

    setIsExplaining(true);
    try {
      const result = await explainCode(
        activeFileContent.content,
        activeFileContent.language,
        undefined,
        undefined,
        selectedModel,
      );

      setExplanation(result.explanation);
      setIsMockExplanation(result.mock);
      setExplainModalOpen(true);
    } catch (error) {
      toast({
        title: "Explanation Failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsExplaining(false);
    }
  };

  const handleRefactor = async () => {
    if (!activeFileContent) {
      toast({ title: "No file open", variant: "destructive" });
      return;
    }

    setIsRefactoring(true);
    try {
      const result = await refactorCode(
        activeFileContent.content,
        activeFileContent.language,
        undefined,
        undefined,
        selectedModel,
      );

      setDiffData({
        original: activeFileContent.content,
        modified: result.refactored_code,
      });
      setRefactorExplanation(result.explanation);
      setDiffModalOpen(true);
    } catch (error) {
      toast({
        title: "Refactor Failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsRefactoring(false);
    }
  };

  const handleGenerateTests = async () => {
    if (!activeFileContent) {
      toast({ title: "No file open", variant: "destructive" });
      return;
    }

    setIsGeneratingTests(true);
    try {
      const result = await generateTests(
        activeFileContent.content,
        activeFileContent.language,
        undefined,
        selectedModel,
      );

      setGeneratedTests(result.test_code);
      setTestFramework(result.framework);
      setIsMockTests(result.mock);
      setTestsModalOpen(true);
    } catch (error) {
      toast({
        title: "Test Generation Failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingTests(false);
    }
  };

  const handleSave = async () => {
    if (!activeFileContent || !activeFileContent.isDirty) return;

    setIsSaving(true);
    try {
      const response = await fetch(`/api/projects/${projectId}/files/save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          file_path: activeFileContent.path,
          content: activeFileContent.content,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save file");
      }

      onFileSaved(activeFileContent.path, activeFileContent.content);

      toast({
        title: "Saved",
        description: `${activeFileContent.name} saved successfully`,
      });
    } catch (error) {
      toast({
        title: "Save Failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleApplyPatch = async (newContent: string) => {
    if (!activeFileContent) return;

    try {
      const response = await fetch(`/api/projects/${projectId}/files/apply-patch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          file_path: activeFileContent.path,
          new_content: newContent,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to apply patch");
      }

      // Reload file from disk and mark as clean
      await onReloadFile(activeFileContent.path);

      toast({
        title: "Patch Applied",
        description: "File has been updated successfully",
      });

      setDiffModalOpen(false);
    } catch (error) {
      toast({
        title: "Failed to Apply Patch",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const handleEditorChange = (value: string | undefined) => {
    if (!activeFileContent || value === undefined) return;
    onFileUpdate(activeFileContent.path, value, true);
  };

  // Keyboard shortcut for save (Ctrl+S / Cmd+S)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeFileContent]);

  if (openFiles.length === 0) {
    return (
      <div className="flex h-full items-center justify-center bg-background">
        <div className="text-center">
          <FileCode className="mx-auto mb-4 h-16 w-16 text-muted-foreground/50" />
          <p className="text-lg text-muted-foreground">No file open</p>
          <p className="text-sm text-muted-foreground">Select a file from the tree to start</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex h-full flex-col bg-background">
        {/* AI Toolbar */}
        <div className="flex items-center justify-between gap-2 border-b border-border bg-muted/30 px-4 py-2">
          <div className="flex items-center gap-2">
            <ModelSelector selectedModel={selectedModel} onModelChange={setSelectedModel} />
            <Button
              size="sm"
              variant="outline"
              onClick={handleReviewFile}
              disabled={isReviewing || !activeFileContent}
              className="gap-2"
            >
              {isReviewing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Review File
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleExplain}
              disabled={isExplaining || !activeFileContent}
              className="gap-2"
            >
              {isExplaining ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileCode className="h-4 w-4" />}
              Explain
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleRefactor}
              disabled={isRefactoring || !activeFileContent}
              className="gap-2"
            >
              {isRefactoring ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              Refactor
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleGenerateTests}
              disabled={isGeneratingTests || !activeFileContent}
              className="gap-2"
            >
              {isGeneratingTests ? <Loader2 className="h-4 w-4 animate-spin" /> : <TestTube className="h-4 w-4" />}
              Generate Tests
            </Button>
          </div>
          <Button
            size="sm"
            variant="default"
            onClick={handleSave}
            disabled={isSaving || !activeFileContent?.isDirty}
            className="gap-2"
          >
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save {activeFileContent?.isDirty && "(Ctrl+S)"}
          </Button>
        </div>

        {/* File Tabs */}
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
              <button onClick={() => onFileChange(file.path)} className="flex items-center gap-1 truncate hover:text-foreground">
                {file.isDirty && <span className="text-primary">•</span>}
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
              onChange={handleEditorChange}
              theme="vs-dark"
              options={{
                readOnly: false,
                minimap: { enabled: true },
                fontSize: 14,
                lineNumbers: "on",
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 2,
                insertSpaces: true,
                wordWrap: "on",
                formatOnPaste: true,
                formatOnType: true,
              }}
            />
          ) : null}
        </div>
      </div>

      {/* Modals */}
      {diffData && (
        <DiffModal
          open={diffModalOpen}
          onOpenChange={setDiffModalOpen}
          original={diffData.original}
          modified={diffData.modified}
          explanation={refactorExplanation}
          onApply={handleApplyPatch}
        />
      )}

      <ExplainModal
        open={explainModalOpen}
        onOpenChange={setExplainModalOpen}
        explanation={explanation}
        isMock={isMockExplanation}
      />

      <TestsModal
        open={testsModalOpen}
        onOpenChange={setTestsModalOpen}
        testCode={generatedTests}
        framework={testFramework}
        isMock={isMockTests}
      />
    </>
  );
}
