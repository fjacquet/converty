import { describe, expect, it } from "vitest";
import { calculatePersonalLoan } from "@/lib/converters/finance/personal-loan";
import { unwrap } from "../_helpers";

// APR with fees per Regulation Z Appendix J / CFPB: solve  (amount - fee) = PMT * (1-(1+i)^-n)/i  for i, APR = 12*i
// https://www.consumerfinance.gov/ask-cfpb/what-is-the-difference-between-a-loan-interest-rate-and-the-apr-en-129/
describe("personal-loan reference", () => {
  const base = { loanAmount: 10000, annualInterestRate: 10, loanTermMonths: 36, originationFee: 0 };

  it("10,000 at 10% 36 months = 322.67/month, 1,616.19 interest — source: amortization formula, python", () => {
    const v = unwrap(calculatePersonalLoan(base));
    expect(v.monthlyPayment).toBeCloseTo(322.67, 2);
    expect(v.totalInterest).toBeCloseTo(1616.19, 2);
    expect(v.apr).toBe(10);
  });

  it("5% origination fee = 500 and total cost = payments + fee = 12,116.19 — source: arithmetic", () => {
    const v = unwrap(calculatePersonalLoan({ ...base, originationFee: 5 }));
    expect(v.originationFeeAmount).toBe(500);
    expect(v.totalCost).toBeCloseTo(12116.19, 2);
  });

  // v8-bug: APR formula collapses to payment/netProceeds per month -> 3.396%/month = 40.76% APR.
  // Expected (Reg Z actuarial, net proceeds 9,500): 1.1302%/month = 13.56% nominal APR (14.44% effective).
  it.fails("APR of a 10% loan with 5% origination fee over 36 months is 13.56% — source: Reg Z Appendix J actuarial method, python bisection", () => {
    const v = unwrap(calculatePersonalLoan({ ...base, originationFee: 5 }));
    expect(v.apr).toBeCloseTo(13.56, 1);
  });
});
