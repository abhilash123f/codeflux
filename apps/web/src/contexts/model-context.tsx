"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface ModelContextType {
  selectedModel: string;
  setSelectedModel: (modelId: string) => void;
}

const ModelContext = createContext<ModelContextType | undefined>(undefined);

const MODEL_STORAGE_KEY = "codeflux-selected-model";

export function ModelProvider({ children }: { children: ReactNode }) {
  const [selectedModel, setSelectedModelState] = useState<string>("");

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(MODEL_STORAGE_KEY);
    if (stored) {
      setSelectedModelState(stored);
    } else {
      // Fetch default model from backend
      const fetchDefault = async () => {
        try {
          const AI_SERVICE_URL = process.env.NEXT_PUBLIC_AI_SERVICE_URL || "http://localhost:8000";
          const response = await fetch(`${AI_SERVICE_URL}/models`);
          if (response.ok) {
            const data = await response.json();
            setSelectedModelState(data.default);
          }
        } catch (error) {
          console.error("Failed to fetch default model:", error);
          // Fallback to a known default
          setSelectedModelState("openrouter-llama-3.2");
        }
      };
      fetchDefault();
    }
  }, []);

  const setSelectedModel = (modelId: string) => {
    setSelectedModelState(modelId);
    localStorage.setItem(MODEL_STORAGE_KEY, modelId);
  };

  return (
    <ModelContext.Provider value={{ selectedModel, setSelectedModel }}>
      {children}
    </ModelContext.Provider>
  );
}

export function useModel() {
  const context = useContext(ModelContext);
  if (context === undefined) {
    throw new Error("useModel must be used within a ModelProvider");
  }
  return context;
}
