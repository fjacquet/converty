import { describe, expect, it } from "vitest";
import { calculateCreditCard } from "@/lib/converters/finance/credit-card";
import { unwrap } from "../_helpers";

// NPER = -ln(1 - B*i/P)/ln(1+i)  https://www.consumerfinance.gov/ask-cfpb/how-is-a-credit-card-minimum-payment-calculated-en-1/ ; simulation done in python
describe("credit-card reference", () => {
  it("5,000 at 18% APR, fixed 200/month -> 32 months, 1,313.96 interest — source: NPER formula + python amortization", () => {
    const v = unwrap(
      calculateCreditCard({
        balance: 5000,
        annualInterestRate: 18,
        minimumPaymentPercent: 0,
        minimumPaymentFixed: 200,
        additionalPayment: 0,
      })
    );
    expect(v.monthsToPayoff).toBe(32);
    expect(v.totalInterest).toBeCloseTo(1313.96, 2);
    expect(v.totalPaid).toBeCloseTo(6313.96, 2);
  });

  it("payment needed to clear 5,000 at 18% in 24 months = 249.62 — source: PMT formula, python", () => {
    const v = unwrap(
      calculateCreditCard({
        balance: 5000,
        annualInterestRate: 18,
        minimumPaymentPercent: 0,
        minimumPaymentFixed: 200,
        additionalPayment: 0,
        targetMonths: 24,
      })
    );
    expect(v.paymentForTarget).toBeCloseTo(249.62, 2);
  });

  it("minimum payment = max(2% of balance, 25): 5,000 at 18% takes 370 months, 12,327.77 interest — source: CFPB minimum-payment method, python simulation", () => {
    const v = unwrap(
      calculateCreditCard({
        balance: 5000,
        annualInterestRate: 18,
        minimumPaymentPercent: 2,
        minimumPaymentFixed: 25,
        additionalPayment: 0,
      })
    );
    expect(v.monthsToPayoff).toBe(370);
    expect(v.totalInterest).toBeCloseTo(12327.77, 1);
  });
});
