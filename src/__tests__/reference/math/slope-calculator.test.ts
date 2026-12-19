import { describe, expect, it } from "vitest";
import { calculateSlope } from "@/lib/converters/math/slope";
import { val } from "../_helpers";

describe("slope-calculator reference", () => {
  it("(1,2),(3,8) → m=3, b=-1, x-int 1/3, angle 71.565° — source: https://www.mathsisfun.com/algebra/line-equation-2points.html", () => {
    const r = val(calculateSlope({ mode: "twoPoints", x1: 1, y1: 2, x2: 3, y2: 8 }));
    expect(r.slope).toBeCloseTo(3, 9);
    expect(r.yIntercept).toBeCloseTo(-1, 9);
    expect(r.xIntercept).toBeCloseTo(1 / 3, 9);
    expect(r.angle).toBeCloseTo(71.565, 3);
    expect(r.perpendicularSlope).toBeCloseTo(-1 / 3, 9);
    expect(r.parallelSlope).toBeCloseTo(3, 9);
  });
  it("distance and midpoint (1,2),(3,8): √40=6.3246, (2,5) — source: https://www.mathsisfun.com/algebra/distance-2-points.html", () => {
    const r = val(calculateSlope({ mode: "twoPoints", x1: 1, y1: 2, x2: 3, y2: 8 }));
    expect(r.distance).toBeCloseTo(6.3246, 4);
    expect(r.midpoint).toEqual({ x: 2, y: 5 });
  });
  it("vertical line x1=x2 → undefined slope — source: https://en.wikipedia.org/wiki/Slope#Examples", () => {
    const r = val(calculateSlope({ mode: "twoPoints", x1: 2, y1: 1, x2: 2, y2: 5 }));
    expect(r.slope).toBeNull();
    expect(r.isVertical).toBe(true);
    expect(r.angle).toBeCloseTo(90, 9);
  });
  it("y=-2x+4 → x-intercept 2, angle -63.435° or 116.565° — source: https://en.wikipedia.org/wiki/Slope (angle=atan(m))", () => {
    const r = val(calculateSlope({ mode: "slopeIntercept", slope: -2, yIntercept: 4 }));
    expect(r.xIntercept).toBeCloseTo(2, 9);
    expect(Math.abs(r.angle)).toBeCloseTo(63.435, 3);
  });
  it("horizontal line slope 0, no x-intercept unless y=0 — source: https://en.wikipedia.org/wiki/Slope", () => {
    const r = val(calculateSlope({ mode: "twoPoints", x1: 0, y1: 3, x2: 5, y2: 3 }));
    expect(r.isHorizontal).toBe(true);
    expect(r.xIntercept).toBeNull();
  });
});
