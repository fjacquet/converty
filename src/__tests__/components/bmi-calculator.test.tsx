// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { convertInRange } from "@/app/[locale]/health/bmi/bmi-calculator";

describe("bmi unit switch", () => {
  it("200 kg stays within the lb slider", () => {
    expect(convertInRange(200, "kg", "lb", [66, 440])).toBeLessThanOrEqual(440);
  });
  it("220 cm to in and back stays within 220", () => {
    const inches = convertInRange(220, "cm", "in", [39, 87]);
    expect(convertInRange(inches, "in", "cm", [100, 220])).toBeLessThanOrEqual(220);
  });
  it("39 in stays within the cm slider", () => {
    expect(convertInRange(39, "in", "cm", [100, 220])).toBeGreaterThanOrEqual(100);
  });
});
