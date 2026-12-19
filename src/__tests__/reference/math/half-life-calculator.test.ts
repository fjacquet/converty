import { describe, expect, it } from "vitest";
import { calculateHalfLife } from "@/lib/converters/math/half-life";
import { val } from "../_helpers";

describe("half-life-calculator reference", () => {
  it("100 g, t½ 5730 y, after 11460 y → 25 g — source: https://en.wikipedia.org/wiki/Half-life N(t)=N0(1/2)^(t/t½)", () => {
    const r = val(
      calculateHalfLife({ mode: "decay", initialAmount: 100, halfLife: 5730, time: 11460 })
    );
    expect(r.remainingAmount).toBeCloseTo(25, 6);
    expect(r.numberOfHalfLives).toBeCloseTo(2, 9);
  });
  it("decay constant λ = ln2/t½ = 1.2097e-4 /y for C-14 — source: https://en.wikipedia.org/wiki/Carbon-14 (λ = 1/8267 y)", () => {
    const r = val(calculateHalfLife({ mode: "decay", initialAmount: 1, halfLife: 5730, time: 1 }));
    expect(r.decayConstant).toBeCloseTo(1.2097e-4, 8);
  });
  it("find half-life: 100→12.5 in 30 days → 10 days — source: N=N0/2^n, n=3", () => {
    expect(
      val(
        calculateHalfLife({
          mode: "findHalfLife",
          initialAmount: 100,
          remainingAmount: 12.5,
          time: 30,
        })
      ).halfLife
    ).toBeCloseTo(10, 9);
  });
  it("time to decay from 100 to 25 with t½=5730 → 11460 — source: t=t½·log2(N0/N)", () => {
    expect(
      val(
        calculateHalfLife({
          mode: "remaining",
          initialAmount: 100,
          remainingAmount: 25,
          halfLife: 5730,
        })
      ).time
    ).toBeCloseTo(11460, 4);
  });
  it("carbon-14 with 50% remaining → 5730 y — source: https://en.wikipedia.org/wiki/Radiocarbon_dating (one half-life)", () => {
    expect(val(calculateHalfLife({ mode: "carbon14", percentRemaining: 50 })).time).toBeCloseTo(
      5730,
      3
    );
  });
  it("carbon-14 with 25% remaining → 11460 y — source: two half-lives", () => {
    expect(val(calculateHalfLife({ mode: "carbon14", percentRemaining: 25 })).time).toBeCloseTo(
      11460,
      3
    );
  });
});
