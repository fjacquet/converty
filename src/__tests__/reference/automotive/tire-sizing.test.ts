import { describe, expect, it } from "vitest";
import { calculateTireDimensions, compareTireSizes, parseTireNotation } from "@/lib/converters/automotive/tire-sizing";
import { val } from "../_helpers";

// ISO 4000-1 / ETRTO tyre designation: width(mm)/aspect(%) R rim(in); diameter = rim x 25.4 + 2 x width x aspect.
const ISO = "ISO 4000-1 / ETRTO designation formula, evaluated independently (python3)";

describe("tire-sizing reference cases", () => {
  it(`205/55R16: sidewall 112.75 mm, diameter 631.9 mm, circumference 1985.17 mm, 503.73 rev/km — source: ${ISO}`, () => {
    const r = val(calculateTireDimensions("205/55R16"));
    expect(r.sidewallHeight).toBeCloseTo(112.75, 6);
    expect(r.overallDiameter).toBeCloseTo(631.9, 6);
    expect(r.circumference).toBeCloseTo(1985.172, 2);
    expect(r.revolutionsPerKm).toBeCloseTo(503.735, 2);
  });

  it(`225/45ZR17 94W: diameter 634.3 mm, load index 94 = 670 kg, W = 270 km/h — source: ${ISO}; ETRTO load-index and speed-symbol tables`, () => {
    const r = val(calculateTireDimensions("225/45ZR17 94W"));
    expect(r.overallDiameter).toBeCloseTo(634.3, 6);
    expect(r.maxLoad).toBe(670);
    expect(r.maxSpeed).toBe(270);
  });

  it("205/55R16 91V: 91 = 615 kg, V = 240 km/h; 100 = 800 kg; 110 = 1060 kg; H = 210, T = 190 — source: ETRTO load-index / speed-symbol tables (ISO 4000-1)", () => {
    const r = val(calculateTireDimensions("205/55R16 91V"));
    expect(r.maxLoad).toBe(615);
    expect(r.maxSpeed).toBe(240);
    expect(val(calculateTireDimensions("245/40R19 100H")).maxLoad).toBe(800);
    expect(val(calculateTireDimensions("245/40R19 100H")).maxSpeed).toBe(210);
    expect(val(calculateTireDimensions("265/60R18 110T")).maxLoad).toBe(1060);
    expect(val(calculateTireDimensions("265/60R18 110T")).maxSpeed).toBe(190);
  });

  it(`comparison 205/55R16 -> 225/45R17: diameter +2.4 mm (+0.380 %), speedometer showing 100 km/h = 100.38 km/h — source: ${ISO}`, () => {
    const r = val(compareTireSizes("205/55R16", "225/45R17"));
    expect(r.diameterDifferenceMm).toBeCloseTo(2.4, 6);
    expect(r.diameterDifferencePercent).toBeCloseTo(0.37981, 4);
    expect(r.actualSpeedAt100).toBeCloseTo(100.3798, 3);
    expect(r.withinTolerance).toBe(true);
  });

  it("205/55R16 -> 195/65R15 (a common swap): diameter 631.9 -> 637.2? no: 195*0.65*2+381 = 634.5 mm, -> +0.41 %; larger sidewall — source: ISO formula", () => {
    const r = val(compareTireSizes("205/55R16", "195/65R15"));
    expect(r.tire2.overallDiameter).toBeCloseTo(634.5, 6);
    expect(r.diameterDifferencePercent).toBeCloseTo(0.41, 2);
  });

  // v8-bug: US P-metric designation "P215/65R15 95H" (ISO 4000-1 service-type prefix P/LT) is rejected: "Invalid tire notation".
  it.fails("P215/65R15 95H parses (service-type prefix P) — source: ISO 4000-1 / Tire and Rim Association P-metric designation", () => {
    const c = parseTireNotation("P215/65R15 95H");
    expect(c).not.toBeNull();
    expect(c!.width).toBe(215);
  });

  // v8-bug: the common sidewall printing with a space before the construction letter ("205/55 R16") is rejected.
  it.fails("205/55 R16 (space before R, as printed on many sidewalls) parses — source: ETRTO Standards Manual tyre designation", () => {
    expect(parseTireNotation("205/55 R16")).not.toBeNull();
  });
});
