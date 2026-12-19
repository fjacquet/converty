import { describe, expect, it } from "vitest";
import { calculateRatio } from "@/lib/converters/math/ratio";
import { val } from "../_helpers";

describe("ratio-calculator reference", () => {
  it("12:8 simplifies to 3:2 — source: https://www.mathsisfun.com/numbers/ratio.html", () => {
    expect(val(calculateRatio({ mode: "simplify", a: 12, b: 8 })).simplified).toEqual({
      a: 3,
      b: 2,
    });
  });
  it("3:4 = x:20 → x = 15 — source: https://www.mathsisfun.com/algebra/proportions.html (cross-multiplication); here missing = ? in a:b = c:?", () => {
    // a:b = c:? → ? = b·c/a ; use 3:4 = 15:? → 20
    expect(val(calculateRatio({ mode: "findMissing", a: 3, b: 4, c: 15 })).missing).toBeCloseTo(
      20,
      9
    );
  });
  it("3:4 = ?:20 → 15 — source: cross-multiplication", () => {
    expect(val(calculateRatio({ mode: "findMissing", a: 3, b: 4, d: 20 })).missing).toBeCloseTo(
      15,
      9
    );
  });
  it("scale 2:3 by 4 → 8:12 — source: https://www.mathsisfun.com/numbers/ratio.html", () => {
    expect(val(calculateRatio({ mode: "scale", a: 2, b: 3, scaleFactor: 4 })).scaled).toEqual({
      a: 8,
      b: 12,
    });
  });
  it("compare 1:2 and 2:4 are equal — source: equivalent ratios", () => {
    expect(val(calculateRatio({ mode: "compare", a: 1, b: 2, c: 2, d: 4 })).comparison).toMatch(
      /equal|equivalent|same/i
    );
  });
  // v8-bug: 0.5:1.5 returned unsimplified {0.5,1.5}; expected 1:3 (GCD only handles integers)
  it.fails("decimal-valued ratio 0.5:1.5 simplifies to 1:3 — source: scale by 2 then GCD", () => {
    expect(val(calculateRatio({ mode: "simplify", a: 0.5, b: 1.5 })).simplified).toEqual({
      a: 1,
      b: 3,
    });
  });
});
