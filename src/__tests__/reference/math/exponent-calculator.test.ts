import { describe, expect, it } from "vitest";
import { calculateExponent } from "@/lib/converters/math/exponent";
import { val } from "../_helpers";

describe("exponent-calculator reference", () => {
  it("2^10 = 1024 — source: https://oeis.org/A000079", () => {
    expect(val(calculateExponent({ base: 2, exponent: 10 })).result).toBe(1024);
  });
  it("2^-3 = 0.125 — source: negative exponent rule https://www.mathsisfun.com/algebra/negative-exponents.html", () => {
    expect(val(calculateExponent({ base: 2, exponent: -3 })).result).toBeCloseTo(0.125, 12);
  });
  it("10^6 scientific notation 1e6 / 1 × 10^6 — source: https://en.wikipedia.org/wiki/Scientific_notation", () => {
    expect(val(calculateExponent({ base: 10, exponent: 6 })).scientificNotation).toMatch(
      /1(\.0+)?\s*(×|x|e)\s*(10\^?6|6|\+?6)/i
    );
  });
});
