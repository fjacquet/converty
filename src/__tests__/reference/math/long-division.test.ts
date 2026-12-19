import { describe, expect, it } from "vitest";
import { calculateLongDivision } from "@/lib/converters/math/long-division";
import { val } from "../_helpers";

describe("long-division reference", () => {
  it("100 ÷ 7 = 14 remainder 2 — source: https://www.mathsisfun.com/long_division.html", () => {
    const r = val(calculateLongDivision({ dividend: 100, divisor: 7 }));
    expect(r.quotient).toBe(14);
    expect(r.remainder).toBe(2);
  });
  it("22 ÷ 7 (10 decimal places) 3.142857 with repeating block 142857 — source: https://en.wikipedia.org/wiki/Repeating_decimal (1/7 cycle)", () => {
    const r = val(calculateLongDivision({ dividend: 22, divisor: 7, decimalPlaces: 10 }));
    expect(r.decimal).toBeCloseTo(3.142857, 6);
    expect(r.repeatingDecimal).toContain("142857");
  });
  // v8-bug: remainder returned unsigned: -17÷5 gives quotient -3 remainder 2 (verification shows "-3 × 5 + 2 = -13"); expected remainder -2 (truncated) so q·d+r = -17
  it.fails("-17 ÷ 5 = -3 remainder -2 (truncated) or -4 r 3 (floored) — source: https://en.wikipedia.org/wiki/Modulo#Variants_of_the_definition; must satisfy dividend = q·d + r", () => {
    const r = val(calculateLongDivision({ dividend: -17, divisor: 5 }));
    expect(r.quotient * 5 + r.remainder).toBe(-17);
  });
});
