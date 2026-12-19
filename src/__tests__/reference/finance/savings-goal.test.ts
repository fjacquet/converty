import { describe, expect, it } from "vitest";
import { calculateSavingsGoal } from "@/lib/converters/finance/savings-goal";
import { unwrap } from "../_helpers";

// NPER = ln((FV*i + PMT)/(PV*i + PMT))/ln(1+i), rounded up to a whole month  (Excel NPER, end-of-period)
// https://support.microsoft.com/en-us/office/nper-function-240535b5-6653-4d2d-bfcf-b6a38151d815
describe("savings-goal reference", () => {
  it("10,000 goal, 200/month, 0% = 50 months — source: arithmetic", () => {
    const v = unwrap(
      calculateSavingsGoal({
        goalAmount: 10000,
        currentSavings: 0,
        monthlyContribution: 200,
        annualInterestRate: 0,
      })
    );
    expect(v.monthsToGoal).toBe(50);
    expect(v.totalContributions).toBe(10000);
  });

  it("10,000 goal, 200/month at 5% = 46 months (NPER 45.51), balance 10,117.65 — source: Excel NPER, python", () => {
    const v = unwrap(
      calculateSavingsGoal({
        goalAmount: 10000,
        currentSavings: 0,
        monthlyContribution: 200,
        annualInterestRate: 5,
      })
    );
    expect(v.monthsToGoal).toBe(46);
    expect(v.finalBalance).toBeCloseTo(10117.65, 2);
    expect(v.totalContributions).toBe(9200);
  });

  it("already above goal returns 0 months — source: definition", () => {
    const v = unwrap(
      calculateSavingsGoal({
        goalAmount: 1000,
        currentSavings: 1500,
        monthlyContribution: 0,
        annualInterestRate: 3,
      })
    );
    expect(v.monthsToGoal).toBe(0);
  });
});
