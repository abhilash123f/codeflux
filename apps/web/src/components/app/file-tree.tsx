"use client";

import { useState } from "react";
import { ChevronRight, ChevronDown, File, Folder, FolderOpen } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface FileItem {
  id: string;
  path: string;
  name: string;
  extension: string | null;
  language: string | null;
  isDirectory: boolean;
}

interface FileTreeProps {
  files: FileItem[];
  onFileSelect: (file: FileItem) => void;
}

interface TreeNode {
  name: string;
  path: string;
  isDirectory: boolean;
  children: TreeNode[];
  file?: FileItem;
}

function buildTree(files: FileItem[]): TreeNode[] {
  const root: TreeNode[] = [];
  const nodeMap = new Map<string, TreeNode>();

  // Sort files by path
  const sortedFiles = [...files].sort((a, b) => a.path.localeCompare(b.path));

  for (const file of sortedFiles) {
    const parts = file.path.split("/");
    let currentPath = "";

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const parentPath = currentPath;
      currentPath = currentPath ? `${currentPath}/${part}` : part;

      if (!nodeMap.has(currentPath)) {
        const isLast = i === parts.length - 1;
        const node: TreeNode = {
          name: part,
          path: currentPath,
          isDirectory: isLast ? file.isDirectory : true,
          children: [],
          file: isLast ? file : undefined,
        };

        nodeMap.set(currentPath, node);

        if (parentPath) {
          const parent = nodeMap.get(parentPath);
          if (parent) {
            parent.children.push(node);
          }
        } else {
          root.push(node);
        }
      }
    }
  }

  return root;
}

function TreeNodeComponent({
  node,
  level = 0,
  onFileSelect,
}: {
  node: TreeNode;
  level?: number;
  onFileSelect: (file: FileItem) => void;
}) {
  const [isExpanded, setIsExpanded] = useState(level === 0);

  const handleClick = () => {
    if (node.isDirectory) {
      setIsExpanded(!isExpanded);
    } else if (node.file) {
      onFileSelect(node.file);
    }
  };

  return (
    <div>
      <div
        className={cn(
          "flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-sm hover:bg-accent",
          "transition-colors",
        )}
        style={{ paddingLeft: `${level * 12 + 8}px` }}
        onClick={handleClick}
      >
        {node.isDirectory ? (
          <>
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
            {isExpanded ? (
              <FolderOpen className="h-4 w-4 text-blue-500" />
            ) : (
              <Folder className="h-4 w-4 text-blue-500" />
            )}
          </>
        ) : (
          <>
            <span className="w-4" />
            <File className="h-4 w-4 text-muted-foreground" />
          </>
        )}
        <span className="truncate">{node.name}</span>
      </div>

      {node.isDirectory && isExpanded && (
        <div>
          {node.children.map((child) => (
            <TreeNodeComponent
              key={child.path}
              node={child}
              level={level + 1}
              onFileSelect={onFileSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function FileTree({ files, onFileSelect }: FileTreeProps) {
  const tree = buildTree(files);

  return (
    <div className="flex h-full flex-col border-r border-border">
      <div className="border-b border-border px-4 py-2">
        <h2 className="text-sm font-semibold">Files</h2>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2">
          {tree.map((node) => (
            <TreeNodeComponent key={node.path} node={node} onFileSelect={onFileSelect} />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
