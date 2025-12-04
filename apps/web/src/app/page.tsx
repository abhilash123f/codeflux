import Link from "next/link";
import { ArrowRight, Shield, Sparkles, Workflow } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const highlights = [
  {
    title: "Inline Copilot",
    description: "Monaco-based editor with ghost text suggestions and patch mode.",
    icon: Sparkles,
  },
  {
    title: "Security native",
    description: "AI merges SAST, dependency, and runtime alerts automatically.",
    icon: Shield,
  },
  {
    title: "Workflow aware",
    description: "Repo chat, code review, and test generation stay in sync.",
    icon: Workflow,
  },
];

export default function Home() {
  return (
    <div className="relative overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_45%)]" />
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-16 px-6 py-16">
        <header className="space-y-8 text-center">
          <div className="inline-flex rounded-full border border-border/60 bg-card/70 px-4 py-2 text-xs uppercase tracking-[0.4em] text-muted-foreground">
            CodeFlux platform
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            AI-powered code review, IDE, and repo intelligence in your browser
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Ship faster with a Studio Admin-inspired workspace that combines Copilot-grade
            completions, deep repo chat, automated refactors, and actionable security findings.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button asChild className="rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/30">
              <Link href="/register">
                Get started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="ghost" className="rounded-2xl">
              <Link href="/login">Launch dashboard</Link>
            </Button>
          </div>
        </header>

        <section className="grid gap-6 rounded-3xl border border-border/60 bg-card/70 p-6 lg:grid-cols-2">
          <div className="space-y-6">
            <p className="text-sm uppercase tracking-[0.4em] text-muted-foreground">
              Studio IDE
            </p>
            <h2 className="text-3xl font-semibold text-foreground">
              Sidebar navigation, top command palette, Monaco editor, and issues pane out of the box.
            </h2>
            <p className="text-muted-foreground">
              We mirror the Studio Admin aesthetic with premium spacing, glassmorphism cards, and a
              responsive shell that feels at home in a FANG-grade developer tool.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {highlights.map((highlight) => (
                <Card key={highlight.title} className="rounded-2xl border-border/60 bg-background/70">
                  <CardContent className="space-y-3 p-5">
                    <highlight.icon className="h-6 w-6 text-primary" />
                    <p className="text-lg font-semibold">{highlight.title}</p>
                    <p className="text-sm text-muted-foreground">{highlight.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-border/80 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 text-white shadow-2xl">
            <p className="text-sm uppercase tracking-[0.4em] text-white/50">Live mock UI</p>
            <div className="mt-4 space-y-4 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex justify-between text-sm text-white/70">
                <span>Open files</span>
                <span>monaco.tsx</span>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/50 p-4 font-mono text-xs text-emerald-200">
                <p>{`// explain selection`}</p>
                <p>const patch = await ai.refactor(selection);</p>
                <p>editor.apply(patch.diff);</p>
                <p>{`// tests generated · saved to __tests__/`}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/40 p-4">
                <p className="text-sm text-white/60">Issues panel</p>
                <ul className="mt-3 space-y-2 text-sm">
                  <li>• SQL injection risk · severity: high</li>
                  <li>• Prefer memoized selectors · severity: medium</li>
                  <li>• Missing auth guard · severity: high</li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
