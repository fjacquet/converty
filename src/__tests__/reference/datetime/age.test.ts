import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { calculateAge } from "@/lib/converters/datetime/age";
import { withTZ } from "../tz";

// "Today" is pinned with fake timers; machine timezone pinned with withTZ.
const ZURICH = "Europe/Zurich";
function age(tz: string, now: string, birthDate: string) {
  return withTZ(tz, () => {
    vi.setSystemTime(new Date(now));
    const r = calculateAge({ birthDate });
    if (!r.ok) throw new Error(r.error);
    return r.value;
  });
}

describe("age calculator", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("1990-05-15 on 2024-06-20 gives 34y 1m 5d — source: Python datetime/relativedelta rules (independent computation)", () => {
    const r = age(ZURICH, "2024-06-20T10:00:00Z", "1990-05-15");
    expect([r.years, r.months, r.days]).toEqual([34, 1, 5]);
  });

  it.fails("totalDays 1990-05-15 -> 2024-06-20 = 12455 — source: Python (date(2024,6,20)-date(1990,5,15)).days", () => {
    // v8-bug: birth date parsed as UTC midnight but today as local midnight; in Europe/Zurich (UTC+2) totalDays is 12454, expected 12455
    const r = age(ZURICH, "2024-06-20T10:00:00Z", "1990-05-15");
    expect(r.totalDays).toBe(12455);
  });

  it.fails("born 1990-01-31 on 2024-03-01 gives 34y 1m 1d — source: dateutil relativedelta semantics (Jan31+1m=Feb29, +1d)", () => {
    // v8-bug: single borrow of days leaves negative days; expected [34,1,1], actual [34,1,-1]
    const r = age(ZURICH, "2024-03-01T10:00:00Z", "1990-01-31");
    expect([r.years, r.months, r.days]).toEqual([34, 1, 1]);
  });

  it.fails("daysUntil next birthday across autumn DST end = 105 — source: Python (date(2024,12,15)-date(2024,9,1)).days", () => {
    // v8-bug: Math.ceil over a 25 h DST-end day adds one day; expected 105, actual 106
    const r = age(ZURICH, "2024-09-01T10:00:00Z", "1990-12-15");
    expect(r.nextBirthday.daysUntil).toBe(105);
  });

  it("born 2000-01-01 is Capricorn — source: Western tropical zodiac dates (Dec 22 - Jan 19)", () => {
    const r = age(ZURICH, "2024-06-20T10:00:00Z", "2000-01-01");
    expect(r.zodiacSign).toBe("capricorn");
  });

  it.fails("born 2000-01-01 is Rabbit (before Chinese New Year 2000-02-05) — source: Hong Kong Observatory Gregorian-Lunar calendar", () => {
    // v8-bug: Chinese zodiac = year % 12, ignores lunar new year; expected rabbit, actual dragon
    const r = age(ZURICH, "2024-06-20T10:00:00Z", "2000-01-01");
    expect(r.chineseZodiac).toBe("rabbit");
  });

  it("born 1996-07-01 is Rat — source: Chinese zodiac cycle (1996 = Bing-Zi, Rat)", () => {
    const r = age(ZURICH, "2024-06-20T10:00:00Z", "1996-07-01");
    expect(r.chineseZodiac).toBe("rat");
  });

  it.fails("1990-05-15 on 2024-06-20 in America/Los_Angeles still gives 34y 1m 5d — source: ISO 8601 calendar date is timezone-independent", () => {
    // v8-bug: birth date parsed as UTC midnight, read in local time; expected [34,1,5], actual [34,1,6]
    const r = age("America/Los_Angeles", "2024-06-20T19:00:00Z", "1990-05-15");
    expect([r.years, r.months, r.days]).toEqual([34, 1, 5]);
  });
});
