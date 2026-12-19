import { describe, expect, it } from "vitest";
import { calculateVolume } from "@/lib/converters/math/volume";
import { val } from "../_helpers";

describe("volume-calculator reference", () => {
  it("cube side 3 → V 27, SA 54 — source: https://www.mathsisfun.com/geometry/cube.html", () => {
    const r = val(calculateVolume({ shape: "cube", length: 3 }));
    expect(r.volume).toBeCloseTo(27, 9);
    expect(r.surfaceArea).toBeCloseTo(54, 9);
  });
  it("box 2×3×4 → V 24, SA 52 — source: https://www.mathsisfun.com/geometry/cuboid.html", () => {
    const r = val(calculateVolume({ shape: "rectangular", length: 2, width: 3, height: 4 }));
    expect(r.volume).toBeCloseTo(24, 9);
    expect(r.surfaceArea).toBeCloseTo(52, 9);
  });
  it("sphere r=3 → V 113.0973, SA 113.0973 — source: https://www.mathsisfun.com/geometry/sphere.html", () => {
    const r = val(calculateVolume({ shape: "sphere", radius: 3 }));
    expect(r.volume).toBeCloseTo(113.0973, 4);
    expect(r.surfaceArea).toBeCloseTo(113.0973, 4);
  });
  it("cylinder r=2 h=5 → V 62.8319, SA 87.9646 — source: https://www.mathsisfun.com/geometry/cylinder.html", () => {
    const r = val(calculateVolume({ shape: "cylinder", radius: 2, height: 5 }));
    expect(r.volume).toBeCloseTo(62.8319, 4);
    expect(r.surfaceArea).toBeCloseTo(87.9646, 4);
  });
  it("cone r=3 h=4 → V 37.6991, SA π r (r+√(r²+h²)) = 75.3982 — source: https://www.mathsisfun.com/geometry/cone.html", () => {
    const r = val(calculateVolume({ shape: "cone", radius: 3, height: 4 }));
    expect(r.volume).toBeCloseTo(37.6991, 4);
    expect(r.surfaceArea).toBeCloseTo(75.3982, 4);
  });
  it("pyramid base area 36 h=5 → V 60 — source: https://www.mathsisfun.com/geometry/pyramids.html (V=⅓Bh)", () => {
    expect(val(calculateVolume({ shape: "pyramid", baseArea: 36, height: 5 })).volume).toBeCloseTo(
      60,
      9
    );
  });
  it("torus R=3 r=1 → V 59.2176, SA 118.4353 — source: https://en.wikipedia.org/wiki/Torus (V=2π²Rr², A=4π²Rr)", () => {
    const r = val(calculateVolume({ shape: "torus", majorRadius: 3, minorRadius: 1 }));
    expect(r.volume).toBeCloseTo(59.2176, 4);
    expect(r.surfaceArea).toBeCloseTo(118.4353, 4);
  });
  // v8-bug: prism surfaceArea returned as 2×baseArea = 20 (lateral faces omitted; not derivable from base area alone) — shown as "surface area"
  it.fails("prism base area 10 h=4 — SA of a prism needs the perimeter; returning only 2×base is wrong — source: https://www.mathsisfun.com/geometry/prisms.html", () => {
    const r = val(calculateVolume({ shape: "prism", baseArea: 10, height: 4 }));
    expect(r.volume).toBeCloseTo(40, 9);
    // surface area cannot be derived from base area alone; a result of exactly 2·B (lateral area omitted) is not a surface area
    expect(r.surfaceArea).not.toBe(20);
  });
});
