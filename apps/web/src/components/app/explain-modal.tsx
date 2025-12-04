"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, Copy, Check } from "lucide-react";
import { MarkdownContent } from "./markdown-content";
import { useState } from "react";

interface ExplainModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  explanation: string;
  isMock: boolean;
}

export function ExplainModal({ open, onOpenChange, explanation, isMock }: ExplainModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(explanation);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[85vh] flex flex-col">
        <DialogHeader className="shrink-0">
          <div className="flex items-center justify-between">
            <DialogTitle>Code Explanation</DialogTitle>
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
                    Copy
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="flex-1 overflow-y-auto pr-4">
          <div className="rounded-lg border bg-muted/30 p-6 break-words">
            <MarkdownContent content={explanation} className="break-words" />
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
