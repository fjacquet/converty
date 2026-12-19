import { describe, expect, it } from "vitest";
import { calculateFactor } from "@/lib/converters/math/factor";
import { val } from "../_helpers";

describe("factor-calculator reference", () => {
  it("factors of 36 — source: https://oeis.org/A018253 (divisors of 36)", () => {
    const r = val(calculateFactor({ mode: "factors", number: 36 }));
    expect(r.factors).toEqual([1, 2, 3, 4, 6, 9, 12, 18, 36]);
    expect(r.factorCount).toBe(9);
    expect(r.factorSum).toBe(91);
  });
  it("28 is perfect, 12 abundant, 8 deficient — source: https://en.wikipedia.org/wiki/Perfect_number, https://oeis.org/A005101", () => {
    expect(val(calculateFactor({ mode: "factors", number: 28 })).isPerfect).toBe(true);
    expect(val(calculateFactor({ mode: "factors", number: 12 })).isAbundant).toBe(true);
    expect(val(calculateFactor({ mode: "factors", number: 8 })).isDeficient).toBe(true);
  });
  it("common factors of 12 and 18 → [1,2,3,6], GCF 6 — source: https://www.mathsisfun.com/greatest-common-factor.html", () => {
    const r = val(calculateFactor({ mode: "commonFactors", number: 12, number2: 18 }));
    expect(r.commonFactors).toEqual([1, 2, 3, 6]);
    expect(r.greatestCommonFactor).toBe(6);
  });
  it("prime factorization of 360 = 2^3 × 3^2 × 5 — source: https://oeis.org/A027746", () => {
    expect(
      val(calculateFactor({ mode: "factors", number: 360 }))
        .primeFactors.slice()
        .sort((a, b) => a - b)
    ).toEqual([2, 2, 2, 3, 3, 5]);
  });
});
