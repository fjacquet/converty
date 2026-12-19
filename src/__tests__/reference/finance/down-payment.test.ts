import { describe, expect, it } from "vitest";
import { calculateDownPayment } from "@/lib/converters/finance/down-payment";
import { unwrap } from "../_helpers";

// Sinking fund payment = FV*i/((1+i)^n-1); with an existing balance: (FV - PV(1+i)^n)*i/((1+i)^n-1)
// https://en.wikipedia.org/wiki/Sinking_fund ; https://www.investopedia.com/terms/f/futurevalue.asp
describe("down-payment reference", () => {
  const base = {
    homePrice: 500000,
    downPaymentPercent: 20,
    savingsGoalMonths: 60,
    annualReturnRate: 4,
  };

  it("100,000 target in 60 months at 4% from zero = 1,508.32/month — source: sinking-fund formula, python", () => {
    const v = unwrap(calculateDownPayment({ ...base, currentSavings: 0 }));
    expect(v.downPaymentAmount).toBe(100000);
    expect(v.loanAmount).toBe(400000);
    expect(v.monthlyContribution).toBeCloseTo(1508.32, 2);
  });

  it("0% return: 80,000 gap / 60 months = 1,333.33 — source: arithmetic", () => {
    const v = unwrap(calculateDownPayment({ ...base, annualReturnRate: 0, currentSavings: 20000 }));
    expect(v.monthlyContribution).toBeCloseTo(1333.33, 2);
  });

  // v8-bug: existing savings are assumed not to earn interest; expected 1,139.99 (20,000 grows to 24,417 in 5y at 4%), actual 1,206.66.
  it.fails("20,000 already saved also grows at 4%: needed contribution 1,139.99 — source: FV formula, python", () => {
    const v = unwrap(calculateDownPayment({ ...base, currentSavings: 20000 }));
    expect(v.monthlyContribution).toBeCloseTo(1139.99, 2);
  });
});
