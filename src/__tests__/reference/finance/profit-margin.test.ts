import { describe, expect, it } from "vitest";
import { calculateProfitMargin } from "@/lib/converters/finance/profit-margin";
import { unwrap } from "../_helpers";

// https://www.investopedia.com/terms/g/grossmargin.asp ; https://www.investopedia.com/ask/answers/05/markupandmargin.asp
describe("profit-margin reference", () => {
  it("revenue 100,000, COGS 60,000: gross profit 40,000, margin 40%, markup 66.67% — source: Investopedia margin vs markup", () => {
    const v = unwrap(calculateProfitMargin({ revenue: 100000, costOfGoodsSold: 60000 }));
    expect(v.grossProfit).toBe(40000);
    expect(v.grossMargin).toBe(40);
    expect(v.markup).toBeCloseTo(66.67, 2);
  });

  it("revenue 1,000,000, COGS 600,000, opex 250,000, taxes 30,000: operating 15%, net 12% — source: Investopedia profit margin definitions", () => {
    const v = unwrap(
      calculateProfitMargin({
        revenue: 1000000,
        costOfGoodsSold: 600000,
        operatingExpenses: 250000,
        taxes: 30000,
      })
    );
    expect(v.operatingProfit).toBe(150000);
    expect(v.operatingMargin).toBe(15);
    expect(v.netProfit).toBe(120000);
    expect(v.netMargin).toBe(12);
  });

  it("cost 80 sold at 100: margin 20%, markup 25% — source: Investopedia markup vs margin", () => {
    const v = unwrap(calculateProfitMargin({ revenue: 100, costOfGoodsSold: 80 }));
    expect(v.grossMargin).toBe(20);
    expect(v.markup).toBe(25);
  });
});
