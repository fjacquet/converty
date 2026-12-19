import { describe, expect, it } from "vitest";
import { val } from "../_helpers";
import { calculateGcdLcm } from "@/lib/converters/math/gcd-lcm";

describe("gcd-lcm-calculator reference", () => {
  it("gcd(48,18)=6 lcm=144 — source: https://en.wikipedia.org/wiki/Greatest_common_divisor (Euclid example), gcd·lcm=a·b", () => {
    const r = val(calculateGcdLcm({ numbers: [48, 18] }));
    expect(r.gcd).toBe(6);
    expect(r.lcm).toBe(144);
  });
  it("three numbers 12,18,24 → gcd 6 lcm 72 — source: python math.gcd/math.lcm", () => {
    const r = val(calculateGcdLcm({ numbers: [12, 18, 24] }));
    expect(r.gcd).toBe(6);
    expect(r.lcm).toBe(72);
  });
  it("coprime 8,15 → gcd 1 lcm 120 — source: https://en.wikipedia.org/wiki/Coprime_integers", () => {
    const r = val(calculateGcdLcm({ numbers: [8, 15] }));
    expect(r.gcd).toBe(1);
    expect(r.lcm).toBe(120);
  });
});
