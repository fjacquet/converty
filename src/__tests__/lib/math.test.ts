import { describe, expect, it } from "vitest";
import { bigmath, math } from "@/lib/math";

describe("math instances", () => {
  it("cup/tbsp/tsp — 21 CFR 101.9(b)(5)(viii)", () => {
    expect(math.unit(1, "cupLabel").toNumber("ml")).toBe(240);
    expect(math.unit(1, "tbspLabel").toNumber("ml")).toBe(15);
    expect(math.unit(1, "tspLabel").toNumber("ml")).toBe(5);
  });
  it("1 ml = 0.001 l (SI)", () => expect(math.unit(1, "ml").toNumber("l")).toBeCloseTo(0.001, 12));
  it("kB vs KiB (IEC 80000-13)", () => {
    expect(math.unit(1, "kB").toNumber("B")).toBe(1000);
    expect(math.unit(1, "KiB").toNumber("B")).toBe(1024);
  });
  it("BigNumber money arithmetic", () =>
    expect(bigmath.evaluate("0.1 + 0.2").toString()).toBe("0.3"));
});
