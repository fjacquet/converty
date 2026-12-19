// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { BreakdownBar } from "@/components/converter/breakdown-bar";
import { ComparisonBars } from "@/components/converter/comparison-bars";
import en from "@/messages/en.json";

const f = (n: number) => `${n} CHF`;
const wrap = (ui: ReactElement) =>
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      {ui}
    </NextIntlClientProvider>
  );

// getByText normalises whitespace in the node but not in the matcher, so compare raw textContent.
const legend = (text: string) =>
  screen.getByText((_, el) => el?.tagName === "SPAN" && el.textContent?.trim() === text);

describe("BreakdownBar", () => {
  const render = wrap;
  it("prints legend with value and percentage", () => {
    render(
      <BreakdownBar
        parts={[
          { label: "A", value: 75 },
          { label: "B", value: 25 },
        ]}
        format={f}
      />
    );
    expect(legend("A 75 CHF (75 %)")).toBeTruthy();
    expect(legend("B 25 CHF (25 %)")).toBeTruthy();
  });
  it("omits zero and negative parts from the bar but keeps them in the legend", () => {
    render(
      <BreakdownBar
        parts={[
          { label: "A", value: 10 },
          { label: "B", value: -5 },
        ]}
        format={f}
      />
    );
    expect(screen.getAllByTestId("breakdown-segment")).toHaveLength(1);
    expect(legend("B -5 CHF (0 %)")).toBeTruthy();
  });
  it("percentages sum to 100 for thirds", () => {
    render(
      <BreakdownBar
        parts={[
          { label: "A", value: 1 },
          { label: "B", value: 1 },
          { label: "C", value: 1 },
        ]}
        format={f}
      />
    );
    const sum = screen
      .getAllByRole("listitem")
      .reduce((s, li) => s + Number(/\((\d+)\u00a0%\)/.exec(li.textContent ?? "")?.[1]), 0);
    expect(sum).toBe(100);
  });
  it("shows < 1 % for a non-zero part that rounds to 0", () => {
    render(
      <BreakdownBar
        parts={[
          { label: "A", value: 1 },
          { label: "B", value: 999 },
        ]}
        format={f}
      />
    );
    expect(legend("A 1 CHF (<\u00a01\u00a0%)")).toBeTruthy();
    expect(legend("B 999 CHF (100\u00a0%)")).toBeTruthy();
  });
  it("uses an explicit total", () => {
    render(<BreakdownBar parts={[{ label: "A", value: 25 }]} format={f} total={100} />);
    expect(screen.getByTestId("breakdown-segment").style.width).toBe("25%");
    expect(legend("A 25 CHF (25 %)")).toBeTruthy();
  });
  it("handles a zero sum", () => {
    render(<BreakdownBar parts={[{ label: "A", value: 0 }]} format={f} />);
    expect(legend("A 0 CHF (0 %)")).toBeTruthy();
  });
  it("status parts use status colour and do not shift series order", () => {
    render(
      <BreakdownBar
        parts={[
          { label: "A", value: 1, status: "good" },
          { label: "B", value: 1 },
        ]}
        format={f}
      />
    );
    const segs = screen.getAllByTestId("breakdown-segment");
    expect(segs[0].style.background).toContain("status-good");
    expect(segs[1].style.background).toContain("series-1");
  });
  it("logs an error beyond 5 untoned parts", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const parts = Array.from({ length: 6 }, (_, i) => ({ label: `P${i}`, value: 1 }));
    render(<BreakdownBar parts={parts} format={f} />);
    expect(err).toHaveBeenCalled();
    err.mockRestore();
  });
});

describe("ComparisonBars", () => {
  const items = [
    { label: "X", value: 50, highlight: true },
    { label: "Y", value: 0 },
    { label: "Z", value: -3 },
  ];
  it("has table equivalent with headers, clamps widths, prints value at bar end", () => {
    wrap(<ComparisonBars items={items} format={f} unitLabel="CHF/month" />);
    expect(screen.getByRole("columnheader", { name: "Item" })).toBeTruthy();
    expect(screen.getByRole("columnheader", { name: "Value" })).toBeTruthy();
    expect(screen.getAllByText("CHF/month").length).toBeGreaterThan(1);
    expect(screen.getAllByText("50 CHF").length).toBe(2); // bar end + table cell
    const bars = screen.getAllByTestId("comparison-bar");
    expect(bars.map((b) => b.style.width)).toEqual(["100%", "0%", "0%"]);
  });
  it("marks the highlight with text, visibly and in the table", () => {
    wrap(<ComparisonBars items={items} format={f} />);
    expect(screen.getByText("X · Highlighted")).toBeTruthy();
    expect(screen.getByRole("rowheader", { name: "X (Highlighted)" })).toBeTruthy();
  });
});
