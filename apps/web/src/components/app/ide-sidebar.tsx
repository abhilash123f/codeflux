"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertCircle, MessageSquare } from "lucide-react";

export function IDESidebar() {
  return (
    <div className="flex h-full flex-col border-l border-border">
      <Tabs defaultValue="issues" className="flex h-full flex-col">
        <TabsList className="w-full justify-start rounded-none border-b">
          <TabsTrigger value="issues" className="gap-2">
            <AlertCircle className="h-4 w-4" />
            Issues
          </TabsTrigger>
          <TabsTrigger value="chat" className="gap-2">
            <MessageSquare className="h-4 w-4" />
            Chat
          </TabsTrigger>
        </TabsList>

        <TabsContent value="issues" className="flex-1 m-0">
          <ScrollArea className="h-full">
            <div className="p-4">
              <div className="rounded-lg border border-dashed border-border bg-muted/30 p-8 text-center">
                <AlertCircle className="mx-auto mb-3 h-12 w-12 text-muted-foreground/50" />
                <h3 className="mb-2 font-semibold">No issues detected</h3>
                <p className="text-sm text-muted-foreground">
                  Run AI analysis on your files to detect potential issues
                </p>
              </div>
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="chat" className="flex-1 m-0">
          <ScrollArea className="h-full">
            <div className="p-4">
              <div className="rounded-lg border border-dashed border-border bg-muted/30 p-8 text-center">
                <MessageSquare className="mx-auto mb-3 h-12 w-12 text-muted-foreground/50" />
                <h3 className="mb-2 font-semibold">AI Chat</h3>
                <p className="text-sm text-muted-foreground">
                  Use the chat panel below to ask questions about your code
                </p>
              </div>
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
