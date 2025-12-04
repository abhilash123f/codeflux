"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Copy, AlertCircle, Check } from "lucide-react";
import { MarkdownContent } from "./markdown-content";
import { useState } from "react";

interface TestsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  testCode: string;
  framework: string;
  isMock: boolean;
}

export function TestsModal({
  open,
  onOpenChange,
  testCode,
  framework,
  isMock,
}: TestsModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    // Extract just the code if it's wrapped in markdown
    const codeMatch = testCode.match(/```[\w]*\n([\s\S]*?)```/);
    const codeToCopy = codeMatch ? codeMatch[1] : testCode;
    
    navigator.clipboard.writeText(codeToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Check if the content is markdown or plain code
  const isMarkdown = testCode.includes("```") || testCode.includes("#");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl h-[85vh] flex flex-col">
        <DialogHeader className="shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle>Generated Tests</DialogTitle>
              <DialogDescription>Framework: {framework}</DialogDescription>
            </div>
            <div className="flex items-center gap-2">
              {isMock && (
                <Badge variant="outline" className="gap-1">
                  <AlertCircle className="h-3 w-3" />
                  Mock Mode
                </Badge>
              )}
              <Button size="sm" variant="outline" onClick={handleCopy}>
                {copied ? (
                  <>
                    <Check className="mr-2 h-3 w-3" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="mr-2 h-3 w-3" />
                    Copy Code
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="flex-1 overflow-y-auto pr-4">
          <div className="rounded-lg border bg-muted/30 p-6 break-words">
            {isMarkdown ? (
              <div className="break-words overflow-hidden">
                <MarkdownContent content={testCode} className="break-words" />
              </div>
            ) : (
              <pre className="text-sm font-mono whitespace-pre-wrap break-words">
                <code>{testCode}</code>
              </pre>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
