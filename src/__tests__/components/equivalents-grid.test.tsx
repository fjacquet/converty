// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EquivalentsGrid } from "@/components/converter/equivalents-grid";

const items = Array.from({ length: 8 }, (_, i) => ({
  value: `${i + 1}`,
  unit: `u${i}`,
  selected: i === 2,
}));

describe("EquivalentsGrid", () => {
  it("renders one card per item", () => {
    render(<EquivalentsGrid title="Equivalents" items={items} />);
    const list = screen.getByRole("list", { name: "Equivalents" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(8);
  });

  it("marks the chosen unit", () => {
    render(<EquivalentsGrid title="Equivalents" items={items} />);
    const cur = screen
      .getAllByRole("listitem")
      .filter((li) => li.getAttribute("aria-current") === "true");
    expect(cur).toHaveLength(1);
    expect(cur[0].className).toContain("border-primary");
    expect(cur[0].textContent).toContain("u2");
  });

  it("shows the footnote", () => {
    render(<EquivalentsGrid title="T" items={items} footnote="Rounded values" />);
    expect(screen.getByText("Rounded values")).toBeTruthy();
  });
});
