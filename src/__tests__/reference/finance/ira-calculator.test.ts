import { describe, expect, it } from "vitest";
import { calculateIra } from "@/lib/converters/finance/ira-calculator";
import { unwrap } from "../_helpers";

// IRS Notice 2025-67 (tax year 2026): IRA limit $7,500; +$1,100 catch-up at 50+ = $8,600
// https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500
describe("ira-calculator reference", () => {
  const base = {
    currentAge: 30,
    retirementAge: 65,
    currentBalance: 0,
    annualReturnRate: 7,
    iraType: "roth" as const,
    taxBracket: 22,
    retirementTaxBracket: 22,
  };

  it("Roth, 7,000/yr (start of year) 35y at 7% = 1,035,394.22, tax-free — source: FV of annuity-due, python", () => {
    const v = unwrap(calculateIra({ ...base, annualContribution: 7000 }));
    expect(v.totalAtRetirement).toBeCloseTo(1035394.22, 2);
    expect(v.totalContributions).toBe(245000);
    expect(v.effectiveValue).toBeCloseTo(v.totalAtRetirement, 2);
  });

  it("Traditional: after-tax value = balance x (1 - retirement bracket); deduction = contributions x bracket — source: IRS Pub 590-A/B principle", () => {
    const v = unwrap(calculateIra({ ...base, iraType: "traditional", annualContribution: 7000 }));
    expect(v.taxSavingsNow).toBeCloseTo(245000 * 0.22, 2);
    expect(v.effectiveValue).toBeCloseTo(1035394.22 * 0.78, 1);
  });

  // v8-bug: contribution limit hardcoded to 2024/25 values (7,000 / 8,000); 2026 limit is 7,500 / 8,600. Page also labels it "CHF 7,000".
  it.fails("2026 IRA limit 7,500 (under 50) is honoured — source: IRS Notice 2025-67", () => {
    const v = unwrap(calculateIra({ ...base, annualContribution: 7500 }));
    expect(v.totalContributions).toBe(7500 * 35);
  });

  // v8-bug: age 50+ limit 8,000 instead of 8,600
  it.fails("2026 IRA limit for age 50+ is 8,600 — source: IRS Notice 2025-67", () => {
    const v = unwrap(
      calculateIra({ ...base, currentAge: 50, retirementAge: 65, annualContribution: 8600 })
    );
    expect(v.totalContributions).toBe(8600 * 15);
  });
});
