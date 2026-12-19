import { describe, expect, it } from "vitest";
import {
  aprToMoneyFactor,
  calculateVehicleLease,
  calculateVehicleLoan,
  moneyFactorToAPR,
  SWISS_VAT_RATE,
} from "@/lib/converters/automotive/vehicle-financing";
import { val } from "../_helpers";

const loan = (o: Partial<Parameters<typeof calculateVehicleLoan>[0]>) =>
  val(
    calculateVehicleLoan({
      vehiclePrice: 30000,
      downPayment: 0,
      tradeInValue: 0,
      annualInterestRate: 5,
      loanTermMonths: 60,
      salesTaxRate: 0,
      currency: "CHF",
      includeVAT: false,
      ...o,
    })
  );
const AMORT = "standard annuity formula PMT = P r/(1-(1+r)^-n) (Excel PMT; python3)";

describe("vehicle-financing reference cases", () => {
  it(`30,000 at 5% APR over 60 months: payment 566.14, total interest 3,968.22 — source: ${AMORT}`, () => {
    const r = loan({});
    expect(r.monthlyPayment).toBeCloseTo(566.137, 2);
    expect(r.totalInterest).toBeCloseTo(3968.22, 1);
    expect(r.amortization).toHaveLength(60);
    expect(r.amortization[59].balance).toBeCloseTo(0, 4);
    expect(r.amortization[0].interest).toBeCloseTo(125, 6);
  });

  it(`40,000 + 8.1% VAT - 10,000 down = 33,240 financed at 3.9% for 72 months: payment 518.53 — source: ${AMORT}`, () => {
    const r = loan({
      vehiclePrice: 40000,
      downPayment: 10000,
      annualInterestRate: 3.9,
      loanTermMonths: 72,
      salesTaxRate: 8.1,
      includeVAT: true,
    });
    expect(r.salesTax).toBeCloseTo(3240, 6);
    expect(r.loanAmount).toBeCloseTo(33240, 6);
    expect(r.monthlyPayment).toBeCloseTo(518.533, 2);
  });

  it("0% loan: 24,000 over 48 months = 500.00 per month — source: principal / n", () => {
    expect(
      loan({ vehiclePrice: 24000, annualInterestRate: 0, loanTermMonths: 48 }).monthlyPayment
    ).toBeCloseTo(500, 8);
  });

  it("lease 30,000, 60% residual, 36 months, money factor 0.00125: depreciation 333.33 + rent charge 60.00 = 393.33; APR eq. 3.0% — source: Edmunds lease formula: (cap cost - residual)/term + (cap cost + residual) x MF; APR = MF x 2400", () => {
    const r = val(
      calculateVehicleLease({
        vehiclePrice: 30000,
        downPayment: 0,
        tradeInValue: 0,
        leaseTermMonths: 36,
        residualPercent: 60,
        moneyFactor: 0.00125,
        annualKmLimit: 15000,
        excessKmCharge: 0.15,
        salesTaxRate: 0,
        currency: "CHF",
        includeVAT: false,
      })
    );
    expect(r.depreciation).toBeCloseTo(333.333, 2);
    expect(r.financeCharge).toBeCloseTo(60, 6);
    expect(r.monthlyPayment).toBeCloseTo(393.333, 2);
    expect(r.equivalentAPR).toBeCloseTo(3, 8);
    expect(r.totalKmLimit).toBe(45000);
    expect(moneyFactorToAPR(0.00125)).toBeCloseTo(3, 8);
    expect(aprToMoneyFactor(3)).toBeCloseTo(0.00125, 10);
  });

  // v8-bug: SWISS_VAT_RATE is 7.7; the Swiss standard VAT rate has been 8.1% since 1 January 2024.
  it.fails("Swiss VAT standard rate is 8.1% — source: ESTV, https://www.estv.admin.ch/en/vat-rates-switzerland", () => {
    expect(SWISS_VAT_RATE).toBe(8.1);
  });
});
