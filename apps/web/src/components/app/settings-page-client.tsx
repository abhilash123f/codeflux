"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Moon, Sun, Code, Type } from "lucide-react";
import { useTheme } from "next-themes";
import { useToast } from "@/hooks/use-toast";

type EditorTheme = "light" | "dark";
type EditorFontSize = "small" | "medium" | "large";

export function SettingsPageClient() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [editorTheme, setEditorTheme] = useState<EditorTheme>("dark");
  const [editorFontSize, setEditorFontSize] = useState<EditorFontSize>("medium");

  // Load preferences from localStorage
  useEffect(() => {
    setMounted(true);
    const savedEditorTheme = localStorage.getItem("editorTheme") as EditorTheme;
    const savedFontSize = localStorage.getItem("editorFontSize") as EditorFontSize;

    if (savedEditorTheme) setEditorTheme(savedEditorTheme);
    if (savedFontSize) setEditorFontSize(savedFontSize);
  }, []);

  const handleThemeToggle = (checked: boolean) => {
    const newTheme = checked ? "dark" : "light";
    setTheme(newTheme);
    toast({
      title: "Theme Updated",
      description: `Switched to ${newTheme} mode`,
    });
  };

  const handleEditorThemeChange = (value: EditorTheme) => {
    setEditorTheme(value);
    localStorage.setItem("editorTheme", value);
    toast({
      title: "Editor Theme Updated",
      description: `Editor theme set to ${value}`,
    });
  };

  const handleFontSizeChange = (value: EditorFontSize) => {
    setEditorFontSize(value);
    localStorage.setItem("editorFontSize", value);
    toast({
      title: "Font Size Updated",
      description: `Editor font size set to ${value}`,
    });
  };

  // Prevent hydration mismatch
  if (!mounted) {
    return null;
  }

  const isDarkMode = theme === "dark";

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.4em] text-muted-foreground">Workspace</p>
        <h1 className="text-3xl font-semibold text-foreground">Settings</h1>
        <p className="text-muted-foreground">Configure your workspace preferences</p>
      </div>

      {/* Appearance Settings */}
      <Card className="rounded-2xl border-border/60 bg-card/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {isDarkMode ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            Appearance
          </CardTitle>
          <CardDescription>Customize the look and feel of the application</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="theme-toggle" className="text-base">
                Dark Mode
              </Label>
              <p className="text-sm text-muted-foreground">
                Toggle between light and dark theme
              </p>
            </div>
            <Switch
              id="theme-toggle"
              checked={isDarkMode}
              onCheckedChange={handleThemeToggle}
            />
          </div>
        </CardContent>
      </Card>

      {/* Editor Settings */}
      <Card className="rounded-2xl border-border/60 bg-card/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="h-5 w-5" />
            Editor Preferences
          </CardTitle>
          <CardDescription>Customize your code editor experience</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="editor-theme">Editor Theme</Label>
              <Select value={editorTheme} onValueChange={handleEditorThemeChange}>
                <SelectTrigger id="editor-theme" className="w-full">
                  <SelectValue placeholder="Select editor theme" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Choose the color scheme for the code editor
              </p>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label htmlFor="font-size" className="flex items-center gap-2">
                <Type className="h-4 w-4" />
                Font Size
              </Label>
              <Select value={editorFontSize} onValueChange={handleFontSizeChange}>
                <SelectTrigger id="font-size" className="w-full">
                  <SelectValue placeholder="Select font size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Small (12px)</SelectItem>
                  <SelectItem value="medium">Medium (14px)</SelectItem>
                  <SelectItem value="large">Large (16px)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Adjust the font size in the code editor
              </p>
            </div>
          </div>

          <Separator />

          <div className="rounded-lg border border-border/60 bg-muted/30 p-4">
            <p className="text-sm font-medium mb-2">Preview</p>
            <div
              className={`rounded-md border p-3 font-mono ${
                editorTheme === "dark"
                  ? "bg-slate-900 text-slate-100 border-slate-700"
                  : "bg-white text-slate-900 border-slate-300"
              }`}
              style={{
                fontSize:
                  editorFontSize === "small"
                    ? "12px"
                    : editorFontSize === "large"
                    ? "16px"
                    : "14px",
              }}
            >
              <span className="text-purple-400">function</span>{" "}
              <span className="text-blue-400">example</span>() {"{"}
              <br />
              &nbsp;&nbsp;<span className="text-green-400">return</span>{" "}
              <span className="text-orange-400">"Hello World"</span>;
              <br />
              {"}"}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="rounded-2xl border-border/60 bg-card/60">
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground">
            All preferences are saved locally in your browser and will persist across sessions.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
