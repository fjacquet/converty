import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

interface ComparisonBarsProps {
  items: { label: string; value: number; highlight?: boolean }[];
  format: (n: number) => string;
  unitLabel?: string;
}

export function ComparisonBars({ items, format, unitLabel }: ComparisonBarsProps) {
  const t = useTranslations("common");
  const tl = useTranslations("calculator.labels");
  const hl = t("highlighted");
  const max = Math.max(0, ...items.map((i) => (Number.isFinite(i.value) ? i.value : 0)));
  const width = (v: number) => (max > 0 && v > 0 ? (v / max) * 100 : 0);
  return (
    <div>
      {unitLabel && <p className="mb-1 text-xs text-muted-foreground">{unitLabel}</p>}
      <ul aria-hidden="true" className="space-y-2">
        {items.map((it, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: labels may repeat
          <li key={i} className="text-sm">
            <div className={cn(it.highlight && "font-semibold")}>
              {it.label}
              {it.highlight ? ` · ${hl}` : ""}
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 flex-1">
                <div
                  data-testid="comparison-bar"
                  className="h-full rounded-r-sm"
                  style={{
                    width: `${width(it.value)}%`,
                    background: it.highlight ? "var(--color-series-2)" : "var(--color-series-1)",
                  }}
                />
              </div>
              <span className="tabular-nums">{format(it.value)}</span>
            </div>
          </li>
        ))}
      </ul>
      <table className="sr-only">
        {unitLabel && <caption>{unitLabel}</caption>}
        <thead>
          <tr>
            <th scope="col">{t("item")}</th>
            <th scope="col">{tl("value")}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: labels may repeat
            <tr key={i}>
              <th scope="row">
                {it.label}
                {it.highlight ? ` (${hl})` : ""}
              </th>
              <td>{format(it.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
