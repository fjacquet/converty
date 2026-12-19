import { describe, expect, it } from "vitest";
import { calculateTimeDuration } from "@/lib/converters/datetime/time-duration";
import { withTZ } from "../tz";

function run(tz: string, startDate: string, startTime: string, endDate: string, endTime: string) {
  return withTZ(tz, () => {
    const r = calculateTimeDuration({ startDate, startTime, endDate, endTime });
    if (!r.ok) throw new Error(r.error);
    return r.value;
  });
}

describe("time duration", () => {
  it("2000-01-01 00:00 to 2024-01-01 00:00 = 8766 days — source: Python date subtraction", () => {
    const r = run("UTC", "2000-01-01", "00:00", "2024-01-01", "00:00");
    expect([r.years, r.totalDays]).toEqual([24, 8766]);
  });

  it("2024-02-28 12:00 to 2024-03-01 12:00 = 0 m 2 d (leap year) — source: Python datetime", () => {
    const r = run("UTC", "2024-02-28", "12:00", "2024-03-01", "12:00");
    expect([r.months, r.days, r.totalDays]).toEqual([0, 2, 2]);
  });

  it("2024-03-31 00:00 to 06:00 in Europe/Zurich = 5 elapsed hours (DST) — source: Python zoneinfo", () => {
    const r = run("Europe/Zurich", "2024-03-31", "00:00", "2024-03-31", "06:00");
    expect(r.totalHours).toBe(5);
  });

  it.fails("2024-01-31 to 2024-03-01 = 1 month 1 day — source: dateutil relativedelta (Jan31+1m=Feb29, +1d=Mar1)", () => {
    // v8-bug: single borrow leaves days negative; expected months=1 days=1, actual months=1 days=-1
    const r = run("UTC", "2024-01-31", "00:00", "2024-03-01", "00:00");
    expect([r.months, r.days]).toEqual([1, 1]);
  });
});
