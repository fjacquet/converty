import { describe, expect, it } from "vitest";
import { calculateBond } from "@/lib/converters/finance/bond-calculator";
import { unwrap } from "../_helpers";

// Bond price = sum of discounted coupons + discounted face value
// https://www.investopedia.com/terms/b/bond-valuation.asp ; https://en.wikipedia.org/wiki/Bond_valuation
describe("bond-calculator reference", () => {
  it("1000 face, 6% coupon semi-annual, 5y, market 8% = 918.89 (discount) — source: Wikipedia Bond valuation formula, python", () => {
    const v = unwrap(
      calculateBond({
        faceValue: 1000,
        couponRate: 6,
        yearsToMaturity: 5,
        paymentFrequency: 2,
        marketRate: 8,
      })
    );
    expect(v.bondPrice).toBeCloseTo(918.89, 2);
    expect(v.isPremium).toBe(false);
    expect(v.premiumOrDiscount).toBeCloseTo(81.11, 2);
    expect(v.currentYield).toBeCloseTo(6.5296, 3); // 60 / 918.89
  });

  it("coupon rate = market rate prices at par — source: Investopedia bond valuation (par bond)", () => {
    const v = unwrap(
      calculateBond({
        faceValue: 1000,
        couponRate: 6,
        yearsToMaturity: 5,
        paymentFrequency: 2,
        marketRate: 6,
      })
    );
    expect(v.bondPrice).toBeCloseTo(1000, 6);
  });

  it("1000 face, 5% annual coupon, 10y, market 6% = 926.40 — source: Wikipedia Bond valuation formula, python", () => {
    const v = unwrap(
      calculateBond({
        faceValue: 1000,
        couponRate: 5,
        yearsToMaturity: 10,
        paymentFrequency: 1,
        marketRate: 6,
      })
    );
    expect(v.bondPrice).toBeCloseTo(926.4, 2);
    expect(v.totalCouponPayments).toBeCloseTo(500, 2);
  });
});
