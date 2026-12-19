import { describe, expect, it } from "vitest";
import {
  calculateExposureFromRotation,
  calculateStarTrails,
} from "@/lib/converters/photo/star-trails";

// Earth rotates 15 deg/hour (360/24; sidereal 15.041) — https://en.wikipedia.org/wiki/Sidereal_time
describe("star-trails", () => {
  it("1 hour = 15 deg = 4.17 % of circle — source: Wikipedia Diurnal_motion (15 deg/h)", () => {
    const r = calculateStarTrails({ exposureMinutes: 60, hemisphere: "north" });
    expect(r.rotationDegrees).toBeCloseTo(15, 1);
    expect(r.rotationPercent).toBeCloseTo(4.17, 2);
    expect(r.exposureHours).toBeCloseTo(1, 5);
  });
  it("6 h = 90 deg, 24 h = 360 deg (100 %) — source: 15 deg/h", () => {
    expect(
      calculateStarTrails({ exposureMinutes: 360, hemisphere: "south" }).rotationDegrees
    ).toBeCloseTo(90, 1);
    expect(
      calculateStarTrails({ exposureMinutes: 1440, hemisphere: "north" }).rotationPercent
    ).toBeCloseTo(100, 1);
  });
  it("30 deg of rotation needs 120 min — source: 15 deg/h", () => {
    expect(calculateExposureFromRotation(30)).toBeCloseTo(120, 1);
  });
});
