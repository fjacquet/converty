// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BreakdownBar } from "@/components/converter/breakdown-bar";
import { ComparisonBars } from "@/components/converter/comparison-bars";

const f = (n: number) => `${n} CHF`;

describe("BreakdownBar", () => {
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
    expect(screen.getByText("A 75 CHF (75%)")).toBeTruthy();
    expect(screen.getByText("B 25 CHF (25%)")).toBeTruthy();
  });
  it("clamps negative to zero width", () => {
    render(
      <BreakdownBar
        parts={[
          { label: "A", value: 10 },
          { label: "B", value: -5 },
        ]}
        format={f}
      />
    );
    const segs = screen.getAllByTestId("breakdown-segment");
    expect(segs[1].style.width).toBe("0%");
  });
});

describe("ComparisonBars", () => {
  const items = [
    { label: "X", value: 50, highlight: true },
    { label: "Y", value: 0 },
    { label: "Z", value: -3 },
  ];
  it("has table equivalent, clamps, and marks highlight with text", () => {
    render(<ComparisonBars items={items} format={f} unitLabel="CHF" highlightLabel="Best" />);
    expect(screen.getByRole("table")).toBeTruthy();
    expect(screen.getByRole("rowheader", { name: "X (Best)" })).toBeTruthy();
    const bars = screen.getAllByTestId("comparison-bar");
    expect(bars.map((b) => b.style.width)).toEqual(["100%", "0%", "0%"]);
  });
});
