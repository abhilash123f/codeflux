import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck } from "lucide-react";

export default function SecurityPage() {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.4em] text-muted-foreground">
          Governance
        </p>
        <h1 className="text-3xl font-semibold text-foreground">Security Center</h1>
        <p className="text-muted-foreground">
          Security scanning and vulnerability detection
        </p>
      </div>

      <Card className="rounded-2xl border-border/60 bg-card/60">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <ShieldCheck className="mb-4 h-16 w-16 text-muted-foreground/50" />
          <h3 className="mb-2 text-lg font-semibold">Security Features Coming Soon</h3>
          <p className="text-sm text-muted-foreground text-center max-w-md">
            Automated security scanning and vulnerability detection will be available here
          </p>
        </CardContent>
      </Card>
    </div>
  );
}


