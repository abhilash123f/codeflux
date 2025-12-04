"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface DownloadProjectButtonProps {
  projectId?: string;
  variant?: "ghost" | "outline" | "default";
  showText?: boolean;
}

export function DownloadProjectButton({ 
  projectId, 
  variant = "ghost",
  showText = false 
}: DownloadProjectButtonProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const { toast } = useToast();

  const handleDownload = async () => {
    if (!projectId) {
      toast({
        title: "No Project Selected",
        description: "Please select a project to download",
        variant: "destructive",
      });
      return;
    }

    setIsDownloading(true);

    try {
      const response = await fetch(`/api/projects/${projectId}/download`);

      if (!response.ok) {
        throw new Error("Failed to download project");
      }

      // Get filename from Content-Disposition header or use default
      const contentDisposition = response.headers.get("Content-Disposition");
      let filename = `project-${projectId}.zip`;
      
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }

      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Download Started",
        description: "Your project is being downloaded",
      });
    } catch (error) {
      console.error("Download error:", error);
      toast({
        title: "Download Failed",
        description: "Failed to download project. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  if (showText) {
    return (
      <Button
        variant={variant}
        className="rounded-2xl"
        onClick={handleDownload}
        disabled={!projectId || isDownloading}
      >
        {isDownloading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Downloading...
          </>
        ) : (
          <>
            <Download className="mr-2 h-4 w-4" />
            Download Project
          </>
        )}
      </Button>
    );
  }

  return (
    <Button
      variant={variant}
      size="icon"
      className="rounded-2xl"
      onClick={handleDownload}
      disabled={!projectId || isDownloading}
      title={projectId ? "Download project" : "No project selected"}
    >
      {isDownloading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Download className="h-4 w-4" />
      )}
    </Button>
  );
}
