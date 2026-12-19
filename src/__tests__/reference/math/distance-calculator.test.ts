import { describe, expect, it } from "vitest";
import { calculateDistance } from "@/lib/converters/math/distance";
import { val } from "../_helpers";

describe("distance-calculator reference", () => {
  it("2D (1,2)-(4,6)=5 — source: https://www.mathsisfun.com/algebra/distance-2-points.html", () => {
    expect(
      val(calculateDistance({ mode: "twoPoints2D", x1: 1, y1: 2, x2: 4, y2: 6 })).distance
    ).toBeCloseTo(5, 9);
  });
  it("3D (1,2,3)-(4,6,15)=13 — source: Euclidean distance √(9+16+144)", () => {
    expect(
      val(calculateDistance({ mode: "twoPoints3D", x1: 1, y1: 2, z1: 3, x2: 4, y2: 6, z2: 15 }))
        .distance
    ).toBeCloseTo(13, 9);
  });
  it("point (3,4) to line 3x+4y-10=0 → 3 — source: https://en.wikipedia.org/wiki/Distance_from_a_point_to_a_line", () => {
    expect(
      val(calculateDistance({ mode: "pointToLine", x1: 3, y1: 4, lineA: 3, lineB: 4, lineC: -10 }))
        .distance
    ).toBeCloseTo(3, 9);
  });
  it("Manhattan (1,2)-(4,6)=7 — source: https://en.wikipedia.org/wiki/Taxicab_geometry", () => {
    expect(
      val(calculateDistance({ mode: "manhattan", x1: 1, y1: 2, x2: 4, y2: 6 })).distance
    ).toBeCloseTo(7, 9);
  });
  it("haversine New York→Los Angeles 3935.75 km (R=6371.0088) — source: python haversine, https://en.wikipedia.org/wiki/Haversine_formula", () => {
    const r = val(
      calculateDistance({
        mode: "haversine",
        lat1: 40.7128,
        lon1: -74.006,
        lat2: 34.0522,
        lon2: -118.2437,
      })
    );
    expect(r.unit).toBe("km");
    expect(r.distance).toBeCloseTo(3935.75, -1);
  });
  it("haversine Paris→London ≈ 343.6 km — source: python haversine (R=6371.0088)", () => {
    const r = val(
      calculateDistance({
        mode: "haversine",
        lat1: 48.8566,
        lon1: 2.3522,
        lat2: 51.5074,
        lon2: -0.1278,
      })
    );
    expect(r.distance).toBeCloseTo(343.6, 0);
  });
});
