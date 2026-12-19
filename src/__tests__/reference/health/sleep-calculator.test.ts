import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { calculateSleep } from "@/lib/converters/health/sleep-calculator";
import { val } from "./_helpers";

const NSF =
  "National Sleep Foundation recommendations, Hirshkowitz et al., Sleep Health 2015;1:40 (adults 7-9 h, older 7-8 h, teens 8-10 h, school-age 9-11 h)";
const CYC =
  "90-minute cycles + ~14-15 min to fall asleep (Sleep Foundation https://www.sleepfoundation.org/stages-of-sleep)";
const norm = (s: string) => s.replace(/\s/g, " ");

describe("Sleep calculator reference cases", () => {
  let tz: string | undefined;
  beforeAll(() => {
    tz = process.env.TZ;
    process.env.TZ = "UTC";
  });
  afterAll(() => {
    if (tz === undefined) delete process.env.TZ;
    else process.env.TZ = tz;
  });
  it(`adult 30 y 7-9 h, 70 y 7-8 h, 16 y 8-10 h, 8 y 9-11 h — source: ${NSF}`, () => {
    const h = (age: number) =>
      val(calculateSleep({ mode: "wakeTime", targetTime: "07:00", age })).recommendedHours;
    expect(h(30)).toEqual({ min: 7, max: 9 });
    expect(h(70)).toEqual({ min: 7, max: 8 });
    expect(h(16)).toEqual({ min: 8, max: 10 });
    expect(h(8)).toEqual({ min: 9, max: 11 });
  });
  it(`wake 07:00 -> bed 9:45 PM (6 cycles = 9 h + 15 min), 11:15 PM (5 cycles) — source: ${CYC}`, () => {
    const r = val(calculateSleep({ mode: "wakeTime", targetTime: "07:00", age: 30 }));
    expect(norm(r.cycleTimes.find((c) => c.cycles === 6)?.time ?? "")).toBe("09:45 PM");
    expect(norm(r.cycleTimes.find((c) => c.cycles === 5)?.time ?? "")).toBe("11:15 PM");
  });
  it(`bed 23:00 -> wake 6:45 AM (5 cycles + 15 min), 8:15 AM (6 cycles) — source: ${CYC}`, () => {
    const r = val(calculateSleep({ mode: "bedTime", targetTime: "23:00", age: 30 }));
    expect(norm(r.cycleTimes.find((c) => c.cycles === 5)?.time ?? "")).toBe("06:45 AM");
    expect(norm(r.cycleTimes.find((c) => c.cycles === 6)?.time ?? "")).toBe("08:15 AM");
  });
  it(`5 cycles duration string is 7h 45m — source: ${CYC}`, () => {
    const r = val(calculateSleep({ mode: "bedTime", targetTime: "23:00", age: 30 }));
    expect(r.cycleTimes.find((c) => c.cycles === 5)?.duration).toBe("7h 45m");
  });
});
