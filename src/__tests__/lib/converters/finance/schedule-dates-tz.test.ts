import { afterAll, describe, expect, it } from "vitest";
import { calculateLoan } from "@/lib/converters/finance/loan";
import { calculateMortgage } from "@/lib/converters/finance/mortgage";
import { calculateSwissMortgage } from "@/lib/converters/realestate/mortgage-swiss";

const ZONES = ["UTC", "Europe/Zurich", "America/New_York", "Pacific/Kiritimati"];
const STARTS = ["2024-01-31", "2024-01-01"];

const loanDates = (startDate: string) => {
  const r = calculateLoan({ loanAmount: 12000, interestRate: 5, loanTerm: 14, startDate });
  if (!r.ok) throw new Error("loan");
  return {
    dates: r.value.schedule.map((e) => e.date),
    payoff: r.value.payoffDate,
    years: r.value.yearlyTotals.map((y) => y.year),
  };
};

const mortgageDates = (startDate: string) => {
  const r = calculateMortgage({
    homePrice: 400000,
    downPayment: 80000,
    downPaymentPercent: 20,
    loanTerm: 2,
    interestRate: 6.5,
    propertyTax: 4800,
    homeInsurance: 1200,
    pmi: 0,
    hoaFees: 0,
    startDate,
  });
  if (!r.ok) throw new Error("mortgage");
  return {
    years: r.value.amortizationSchedule.map((e) => e.year),
    payoff: r.value.payoffDate,
    yearly: r.value.yearlyBreakdown.map((y) => y.year),
  };
};

const swissDates = (startDate: string) => {
  const r = calculateSwissMortgage({
    propertyPrice: 800000,
    downPayment: 160000,
    downPaymentPercent: 20,
    includeAmortization: true,
    loanTerm: 25,
    interestRate: 1.75,
    currency: "CHF",
    startDate,
  });
  if (!r.ok) throw new Error("swiss");
  return {
    years: r.value.amortizationSchedule.map((e) => e.year),
    payoff: r.value.payoffDate,
    yearly: r.value.yearlyBreakdown.map((y) => y.year),
  };
};

describe("loan and mortgage schedule dates do not depend on the time zone", () => {
  const original = process.env.TZ;
  afterAll(() => {
    if (original === undefined) delete process.env.TZ;
    else process.env.TZ = original;
  });

  it("loan from 2024-01-31 keeps the UTC month-end behaviour", () => {
    process.env.TZ = "UTC";
    const d = loanDates("2024-01-31");
    expect(d.dates.slice(0, 4)).toEqual(["2024-03-02", "2024-03-31", "2024-05-01", "2024-05-31"]);
    expect(d.payoff).toBe("2025-03-31");
  });

  it.each(STARTS)("loan from %s is the same in every zone", (start) => {
    process.env.TZ = "UTC";
    const expected = loanDates(start);
    for (const tz of ZONES) {
      process.env.TZ = tz;
      expect(loanDates(start), tz).toEqual(expected);
    }
  });

  it.each(STARTS)("mortgage from %s is the same in every zone", (start) => {
    process.env.TZ = "UTC";
    const expected = mortgageDates(start);
    for (const tz of ZONES) {
      process.env.TZ = tz;
      expect(mortgageDates(start), tz).toEqual(expected);
    }
  });

  it("swiss mortgage pays off 300 months after 2024-03-01 in every zone", () => {
    for (const tz of ZONES) {
      process.env.TZ = tz;
      expect(swissDates("2024-03-01").payoff, tz).toBe("2049-03-01");
    }
  });

  it.each(STARTS)("swiss mortgage from %s is the same in every zone", (start) => {
    process.env.TZ = "UTC";
    const expected = swissDates(start);
    for (const tz of ZONES) {
      process.env.TZ = tz;
      expect(swissDates(start), tz).toEqual(expected);
    }
  });
});
