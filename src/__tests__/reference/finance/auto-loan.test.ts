import { describe, expect, it } from "vitest";
import { calculateAutoLoan } from "@/lib/converters/finance/auto-loan";
import { unwrap } from "../_helpers";

// Level-payment loan: PMT = P*i/(1-(1+i)^-n)  https://en.wikipedia.org/wiki/Amortization_calculator
describe("auto-loan reference", () => {
  it("25,000 financed at 6% for 60 months = 483.32/month, 3,999.20 interest — source: standard amortization formula (python)", () => {
    const v = unwrap(
      calculateAutoLoan({
        vehiclePrice: 30000,
        downPayment: 5000,
        tradeInValue: 0,
        annualInterestRate: 6,
        loanTermMonths: 60,
        salesTaxRate: 0,
      })
    );
    expect(v.loanAmount).toBe(25000);
    expect(v.monthlyPayment).toBeCloseTo(483.32, 2);
    expect(v.totalInterest).toBeCloseTo(3999.2, 1);
  });

  it("0% APR 18,000 over 36 months = 500/month — source: arithmetic (P/n)", () => {
    const v = unwrap(
      calculateAutoLoan({
        vehiclePrice: 18000,
        downPayment: 0,
        tradeInValue: 0,
        annualInterestRate: 0,
        loanTermMonths: 36,
        salesTaxRate: 0,
      })
    );
    expect(v.monthlyPayment).toBeCloseTo(500, 2);
    expect(v.totalInterest).toBeCloseTo(0, 2);
  });

  // Most US states tax the price net of trade-in. Source: https://www.nerdwallet.com/article/loans/auto-loans/trade-in-sales-tax-credit
  // v8-bug: sales tax is computed on the full vehicle price: price 30,000, trade-in 10,000, 8% -> expected 1,600 (taxable base 20,000), actual 2,400.
  it.fails("sales tax applies to price minus trade-in (states with trade-in credit) — source: NerdWallet trade-in sales tax credit", () => {
    const v = unwrap(
      calculateAutoLoan({
        vehiclePrice: 30000,
        downPayment: 0,
        tradeInValue: 10000,
        annualInterestRate: 6,
        loanTermMonths: 60,
        salesTaxRate: 8,
      })
    );
    expect(v.salesTax).toBeCloseTo(1600, 2);
  });
});
