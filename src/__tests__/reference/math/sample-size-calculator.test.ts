import { describe, expect, it } from "vitest";
import { calculateSampleSize } from "@/lib/converters/math/sample-size";
import { val } from "../_helpers";

describe("sample-size-calculator reference", () => {
  it("proportion 95% ±5% p=0.5 → 385 — source: Cochran n0=1.96²·.25/.05²=384.16 https://en.wikipedia.org/wiki/Sample_size_determination", () => {
    expect(
      val(
        calculateSampleSize({
          mode: "proportion",
          confidenceLevel: 95,
          marginOfError: 0.05,
          populationProportion: 0.5,
        })
      ).sampleSize
    ).toBe(385);
  });
  it("proportion 99% ±5% p=0.5 → 664 — source: z=2.576, python ceil(2.576²·.25/.0025)=664 (2.5758 gives 663.5→664)", () => {
    expect(
      val(
        calculateSampleSize({
          mode: "proportion",
          confidenceLevel: 99,
          marginOfError: 0.05,
          populationProportion: 0.5,
        })
      ).sampleSize
    ).toBe(664);
  });
  it("95% ±3% p=0.5 → 1068 — source: python ceil(1.96²·.25/.0009)=1068 (commonly quoted ~1067-1068 poll size)", () => {
    expect(
      val(
        calculateSampleSize({
          mode: "proportion",
          confidenceLevel: 95,
          marginOfError: 0.03,
          populationProportion: 0.5,
        })
      ).sampleSize
    ).toBe(1068);
  });
  // v8-bug: finite correction applied to already-ceiled n0=385: returns 279; unrounded n0=384.16 gives 277.7→278 (Raosoft N=1000, 5%, 95%, 50% = 278)
  it.fails("finite population N=1000 → 278 — source: n=n0/(1+(n0-1)/N)=384.16/1.38316=277.7, https://www.qualtrics.com/experience-management/research/determine-sample-size/", () => {
    const r = val(
      calculateSampleSize({
        mode: "proportion",
        confidenceLevel: 95,
        marginOfError: 0.05,
        populationProportion: 0.5,
        populationSize: 1000,
      })
    );
    expect(r.finiteCorrected).toBe(278);
  });
  // v8-bug: mean mode rejects absolute margin of error ≥1 ("must be between 0 and 1"): σ=15 E=3 → error, expected n=97
  it.fails("mean σ=15 E=3 95% → 97 — source: n=(zσ/E)²=96.04 → 97, https://en.wikipedia.org/wiki/Sample_size_determination#Estimation_of_a_mean", () => {
    expect(
      val(
        calculateSampleSize({
          mode: "mean",
          confidenceLevel: 95,
          marginOfError: 3,
          standardDeviation: 15,
        })
      ).sampleSize
    ).toBe(97);
  });
});
