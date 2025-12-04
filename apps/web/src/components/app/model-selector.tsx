"use client";

import { useState, useEffect } from "react";
import { Check, ChevronDown, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface AIModel {
  id: string;
  label: string;
  provider: string;
  model_name: string;
  badge: string;
  description: string;
}

interface ModelSelectorProps {
  selectedModel: string;
  onModelChange: (modelId: string) => void;
  className?: string;
}

export function ModelSelector({ selectedModel, onModelChange, className }: ModelSelectorProps) {
  const [models, setModels] = useState<AIModel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [defaultModel, setDefaultModel] = useState<string>("");

  useEffect(() => {
    const fetchModels = async () => {
      try {
        const response = await fetch("/api/ai/models");
        if (response.ok) {
          const data = await response.json();
          setModels(data.models);
          setDefaultModel(data.default);
          
          // Set default model if none selected
          if (!selectedModel && data.default) {
            onModelChange(data.default);
          }
        }
      } catch (error) {
        console.error("Failed to fetch models:", error);
        // Fallback to a basic model list
        const fallbackModels = [
          {
            id: "openrouter-llama-3.2",
            label: "Llama 3.2 3B",
            provider: "openrouter",
            model_name: "meta-llama/llama-3.2-3b-instruct:free",
            badge: "Free",
            description: "Fast and free",
          },
        ];
        setModels(fallbackModels);
        if (!selectedModel) {
          onModelChange(fallbackModels[0].id);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchModels();
  }, [selectedModel, onModelChange]);

  const currentModel = models.find((m) => m.id === selectedModel);

  if (isLoading) {
    return (
      <Button variant="outline" size="sm" disabled className="gap-2">
        <Sparkles className="h-4 w-4" />
        Loading...
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className={cn("gap-2", className)}>
          <Sparkles className="h-4 w-4" />
          {currentModel ? currentModel.label : "Select Model"}
          <ChevronDown className="h-3 w-3 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel>AI Model</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {models.map((model) => (
          <DropdownMenuItem
            key={model.id}
            onClick={() => onModelChange(model.id)}
            className="flex items-start gap-2 py-2"
          >
            <div className="flex h-5 w-5 items-center justify-center">
              {selectedModel === model.id && <Check className="h-4 w-4" />}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">{model.label}</span>
                <Badge
                  variant={model.badge === "Free" ? "secondary" : "default"}
                  className={cn(
                    "text-xs",
                    model.badge === "Free" && "bg-green-500/10 text-green-600 dark:text-green-400"
                  )}
                >
                  {model.badge}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">{model.description}</p>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
