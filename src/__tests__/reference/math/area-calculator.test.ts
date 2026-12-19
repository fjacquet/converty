import { describe, expect, it } from "vitest";
import { calculateArea } from "@/lib/converters/math/area";
import { val } from "../_helpers";

describe("area-calculator reference", () => {
  it("circle r=5 area and circumference — source: A=πr², C=2πr (NIST DLMF/any geometry text), python math.pi", () => {
    const r = val(calculateArea({ shape: "circle", radius: 5 }));
    expect(r.area).toBeCloseTo(78.5398, 4);
    expect(r.perimeter).toBeCloseTo(31.4159, 4);
  });
  it("trapezoid bases 3,5 h=4 → 16 — source: https://www.mathsisfun.com/geometry/trapezoid.html (A=(a+b)/2·h)", () => {
    expect(
      val(calculateArea({ shape: "trapezoid", base1: 3, base2: 5, height: 4 })).area
    ).toBeCloseTo(16, 6);
  });
  it("ellipse a=5 b=3 perimeter 25.5270 — source: numerical integration of arc length (python, 200k midpoint steps); Ramanujan II", () => {
    const r = val(calculateArea({ shape: "ellipse", radiusA: 5, radiusB: 3 }));
    expect(r.area).toBeCloseTo(47.1239, 4);
    expect(r.perimeter).toBeCloseTo(25.527, 3);
  });
  it("sector r=6 θ=60° area 18.8496 arc 6.2832 — source: https://www.mathsisfun.com/geometry/circle-sector-segment.html", () => {
    const r = val(calculateArea({ shape: "sector", radius: 6, angle: 60 }));
    expect(r.area).toBeCloseTo(18.8496, 4);
    expect(r.perimeter).toBeCloseTo(6.2832 + 12, 3);
  });
  it("rhombus d1=6 d2=8 → area 24, perimeter 20 — source: https://www.mathsisfun.com/geometry/rhombus.html", () => {
    const r = val(calculateArea({ shape: "rhombus", diagonal1: 6, diagonal2: 8 }));
    expect(r.area).toBeCloseTo(24, 6);
    expect(r.perimeter).toBeCloseTo(20, 6);
  });
});
