import { describe, expect, it } from "vitest";
import { convertCookingUnit } from "@/lib/converters/cooking/cooking-units";
import type { CookingUnit } from "@/lib/converters/cooking/types";
import { val } from "../_helpers";

const FDA = "21 CFR 101.9(b)(5)(viii): 1 cup = 240 mL, 1 tbsp = 15 mL, 1 tsp = 5 mL";
const conv = (amount: number, fromUnit: CookingUnit, toUnit: CookingUnit, ingredientId?: string) =>
  val(convertCookingUnit({ amount, fromUnit, toUnit, ingredientId }));
// density tolerance: 3 % (USDA household measures are rounded to whole grams)
const near = (actual: number, expected: number, tol = 0.03) => Math.abs(actual - expected) / expected <= tol;

describe("cooking-units reference cases", () => {
  it(`volume: 1 cup = 240 ml, 1 tbsp = 15 ml = 3 tsp, 1 tsp = 5 ml — source: ${FDA}`, () => {
    expect(conv(1, "cup", "ml").convertedAmount).toBeCloseTo(240, 6);
    expect(conv(1, "tbsp", "ml").convertedAmount).toBeCloseTo(15, 6);
    expect(conv(1, "tbsp", "tsp").convertedAmount).toBeCloseTo(3, 6);
    expect(conv(1, "cup", "tbsp").convertedAmount).toBeCloseTo(16, 6);
  });

  it("weight and fl oz: 1 lb = 453.592 g, 1 oz = 28.3495 g, 1 US fl oz = 29.5735 ml — source: NIST SP 811 / NIST Handbook 44 App. C", () => {
    expect(conv(1, "lb", "g").convertedAmount).toBeCloseTo(453.59237, 2);
    expect(conv(1, "oz", "g").convertedAmount).toBeCloseTo(28.349523, 3);
    expect(conv(1, "fl-oz", "ml").convertedAmount).toBeCloseTo(29.5735296, 3);
    expect(conv(2.2, "lb", "kg").convertedAmount).toBeCloseTo(0.9979, 3);
  });

  it("fractional display for kitchen units: 180 ml -> 3/4 cup, 600 ml -> 2 1/2 cup, 80 ml -> 1/3 cup — source: nearest-1/8 culinary convention (arithmetic)", () => {
    expect(conv(180, "ml", "cup").convertedAmountFractional).toBe("3/4");
    expect(conv(600, "ml", "cup").convertedAmountFractional).toBe("2 1/2");
    expect(conv(80, "ml", "cup").convertedAmountFractional).toBe("1/3");
  });

  // v8-bug: fraction display is applied to metric units and anything < 1/16 is forced to "1/8":
  // 1 ml -> L shows "1/8" (true value 0.001 L).
  it.fails("1 ml in litres is not displayed as 1/8 — source: 1 L = 1000 ml (SI)", () => {
    const r = conv(1, "ml", "l");
    expect(r.convertedAmount).toBeCloseTo(0.001, 8);
    expect(r.convertedAmountFractional).not.toBe("1/8");
  });

  it("flour/sugar/butter/oil/honey/salt, 1 cup (240 ml) in grams within 3 % of USDA household measures (per 236.588 ml cup) — source: USDA FoodData Central SR Legacy (125/200/227/216/339/292 g)", () => {
    const k = 240 / 236.588;
    expect(near(conv(1, "cup", "g", "flour-all-purpose").convertedAmount, 125 * k)).toBe(true);
    expect(near(conv(1, "cup", "g", "sugar-white").convertedAmount, 200 * k)).toBe(true);
    expect(near(conv(1, "cup", "g", "butter").convertedAmount, 227 * k)).toBe(true);
    expect(near(conv(1, "cup", "g", "oil-olive").convertedAmount, 216 * k)).toBe(true);
    expect(near(conv(1, "cup", "g", "honey").convertedAmount, 339 * k)).toBe(true);
    expect(near(conv(1, "cup", "g", "salt-table").convertedAmount, 292 * k)).toBe(true);
  });

  // v8-bug: cocoa powder density 0.42 g/ml -> 100.8 g per cup; USDA: 86 g per cup (87.2 g at 240 ml).
  it.fails("cocoa powder 1 cup ~ 87 g — source: USDA FoodData Central 169593 (cocoa, dry powder, unsweetened: 1 cup = 86 g)", () => {
    expect(near(conv(1, "cup", "g", "cocoa-powder").convertedAmount, 86 * 240 / 236.588)).toBe(true);
  });
  // v8-bug: lard 0.92 g/ml -> 220.8 g per cup; USDA household measure 205 g per cup (208 g at 240 ml).
  it.fails("lard 1 cup ~ 208 g — source: USDA FoodData Central (lard: 1 cup = 205 g)", () => {
    expect(near(conv(1, "cup", "g", "lard").convertedAmount, 205 * 240 / 236.588)).toBe(true);
  });
  // v8-bug: shortening 0.91 g/ml -> 218.4 g per cup; USDA 205 g per cup.
  it.fails("vegetable shortening 1 cup ~ 208 g — source: USDA FoodData Central (shortening household: 1 cup = 205 g)", () => {
    expect(near(conv(1, "cup", "g", "shortening").convertedAmount, 205 * 240 / 236.588)).toBe(true);
  });
  // v8-bug: rolled oats 0.38 g/ml -> 91.2 g per cup; USDA 81 g per cup (82.2 g at 240 ml).
  it.fails("rolled oats 1 cup ~ 82 g — source: USDA FoodData Central (oats: 1 cup = 81 g)", () => {
    expect(near(conv(1, "cup", "g", "oats-rolled").convertedAmount, 81 * 240 / 236.588)).toBe(true);
  });
});
