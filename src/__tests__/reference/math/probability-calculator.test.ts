import { describe, expect, it } from "vitest";
import { calculateProbability } from "@/lib/converters/math/probability";
import { val } from "../_helpers";

describe("probability-calculator reference", () => {
  it("binomial n=10 k=3 p=0.5 → 0.1171875 — source: https://en.wikipedia.org/wiki/Binomial_distribution, python comb(10,3)/2^10", () => {
    expect(
      val(calculateProbability({ mode: "binomial", trials: 10, successes: 3, probabilityA: 0.5 }))
        .result
    ).toBeCloseTo(0.1171875, 9);
  });
  it("independent AND 0.5×0.5=0.25 — source: https://www.mathsisfun.com/data/probability-events-independent.html", () => {
    expect(
      val(calculateProbability({ mode: "and", probabilityA: 0.5, probabilityB: 0.5 })).result
    ).toBeCloseTo(0.25, 9);
  });
  it("OR P(A)=.3 P(B)=.4 P(A∩B)=.12 → 0.58 — source: inclusion–exclusion https://en.wikipedia.org/wiki/Inclusion%E2%80%93exclusion_principle", () => {
    expect(
      val(
        calculateProbability({
          mode: "or",
          probabilityA: 0.3,
          probabilityB: 0.4,
          probabilityAandB: 0.12,
        })
      ).result
    ).toBeCloseTo(0.58, 9);
  });
  it("conditional P(A|B)=P(A∩B)/P(B)=0.12/0.4=0.3 — source: https://en.wikipedia.org/wiki/Conditional_probability", () => {
    expect(
      val(
        calculateProbability({
          mode: "conditional",
          probabilityA: 0.3,
          probabilityB: 0.4,
          probabilityAandB: 0.12,
        })
      ).result
    ).toBeCloseTo(0.3, 9);
  });
  it("complement of 0.3 = 0.7, odds for 3:7 — source: https://en.wikipedia.org/wiki/Odds", () => {
    const r = val(calculateProbability({ mode: "complement", probabilityA: 0.3 }));
    expect(r.result).toBeCloseTo(0.7, 9);
  });
  // v8-bug: odds shown as "0.33 to 1" (against "3 to 1"/"1 to 3" expected "1:3"); odds should be reduced integer ratio — misleading display
  it.fails("odds for P=0.25 is 1:3 — source: https://en.wikipedia.org/wiki/Odds", () => {
    const r = val(calculateProbability({ mode: "single", probabilityA: 0.25 }));
    expect(r.odds.for.replace(/\s/g, "")).toBe("1:3");
    expect(r.odds.against.replace(/\s/g, "")).toBe("3:1");
  });
});
