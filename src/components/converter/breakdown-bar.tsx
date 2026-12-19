import { TONE_VAR, type Tone } from "./tone";

interface Part {
  label: string;
  value: number;
  tone?: Tone;
}

interface BreakdownBarProps {
  parts: Part[];
  format: (n: number) => string;
  total?: number;
}

// Only series-1..2 exist in globals.css; a 3rd part without a tone renders unfilled until more tokens land.
const fill = (p: Part, i: number) => (p.tone ? TONE_VAR[p.tone] : `var(--color-series-${i + 1})`);
const clamp = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

export function BreakdownBar({ parts, format, total }: BreakdownBarProps) {
  const sum = total ?? parts.reduce((s, p) => s + clamp(p.value), 0);
  const pct = (n: number) => (sum > 0 ? Math.min(100, (clamp(n) / sum) * 100) : 0);
  return (
    <div>
      <div aria-hidden="true" className="flex h-3 gap-0.5 overflow-hidden rounded-full">
        {parts.map((p, i) => (
          <div
            key={p.label}
            data-testid="breakdown-segment"
            style={{ width: `${pct(p.value)}%`, background: fill(p, i) }}
          />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {parts.map((p, i) => (
          <li key={p.label} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block size-3 rounded-sm"
              style={{ background: fill(p, i) }}
            />
            {p.label} {format(p.value)} ({Math.round(pct(p.value))}%)
          </li>
        ))}
      </ul>
    </div>
  );
}
