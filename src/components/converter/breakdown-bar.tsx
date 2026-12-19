"use client";

import { useFormatNumber } from "@/lib/format/use-format-number";
import { TONE_VAR, type Tone } from "./tone";

interface Part {
  label: string;
  value: number;
  /** Only for parts that carry a good/warning/serious/critical meaning; categorical parts use series order. */
  status?: Tone;
}

interface BreakdownBarProps {
  parts: Part[];
  format: (n: number) => string;
  total?: number;
}

const MAX_SERIES = 5; // series-1..5 defined in globals.css
const fill = (p: Part, seriesIdx: number) =>
  p.status ? TONE_VAR[p.status] : `var(--color-series-${seriesIdx + 1})`;
const clamp = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

// Largest-remainder rounding so the legend percentages sum to 100.
function percents(values: number[], sum: number): number[] {
  if (sum <= 0) return values.map(() => 0);
  const raw = values.map((v) => Math.min(100, (clamp(v) / sum) * 100));
  const out = raw.map(Math.floor);
  const target = Math.round(raw.reduce((a, b) => a + b, 0));
  const order = raw.map((r, i) => [r - out[i], i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; k < target - out.reduce((a, b) => a + b, 0); k++) out[order[k][1]]++;
  return out;
}

export function BreakdownBar({ parts, format, total }: BreakdownBarProps) {
  const fmt = useFormatNumber();
  const pctText = (i: number) =>
    clamp(parts[i].value) > 0 && pct[i] === 0
      ? `<\u00a0${fmt.value(1, { unit: "%" })}`
      : fmt.value(pct[i], { unit: "%" });
  // Series index counts untoned parts only, so status parts do not shift the categorical order.
  let n = 0;
  const idx = parts.map((p) => (p.status ? -1 : n++));
  if (process.env.NODE_ENV !== "production" && n > MAX_SERIES) {
    console.error(
      `BreakdownBar: ${n} untoned parts, only ${MAX_SERIES} series colours are defined`
    );
  }
  const sum = total ?? parts.reduce((s, p) => s + clamp(p.value), 0);
  const pct = percents(
    parts.map((p) => p.value),
    sum
  );
  return (
    <div>
      <div aria-hidden="true" className="flex h-3 gap-0.5 overflow-hidden rounded-full">
        {parts.map((p, i) =>
          clamp(p.value) > 0 ? (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: labels may repeat
              key={i}
              data-testid="breakdown-segment"
              style={{
                width: `${Math.min(100, (clamp(p.value) / (sum || 1)) * 100)}%`,
                background: fill(p, idx[i]),
              }}
            />
          ) : null
        )}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {parts.map((p, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: labels may repeat
          <li key={i} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block size-3 rounded-sm"
              style={{ background: fill(p, idx[i]) }}
            />
            <span className="text-foreground">
              {p.label} {format(p.value)} ({pctText(i)})
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
