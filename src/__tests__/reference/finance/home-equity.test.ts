import { describe, expect, it } from "vitest";
import { calculateHomeEquity } from "@/lib/converters/finance/home-equity";
import { unwrap } from "../_helpers";

// CLTV = (mortgage + new loan)/value; max borrowable = 85% x value - mortgage
// https://www.investopedia.com/terms/c/combinedloantovalue.asp ; https://www.bankrate.com/home-equity/how-to-calculate-home-equity/
describe("home-equity reference", () => {
  const base = {
    homeValue: 400000,
    mortgageBalance: 200000,
    loanAmount: 50000,
    annualInterestRate: 8,
    loanTermYears: 10,
  };

  it("LTV 50%, CLTV 62.5%, available equity at 85% CLTV = 140,000 — source: Investopedia CLTV / Bankrate", () => {
    const v = unwrap(calculateHomeEquity({ ...base, isHELOC: false }));
    expect(v.loanToValue).toBeCloseTo(50, 6);
    expect(v.combinedLTV).toBeCloseTo(62.5, 6);
    expect(v.availableEquity).toBeCloseTo(140000, 2);
  });

  it("50,000 home equity loan, 8%, 10y fixed = 606.64/month, 22,796.56 interest — source: amortization formula, python", () => {
    const v = unwrap(calculateHomeEquity({ ...base, isHELOC: false }));
    expect(v.monthlyPayment).toBeCloseTo(606.64, 2);
    expect(v.totalInterest).toBeCloseTo(22796.56, 1);
  });

  it("HELOC interest-only draw payment = 50,000 x 8%/12 = 333.33 — source: Bankrate HELOC payment calculation", () => {
    const v = unwrap(calculateHomeEquity({ ...base, isHELOC: true }));
    expect(v.interestOnlyPayment).toBeCloseTo(333.33, 2);
  });
});
