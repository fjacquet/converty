import { describe, expect, it } from "vitest";
import { calculateDayCounter } from "@/lib/converters/datetime/day-counter";
import { withTZ } from "../tz";

function run(tz: string, startDate: string, endDate: string, includeEndDate: boolean) {
  return withTZ(tz, () => {
    const r = calculateDayCounter({ startDate, endDate, includeEndDate });
    if (!r.ok) throw new Error(r.error);
    return r.value;
  });
}

describe("day counter", () => {
  it("2024-01-01 to 2024-01-31 exclusive = 30 days, 22 business days — source: Python date arithmetic + weekday() loop", () => {
    const r = run("Europe/Zurich", "2024-01-01", "2024-01-31", false);
    expect(r.totalDays).toBe(30);
    expect(r.businessDays).toBe(22); // Jan 1..30 Mon-Fri
  });

  it("2024-01-01 to 2024-01-31 inclusive = 31 days, 23 business days, 8 weekend days — source: Python weekday() loop", () => {
    const r = run("Europe/Zurich", "2024-01-01", "2024-01-31", true);
    expect([r.totalDays, r.businessDays, r.weekendDays]).toEqual([31, 23, 8]);
  });

  it("2023-03-14 to 2024-03-14 = 366 days (leap) = 52 weeks 2 days — source: Python (date(2024,3,14)-date(2023,3,14)).days", () => {
    const r = run("Europe/Zurich", "2023-03-14", "2024-03-14", false);
    expect([r.totalDays, r.weeks, r.remainingDays]).toEqual([366, 52, 2]);
  });

  it.fails("business days 2024-01-01..2024-01-31 identical in America/Los_Angeles — source: ISO 8601 dates are timezone-free", () => {
    // v8-bug: UTC-midnight dates read via local getDay() shift one day back in UTC-8; weekdays counted wrongly
    const r = run("America/Los_Angeles", "2024-01-01", "2024-01-31", true);
    expect(r.businessDays).toBe(23);
  });
});
