import { describe, expect, it } from "vitest";
import { calculatePercentage } from "@/lib/converters/math/percentage";
import { val } from "../_helpers";

describe("percentage-calculator reference", () => {
  it("15% of 200 = 30 — source: https://www.mathsisfun.com/numbers/percentage.html", () => {
    expect(
      val(calculatePercentage({ mode: "percentOf", value1: 15, value2: 200 })).result
    ).toBeCloseTo(30, 9);
  });
  it("50 is 25% of 200 — source: https://www.mathsisfun.com/numbers/percentage.html", () => {
    expect(
      val(calculatePercentage({ mode: "whatPercent", value1: 50, value2: 200 })).result
    ).toBeCloseTo(25, 9);
  });
  it("change 50→75 = +50% — source: https://www.mathsisfun.com/numbers/percentage-change.html", () => {
    expect(
      val(calculatePercentage({ mode: "percentChange", value1: 50, value2: 75 })).result
    ).toBeCloseTo(50, 9);
  });
  it("change 80→60 = -25% — source: https://www.mathsisfun.com/numbers/percentage-change.html", () => {
    expect(
      val(calculatePercentage({ mode: "percentChange", value1: 80, value2: 60 })).result
    ).toBeCloseTo(-25, 9);
  });
  it("percent difference 50 vs 100 = 66.67% — source: |a-b|/((a+b)/2) https://www.mathsisfun.com/numbers/percentage-difference.html", () => {
    expect(
      val(calculatePercentage({ mode: "percentDifference", value1: 50, value2: 100 })).result
    ).toBeCloseTo(66.6667, 3);
  });
});
