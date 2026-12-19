import { describe, expect, it } from "vitest";
import { calculateDate } from "@/lib/converters/datetime/date";
import { withTZ } from "../tz";

const base = { years: "", months: "", weeks: "", days: "" };
function run(
  tz: string,
  startDate: string,
  operation: "add" | "subtract",
  o: Partial<typeof base>
) {
  return withTZ(tz, () => {
    const r = calculateDate({ startDate, operation, ...base, ...o });
    if (!r.ok) throw new Error(r.error);
    return r.value;
  });
}

describe("date calculator (add/subtract)", () => {
  it("2024-01-01 + 100 days = Wednesday, April 10, 2024 — source: Python date.fromordinal(toordinal()+100)", () => {
    const r = run("Europe/Zurich", "2024-01-01", "add", { days: "100" });
    expect(r.formattedDate).toBe("Wednesday, April 10, 2024");
    expect(r.dayOfWeekKey).toBe("wednesday");
    expect(r.daysFromStart).toBe(100);
  });

  it("2024-03-15 - 45 days = 2024-01-30 — source: Python date arithmetic", () => {
    const r = run("Europe/Zurich", "2024-03-15", "subtract", { days: "45" });
    expect(r.formattedDate).toBe("Tuesday, January 30, 2024");
  });

  it.fails("2024-01-31 + 1 month = Feb 29, 2024 (end-of-month clamp) — source: Excel EDATE / dateutil relativedelta", () => {
    // v8-bug: JS setMonth overflows; expected Thursday, February 29, 2024, actual Saturday, March 2, 2024
    const r = run("Europe/Zurich", "2024-01-31", "add", { months: "1" });
    expect(r.formattedDate).toBe("Thursday, February 29, 2024");
  });

  it.fails("2024-02-29 + 1 year = Feb 28, 2025 — source: dateutil relativedelta(years=1)", () => {
    // v8-bug: expected Friday, February 28, 2025, actual Saturday, March 1, 2025
    const r = run("Europe/Zurich", "2024-02-29", "add", { years: "1" });
    expect(r.formattedDate).toBe("Friday, February 28, 2025");
  });

  it.fails("2024-01-01 + 100 days is the same date in America/Los_Angeles — source: ISO 8601 dates carry no timezone", () => {
    // v8-bug: '2024-01-01' parsed as UTC midnight then read in local time: expected April 10, actual April 9 (Tuesday)
    const r = run("America/Los_Angeles", "2024-01-01", "add", { days: "100" });
    expect(r.formattedDate).toBe("Wednesday, April 10, 2024");
  });
});
