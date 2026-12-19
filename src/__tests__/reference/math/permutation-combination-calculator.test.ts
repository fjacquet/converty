import { describe, expect, it } from "vitest";
import { calculatePermutationCombination } from "@/lib/converters/math/permutation-combination";
import { val } from "../_helpers";

describe("permutation-combination-calculator reference", () => {
  it("P(10,3)=720 — source: https://oeis.org/A007318 family / python math.perm(10,3)", () => {
    expect(val(calculatePermutationCombination({ mode: "permutation", n: 10, r: 3 })).result).toBe(
      720
    );
  });
  it("C(52,5)=2598960 poker hands — source: https://en.wikipedia.org/wiki/Poker_probability", () => {
    expect(val(calculatePermutationCombination({ mode: "combination", n: 52, r: 5 })).result).toBe(
      2598960
    );
  });
  it("permutation with repetition 10^3=1000 — source: https://www.mathsisfun.com/combinatorics/combinations-permutations.html", () => {
    expect(
      val(calculatePermutationCombination({ mode: "permutationRepetition", n: 10, r: 3 })).result
    ).toBe(1000);
  });
  it("combination with repetition C(5+3-1,3)=35 — source: https://www.mathsisfun.com/combinatorics/combinations-permutations.html (ice-cream flavors)", () => {
    expect(
      val(calculatePermutationCombination({ mode: "combinationRepetition", n: 5, r: 3 })).result
    ).toBe(35);
  });
  // v8-bug: C(60,30) returns 118264581564861420 (float64 rounding), exact 118264581564861424; no warning shown
  it.fails("C(60,30)=118264581564861424 exceeds 2^53 → exact value expected as string/BigInt — source: python math.comb(60,30)", () => {
    const r = val(calculatePermutationCombination({ mode: "combination", n: 60, r: 30 }));
    expect(String(r.result)).toBe("118264581564861424");
  });
});
