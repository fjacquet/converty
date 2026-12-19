import { describe, expect, it } from "vitest";
import { calculateCorpulence, compareToBMI } from "@/lib/converters/health/corpulence";
import { val } from "./_helpers";

const REF =
  "Corpulence/ponderal index = kg/m^3 (Rohrer 1921), https://en.wikipedia.org/wiki/Body_mass_index#Corpulence_index";

describe("Corpulence index reference cases", () => {
  it(`70 kg / 175 cm = 13.06 kg/m3 — source: ${REF}`, () => {
    expect(val(calculateCorpulence(70, 175)).corpulenceIndex).toBeCloseTo(13.06, 2);
  });
  it(`154.32 lb / 68.9 in (=70 kg / 175 cm) = 13.06 — source: ${REF}`, () => {
    expect(val(calculateCorpulence(154.32, 68.9, "imperial")).corpulenceIndex).toBeCloseTo(
      13.06,
      1
    );
  });
  it(`BMI companion value 70/175 = 22.86 — source: WHO BMI`, () => {
    expect(val(compareToBMI(70, 175)).bmi).toBeCloseTo(22.86, 2);
  });
});
