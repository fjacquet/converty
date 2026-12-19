import { describe, expect, it } from "vitest";
import { calculateBodyType } from "@/lib/converters/health/body-type-calculator";
import { val } from "./_helpers";

const GRANT =
  "Grant JP et al., Am J Clin Nutr 1981;34:2531 (frame size r = height/wrist: men >10.4 small, 9.6-10.4 medium, <9.6 large; women >11.0, 10.1-11.0, <10.1)";

describe("Body type / frame size reference cases", () => {
  const f = (gender: "male" | "female", height: number, wrist: number) =>
    val(calculateBodyType({ gender, height, wristCircumference: wrist })).frameSize;
  it(`men: 175/17 = 10.29 medium, 175/16 = 10.94 small, 175/19 = 9.21 large — source: ${GRANT}`, () => {
    expect(f("male", 175, 17)).toBe("medium");
    expect(f("male", 175, 16)).toBe("small");
    expect(f("male", 175, 19)).toBe("large");
  });
  it(`women: 165/14 = 11.79 small, 165/15.5 = 10.65 medium, 165/17 = 9.71 large — source: ${GRANT}`, () => {
    expect(f("female", 165, 14)).toBe("small");
    expect(f("female", 165, 15.5)).toBe("medium");
    expect(f("female", 165, 17)).toBe("large");
  });
  it(`boundaries: men r = 10.4 medium, r = 9.6 medium — source: ${GRANT}`, () => {
    expect(f("male", 166.4, 16)).toBe("medium");
    expect(f("male", 153.6, 16)).toBe("medium");
  });
});
