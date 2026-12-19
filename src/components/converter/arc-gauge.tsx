import { TONE_VAR, type Tone } from "@/components/converter/tone";
import { useFormatNumber } from "@/lib/format/use-format-number";

export type GaugeZone = { from: number; to: number; tone: Tone; label: string; range: string };

const CX = 150;
const CY = 150;
const R = 118;
const GAP = 0.12; // scale units left blank at each zone end

export function gaugeAngle(value: number, min: number, max: number): number {
  const t = Math.min(1, Math.max(0, (value - min) / (max - min)));
  return Math.PI * (1 - t);
}

export function activeZone(value: number, zones: GaugeZone[]): GaugeZone {
  if (value >= zones[zones.length - 1].from) return zones[zones.length - 1];
  return zones.find((z) => value < z.to) ?? zones[0];
}

const pt = (r: number, a: number) => ({ x: CX + r * Math.cos(a), y: CY - r * Math.sin(a) });

export function ArcGauge(props: {
  min: number;
  max: number;
  value: number;
  valueLabel: string;
  zones: GaugeZone[];
  title: string;
  source: string;
}) {
  const { min, max, value, valueLabel, zones, title, source } = props;
  const fmt = useFormatNumber();
  const active = activeZone(value, zones);
  const needle = pt(90, gaugeAngle(value, min, max));
  const ticks = [zones[0].from, ...zones.map((z) => z.to)];

  return (
    <figure className="m-0">
      <svg
        viewBox="0 0 300 172"
        role="img"
        aria-label={`${title}: ${valueLabel} — ${active.label}`}
        className="w-full max-w-[420px]"
      >
        {zones.map((z) => {
          const a = pt(R, gaugeAngle(z.from + GAP, min, max));
          const b = pt(R, gaugeAngle(z.to - GAP, min, max));
          return (
            <path
              key={z.from}
              d={`M ${a.x},${a.y} A ${R},${R} 0 0 1 ${b.x},${b.y}`}
              fill="none"
              stroke={TONE_VAR[z.tone]}
              strokeWidth={20}
            />
          );
        })}
        {ticks.map((t) => {
          const p = pt(136, gaugeAngle(t, min, max));
          return (
            <text
              key={t}
              x={p.x}
              y={p.y}
              fontSize={10}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="currentColor"
              className="text-muted-foreground"
            >
              {fmt.value(t)}
            </text>
          );
        })}
        <line
          x1={CX}
          y1={CY}
          x2={needle.x}
          y2={needle.y}
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
        />
        <circle cx={CX} cy={CY} r={7} fill="currentColor" />
      </svg>
      <ul className="m-0 mt-2 grid list-none gap-1 p-0 text-sm">
        {zones.map((z) => (
          <li
            key={z.from}
            aria-current={z === active ? "true" : undefined}
            className={`flex items-center gap-2 ${z === active ? "font-semibold" : ""}`}
          >
            <span
              aria-hidden
              className="size-3 shrink-0 rounded-full"
              style={{ background: TONE_VAR[z.tone] }}
            />
            <span>{z.label}</span>
            <span className="ml-auto text-muted-foreground">{z.range}</span>
          </li>
        ))}
      </ul>
      <figcaption className="mt-2 text-[12px] text-muted-foreground">{source}</figcaption>
    </figure>
  );
}
