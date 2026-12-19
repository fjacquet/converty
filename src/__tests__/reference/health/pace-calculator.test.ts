import { describe, expect, it } from "vitest";
import { calculatePace } from "@/lib/converters/health/pace-calculator";
import { val } from "./_helpers";

const SRC = "pace = time / distance; 1 mile = 1.609344 km (NIST SP 811)";

describe("Pace reference cases", () => {
  it(`10 km in 50:00 -> 5:00 /km, 8:03 /mile, 12.0 km/h, 7.46 mph — source: ${SRC}`, () => {
    const r = val(calculatePace({ mode: "pace", distance: 10, hours: 0, minutes: 50, seconds: 0 }));
    expect(r.pace).toEqual({ minutes: 5, seconds: 0 });
    expect(r.paceMile).toEqual({ minutes: 8, seconds: 3 });
    expect(r.speed).toBeCloseTo(12, 6);
    expect(r.speedMph).toBeCloseTo(7.456, 2);
  });
  it(`marathon 42.195 km in 3:30:00 -> 4:59 /km (298.6 s), 12.06 km/h — source: ${SRC}`, () => {
    const r = val(
      calculatePace({ mode: "pace", distance: 42.195, hours: 3, minutes: 30, seconds: 0 })
    );
    expect(r.pace).toEqual({ minutes: 4, seconds: 59 });
    expect(r.speed).toBeCloseTo(12.06, 1);
  });
  it(`time mode: 10 km at 5:30 /km -> 55:00 — source: ${SRC}`, () => {
    const r = val(calculatePace({ mode: "time", distance: 10, paceMinutes: 5, paceSeconds: 30 }));
    expect(r.totalTime).toEqual({ hours: 0, minutes: 55, seconds: 0 });
  });
  it(`distance mode: 1 h at 6:00 /km -> 10 km = 6.21 miles — source: ${SRC}`, () => {
    const r = val(calculatePace({ mode: "distance", hours: 1, paceMinutes: 6, paceSeconds: 0 }));
    expect(r.distance).toBeCloseTo(10, 6);
    expect(r.distanceMiles).toBeCloseTo(6.2137, 2);
  });
  // v8-bug: seconds are Math.round()ed after taking % 60: 10 km in 49:56 = 299.6 s/km is shown as "4:60"
  // (expected 5:00). Same defect for /mile, total time and splits.
  it.fails(`10 km in 49:56 -> 5:00 /km, never "4:60" — source: arithmetic 2996 s / 10 km = 299.6 s -> 5:00`, () => {
    const r = val(
      calculatePace({ mode: "pace", distance: 10, hours: 0, minutes: 49, seconds: 56 })
    );
    expect(r.pace.seconds).toBeLessThan(60);
  });
  // v8-bug: for a 10.5 km run the last split row is "11 km" at a full-km pace, i.e. a distance never run.
  it.fails(`10.5 km run has no 11 km split — source: arithmetic`, () => {
    const r = val(
      calculatePace({ mode: "pace", distance: 10.5, hours: 1, minutes: 0, seconds: 0 })
    );
    expect(Math.max(...r.splits.map((s) => s.km))).toBeLessThanOrEqual(10.5);
  });
});
