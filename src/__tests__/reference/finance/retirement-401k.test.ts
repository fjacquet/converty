import { describe, expect, it } from "vitest";
import { calculateRetirement401k } from "@/lib/converters/finance/retirement-401k";
import { unwrap } from "../_helpers";

// 2026 elective deferral limit $24,500: https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500
describe("retirement-401k reference", () => {
  const base = {
    currentAge: 30,
    retirementAge: 65,
    currentBalance: 0,
    employerMatch: 0,
    employerMatchLimit: 0,
    annualReturnRate: 7,
    annualSalaryGrowth: 0,
  };

  it("6,000/yr (start of year) 35y at 7% = 887,480.76 — source: FV of annuity-due, python", () => {
    const v = unwrap(calculateRetirement401k({ ...base, annualContribution: 6000 }));
    expect(v.totalAtRetirement).toBeCloseTo(887480.76, 2);
    expect(v.totalContributions).toBe(210000);
  });

  it("starting balance 50,000 grows at 7% for 35y with no contributions = 533,843.53 — source: FV = PV(1+r)^n, python", () => {
    const v = unwrap(
      calculateRetirement401k({ ...base, currentBalance: 50000, annualContribution: 0 })
    );
    expect(v.totalAtRetirement).toBeCloseTo(50000 * 1.07 ** 35, 2);
  });

  it("4% rule: 1,000,000 yields 3,333.33/month — source: Bengen 4% rule https://www.investopedia.com/terms/f/four-percent-rule.asp", () => {
    const v = unwrap(
      calculateRetirement401k({
        ...base,
        currentBalance: 1000000 / 1.07 ** 35,
        annualContribution: 0,
      })
    );
    expect(v.monthlyInRetirement).toBeCloseTo(3333.33, 1);
  });

  // v8-bug: the 2026 employee deferral limit (24,500) is not enforced; a 30,000 contribution is accepted in full.
  it.fails("employee contributions are capped at the 2026 limit of 24,500 — source: IRS 401(k) limit announcement", () => {
    const v = unwrap(calculateRetirement401k({ ...base, annualContribution: 30000 }));
    expect(v.totalContributions).toBe(24500 * 35);
  });
});
