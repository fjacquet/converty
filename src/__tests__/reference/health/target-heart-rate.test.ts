import { describe, expect, it } from "vitest";
import { calculateTargetHeartRate } from "@/lib/converters/health/target-heart-rate";
import { val } from "./_helpers";

const TANAKA = "Tanaka, Monahan & Seals, J Am Coll Cardiol 2001;37:153 (HRmax = 208 - 0.7 x age)";
const KARVONEN = "Karvonen 1957: target = (HRmax - HRrest) x intensity + HRrest";

describe("Target heart rate reference cases", () => {
  it(`age 40: HRmax 180 — source: ${TANAKA}`, () => {
    expect(val(calculateTargetHeartRate({ age: 40 })).maxHeartRate).toBe(180);
  });
  it(`age 40, no resting HR: 60-70 % = 108-126 bpm — source: ${TANAKA}; AHA https://www.heart.org/en/healthy-living/fitness/fitness-basics/target-heart-rates`, () => {
    const r = val(calculateTargetHeartRate({ age: 40 }));
    expect(r.fatBurningZone).toEqual({ min: 108, max: 126 });
  });
  it(`age 40, resting 60: HRR 120; 60-70 % = 132-144; 70-80 % = 144-156 bpm — source: ${KARVONEN}`, () => {
    const r = val(calculateTargetHeartRate({ age: 40, restingHeartRate: 60 }));
    expect(r.heartRateReserve).toBe(120);
    expect(r.fatBurningZone).toEqual({ min: 132, max: 144 });
    expect(r.cardioZone).toEqual({ min: 144, max: 156 });
  });
  it(`AHA moderate 50-70 % of HRmax for age 50 (HRmax 173): 87-121 bpm — source: ${TANAKA}; AHA`, () => {
    const r = val(calculateTargetHeartRate({ age: 50 }));
    expect(r.maxHeartRate).toBe(173);
    expect(r.zones[0].minBpm).toBe(87);
    expect(r.zones[1].maxBpm).toBe(121);
  });
});
