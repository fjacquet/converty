import { describe, expect, it } from "vitest";
import { calculateRounding } from "@/lib/converters/math/rounding";
import { val } from "../_helpers";

describe("rounding-calculator reference", () => {
  it("3.14159 to 2 dp = 3.14 — source: https://www.mathsisfun.com/numbers/rounding-methods.html", () => {
    expect(
      val(calculateRounding({ mode: "round", number: 3.14159, decimalPlaces: 2 })).rounded
    ).toBeCloseTo(3.14, 9);
  });
  it("2.5 rounds to 3 (half away from zero) — source: https://en.wikipedia.org/wiki/Rounding#Rounding_half_away_from_zero", () => {
    expect(val(calculateRounding({ mode: "round", number: 2.5, decimalPlaces: 0 })).rounded).toBe(
      3
    );
  });
  // v8-bug: mode "round" uses Math.round: -2.5 → -2; school/half-away-from-zero convention gives -3 (convention mismatch, arguably misleading)
  it.fails("-2.5 rounds to -3 (half away from zero, the common school convention) — source: https://en.wikipedia.org/wiki/Rounding#Rounding_half_away_from_zero (JS Math.round gives -2)", () => {
    expect(val(calculateRounding({ mode: "round", number: -2.5, decimalPlaces: 0 })).rounded).toBe(
      -3
    );
  });
  // v8-bug: 1.005 to 2 dp → 1 (float repr 1.00499999…); decimal half-up expects 1.01 — user typed a decimal, not a binary float
  it.fails("1.005 to 2 dp = 1.01 (decimal half-up) — source: https://en.wikipedia.org/wiki/Rounding#Rounding_to_the_nearest_integer; JS float repr gives 1.00", () => {
    expect(
      val(calculateRounding({ mode: "round", number: 1.005, decimalPlaces: 2 })).rounded
    ).toBeCloseTo(1.01, 9);
  });
  it("ceil(-1.5) = -1, floor(-1.5) = -2, truncate(-1.5) = -1 — source: https://en.wikipedia.org/wiki/Floor_and_ceiling_functions", () => {
    expect(val(calculateRounding({ mode: "ceil", number: -1.5, decimalPlaces: 0 })).rounded).toBe(
      -1
    );
    expect(val(calculateRounding({ mode: "floor", number: -1.5, decimalPlaces: 0 })).rounded).toBe(
      -2
    );
    expect(
      val(calculateRounding({ mode: "truncate", number: -1.5, decimalPlaces: 0 })).rounded
    ).toBe(-1);
  });
  it("123456 to 3 significant figures = 123000 — source: https://www.mathsisfun.com/numbers/significant-digits.html", () => {
    expect(
      val(calculateRounding({ mode: "toSignificant", number: 123456, significantFigures: 3 }))
        .rounded
    ).toBe(123000);
  });
  it("0.00123456 to 3 s.f. = 0.00123 — source: https://en.wikipedia.org/wiki/Significant_figures#Rounding_to_significant_figures", () => {
    expect(
      val(calculateRounding({ mode: "toSignificant", number: 0.00123456, significantFigures: 3 }))
        .rounded
    ).toBeCloseTo(0.00123, 9);
  });
  it("round to -2 dp: 1234 → 1200 — source: https://en.wikipedia.org/wiki/Rounding", () => {
    expect(val(calculateRounding({ mode: "round", number: 1234, decimalPlaces: -2 })).rounded).toBe(
      1200
    );
  });
});
