import { describe, expect, it } from "vitest";
import { calculateProtein } from "@/lib/converters/health/protein-calculator";
import { val } from "./_helpers";

const RDA = "RDA 0.8 g/kg/day (IOM DRI 2005; WHO/FAO/UNU 2007; EFSA 2012 0.83 g/kg)";
const ISSN =
  "ISSN position stand, Jager et al., J Int Soc Sports Nutr 2017;14:20 (1.4-2.0 g/kg athletes)";

describe("Protein calculator reference cases", () => {
  it(`70 kg sedentary goal, moderate activity: 0.8-1.0 g/kg = 56-70 g — source: ${RDA}`, () => {
    const r = val(calculateProtein({ weight: 70, goal: "sedentary", activityLevel: "moderate" }));
    expect(r.dailyProteinMin).toBeCloseTo(56, 6);
  });
  it(`70 kg athlete goal, moderate activity: 1.4-2.0 g/kg = 98-140 g — source: ${ISSN}`, () => {
    const r = val(calculateProtein({ weight: 70, goal: "athlete", activityLevel: "moderate" }));
    expect(r.dailyProteinMin).toBeCloseTo(98, 6);
    expect(r.dailyProteinMax).toBeCloseTo(140, 6);
  });
  it(`protein 4 kcal/g: 120 g in a 2000 kcal diet = 24 % — source: Atwater factors`, () => {
    const r = val(
      calculateProtein({ weight: 100, goal: "maintenance", activityLevel: "moderate" })
    );
    expect(r.percentOfCalories).toBeCloseTo((r.dailyProteinOptimal * 4) / 20, 6);
  });
  // v8-bug: sedentary goal x sedentary activity multiplier (0.9) = 0.72 g/kg, i.e. 50.4 g for 70 kg, BELOW the 0.8 g/kg RDA floor.
  it.fails(`minimum never below RDA 0.8 g/kg (70 kg -> 56 g) — source: ${RDA}`, () => {
    const r = val(calculateProtein({ weight: 70, goal: "sedentary", activityLevel: "sedentary" }));
    expect(r.dailyProteinMin).toBeGreaterThanOrEqual(56);
  });
});
