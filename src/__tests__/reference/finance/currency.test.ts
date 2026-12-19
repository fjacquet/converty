import { describe, expect, it } from "vitest";
import { convertCurrency } from "@/lib/converters/finance/currency";
import { unwrap } from "../_helpers";

// ECB euro foreign exchange reference rates, 2026-12-18 (EUR base):
// https://data-api.ecb.europa.eu/service/data/EXR/D.USD+CHF+JPY+INR.EUR.SP00.A?startPeriod=2026-12-18&endPeriod=2026-12-18
// USD 1.0704, CHF 0.9293, JPY 172.87, INR 98.813
const ECB = { USD: 1.0704, CHF: 0.9293, JPY: 172.87, INR: 98.813 };

describe("currency reference", () => {
  it("cross rate and inverse are consistent — source: arithmetic (rate*inverse = 1)", () => {
    const v = unwrap(convertCurrency({ amount: 100, fromCurrency: "EUR", toCurrency: "CHF" }));
    expect(v.exchangeRate * v.inverseRate).toBeCloseTo(1, 3);
    expect(
      unwrap(convertCurrency({ amount: 100, fromCurrency: "USD", toCurrency: "USD" }))
        .convertedAmount
    ).toBe(100);
  });

  // v8-bug: hardcoded static rates; EUR->CHF is 0.9565 vs ECB 0.9293 (2.9% off), page claims "live exchange rates".
  it.fails("100 EUR -> CHF within 0.5% of ECB 2026-12-18 reference (92.93) — source: ECB data-api EXR D.CHF.EUR", () => {
    const v = unwrap(convertCurrency({ amount: 100, fromCurrency: "EUR", toCurrency: "CHF" }));
    expect(Math.abs(v.convertedAmount / (100 * ECB.CHF) - 1)).toBeLessThan(0.005);
  });

  // v8-bug: USD->JPY 149.5 vs ECB-implied 172.87/1.0704 = 161.5 (7% off); USD->INR 83.12 vs 92.32 (11% off).
  it.fails("1 USD -> JPY and INR within 1% of ECB-implied cross rates — source: ECB data-api EXR (2026-12-18)", () => {
    const jpy = unwrap(
      convertCurrency({ amount: 1, fromCurrency: "USD", toCurrency: "JPY" })
    ).convertedAmount;
    const inr = unwrap(
      convertCurrency({ amount: 1, fromCurrency: "USD", toCurrency: "INR" })
    ).convertedAmount;
    expect(Math.abs(jpy / (ECB.JPY / ECB.USD) - 1)).toBeLessThan(0.01);
    expect(Math.abs(inr / (ECB.INR / ECB.USD) - 1)).toBeLessThan(0.01);
  });
});
