import { describe, expect, it } from "vitest";
import { calculateDiscount } from "@/lib/converters/finance/discount";
import { unwrap } from "../_helpers";

// Percent arithmetic: https://www.bbc.co.uk/bitesize/guides/zq9wmsg/revision/1 (percentage change/discounts)
describe("discount reference", () => {
  it("80 with 25% off = 60, saving 20 — source: BBC Bitesize percentages", () => {
    const v = unwrap(calculateDiscount({ originalPrice: 80, discountPercent: 25 }));
    expect(v.finalPrice).toBe(60);
    expect(v.discountAmount).toBe(20);
  });

  it("120 reduced to 90 is 25% off — source: BBC Bitesize percentages", () => {
    const v = unwrap(calculateDiscount({ originalPrice: 120, finalPrice: 90 }));
    expect(v.discountPercent).toBe(25);
    expect(v.discountAmount).toBe(30);
  });

  it("49.90 minus 15 amount = 34.90, 30.06% — source: arithmetic (15/49.90)", () => {
    const v = unwrap(calculateDiscount({ originalPrice: 49.9, discountAmount: 15 }));
    expect(v.finalPrice).toBe(34.9);
    expect(v.discountPercent).toBeCloseTo(30.06, 2);
  });
});
