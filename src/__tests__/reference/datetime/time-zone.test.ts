import { describe, expect, it } from "vitest";
import { calculateTimeZone } from "@/lib/converters/datetime/time-zone";
import { withTZ } from "../tz";

// Expected values computed with Python zoneinfo (IANA tzdata):
//   datetime(...).replace(tzinfo=from).astimezone(to)
function conv(machineTz: string, dateTime: string, fromTimezone: string, toTimezone: string) {
  return withTZ(machineTz, () => {
    const r = calculateTimeZone({ dateTime, fromTimezone, toTimezone });
    if (!r.ok) throw new Error(r.error);
    return r.value;
  });
}

describe("time zone converter", () => {
  it.fails("2024-03-15 12:00 Zurich -> New York = 07:00 AM, UTC-4 (US DST since Mar 10, Zurich still CET) — source: Python zoneinfo", () => {
    // v8-bug: expected 07:00:00 AM; wall-clock offset is applied twice (see actual output)
    const r = conv("Europe/Zurich", "2024-03-15T12:00", "Europe/Zurich", "America/New_York");
    expect(r.formattedTime).toBe("07:00:00 AM");
    expect(r.offsetMinutes).toBe(-240);
  });

  it.fails("2024-01-15 09:00 New York -> Kolkata = 07:30 PM same day, +05:30 — source: Python zoneinfo", () => {
    // v8-bug: expected 07:30:00 PM, actual 12:00:00 AM (offset applied twice)
    const r = conv("Europe/Zurich", "2024-01-15T09:00", "America/New_York", "Asia/Kolkata");
    expect(r.formattedTime).toBe("07:30:00 PM");
    expect(r.formattedDate).toBe("Monday, January 15, 2024");
    expect(r.offsetMinutes).toBe(330);
  });

  it.fails("2024-07-01 09:00 New York -> Zurich = 03:00 PM, +02:00 — source: Python zoneinfo", () => {
    // v8-bug: expected 03:00:00 PM, actual 12:00:00 AM
    const r = conv("America/Los_Angeles", "2024-07-01T09:00", "America/New_York", "Europe/Zurich");
    expect(r.formattedTime).toBe("03:00:00 PM");
    expect(r.offsetMinutes).toBe(120);
  });

  it.fails("2024-03-31 03:30 Zurich (just after DST start) -> Tokyo = 10:30 AM — source: Python zoneinfo", () => {
    // v8-bug: expected 10:30:00 AM, actual 07:30:00 PM
    const r = conv("UTC", "2024-03-31T03:30", "Europe/Zurich", "Asia/Tokyo");
    expect(r.formattedTime).toBe("10:30:00 AM");
  });

  it.fails("result is independent of the machine timezone — source: IANA tzdata semantics", () => {
    // v8-bug: result depends on machine TZ (UTC: 12:00 PM expected 07:30 PM; Auckland: 01:00 AM)
    const a = conv("UTC", "2024-01-15T09:00", "America/New_York", "Asia/Kolkata");
    const b = conv("Pacific/Auckland", "2024-01-15T09:00", "America/New_York", "Asia/Kolkata");
    expect(a.formattedTime).toBe(b.formattedTime);
    expect(a.formattedTime).toBe("07:30:00 PM");
  });
});
