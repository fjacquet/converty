import { describe, expect, it } from "vitest";
import { calculateRetirement } from "@/lib/converters/finance/retirement";
import { unwrap } from "../_helpers";

// Accumulation phase: FV = PV(1+i)^n + PMT((1+i)^n-1)/i, monthly (https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator)
describe("retirement reference", () => {
  const base = {
    currentAge: 35,
    retirementAge: 65,
    currentSavings: 50000,
    monthlyContribution: 500,
    expectedReturn: 7,
    inflationRate: 2.5,
    desiredAnnualIncome: 60000,
    socialSecurityBenefit: 2000,
    lifeExpectancy: 90,
  };

  it("50,000 + 500/month for 30y at 7% = 1,015,810.37 — source: FV formula, python", () => {
    const v = unwrap(calculateRetirement(base));
    expect(v.retirementSavings).toBeCloseTo(1015810.37, 2);
    expect(v.totalContributions).toBe(180000);
    expect(v.yearsInRetirement).toBe(25);
  });

  it("inflation-adjusted at 2.5%/30y = 484,280.16 — source: PV = FV/(1+i)^n, python", () => {
    const v = unwrap(calculateRetirement(base));
    expect(v.inflationAdjustedSavings).toBeCloseTo(484280.16, 2);
  });

  it("4% rule: needing 56,000/yr from savings requires 1,400,000; gap = 384,189.63 — source: Bengen 4% rule (Investopedia)", () => {
    const v = unwrap(calculateRetirement({ ...base, desiredAnnualIncome: 80000 }));
    expect(v.savingsGap).toBeCloseTo(1400000 - 1015810.37, 2);
    expect(v.hasSufficientFunds).toBe(false);
  });
});
