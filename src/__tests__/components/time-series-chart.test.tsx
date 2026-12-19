// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TimeSeriesChart } from "@/components/converter/time-series-chart";
import fr from "@/messages/fr.json";

const areaSpy = vi.hoisted(() => vi.fn());
vi.mock("recharts", () => {
  const pass = ({ children }: { children?: ReactNode }) => <div>{children}</div>;
  return {
    Area: (p: unknown) => {
      areaSpy(p);
      return null;
    },
    AreaChart: pass,
    ResponsiveContainer: pass,
    CartesianGrid: () => null,
    XAxis: () => null,
    YAxis: () => null,
    Tooltip: ({ content }: { content: (p: unknown) => ReactNode }) =>
      content({
        active: true,
        label: 1,
        payload: [{ dataKey: "a", name: "Capital", value: 10, color: "#fff" }],
      }),
  };
});

const data = [
  { year: 1, a: 10, b: 5 },
  { year: 2, a: 20, b: 8 },
];
const series = [
  { key: "a" as const, label: "Capital", color: "series-1" as const },
  { key: "b" as const, label: "Intérêts", color: "series-2" as const },
];

function setup() {
  return render(
    <NextIntlClientProvider locale="fr" messages={fr}>
      <TimeSeriesChart
        title="Prêt"
        data={data}
        xKey="year"
        series={series}
        stacked
        formatValue={(n) => `${n} CHF`}
        formatX={(x) => `An ${x}`}
      />
    </NextIntlClientProvider>
  );
}

afterEach(() => {
  areaSpy.mockClear();
  vi.unstubAllGlobals();
});

describe("TimeSeriesChart", () => {
  it("offers chart and table views", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    setup();
    expect(screen.getByRole("tab", { name: "Graphique" })).toBeTruthy();
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Tableau" }), { button: 0 });
    expect(screen.getAllByRole("row")).toHaveLength(3);
    expect(screen.getByText("Intérêts")).toBeTruthy();
    expect(screen.getByText("20 CHF")).toBeTruthy();
  });

  it("chart has a text label", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    setup();
    const label = screen.getByRole("img").getAttribute("aria-label") ?? "";
    expect(label).toContain("Prêt");
    expect(label).toContain("15 CHF");
    expect(label).toContain("28 CHF");
  });

  it("tooltip text uses text tokens, series colour only on the swatch", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    const { container } = setup();
    const row = screen.getAllByText("10 CHF")[0].closest("p") as HTMLElement;
    expect(row.innerHTML).not.toContain("#fff");
    expect(screen.getAllByText("10 CHF")[0].className).toContain("text-foreground");
    expect(row.querySelector("span[aria-hidden]")?.getAttribute("style")).toContain(
      "--color-series-1"
    );
    expect(container.querySelector("[style*='color: rgb(255']")).toBeNull();
  });

  it("disables animation under reduced motion", () => {
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("reduce") }));
    setup();
    expect(areaSpy).toHaveBeenCalled();
    for (const [p] of areaSpy.mock.calls) expect(p.isAnimationActive).toBe(false);
  });
});
