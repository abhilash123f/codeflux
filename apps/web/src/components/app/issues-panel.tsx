"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, AlertTriangle, Info, Bug, Shield, Zap } from "lucide-react";
import type { AIIssue } from "@/lib/ai-client";
import { cn } from "@/lib/utils";
import { MarkdownContent } from "./markdown-content";

interface IssuesPanelProps {
  issues: AIIssue[];
}

const severityConfig = {
  critical: { color: "text-red-500", bg: "bg-red-500/10", icon: AlertCircle },
  high: { color: "text-orange-500", bg: "bg-orange-500/10", icon: AlertTriangle },
  medium: { color: "text-yellow-500", bg: "bg-yellow-500/10", icon: AlertTriangle },
  low: { color: "text-blue-500", bg: "bg-blue-500/10", icon: Info },
};

const typeIcons = {
  security: Shield,
  performance: Zap,
  bug: Bug,
  style: Info,
  maintainability: Info,
};

export function IssuesPanel({ issues }: IssuesPanelProps) {
  if (issues.length === 0) {
    return (
      <ScrollArea className="h-full">
        <div className="p-4">
          <div className="rounded-lg border border-dashed border-border bg-muted/30 p-8 text-center">
            <AlertCircle className="mx-auto mb-3 h-12 w-12 text-muted-foreground/50" />
            <h3 className="mb-2 font-semibold">No issues yet</h3>
            <p className="text-sm text-muted-foreground">
              Click "Review File" to analyze the current file with AI
            </p>
          </div>
        </div>
      </ScrollArea>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="space-y-2 p-4">
        {issues.map((issue, index) => {
          const severityInfo = severityConfig[issue.severity as keyof typeof severityConfig] || severityConfig.low;
          const SeverityIcon = severityInfo.icon;
          const TypeIcon = typeIcons[issue.type as keyof typeof typeIcons] || Info;

          return (
            <div
              key={index}
              className="rounded-lg border border-border bg-card p-3 transition-colors hover:bg-accent"
            >
              <div className="mb-2 flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <SeverityIcon className={cn("h-4 w-4 shrink-0", severityInfo.color)} />
                  <h4 className="text-sm font-semibold break-words">{issue.title}</h4>
                </div>
                <Badge variant="outline" className="gap-1 text-xs shrink-0">
                  <TypeIcon className="h-3 w-3" />
                  {issue.type}
                </Badge>
              </div>

              <div className="mb-2 text-xs text-muted-foreground max-h-48 overflow-y-auto break-words">
                <MarkdownContent 
                  content={typeof issue.description === 'string' ? issue.description : JSON.stringify(issue.description, null, 2)} 
                  className="prose-xs break-words" 
                />
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>
                  Lines {issue.line_start}-{issue.line_end}
                </span>
                <span>•</span>
                <Badge variant="secondary" className={cn("text-xs", severityInfo.bg, severityInfo.color)}>
                  {issue.severity}
                </Badge>
              </div>

              {issue.suggested_patch && (
                <div className="mt-2 rounded border border-dashed bg-muted/30 p-2 text-xs max-h-32 overflow-y-auto">
                  <p className="mb-1 font-semibold">Suggested fix:</p>
                  <pre className="whitespace-pre-wrap break-words text-xs">{issue.suggested_patch}</pre>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}
