import { describe, expect, it } from "vitest";
import { calculateBreakEven } from "@/lib/converters/finance/break-even";
import { unwrap } from "../_helpers";

// Break-even units = fixed costs / (price - variable cost)
// https://www.investopedia.com/terms/b/breakevenanalysis.asp
describe("break-even reference", () => {
  it("FC 10,000, price 50, VC 30 -> 500 units, revenue 25,000, CM ratio 40% — source: Investopedia break-even analysis", () => {
    const v = unwrap(
      calculateBreakEven({ fixedCosts: 10000, variableCostPerUnit: 30, pricePerUnit: 50 })
    );
    expect(v.breakEvenUnits).toBe(500);
    expect(v.breakEvenRevenue).toBe(25000);
    expect(v.contributionMargin).toBe(20);
    expect(v.contributionMarginRatio).toBe(40);
  });

  it("profit at break-even point is zero and at 2x is FC — source: CVP identity (profit = units*CM - FC)", () => {
    const v = unwrap(
      calculateBreakEven({ fixedCosts: 10000, variableCostPerUnit: 30, pricePerUnit: 50 })
    );
    const at1 = v.profitAtUnits?.find((p) => p.units === 500);
    const at2 = v.profitAtUnits?.find((p) => p.units === 1000);
    expect(at1?.profit).toBe(0);
    expect(at2?.profit).toBe(10000);
  });

  it("FC 1,000, price 10, VC 7 -> 333.33 units, revenue 3,333.33 — source: CFI break-even formula (FC / CM)", () => {
    const v = unwrap(
      calculateBreakEven({ fixedCosts: 1000, variableCostPerUnit: 7, pricePerUnit: 10 })
    );
    expect(v.breakEvenUnits).toBeCloseTo(333.33, 2);
    expect(v.breakEvenRevenue).toBeCloseTo(3333.33, 2);
  });
});
