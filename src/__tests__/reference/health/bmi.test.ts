import { describe, expect, it } from "vitest";
import { calculateBMI } from "@/lib/converters/health/bmi";
import { val } from "./_helpers";

const WHO = "https://www.who.int/data/gho/data/themes/topics/topic-details/GHO/body-mass-index";
const CDC = "https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html";

describe("BMI reference cases", () => {
  it(`70 kg / 175 cm = 22.9, normal — source: ${WHO} (BMI = kg/m^2)`, () => {
    const r = val(calculateBMI({ weight: 70, weightUnit: "kg", height: 175, heightUnit: "cm" }));
    expect(r.bmi).toBe(22.9);
    expect(r.category).toBe("normal");
  });
  it(`200 lb / 70 in = 28.7, overweight — source: ${CDC} (703 x lb / in^2)`, () => {
    const r = val(calculateBMI({ weight: 200, weightUnit: "lb", height: 70, heightUnit: "in" }));
    expect(r.bmi).toBe(28.7);
    expect(r.category).toBe("overweight");
  });
  it(`BMI 25.0 is overweight — source: ${WHO}`, () => {
    const r = val(calculateBMI({ weight: 72.25, weightUnit: "kg", height: 170, heightUnit: "cm" }));
    expect(r.category).toBe("overweight");
  });
  it(`BMI 18.5 is normal, just below is underweight — source: ${WHO}`, () => {
    expect(
      val(calculateBMI({ weight: 53.5, weightUnit: "kg", height: 170, heightUnit: "cm" })).category
    ).toBe("normal");
    expect(
      val(calculateBMI({ weight: 53.4, weightUnit: "kg", height: 170, heightUnit: "cm" })).category
    ).toBe("underweight");
  });
  it(`BMI 30.0 is obese class I, 35 class II, 40 class III — source: ${WHO}`, () => {
    const c = (w: number) =>
      val(calculateBMI({ weight: w, weightUnit: "kg", height: 100, heightUnit: "cm" })).category;
    expect(c(30)).toBe("obese-1");
    expect(c(35)).toBe("obese-2");
    expect(c(40)).toBe("obese-3");
  });
  // v8-bug: 72.2 kg / 170 cm = 24.98 is displayed as "25.0" (rounded) but categorised "normal";
  // WHO classes 25.0 as overweight, so the displayed number and category contradict.
  it.fails(`displayed BMI 25.0 must not be labelled normal — source: ${WHO}`, () => {
    const r = val(calculateBMI({ weight: 72.2, weightUnit: "kg", height: 170, heightUnit: "cm" }));
    expect(r.bmi >= 25 ? r.category : "normal").toBe("overweight");
  });
});
