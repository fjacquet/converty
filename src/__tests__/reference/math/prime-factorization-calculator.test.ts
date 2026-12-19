import { describe, expect, it } from "vitest";
import { calculatePrimeFactorization } from "@/lib/converters/math/prime-factorization";
import { val } from "../_helpers";

describe("prime-factorization-calculator reference", () => {
  it("360 = 2^3 × 3^2 × 5 — source: https://oeis.org/A027746, 24 divisors σ=1170 https://oeis.org/A000005 / A000203", () => {
    const r = val(calculatePrimeFactorization({ number: 360 }));
    expect(r.factors).toEqual([
      { prime: 2, power: 3 },
      { prime: 3, power: 2 },
      { prime: 5, power: 1 },
    ]);
    expect(r.divisorCount).toBe(24);
    expect(r.divisorSum).toBe(1170);
  });
  it("97 is prime — source: https://oeis.org/A000040", () => {
    expect(val(calculatePrimeFactorization({ number: 97 })).isPrime).toBe(true);
  });
  it("1001 = 7 × 11 × 13 — source: https://en.wikipedia.org/wiki/1001_(number)", () => {
    expect(val(calculatePrimeFactorization({ number: 1001 })).factors.map((f) => f.prime)).toEqual([
      7, 11, 13,
    ]);
  });
  it("semiprime 997210243 = 9973 × 99991 — source: python 99991*9973 (both primes, https://oeis.org/A000040)", () => {
    expect(
      val(calculatePrimeFactorization({ number: 997210243 })).factors.map((f) => f.prime)
    ).toEqual([9973, 99991]);
  });
});
