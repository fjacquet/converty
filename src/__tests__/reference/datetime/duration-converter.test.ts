import { describe, expect, it } from "vitest";
import { convertDuration } from "@/lib/converters/datetime/duration-converter";

function conv(value: string, unit: Parameters<typeof convertDuration>[0]["unit"]) {
  const r = convertDuration({ value, unit });
  if (!r.ok) throw new Error(r.error);
  return r.value;
}

describe("duration converter", () => {
  it("1 week = 604800 s = 168 h = 7 d — source: SI second / civil units (NIST SP 811 App. B.8)", () => {
    const r = conv("1", "weeks");
    expect([r.seconds, r.hours, r.days]).toEqual([604800, 168, 7]);
  });

  it("1 Gregorian year = 31556952 s (365.2425 d) — source: Wikipedia 'Year' / Gregorian calendar mean year", () => {
    expect(conv("1", "years").seconds).toBe(31556952);
  });

  it("1,000,000 s = 11.574074 d = 1 wk 4 d 13 h 46 min 40 s — source: Python divmod", () => {
    const r = conv("1000000", "seconds");
    expect(r.days).toBeCloseTo(11.574074, 6);
    expect(r.timeComponents).toEqual([
      { count: 1, unitKey: "week" },
      { count: 4, unitKey: "day" },
      { count: 13, unitKey: "hour" },
      { count: 46, unitKey: "minute" },
      { count: 40, unitKey: "second" },
    ]);
  });

  it.fails("59.6 s decomposes into 59 s / 1 min, never '60 seconds' — source: sexagesimal definition (0 <= s < 60)", () => {
    // v8-bug: Math.round(remaining % 60) yields {second: 60}; expected no component with count 60
    const r = conv("59.6", "seconds");
    expect(r.timeComponents.some((c) => c.unitKey === "second" && c.count >= 60)).toBe(false);
  });

  it.fails("-90061 s keeps its sign on every component — source: arithmetic (-(1 d 1 h 1 min 1 s))", () => {
    // v8-bug: only the 'year' component is negated; expected all counts < 0, actual positive counts
    const r = conv("-90061", "seconds");
    expect(r.timeComponents.every((c) => c.count < 0)).toBe(true);
  });
});
