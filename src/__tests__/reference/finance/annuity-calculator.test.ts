import { describe, expect, it } from "vitest";
import { calculateAnnuity } from "@/lib/converters/finance/annuity-calculator";
import { unwrap } from "../_helpers";

// Payout annuity (ordinary, payments at period end): PMT = PV*i / (1 - (1+i)^-n)
// https://en.wikipedia.org/wiki/Annuity#Valuation
describe("annuity-calculator reference", () => {
  it("100,000 at 5% paid monthly over 20 years = 659.96/month — source: Wikipedia Annuity formula, independent python computation", () => {
    const v = unwrap(
      calculateAnnuity({
        principal: 100000,
        annualInterestRate: 5,
        payoutYears: 20,
        paymentFrequency: 12,
        annuityType: "immediate",
      })
    );
    expect(v.periodicPayment).toBeCloseTo(659.96, 2);
    expect(v.totalPayments).toBeCloseTo(659.9557 * 240, 0);
  });

  it("250,000 at 6% paid quarterly over 10 years = 8,356.78/quarter — source: Wikipedia Annuity formula", () => {
    const v = unwrap(
      calculateAnnuity({
        principal: 250000,
        annualInterestRate: 6,
        payoutYears: 10,
        paymentFrequency: 4,
        annuityType: "immediate",
      })
    );
    expect(v.periodicPayment).toBeCloseTo(8356.78, 2);
  });

  it("effective annual rate of 5% nominal compounded monthly = 5.1162% — source: https://en.wikipedia.org/wiki/Effective_interest_rate", () => {
    const v = unwrap(
      calculateAnnuity({
        principal: 100000,
        annualInterestRate: 5,
        payoutYears: 20,
        paymentFrequency: 12,
        annuityType: "immediate",
      })
    );
    expect(v.effectiveRate).toBeCloseTo(5.1162, 3);
  });
});
