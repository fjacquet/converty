import { describe, expect, it } from "vitest";
import { calculateRoi } from "@/lib/converters/finance/roi";
import { unwrap } from "../_helpers";

// ROI = (final - initial)/initial; annualized = (final/initial)^(1/years) - 1
// https://www.investopedia.com/terms/r/returnoninvestment.asp ; https://www.investopedia.com/terms/c/cagr.asp
describe("roi reference", () => {
  it("10,000 -> 15,000 over 5 years: ROI 50%, annualized 8.447% — source: Investopedia ROI & CAGR, python", () => {
    const v = unwrap(calculateRoi({ initialInvestment: 10000, finalValue: 15000, years: 5 }));
    expect(v.roiPercent).toBe(50);
    expect(v.profit).toBe(5000);
    expect(v.annualizedRoiPercent).toBeCloseTo(8.45, 2);
  });

  it("10,000 -> 8,000: ROI -20% — source: Investopedia ROI", () => {
    const v = unwrap(calculateRoi({ initialInvestment: 10000, finalValue: 8000 }));
    expect(v.roiPercent).toBe(-20);
    expect(v.profit).toBe(-2000);
  });

  // v8-bug: a 0% annualized return is dropped (falsy check) -> undefined instead of 0.
  it.fails("break-even investment over 5 years has annualized ROI 0% (not missing) — source: CAGR formula (1^(1/5)-1 = 0)", () => {
    const v = unwrap(calculateRoi({ initialInvestment: 1000, finalValue: 1000, years: 5 }));
    expect(v.annualizedRoiPercent).toBe(0);
  });
});
