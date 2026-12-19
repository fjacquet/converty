import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { calculateOvulation } from "@/lib/converters/health/ovulation-calculator";
import { val } from "./_helpers";

const SRC =
  "NHS/ACOG: ovulation ~14 days before next period; fertile window = 5 days before to 1 day after ovulation (Wilcox et al., NEJM 1995;333:1517)";

describe("Ovulation reference cases (UTC)", () => {
  let tz: string | undefined;
  beforeAll(() => {
    tz = process.env.TZ;
    process.env.TZ = "UTC";
  });
  afterAll(() => {
    if (tz === undefined) delete process.env.TZ;
    else process.env.TZ = tz;
  });
  it(`LMP 2024-03-10, 28-day cycle: ovulation 03-24, fertile 03-19..03-25, next period 04-07 — source: ${SRC}`, () => {
    const r = val(calculateOvulation({ lastPeriodDate: "2024-03-10", cycleLength: 28 }));
    expect(r.ovulationDate).toBe("2024-03-24");
    expect(r.fertileWindowStart).toBe("2024-03-19");
    expect(r.fertileWindowEnd).toBe("2024-03-25");
    expect(r.nextPeriodDate).toBe("2024-04-07");
  });
  it(`35-day cycle: ovulation = LMP + 21 d — source: ${SRC}`, () => {
    expect(
      val(calculateOvulation({ lastPeriodDate: "2024-03-10", cycleLength: 35 })).ovulationDate
    ).toBe("2024-03-31");
  });
  it(`fertile window has 7 days ending the day after ovulation — source: ${SRC}`, () => {
    const r = val(calculateOvulation({ lastPeriodDate: "2024-03-10", cycleLength: 28 }));
    expect(r.fertileWindow).toHaveLength(7);
    expect(r.fertileWindow.find((d) => d.fertility === "peak")?.date).toBe("2024-03-24");
  });
});

describe("Ovulation reference cases (Europe/Zurich, DST change 2024-03-31)", () => {
  let tz: string | undefined;
  beforeAll(() => {
    tz = process.env.TZ;
    process.env.TZ = "Europe/Zurich";
  });
  afterAll(() => {
    if (tz === undefined) delete process.env.TZ;
    else process.env.TZ = tz;
  });
  // v8-bug: local-time setDate() + UTC toISOString(): across the March DST change the result is one day early
  // (next period shown 2024-04-06 instead of 2024-04-07) for any Swiss/EU user. Expected = calendar arithmetic.
  it.fails(`LMP 2024-03-10 + 28 d = 2024-04-07 also in Europe/Zurich — source: calendar arithmetic (python datetime)`, () => {
    expect(
      val(calculateOvulation({ lastPeriodDate: "2024-03-10", cycleLength: 28 })).nextPeriodDate
    ).toBe("2024-04-07");
  });
});
