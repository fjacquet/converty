import { describe, expect, it } from "vitest";
import { calculateStudentLoan } from "@/lib/converters/finance/student-loan";
import { unwrap } from "../_helpers";

// https://studentaid.gov/understand-aid/types/loans/interest-rates (interest accrues during grace; capitalization adds it to principal)
describe("student-loan reference", () => {
  const base = {
    loanAmount: 30000,
    annualInterestRate: 5,
    loanTermYears: 10,
    gracePeriodMonths: 0,
    interestCapitalized: false,
  };

  it("30,000 at 5% 10y standard repayment = 318.20/month — source: amortization formula, python (cf. studentaid.gov loan simulator)", () => {
    const v = unwrap(calculateStudentLoan(base));
    expect(v.monthlyPayment).toBeCloseTo(318.2, 2);
    expect(v.totalInterest).toBeCloseTo(318.1965 * 120 - 30000, 0);
  });

  it("6-month grace, interest capitalized: 750 accrues, payment on 30,750 = 326.15, total cost = 39,138.18 — source: studentaid.gov capitalization, python", () => {
    const v = unwrap(
      calculateStudentLoan({ ...base, gracePeriodMonths: 6, interestCapitalized: true })
    );
    expect(v.gracePeriodInterest).toBeCloseTo(750, 2);
    expect(v.principalAfterGrace).toBeCloseTo(30750, 2);
    expect(v.monthlyPayment).toBeCloseTo(326.15, 2);
    expect(v.totalCost).toBeCloseTo(39138.18, 1);
  });

  // v8-bug: when grace interest is paid (not capitalized), it is counted twice: totalInterest already includes the 750,
  // then totalCost adds gracePeriodInterest again. Expected 38,933.59 (30,000 + 8,183.58 repayment interest + 750), actual 39,683.58.
  it.fails("6-month grace, interest paid not capitalized: total cost = 38,933.59 — source: python (payments 38,183.58 + 750 grace interest)", () => {
    const v = unwrap(
      calculateStudentLoan({ ...base, gracePeriodMonths: 6, interestCapitalized: false })
    );
    expect(v.totalCost).toBeCloseTo(38933.59, 1);
  });
});
