import Link from "next/link";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
};

export function Logo({ className }: LogoProps) {
  return (
    <Link
      href="/dashboard"
      className={cn(
        "flex items-center gap-2 font-semibold transition-opacity hover:opacity-80",
        className
      )}
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 text-white shadow-lg">
        CF
      </div>
      <div>
        <p className="text-base leading-tight text-muted-foreground">CodeFlux</p>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground/60">
          AI Studio
        </p>
      </div>
    </Link>
  );
}


