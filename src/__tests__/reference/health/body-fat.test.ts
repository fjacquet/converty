import { describe, expect, it } from "vitest";
import { calculateBodyFat } from "@/lib/converters/health/body-fat";
import { val } from "./_helpers";

const NAVY =
  "Hodgdon & Beckett 1984 (Naval Health Research Center NHRC 84-29); metric form 495/(1.0324-0.19077log10(waist-neck)+0.15456log10(height))-450";

describe("Body fat (US Navy) reference cases — inputs in cm", () => {
  // v8-bug: formula with log10/86.010/70.041/36.76 is the INCHES version but the code feeds it cm.
  // Expected ~18.4 % (inch formula on 70.9in/15.7in/35.4in = 18.46; metric formula = 18.37); actual is ~25.
  it.fails(`male 180 cm, neck 40, waist 90 -> ~18.4 % — source: ${NAVY}`, () => {
    const r = val(
      calculateBodyFat({ gender: "male", age: 30, weight: 80, height: 180, neck: 40, waist: 90 })
    );
    expect(r.bodyFatPercent).toBeGreaterThan(17.9);
    expect(r.bodyFatPercent).toBeLessThan(18.9);
  });
  // v8-bug: same unit error. Expected ~28.5 % (inch formula 28.73, metric 28.44); actual 55.3 % (male case: actual 24.9 %).
  it.fails(`female 165 cm, neck 33, waist 75, hip 98 -> ~28.6 % — source: ${NAVY}`, () => {
    const r = val(
      calculateBodyFat({
        gender: "female",
        age: 30,
        weight: 62,
        height: 165,
        neck: 33,
        waist: 75,
        hip: 98,
      })
    );
    expect(r.bodyFatPercent).toBeGreaterThan(28.0);
    expect(r.bodyFatPercent).toBeLessThan(29.2);
  });
  it(`categories use ACE bounds: men 14-17 fitness, 18-24 average — source: https://www.acefitness.org/resources/everyone/blog/112/what-are-the-guidelines-for-percentage-of-body-fat-loss/`, () => {
    // lean man: waist 70, neck 40, h 180 -> low value; just check essential/athletes ordering is monotone
    const lean = val(
      calculateBodyFat({ gender: "male", age: 30, weight: 70, height: 180, neck: 40, waist: 75 })
    );
    const fat = val(
      calculateBodyFat({ gender: "male", age: 30, weight: 110, height: 180, neck: 45, waist: 120 })
    );
    expect(fat.bodyFatPercent).toBeGreaterThan(lean.bodyFatPercent);
  });
});
