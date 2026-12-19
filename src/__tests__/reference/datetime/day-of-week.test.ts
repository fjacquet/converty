import { describe, expect, it } from "vitest";
import { calculateDayOfWeek } from "@/lib/converters/datetime/day-of-week";
import { withTZ } from "../tz";

function run(tz: string, date: string) {
  return withTZ(tz, () => {
    const r = calculateDayOfWeek({ date });
    if (!r.ok) throw new Error(r.error);
    return r.value;
  });
}

describe("day of week", () => {
  it("1969-07-20 is a Sunday, 2000-02-29 a Tuesday — source: Python date.strftime('%A') / Moon landing record", () => {
    expect(run("Europe/Zurich", "1969-07-20").dayOfWeekKey).toBe("sunday");
    expect(run("Europe/Zurich", "2000-02-29").dayOfWeekKey).toBe("tuesday");
  });

  it("2024-02-29: day 60 of year, 306 days left, Q1, Thursday — source: Python timetuple().tm_yday", () => {
    const r = run("Europe/Zurich", "2024-02-29");
    expect([r.dayNumber, r.dayOfYear, r.daysLeftInYear, r.quarter]).toEqual([4, 60, 306, 1]);
  });

  it.fails("2021-01-03 is ISO week 53 — source: ISO 8601 week date (Python isocalendar() = 2020-W53-7)", () => {
    // v8-bug: weekNumber uses a US-style Sunday-based count; expected 53, actual 2
    expect(run("Europe/Zurich", "2021-01-03").weekNumber).toBe(53);
  });

  it.fails("2024-12-30 is ISO week 1 (of 2025) — source: ISO 8601 / Python isocalendar() = 2025-W01-1", () => {
    // v8-bug: expected 1, actual 53
    expect(run("Europe/Zurich", "2024-12-30").weekNumber).toBe(1);
  });

  it("2024-02-29 is ISO week 9 — source: Python isocalendar() = 2024-W09-4", () => {
    expect(run("Europe/Zurich", "2024-02-29").weekNumber).toBe(9);
  });

  it.fails("2024-07-01 is a Monday, day 183 in America/Los_Angeles too — source: Python (timezone-free calendar date)", () => {
    // v8-bug: UTC-midnight date read in local time; expected monday/183, actual sunday/182
    const r = run("America/Los_Angeles", "2024-07-01");
    expect([r.dayOfWeekKey, r.dayOfYear]).toEqual(["monday", 183]);
  });
});
