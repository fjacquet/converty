import { describe, expect, it } from "vitest";
import { convertSpeed, convertToAllSpeeds } from "@/lib/converters/physics/speed";

describe("speed converter", () => {
  it("60 mph = 96.56064 km/h = 26.8224 m/s — source: NIST SP 811 (1 mi = 1609.344 m exactly)", () => {
    const r = convertToAllSpeeds(60, "mph");
    expect(r.kmh).toBeCloseTo(96.56064, 8);
    expect(r.ms).toBeCloseTo(26.8224, 8);
  });

  it("100 km/h = 27.7778 m/s = 62.1371 mph — source: NIST SP 811", () => {
    const r = convertToAllSpeeds(100, "kmh");
    expect(r.ms).toBeCloseTo(27.777778, 6);
    expect(r.mph).toBeCloseTo(62.137119, 5);
  });

  it("1 ft/s = 1.09728 km/h — source: NIST SP 811 (1 ft = 0.3048 m)", () => {
    expect(convertSpeed(1, "fts", "kmh")).toBeCloseTo(1.09728, 8);
  });

  it.fails("1 knot = 1.852 km/h exactly — source: NIST SP 811 / international nautical mile 1852 m", () => {
    // v8-bug: toMs = 0.514444 (truncated): expected 1.852, actual 1.851998
    expect(convertSpeed(1, "knot", "kmh")).toBeCloseTo(1.852, 9);
  });

  it.fails("Mach 1 at sea level (ISA 15 C) = 340.294 m/s = 1225.06 km/h — source: US Standard Atmosphere 1976 / ISO 2533", () => {
    // v8-bug: 'Mach (at sea level)' uses 343 m/s (20 C air): expected 1225.06 km/h, actual 1234.8
    expect(convertSpeed(1, "mach", "kmh")).toBeCloseTo(1225.058, 1);
  });
});
