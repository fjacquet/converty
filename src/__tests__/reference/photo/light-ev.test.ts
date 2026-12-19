import { describe, expect, it } from "vitest";
import { calculateEV } from "@/lib/converters/photo/light-ev";

// EV = log2(N^2/t); EV100 = EV - log2(S/100); illuminance E = 2.5 * 2^EV100 lux (incident meter, C=250)
// https://en.wikipedia.org/wiki/Exposure_value . Values by python3.
describe("light-ev", () => {
  it("f/8 1/125 s ISO 100: EV 12.97, 20,000 lux (2.5*2^EV) — source: Wikipedia Exposure_value", () => {
    const r = calculateEV(8, 1 / 125, 100);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.ev).toBeCloseTo(12.97, 2);
    expect(r.value.ev100).toBeCloseTo(12.97, 2);
    expect(r.value.lux).toBeCloseTo(20000, -2);
  });
  it("sunny-16: f/16 1/100 s ISO 100: EV 14.64 — source: Wikipedia Sunny_16_rule / Exposure_value", () => {
    const r = calculateEV(16, 1 / 100, 100);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.ev).toBeCloseTo(14.64, 2);
  });
  // v8-bug: EV100 (scene brightness) must SUBTRACT log2(ISO/100): EV_S = EV_100 + log2(S/100) (Wikipedia Exposure_value).
  // f/8 1/125 s at ISO 400 => settings EV 12.97, scene EV100 10.97 (~5,000 lux). Actual: EV100 14.97 (~82,000 lux, "Bright Daylight").
  it.fails("f/8 1/125 s ISO 400: EV100 = 10.97 and ~5,000 lux — source: Wikipedia Exposure_value (EV_S = EV_100 + log2(S/100))", () => {
    const r = calculateEV(8, 1 / 125, 400);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.ev100).toBeCloseTo(10.97, 2);
    expect(r.value.lux).toBeCloseTo(5014, -2);
  });
  it.fails("f/2.8 1/60 s ISO 6400: EV 8.88, EV100 2.88 — source: Wikipedia Exposure_value", () => {
    const r = calculateEV(2.8, 1 / 60, 6400);
    if (!r.ok) throw new Error("expected ok");
    expect(r.value.ev).toBeCloseTo(8.88, 2);
    expect(r.value.ev100).toBeCloseTo(2.88, 2);
  });
});
