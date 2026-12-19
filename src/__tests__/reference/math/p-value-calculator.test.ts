import { describe, expect, it } from "vitest";
import { calculatePValue } from "@/lib/converters/math/p-value";
import { val } from "../_helpers";

describe("p-value-calculator reference", () => {
  it("z=1.96 two-tailed p=0.0500 — source: https://en.wikipedia.org/wiki/97.5th_percentile_point; python erfc(1.96/√2)=0.049996", () => {
    expect(
      val(calculatePValue({ mode: "fromZScore", testStatistic: 1.96, twoTailed: true })).pValue
    ).toBeCloseTo(0.05, 3);
  });
  it("z=1.645 one-tailed p=0.0500 — source: standard normal table", () => {
    expect(
      val(calculatePValue({ mode: "fromZScore", testStatistic: 1.645, twoTailed: false })).pValue
    ).toBeCloseTo(0.05, 3);
  });
  it("t=2.228 df=10 two-tailed p=0.05 — source: t table https://en.wikipedia.org/wiki/Student%27s_t-distribution#Table_of_selected_values", () => {
    expect(
      val(
        calculatePValue({
          mode: "fromTScore",
          testStatistic: 2.228,
          degreesOfFreedom: 10,
          twoTailed: true,
        })
      ).pValue
    ).toBeCloseTo(0.05, 3);
  });
  it("t=2.0 df=5 two-tailed p=0.1019 — source: closed form for df=5 / R 2*pt(-2,5)=0.1019", () => {
    expect(
      val(
        calculatePValue({
          mode: "fromTScore",
          testStatistic: 2,
          degreesOfFreedom: 5,
          twoTailed: true,
        })
      ).pValue
    ).toBeCloseTo(0.1019, 3);
  });
  it("chi-square 3.841 df=1 → p=0.05 — source: https://en.wikipedia.org/wiki/Chi-squared_distribution#Table_of_%CF%87%C2%B2_values_vs_p-values", () => {
    expect(
      val(calculatePValue({ mode: "fromChiSquare", testStatistic: 3.841, degreesOfFreedom: 1 }))
        .pValue
    ).toBeCloseTo(0.05, 3);
  });
  it("chi-square 18.307 df=10 → p=0.05 — source: same table", () => {
    expect(
      val(calculatePValue({ mode: "fromChiSquare", testStatistic: 18.307, degreesOfFreedom: 10 }))
        .pValue
    ).toBeCloseTo(0.05, 3);
  });
  it("F=4.965 df1=1 df2=10 → p=0.05 — source: https://www.itl.nist.gov/div898/handbook/eda/section3/eda3673.htm", () => {
    expect(
      val(
        calculatePValue({
          mode: "fromFScore",
          testStatistic: 4.965,
          degreesOfFreedom: 1,
          degreesOfFreedom2: 10,
        })
      ).pValue
    ).toBeCloseTo(0.05, 3);
  });
});
