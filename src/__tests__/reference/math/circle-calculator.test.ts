import { describe, expect, it } from "vitest";
import { calculateCircle } from "@/lib/converters/math/circle";
import { val } from "../_helpers";

describe("circle-calculator reference", () => {
  it("r=5 → d 10, C 31.4159, A 78.5398 — source: https://www.mathsisfun.com/geometry/circle.html", () => {
    const r = val(calculateCircle({ mode: "radius", value: 5 }));
    expect(r.diameter).toBeCloseTo(10, 9);
    expect(r.circumference).toBeCloseTo(31.4159, 4);
    expect(r.area).toBeCloseTo(78.5398, 4);
  });
  it("from area 100 → r 5.6419 — source: r=√(A/π), python", () => {
    expect(val(calculateCircle({ mode: "area", value: 100 })).radius).toBeCloseTo(5.6419, 4);
  });
  it("from circumference 62.8319 → r 10 — source: r=C/2π", () => {
    expect(val(calculateCircle({ mode: "circumference", value: 62.8319 })).radius).toBeCloseTo(
      10,
      3
    );
  });
  it("r=10: 90° arc 15.7080, sector 78.5398, chord 14.1421 — source: https://www.mathsisfun.com/geometry/circle-sector-segment.html, chord=2r·sin(θ/2)", () => {
    const r = val(calculateCircle({ mode: "radius", value: 10 }));
    expect(r.arcLength(90)).toBeCloseTo(15.708, 3);
    expect(r.sectorArea(90)).toBeCloseTo(78.5398, 4);
    expect(r.chordLength(90)).toBeCloseTo(14.1421, 4);
  });
});
