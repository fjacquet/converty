import { describe, expect, it } from "vitest";
import { calculateNumberSequence } from "@/lib/converters/math/number-sequence";
import { val } from "../_helpers";

describe("number-sequence reference", () => {
  it("arithmetic a1=2 d=3 n=10 sum 155, a10=29 — source: https://www.mathsisfun.com/algebra/sequences-sums-arithmetic.html", () => {
    const r = val(
      calculateNumberSequence({
        mode: "arithmetic",
        firstTerm: 2,
        commonDifference: 3,
        numberOfTerms: 10,
        findNthTerm: 10,
      })
    );
    expect(r.sequence[9]).toBe(29);
    expect(r.sum).toBe(155);
    expect(r.nthTerm).toBe(29);
  });
  it("geometric a1=3 r=2 n=8: last 384, sum 765 — source: https://www.mathsisfun.com/algebra/sequences-sums-geometric.html", () => {
    const r = val(
      calculateNumberSequence({ mode: "geometric", firstTerm: 3, commonRatio: 2, numberOfTerms: 8 })
    );
    expect(r.sequence[7]).toBe(384);
    expect(r.sum).toBe(765);
  });
  it("Fibonacci F1..F10 = 1,1,2,3,5,8,13,21,34,55, sum 143 — source: https://oeis.org/A000045 (offset-1 convention), https://oeis.org/A000071 (sum = F12-1)", () => {
    const r = val(calculateNumberSequence({ mode: "fibonacci", numberOfTerms: 10 }));
    expect(r.sequence).toEqual([1, 1, 2, 3, 5, 8, 13, 21, 34, 55]);
    expect(r.sum).toBe(143);
  });
  it("geometric r=0.5 converges to a1/(1-r)=2 for a1=1 — source: https://en.wikipedia.org/wiki/Geometric_series", () => {
    const r = val(
      calculateNumberSequence({
        mode: "geometric",
        firstTerm: 1,
        commonRatio: 0.5,
        numberOfTerms: 10,
      })
    );
    expect(r.isConvergent).toBe(true);
    expect(r.limit).toBeCloseTo(2, 9);
  });
});
