import { describe, expect, it } from "vitest";
import {
  calculateNDFilter,
  calculateRequiredStops,
  ND_FILTERS,
  stackFilters,
} from "@/lib/converters/photo/nd-filter";

// ND density D: transmission 10^-D; 3.0 = 1000x = 9.97 stops ~ "10-stop" (https://en.wikipedia.org/wiki/Neutral-density_filter).
describe("nd-filter", () => {
  it("1/125 s with a 10-stop filter (ND1000): 8.19 s — source: Wikipedia Neutral-density_filter (factor 2^stops), python3", () => {
    const r = calculateNDFilter({ baseShutterSpeed: 1 / 125, filterStops: 10 });
    expect(r.newShutterSpeed).toBeCloseTo(8.192, 3);
    expect(r.newShutterSpeedFormatted).toBe("8.2s");
    expect(r.filterFactor).toBe(1024);
  });
  it("1/250 s with ND8 (3 stops): 1/31 s ; 1 s with ND64 (6 stops): 1m 4s — source: 2^stops", () => {
    expect(
      calculateNDFilter({ baseShutterSpeed: 1 / 250, filterStops: 3 }).newShutterSpeed
    ).toBeCloseTo(0.032, 3);
    expect(
      calculateNDFilter({ baseShutterSpeed: 1, filterStops: 6 }).newShutterSpeedFormatted
    ).toBe("1m 4s");
  });
  it("light reduction of 3 stops = 87.5 % — source: 1 - 2^-3", () => {
    expect(
      calculateNDFilter({ baseShutterSpeed: 1, filterStops: 3 }).lightReductionPercent
    ).toBeCloseTo(87.5, 1);
  });
  it("filter table stops equal log2(factor) within 0.05 stop (ND400 = 8.64, ND1000 = 9.97, ND100000 = 16.6) — source: Wikipedia Neutral-density_filter", () => {
    for (const f of ND_FILTERS) expect(Math.abs(f.stops - Math.log2(f.factor))).toBeLessThan(0.05);
  });
  it("required stops 1/60 -> 30 s = 10.81; stacking ND8 + ND64 = 9 stops (= ND512) — source: log2, additive stops", () => {
    expect(calculateRequiredStops(1 / 60, 30)).toBeCloseTo(10.81, 2);
    expect(stackFilters([3, 6])).toBe(9);
  });
});
