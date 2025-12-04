"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertCircle, MessageSquare } from "lucide-react";
import { IssuesPanel } from "./issues-panel";
import { ChatPanel } from "./chat-panel";
import type { AIIssue } from "@/lib/ai-client";

interface IDESidebarWithAIProps {
  projectId: string;
  issues: AIIssue[];
  currentFile?: string;
}

export function IDESidebarWithAI({ projectId, issues, currentFile }: IDESidebarWithAIProps) {
  return (
    <div className="flex h-full flex-col border-l border-border">
      <Tabs defaultValue="issues" className="flex h-full flex-col">
        <TabsList className="w-full justify-start rounded-none border-b">
          <TabsTrigger value="issues" className="gap-2">
            <AlertCircle className="h-4 w-4" />
            Issues
            {issues.length > 0 && (
              <span className="ml-1 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                {issues.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="chat" className="gap-2">
            <MessageSquare className="h-4 w-4" />
            Chat
          </TabsTrigger>
        </TabsList>

        <TabsContent value="issues" className="m-0 flex-1">
          <IssuesPanel issues={issues} />
        </TabsContent>

        <TabsContent value="chat" className="m-0 flex-1">
          <ChatPanel currentFile={currentFile} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
