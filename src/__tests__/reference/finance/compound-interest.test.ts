import { describe, expect, it } from "vitest";
import { calculateCompoundInterest } from "@/lib/converters/finance/compound-interest";
import { unwrap } from "../_helpers";

// A = P(1+r/n)^(nt)  https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator
describe("compound-interest reference", () => {
  const base = {
    principal: 10000,
    interestRate: 5,
    years: 10,
    monthlyContribution: 0,
    contributionTiming: "end" as const,
  };

  it("10,000 at 5% for 10y compounded monthly = 16,470.09 — source: Investor.gov formula, python", () => {
    const v = unwrap(calculateCompoundInterest({ ...base, compoundFrequency: "monthly" }));
    expect(v.finalBalance).toBeCloseTo(16470.09, 2);
  });

  it("10,000 at 5% for 10y annual = 16,288.95; daily = 16,486.65 — source: Investor.gov formula, python", () => {
    expect(
      unwrap(calculateCompoundInterest({ ...base, compoundFrequency: "annually" })).finalBalance
    ).toBeCloseTo(16288.95, 2);
    expect(
      unwrap(calculateCompoundInterest({ ...base, compoundFrequency: "daily" })).finalBalance
    ).toBeCloseTo(16486.65, 2);
  });

  it("10,000 + 100/month at 5% monthly compounding 10y = 31,998.32 (end) / 32,063.02 (begin) — source: FV of ordinary annuity / annuity-due, python", () => {
    const end = unwrap(
      calculateCompoundInterest({ ...base, compoundFrequency: "monthly", monthlyContribution: 100 })
    );
    const begin = unwrap(
      calculateCompoundInterest({
        ...base,
        compoundFrequency: "monthly",
        monthlyContribution: 100,
        contributionTiming: "beginning",
      })
    );
    expect(end.finalBalance).toBeCloseTo(31998.32, 2);
    expect(end.totalContributions).toBe(12000);
    expect(begin.finalBalance).toBeCloseTo(32063.02, 2);
  });

  it("10,000 CHF + 200/month at 4% monthly compounding 20y = 95,580.75 — source: FV of ordinary annuity, python", () => {
    const v = unwrap(
      calculateCompoundInterest({
        ...base,
        interestRate: 4,
        years: 20,
        compoundFrequency: "monthly",
        monthlyContribution: 200,
      })
    );
    expect(v.finalBalance).toBe(95580.75);
    expect(v.totalContributions).toBe(48000);
    expect(v.totalInterest).toBe(37580.75);
  });
});
