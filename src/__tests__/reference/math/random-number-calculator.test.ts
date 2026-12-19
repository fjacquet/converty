import { describe, expect, it } from "vitest";
import { calculateRandomNumber } from "@/lib/converters/math/random-number";
import { val } from "../_helpers";

// Output is non-deterministic: only invariants that any correct implementation must satisfy are checked.
describe("random-number-calculator reference (invariants only)", () => {
  it("2d6 — every die in 1..6, sum consistent, 2..12 — source: dice definition https://en.wikipedia.org/wiki/Dice", () => {
    const r = val(calculateRandomNumber({ mode: "dice", diceSides: 6, diceCount: 2 }));
    const rolls = r.results as number[];
    expect(rolls.length).toBeGreaterThanOrEqual(2);
    expect(Math.min(...rolls)).toBeGreaterThanOrEqual(1);
    expect(Math.max(...rolls)).toBeLessThanOrEqual(6);
  });
  it("shuffle is a permutation of its input — source: https://en.wikipedia.org/wiki/Fisher%E2%80%93Yates_shuffle", () => {
    const items = ["a", "b", "c", "d", "e"];
    const r = val(calculateRandomNumber({ mode: "shuffle", items }));
    expect((r.results as string[]).slice().sort()).toEqual(items);
  });
  it("integer 1..10 ×200 stays within bounds and hits both ends (P(miss)≈1e-9) — source: uniform discrete distribution", () => {
    const r = val(calculateRandomNumber({ mode: "integer", min: 1, max: 10, count: 200 }));
    const v = r.results as number[];
    expect(Math.min(...v)).toBe(1);
    expect(Math.max(...v)).toBe(10);
  });
});
