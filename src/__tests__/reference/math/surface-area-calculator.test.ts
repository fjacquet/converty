import { describe, expect, it } from "vitest";
import { calculateSurfaceArea } from "@/lib/converters/math/surface-area";
import { val } from "../_helpers";

describe("surface-area-calculator reference", () => {
  it("cube side 3 → 54 — source: https://www.mathsisfun.com/geometry/cube.html (6a²)", () => {
    expect(val(calculateSurfaceArea({ shape: "cube", side: 3 })).totalSurfaceArea).toBeCloseTo(
      54,
      9
    );
  });
  it("rectangular prism 2×3×4 → 52 — source: https://www.mathsisfun.com/geometry/cuboid.html 2(lw+lh+wh)", () => {
    expect(
      val(calculateSurfaceArea({ shape: "rectangularPrism", length: 2, width: 3, height: 4 }))
        .totalSurfaceArea
    ).toBeCloseTo(52, 9);
  });
  it("sphere r=3 → 113.0973 — source: https://www.mathsisfun.com/geometry/sphere.html 4πr²", () => {
    expect(val(calculateSurfaceArea({ shape: "sphere", radius: 3 })).totalSurfaceArea).toBeCloseTo(
      113.0973,
      4
    );
  });
  it("cylinder r=2 h=5 → 87.9646 (lateral 62.8319) — source: https://www.mathsisfun.com/geometry/cylinder.html 2πr(r+h)", () => {
    const r = val(calculateSurfaceArea({ shape: "cylinder", radius: 2, height: 5 }));
    expect(r.totalSurfaceArea).toBeCloseTo(87.9646, 4);
    expect(r.lateralSurfaceArea).toBeCloseTo(62.8319, 4);
  });
  it("cone r=3 slant 5 → 75.3982 — source: https://www.mathsisfun.com/geometry/cone.html πr(r+s)", () => {
    expect(
      val(calculateSurfaceArea({ shape: "cone", radius: 3, slantHeight: 5 })).totalSurfaceArea
    ).toBeCloseTo(75.3982, 4);
  });
  it("square pyramid base 6 slant 5 → 96 — source: https://www.mathsisfun.com/geometry/pyramids.html (b² + 2bs)", () => {
    expect(
      val(calculateSurfaceArea({ shape: "pyramid", baseLength: 6, baseWidth: 6, slantHeight: 5 }))
        .totalSurfaceArea
    ).toBeCloseTo(96, 6);
  });
  it("hemisphere r=3 total (incl. flat base) → 84.8230 = 3πr² — source: https://en.wikipedia.org/wiki/Spherical_cap#Hemisphere", () => {
    expect(
      val(calculateSurfaceArea({ shape: "hemisphere", radius: 3 })).totalSurfaceArea
    ).toBeCloseTo(84.823, 3);
  });
  it("triangular prism 3-4-5 base, length 10 → 2·6 + (3+4+5)·10 = 132 — source: https://www.mathsisfun.com/geometry/prisms.html", () => {
    const r = val(
      calculateSurfaceArea({
        shape: "triangularPrism",
        triangleBase: 3,
        triangleHeight: 4,
        prismLength: 10,
        side1: 3,
        side2: 4,
        side3: 5,
      })
    );
    expect(r.totalSurfaceArea).toBeCloseTo(132, 6);
  });
});
