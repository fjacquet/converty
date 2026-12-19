import { describe, expect, it } from "vitest";
import { calculatePythagorean } from "@/lib/converters/math/pythagorean";
import { val } from "../_helpers";

describe("pythagorean-calculator reference", () => {
  it("3,4 → hypotenuse 5, area 6, angles 36.87/53.13 — source: https://www.mathsisfun.com/pythagoras.html", () => {
    const r = val(calculatePythagorean({ mode: "findHypotenuse", sideA: 3, sideB: 4 }));
    expect(r.hypotenuse).toBeCloseTo(5, 9);
    expect(r.area).toBeCloseTo(6, 9);
    expect(r.perimeter).toBeCloseTo(12, 9);
    expect(r.angles.A).toBeCloseTo(36.8699, 3);
    expect(r.angles.B).toBeCloseTo(53.1301, 3);
    expect(r.isPythagoreanTriple).toBe(true);
  });
  it("leg: a=5 c=13 → b=12 — source: https://en.wikipedia.org/wiki/Pythagorean_triple", () => {
    expect(
      val(calculatePythagorean({ mode: "findLeg", sideA: 5, hypotenuse: 13 })).sideB
    ).toBeCloseTo(12, 9);
  });
  it("a=1 b=1 → √2=1.41421356 — source: https://oeis.org/A002193", () => {
    expect(
      val(calculatePythagorean({ mode: "findHypotenuse", sideA: 1, sideB: 1 })).hypotenuse
    ).toBeCloseTo(1.41421356, 7);
  });
  it("leg with hypotenuse ≤ leg is invalid — source: hypotenuse is longest side", () => {
    expect(calculatePythagorean({ mode: "findLeg", sideA: 13, hypotenuse: 5 }).ok).toBe(false);
  });
});
