"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useState } from "react";
import { Check, X, Copy } from "lucide-react";
import { MarkdownContent } from "./markdown-content";

interface DiffModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  original: string;
  modified: string;
  explanation: string;
  onApply: (newContent: string) => Promise<void>;
}

export function DiffModal({
  open,
  onOpenChange,
  original,
  modified,
  explanation,
  onApply,
}: DiffModalProps) {
  const [isApplying, setIsApplying] = useState(false);
  const [copiedOriginal, setCopiedOriginal] = useState(false);
  const [copiedModified, setCopiedModified] = useState(false);

  const handleApply = async () => {
    setIsApplying(true);
    try {
      await onApply(modified);
      onOpenChange(false);
    } catch (error) {
      console.error("Error applying patch:", error);
    } finally {
      setIsApplying(false);
    }
  };

  const handleCopyOriginal = () => {
    navigator.clipboard.writeText(original);
    setCopiedOriginal(true);
    setTimeout(() => setCopiedOriginal(false), 2000);
  };

  const handleCopyModified = () => {
    navigator.clipboard.writeText(modified);
    setCopiedModified(true);
    setTimeout(() => setCopiedModified(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl h-[90vh] flex flex-col">
        <DialogHeader className="shrink-0">
          <DialogTitle>Refactored Code</DialogTitle>
          {explanation && (
            <ScrollArea className="max-h-32 mt-2">
              <div className="rounded-lg border bg-muted/30 p-3 break-words">
                <MarkdownContent content={explanation} className="text-sm break-words" />
              </div>
            </ScrollArea>
          )}
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 flex-1 overflow-hidden">
          <div className="flex flex-col min-h-0">
            <div className="mb-2 flex items-center justify-between shrink-0">
              <h3 className="text-sm font-semibold">Original</h3>
              <Button size="sm" variant="ghost" onClick={handleCopyOriginal}>
                {copiedOriginal ? (
                  <>
                    <Check className="mr-1 h-3 w-3" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="mr-1 h-3 w-3" />
                    Copy
                  </>
                )}
              </Button>
            </div>
            <ScrollArea className="flex-1 rounded-lg border bg-muted/30 overflow-y-auto">
              <pre className="p-4 text-xs font-mono whitespace-pre-wrap break-words">
                <code>{original}</code>
              </pre>
            </ScrollArea>
          </div>
          <div className="flex flex-col min-h-0">
            <div className="mb-2 flex items-center justify-between shrink-0">
              <h3 className="text-sm font-semibold text-primary">Refactored</h3>
              <Button size="sm" variant="ghost" onClick={handleCopyModified}>
                {copiedModified ? (
                  <>
                    <Check className="mr-1 h-3 w-3" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="mr-1 h-3 w-3" />
                    Copy
                  </>
                )}
              </Button>
            </div>
            <ScrollArea className="flex-1 rounded-lg border border-primary/50 bg-primary/5 overflow-y-auto">
              <pre className="p-4 text-xs font-mono whitespace-pre-wrap break-words">
                <code>{modified}</code>
              </pre>
            </ScrollArea>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isApplying}>
            <X className="mr-2 h-4 w-4" />
            Cancel
          </Button>
          <Button onClick={handleApply} disabled={isApplying}>
            <Check className="mr-2 h-4 w-4" />
            {isApplying ? "Applying..." : "Apply Refactored Code"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
