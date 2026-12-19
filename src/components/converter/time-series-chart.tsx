"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const RM_QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(RM_QUERY);
  mq.addEventListener?.("change", cb);
  return () => mq.removeEventListener?.("change", cb);
};
const usePrefersReducedMotion = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(RM_QUERY).matches,
    () => false
  );

type Series<Row> = { key: keyof Row & string; label: string; color: "series-1" | "series-2" };

type Props<Row extends Record<string, number>> = {
  title: string;
  data: Row[];
  xKey: keyof Row & string;
  series: Series<Row>[];
  formatValue: (n: number) => string;
  formatTick?: (n: number) => string;
  formatX: (x: number) => string;
  stacked?: boolean;
};

export function TimeSeriesChart<Row extends Record<string, number>>({
  title,
  data,
  xKey,
  series,
  formatValue,
  formatTick,
  formatX,
  stacked,
}: Props<Row>) {
  const t = useTranslations("common");
  const reduceMotion = usePrefersReducedMotion();
  const total = (row: Row) => series.reduce((sum, s) => sum + row[s.key], 0);
  const first = data[0];
  const last = data[data.length - 1];
  const label =
    first && last ? `${title}: ${formatValue(total(first))} → ${formatValue(total(last))}` : title;

  return (
    <Tabs defaultValue="chart">
      <TabsList>
        <TabsTrigger value="chart" className="min-h-11">
          {t("chart")}
        </TabsTrigger>
        <TabsTrigger value="table" className="min-h-11">
          {t("table")}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="chart">
        <div role="img" aria-label={label} className="h-60 w-full md:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey={xKey as string} tickFormatter={formatX} />
              <YAxis tickFormatter={formatTick ?? formatValue} width={formatTick ? 48 : 72} />
              <Tooltip
                content={({ active, payload, label: x }) =>
                  active && payload?.length ? (
                    <div className="rounded-lg border bg-card p-2 text-sm shadow">
                      <p className="font-medium text-foreground">{formatX(Number(x))}</p>
                      {payload.map((p) => (
                        <p key={String(p.dataKey)} className="flex items-center gap-1.5">
                          <span
                            aria-hidden
                            className="inline-block size-2.5 rounded-sm"
                            style={{
                              background: `var(--color-${series.find((s) => s.key === p.dataKey)?.color})`,
                            }}
                          />
                          <span className="text-muted-foreground">{p.name}:</span>
                          <span className="text-foreground">{formatValue(Number(p.value))}</span>
                        </p>
                      ))}
                      <p className="font-medium text-foreground">
                        {formatValue(payload.reduce((sum, p) => sum + Number(p.value), 0))}
                      </p>
                    </div>
                  ) : null
                }
              />
              {series.map((s, i) => (
                <Area
                  key={s.key}
                  type="monotone"
                  dataKey={s.key as string}
                  name={s.label}
                  stackId={stacked ? "1" : undefined}
                  fill={`var(--color-${s.color})`}
                  stroke={i === series.length - 1 ? "#fff" : `var(--color-${s.color})`}
                  strokeWidth={i === series.length - 1 ? 2 : 1}
                  fillOpacity={0.85}
                  isAnimationActive={!reduceMotion}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {series.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className="inline-block size-3 rounded-sm"
                style={{ background: `var(--color-${s.color})` }}
              />
              {s.label}
            </li>
          ))}
        </ul>
      </TabsContent>
      <TabsContent value="table">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{title}</TableHead>
              {series.map((s) => (
                <TableHead key={s.key}>{s.label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row) => (
              <TableRow key={row[xKey]}>
                <TableCell>{formatX(row[xKey])}</TableCell>
                {series.map((s) => (
                  <TableCell key={s.key}>{formatValue(row[s.key])}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TabsContent>
    </Tabs>
  );
}
