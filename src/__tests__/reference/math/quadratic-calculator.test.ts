import { describe, expect, it } from "vitest";
import { val } from "../_helpers";
import { calculateQuadratic } from "@/lib/converters/math/quadratic";

describe("quadratic-calculator reference", () => {
  it("x²-5x+6 → roots 2,3, vertex (2.5,-0.25) — source: https://www.mathsisfun.com/algebra/quadratic-equation.html", () => {
    const r = val(calculateQuadratic({ a: 1, b: -5, c: 6 }));
    expect([r.roots.x1, r.roots.x2].sort()).toEqual([2, 3]);
    expect(r.discriminant).toBe(1);
    expect(r.vertex.x).toBeCloseTo(2.5, 9);
    expect(r.vertex.y).toBeCloseTo(-0.25, 9);
  });
  it("x²+2x+5 → -1 ± 2i — source: https://www.mathsisfun.com/algebra/quadratic-equation-real-complex.html", () => {
    const r = val(calculateQuadratic({ a: 1, b: 2, c: 5 }));
    expect(r.hasRealRoots).toBe(false);
    expect(r.complexRoots?.real).toBeCloseTo(-1, 9);
    expect(Math.abs(r.complexRoots?.imaginary ?? 0)).toBeCloseTo(2, 9);
  });
  it("x²-2x+1 double root 1 — source: https://en.wikipedia.org/wiki/Quadratic_equation#Discriminant", () => {
    const r = val(calculateQuadratic({ a: 1, b: -2, c: 1 }));
    expect(r.discriminantType).toBe("zero");
    expect(r.roots.x1).toBeCloseTo(1, 9);
  });
  // v8-bug: naive (-b±√D)/2a: small root of x²-1e8x+1 returns 7.45e-9, expected 1e-8 (25% error); use stable q-form
  it.fails("catastrophic cancellation: x²-1e8x+1 small root 1e-8 — source: https://en.wikipedia.org/wiki/Loss_of_significance#Instability_of_the_quadratic_equation", () => {
    const r = val(calculateQuadratic({ a: 1, b: -1e8, c: 1 }));
    const small = Math.min(r.roots.x1 ?? NaN, r.roots.x2 ?? NaN);
    expect(small).toBeCloseTo(1e-8, 12);
    expect(Math.abs(small - 1e-8) / 1e-8).toBeLessThan(1e-6);
  });
  it("a=0 is not quadratic — source: definition", () => {
    expect(calculateQuadratic({ a: 0, b: 2, c: 1 }).ok).toBe(false);
  });
});
