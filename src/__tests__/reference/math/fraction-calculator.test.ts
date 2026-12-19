import { describe, expect, it } from "vitest";
import { calculateFraction } from "@/lib/converters/math/fraction";
import { val } from "../_helpers";

describe("fraction-calculator reference", () => {
  it("1/2 + 1/3 = 5/6 — source: https://www.mathsisfun.com/fractions_addition.html", () => {
    const r = val(
      calculateFraction({
        mode: "add",
        numerator1: 1,
        denominator1: 2,
        numerator2: 1,
        denominator2: 3,
      })
    );
    expect(r.simplified).toEqual({ numerator: 5, denominator: 6 });
  });
  it("12/18 simplifies to 2/3 — source: https://www.mathsisfun.com/straight-line-graph.html (GCD 6)", () => {
    expect(
      val(calculateFraction({ mode: "simplify", numerator1: 12, denominator1: 18 })).simplified
    ).toEqual({ numerator: 2, denominator: 3 });
  });
  it("2/3 ÷ 4/5 = 5/6 — source: https://www.mathsisfun.com/fractions_multiplication.html (multiply by reciprocal)", () => {
    const r = val(
      calculateFraction({
        mode: "divide",
        numerator1: 2,
        denominator1: 3,
        numerator2: 4,
        denominator2: 5,
      })
    );
    expect(r.simplified).toEqual({ numerator: 5, denominator: 6 });
  });
  it("7/4 = 1 3/4 mixed, 1.75, 175% — source: https://www.mathsisfun.com/improper-fractions.html", () => {
    const r = val(calculateFraction({ mode: "simplify", numerator1: 7, denominator1: 4 }));
    expect(r.mixedNumber).toEqual({ whole: 1, numerator: 3, denominator: 4 });
    expect(r.decimal).toBeCloseTo(1.75, 9);
    expect(r.percentage).toBeCloseTo(175, 9);
  });
  it("0.75 → 3/4 — source: python fractions.Fraction(0.75)", () => {
    expect(
      val(calculateFraction({ mode: "toFraction", numerator1: 1, denominator1: 1, decimal: 0.75 }))
        .simplified
    ).toEqual({ numerator: 3, denominator: 4 });
  });
  // v8-bug: toFraction hardcodes denominator 1e6: 0.3333333333 → 333333/1000000, expected 1/3 (best rational approximation)
  it.fails("0.3333333333 → 1/3 — source: python Fraction(0.3333333333).limit_denominator(1000) = 1/3", () => {
    expect(
      val(
        calculateFraction({
          mode: "toFraction",
          numerator1: 1,
          denominator1: 1,
          decimal: 0.3333333333,
        })
      ).simplified
    ).toEqual({ numerator: 1, denominator: 3 });
  });
});
