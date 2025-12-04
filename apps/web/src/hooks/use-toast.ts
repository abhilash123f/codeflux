// Simple toast hook - you can replace with a proper toast library like sonner
import { useState, useCallback } from "react";

interface Toast {
  title: string;
  description?: string;
  variant?: "default" | "destructive";
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((toast: Toast) => {
    // For now, just console.log - in production, use a proper toast library
    console.log(`[Toast ${toast.variant || "default"}]`, toast.title, toast.description);
    
    // You can integrate with a real toast library here
    // For example: sonner's toast() function
  }, []);

  return { toast, toasts };
}
