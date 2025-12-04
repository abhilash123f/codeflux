import { ReactNode } from "react";
import { AppShell } from "@/components/app/app-shell";
import { ModelProvider } from "@/contexts/model-context";

export default function ApplicationLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ModelProvider>
      <AppShell>{children}</AppShell>
    </ModelProvider>
  );
}


