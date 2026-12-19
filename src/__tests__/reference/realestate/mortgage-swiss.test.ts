import { describe, expect, it } from "vitest";
import { calculateSwissMortgage } from "@/lib/converters/realestate/mortgage-swiss";
import { unwrap } from "../_helpers";

// Swiss self-regulation (SBA/ASB minimum requirements for mortgage loans, FINMA-recognised): >= 20% equity of which >= 10% hard equity
// (not 2nd pillar), max 80% LTV, 2nd-rank mortgage amortised within 15 years, affordability at 5% imputed rate + 1% maintenance <= 1/3 gross income.
// https://www.baerkarrer.ch/userdata/files/publications/2019/BK-Briefing-SBA-Minimum-Requirements.pdf
// https://www.ubs.com/ch/en/services/guide/mortgages-and-financing/articles/requirements-to-buy-a-house.html
describe("mortgage-swiss reference", () => {
  const base = {
    propertyPrice: 1000000,
    downPayment: 200000,
    downPaymentPercent: 20,
    loanTerm: 25,
    interestRate: 2,
    currency: "CHF" as const,
    startDate: "2026-01-15",
    includeAmortization: true,
  };

  it("800,000 at 2% annuity over 25y = 3,390.83/month, LTV 80% meets SBA minimum — source: annuity formula (python) + SBA 20% equity / 80% LTV", () => {
    const v = unwrap(calculateSwissMortgage(base));
    expect(v.loanAmount).toBe(800000);
    expect(v.ltv).toBe(80);
    expect(v.monthlyPayment).toBeCloseTo(3390.83, 2);
    expect(v.meetsSwissRequirements).toBe(true);
    expect(v.warnings).toHaveLength(0);
  });

  it("15% equity (LTV 85%) fails the SBA 20% equity / 80% LTV rule — source: SBA minimum requirements (Bär & Karrer briefing)", () => {
    const v = unwrap(calculateSwissMortgage({ ...base, downPayment: 150000 }));
    expect(v.meetsSwissRequirements).toBe(false);
    expect(v.warnings.length).toBeGreaterThan(0);
  });

  // Affordability: 5% x 800,000 = 40,000 interest + 1% x 1,000,000 = 10,000 maintenance + amortisation of the part above 2/3
  // (800,000 - 666,666.67 = 133,333.33 over 15y = 8,888.89) = 58,888.89/yr -> gross income >= 176,666.67 (x3).
  // v8-bug: required income computed as 5% annuity over loanTerm (25y) / 0.33 = 170,062.56 ; omits the 1% maintenance charge and
  // the 15-year amortisation of the 2nd-rank part. Understates required income by ~6,600 CHF.
  it.fails("required gross income for 800,000 on a 1,000,000 property = CHF 176,666.67 — source: SBA/bank calculatory-cost rule (5% + 1% + amortisation to 2/3 in 15y, 1/3 of income)", () => {
    const v = unwrap(calculateSwissMortgage(base));
    expect(v.affordabilityCheck.requiredGrossIncome).toBeCloseTo(176666.67, 0);
  });
});
