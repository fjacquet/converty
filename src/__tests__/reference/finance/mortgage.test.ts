import { describe, expect, it } from "vitest";
import { calculateMortgage } from "@/lib/converters/finance/mortgage";
import { unwrap } from "../_helpers";

// PITI per https://www.consumerfinance.gov/owning-a-home/explore-rates/ and Fannie Mae amortization; python recomputation
describe("mortgage reference", () => {
  const base = {
    homePrice: 300000,
    downPayment: 60000,
    downPaymentPercent: 20,
    loanTerm: 30,
    interestRate: 6.5,
    propertyTax: 0,
    homeInsurance: 0,
    pmi: 0,
    hoaFees: 0,
    startDate: "2026-01-15",
  };

  it("240,000 at 6.5% 30y = 1,516.96 principal+interest — source: standard mortgage formula (python), cf. Freddie Mac payment tables", () => {
    const v = unwrap(calculateMortgage(base));
    expect(v.loanAmount).toBe(240000);
    expect(v.monthlyPrincipalInterest).toBe(1516.96);
    expect(v.totalInterest).toBeCloseTo(1516.9632563831 * 360 - 240000, 0);
  });

  it("PITI+HOA: adds tax 3,600/yr, insurance 1,200/yr, HOA 100 -> 2,016.96/month — source: CFPB PITI definition", () => {
    const v = unwrap(
      calculateMortgage({ ...base, propertyTax: 3600, homeInsurance: 1200, hoaFees: 100 })
    );
    expect(v.monthlyPropertyTax).toBe(300);
    expect(v.monthlyInsurance).toBe(100);
    expect(v.totalMonthlyPayment).toBeCloseTo(2016.96, 2);
  });

  it("0% rate: 240,000 / 360 = 666.67 — source: arithmetic", () => {
    const v = unwrap(calculateMortgage({ ...base, interestRate: 0 }));
    expect(v.monthlyPrincipalInterest).toBeCloseTo(666.67, 2);
    expect(v.totalInterest).toBeCloseTo(0, 2);
  });
});
