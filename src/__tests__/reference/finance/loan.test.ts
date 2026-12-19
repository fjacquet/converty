import { describe, expect, it } from "vitest";
import { calculateLoan } from "@/lib/converters/finance/loan";
import { unwrap } from "../_helpers";

// https://en.wikipedia.org/wiki/Amortization_calculator ; numbers recomputed in python
describe("loan reference", () => {
  it("200,000 at 6.5% for 360 months = 1,264.14/month, 255,088.98 interest — source: Wikipedia amortization formula", () => {
    const v = unwrap(
      calculateLoan({
        loanAmount: 200000,
        interestRate: 6.5,
        loanTerm: 360,
        startDate: "2026-01-15",
      })
    );
    expect(v.monthlyPayment).toBe(1264.14);
    expect(v.totalInterest).toBeCloseTo(255088.98, 0);
    expect(v.effectiveRate).toBeCloseTo(6.7, 2);
    expect(v.schedule).toHaveLength(360);
    expect(v.schedule[359].balance).toBeCloseTo(0, 1);
  });

  it("10,000 at 5% for 24 months = 438.71/month, 529.13 interest — source: Wikipedia amortization formula", () => {
    const v = unwrap(
      calculateLoan({ loanAmount: 10000, interestRate: 5, loanTerm: 24, startDate: "2026-01-15" })
    );
    expect(v.monthlyPayment).toBe(438.71);
    expect(v.totalInterest).toBeCloseTo(529.13, 1);
    expect(v.schedule[0].interest).toBeCloseTo(41.67, 2); // 10000 * 5%/12
  });

  // v8-bug: Date.setMonth overflows on day 31: start 2026-01-31 -> first payment date 2026-03-03, expected 2026-02-28 (EDATE semantics).
  it.fails("first payment of a loan starting 31 January falls on 28 February — source: Excel EDATE https://support.microsoft.com/en-us/office/edate-function-3c920eb2-6e66-44e7-a1f5-753ae47ee4f5", () => {
    const v = unwrap(
      calculateLoan({ loanAmount: 10000, interestRate: 5, loanTerm: 12, startDate: "2026-01-31" })
    );
    expect(v.schedule[0].date).toBe("2026-02-28");
  });
});
