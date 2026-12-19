import { AlertTriangle, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";
import { TONE_VAR, type Tone } from "@/components/converter/tone";

interface ResultHeroProps {
  label: string;
  value: string;
  unit?: string;
  readable?: string | null;
  status?: { tone: Tone; label: string };
  children?: ReactNode;
}

export function ResultHero({ label, value, unit, readable, status, children }: ResultHeroProps) {
  const Icon = status?.tone === "good" ? CheckCircle2 : AlertTriangle;
  return (
    <div
      data-result-hero
      aria-live="polite"
      className="sticky top-13 z-10 rounded-lg bg-card p-4 text-card-foreground shadow-sm md:static"
    >
      <p className="text-[13px] text-muted-foreground">{label}</p>
      <p className="tabular-nums">
        <span className="text-[40px] font-bold leading-tight">{value}</span>
        {unit && <span className="ml-1 text-[20px] text-muted-foreground">{unit}</span>}
      </p>
      {readable && <p className="text-[15px] text-primary">{readable}</p>}
      {status && (
        <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-sm text-foreground">
          <span
            aria-hidden="true"
            className="size-2 rounded-full"
            style={{ backgroundColor: TONE_VAR[status.tone] }}
          />
          <Icon aria-hidden="true" className="size-4" />
          <span>{status.label}</span>
        </span>
      )}
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}
