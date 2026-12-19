import { describe, expect, it } from "vitest";
import { calculateInflation } from "@/lib/converters/finance/inflation";
import { unwrap } from "../_helpers";

// FV = PV(1+i)^n ; purchasing power of money = 1/(1+i)^n  https://www.investopedia.com/terms/p/purchasingpower.asp
describe("inflation reference", () => {
  it("100 at 3% for 10y costs 134.39 — source: compound growth formula, python", () => {
    const v = unwrap(calculateInflation({ amount: 100, inflationRate: 3, years: 10 }));
    expect(v.futureValue).toBeCloseTo(134.39, 2);
  });

  it("1,000 at 2% for 20y = 1,485.95; value of today's 1,000 then = 672.97 — source: compound growth formula, python", () => {
    const v = unwrap(calculateInflation({ amount: 1000, inflationRate: 2, years: 20 }));
    expect(v.futureValue).toBeCloseTo(1485.95, 2);
    expect(v.equivalentPastValue).toBeCloseTo(672.97, 2);
    expect(v.yearlyBreakdown).toHaveLength(20);
  });

  // v8-bug: "purchasing power loss" is reported as price increase (34.39 / 34.39%); real loss of buying power
  // of 100 after 10y at 3% is 100 - 74.41 = 25.59 (25.6%). Expected 25.59/25.6%, actual 34.39/34.4%.
  it.fails("purchasing power lost on 100 over 10y at 3% is 25.59 (25.6%), not 34.39 — source: Investopedia purchasing power (1/(1+i)^n)", () => {
    const v = unwrap(calculateInflation({ amount: 100, inflationRate: 3, years: 10 }));
    expect(v.purchasingPowerLoss).toBeCloseTo(25.59, 2);
    expect(v.purchasingPowerLossPercent).toBeCloseTo(25.59, 2);
  });
});
