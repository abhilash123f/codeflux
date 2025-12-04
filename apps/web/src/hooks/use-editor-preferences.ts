"use client";

import { useState, useEffect } from "react";

export type EditorTheme = "light" | "dark";
export type EditorFontSize = "small" | "medium" | "large";

export interface EditorPreferences {
  theme: EditorTheme;
  fontSize: EditorFontSize;
}

export function useEditorPreferences() {
  const [preferences, setPreferences] = useState<EditorPreferences>({
    theme: "dark",
    fontSize: "medium",
  });

  useEffect(() => {
    // Load from localStorage
    const savedTheme = localStorage.getItem("editorTheme") as EditorTheme;
    const savedFontSize = localStorage.getItem("editorFontSize") as EditorFontSize;

    setPreferences({
      theme: savedTheme || "dark",
      fontSize: savedFontSize || "medium",
    });
  }, []);

  const updateTheme = (theme: EditorTheme) => {
    localStorage.setItem("editorTheme", theme);
    setPreferences((prev) => ({ ...prev, theme }));
  };

  const updateFontSize = (fontSize: EditorFontSize) => {
    localStorage.setItem("editorFontSize", fontSize);
    setPreferences((prev) => ({ ...prev, fontSize }));
  };

  const getFontSizePixels = () => {
    switch (preferences.fontSize) {
      case "small":
        return 12;
      case "large":
        return 16;
      default:
        return 14;
    }
  };

  return {
    preferences,
    updateTheme,
    updateFontSize,
    getFontSizePixels,
  };
}
