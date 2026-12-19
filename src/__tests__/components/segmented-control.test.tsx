// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SegmentedControl } from "@/components/converter/segmented-control";

const opts = [
  { value: "a", label: "A" },
  { value: "b", label: "B" },
] as const;

describe("SegmentedControl", () => {
  it("renders a radiogroup with one checked radio", () => {
    render(<SegmentedControl options={opts} value="a" onValueChange={() => {}} aria-label="g" />);
    expect(screen.getByRole("radiogroup", { name: "g" })).toBeTruthy();
    expect(screen.getAllByRole("radio", { checked: true })).toHaveLength(1);
  });
  it("arrow key moves selection", async () => {
    const fn = vi.fn();
    render(<SegmentedControl options={opts} value="a" onValueChange={fn} aria-label="g" />);
    const first = screen.getAllByRole("radio")[0];
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    await waitFor(() => expect(fn).toHaveBeenCalledWith("b"));
  });
  it("throws when given more than four options", () => {
    const five = ["a", "b", "c", "d", "e"].map((v) => ({ value: v, label: v }));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      render(<SegmentedControl options={five} value="a" onValueChange={() => {}} aria-label="g" />)
    ).toThrow();
  });
});
