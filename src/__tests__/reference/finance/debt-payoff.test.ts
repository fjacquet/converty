import { describe, expect, it } from "vitest";
import { calculateDebtPayoff } from "@/lib/converters/finance/debt-payoff";
import { unwrap } from "../_helpers";

// NPER = -ln(1 - D*i/P)/ln(1+i); python amortization with final partial payment
describe("debt-payoff reference", () => {
  it("10,000 at 18%, 300/month -> 47 months, 3,967.21 interest — source: NPER formula + python amortization", () => {
    const v = unwrap(
      calculateDebtPayoff({
        totalDebt: 10000,
        interestRate: 18,
        minimumPayment: 300,
        extraPayment: 0,
      })
    );
    expect(v.monthsToPayoff).toBe(47);
    expect(v.totalInterest).toBeCloseTo(3967.21, 2);
    expect(v.totalPaid).toBeCloseTo(13967.21, 2);
  });

  it("adding 100 extra -> 32 months, 2,627.93 interest; saves 15 months and 1,339.28 — source: python amortization", () => {
    const v = unwrap(
      calculateDebtPayoff({
        totalDebt: 10000,
        interestRate: 18,
        minimumPayment: 300,
        extraPayment: 100,
      })
    );
    expect(v.monthsToPayoff).toBe(32);
    expect(v.totalInterest).toBeCloseTo(2627.93, 2);
    expect(v.monthsSaved).toBe(15);
    expect(v.interestSaved).toBeCloseTo(1339.28, 2);
  });
});
