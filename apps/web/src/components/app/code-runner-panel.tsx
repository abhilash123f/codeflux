"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Terminal, AlertCircle, Clock, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface RunResult {
  stdout: string;
  stderr: string;
  runtime_ms: number;
  exit_code: number;
  error?: string;
  timed_out: boolean;
}

interface CodeRunnerPanelProps {
  result: RunResult | null;
  isRunning: boolean;
}

export function CodeRunnerPanel({ result, isRunning }: CodeRunnerPanelProps) {
  if (isRunning) {
    return (
      <div className="flex h-full items-center justify-center bg-muted/30">
        <div className="text-center">
          <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-sm text-muted-foreground">Running code...</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex h-full items-center justify-center bg-muted/30">
        <div className="text-center">
          <Terminal className="mx-auto mb-3 h-12 w-12 text-muted-foreground/50" />
          <h3 className="mb-2 font-semibold">No Output Yet</h3>
          <p className="text-sm text-muted-foreground">
            Click "Run" or press Ctrl+Enter to execute your code
          </p>
        </div>
      </div>
    );
  }

  const hasOutput = result.stdout.trim().length > 0;
  const hasErrors = result.stderr.trim().length > 0 || result.error || result.timed_out;
  const isSuccess = result.exit_code === 0 && !result.timed_out;

  return (
    <div className="flex h-full flex-col">
      {/* Status Bar */}
      <div className="flex items-center justify-between border-b border-border bg-muted/30 px-4 py-2">
        <div className="flex items-center gap-2">
          {isSuccess ? (
            <CheckCircle className="h-4 w-4 text-green-500" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-500" />
          )}
          <span className="text-sm font-medium">
            {isSuccess ? "Success" : result.timed_out ? "Timeout" : "Error"}
          </span>
          <Badge variant={isSuccess ? "secondary" : "destructive"} className="text-xs">
            Exit Code: {result.exit_code}
          </Badge>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          <span>{result.runtime_ms}ms</span>
        </div>
      </div>

      {/* Output Tabs */}
      <Tabs defaultValue={hasErrors ? "errors" : "output"} className="flex-1">
        <TabsList className="w-full justify-start rounded-none border-b">
          <TabsTrigger value="output" className="gap-2">
            <Terminal className="h-4 w-4" />
            Output
            {hasOutput && (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                {result.stdout.split("\n").length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="errors" className="gap-2">
            <AlertCircle className="h-4 w-4" />
            Errors
            {hasErrors && (
              <Badge variant="destructive" className="ml-1 h-5 px-1.5 text-xs">
                !
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="output" className="m-0 flex-1">
          <ScrollArea className="h-full">
            <div className="p-4">
              {hasOutput ? (
                <pre className="font-mono text-sm text-foreground whitespace-pre-wrap">
                  {result.stdout}
                </pre>
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-muted-foreground">No output</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="errors" className="m-0 flex-1">
          <ScrollArea className="h-full">
            <div className="p-4">
              {hasErrors ? (
                <div className="space-y-2">
                  {result.timed_out && (
                    <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-3">
                      <p className="text-sm font-medium text-red-500">Execution Timeout</p>
                      <p className="text-xs text-red-500/80 mt-1">
                        Code execution exceeded the 3-second time limit
                      </p>
                    </div>
                  )}
                  {result.error && (
                    <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-3">
                      <p className="text-sm font-medium text-red-500">Error</p>
                      <pre className="font-mono text-xs text-red-500/80 mt-1 whitespace-pre-wrap">
                        {result.error}
                      </pre>
                    </div>
                  )}
                  {result.stderr && (
                    <pre className="font-mono text-sm text-red-500 whitespace-pre-wrap">
                      {result.stderr}
                    </pre>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <CheckCircle className="mx-auto mb-2 h-8 w-8 text-green-500" />
                  <p className="text-sm text-muted-foreground">No errors</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
