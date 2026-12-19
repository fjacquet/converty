import { describe, expect, it } from "vitest";
import { calculateRentalYield } from "@/lib/converters/realestate/rental-yield";

// Gross yield = rent/price; cap rate = NOI/price; GRM = price/rent; net yield on total acquisition cost
// https://www.investopedia.com/terms/c/capitalizationrate.asp ; https://www.investopedia.com/terms/g/grossrentmultiplier.asp
describe("rental-yield reference", () => {
  const base = {
    purchasePrice: 600000,
    annualRent: 24000,
    annualExpenses: 6000,
    transactionCostsPercent: 5,
    currency: "CHF" as const,
    includeMortgage: false,
    monthlyMortgagePayment: 0,
  };

  it("600,000 price, 24,000 rent: gross yield 4.00%, GRM 25, cap rate 3.00% (NOI 18,000) — source: Investopedia cap rate / GRM", () => {
    const v = calculateRentalYield(base);
    expect(v.grossYield).toBeCloseTo(4, 6);
    expect(v.grm).toBeCloseTo(25, 6);
    expect(v.netOperatingIncome).toBe(18000);
    expect(v.capRate).toBeCloseTo(3, 6);
  });

  it("net yield on price + 5% acquisition costs = 18,000/630,000 = 2.857% — source: Investopedia net rental yield (NOI / total cost)", () => {
    const v = calculateRentalYield(base);
    expect(v.totalInvestment).toBe(630000);
    expect(v.netYield).toBeCloseTo(2.857, 3);
  });

  it("monthly cash flow = rent/12 - expenses/12 - mortgage = 2,000 - 500 - 1,200 = 300 — source: arithmetic (Investopedia cash flow)", () => {
    const v = calculateRentalYield({
      ...base,
      includeMortgage: true,
      monthlyMortgagePayment: 1200,
    });
    expect(v.monthlyCashFlow).toBeCloseTo(300, 6);
    expect(v.annualCashFlow).toBeCloseTo(3600, 6);
  });
});
