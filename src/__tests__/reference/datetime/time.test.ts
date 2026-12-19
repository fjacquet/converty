import { describe, expect, it } from "vitest";
import { calculateTime } from "@/lib/converters/datetime/time";

function run(
  startTime: string,
  operation: "add" | "subtract",
  hours: string,
  minutes: string,
  seconds: string
) {
  const r = calculateTime({ startTime, operation, hours, minutes, seconds });
  if (!r.ok) throw new Error(r.error);
  return r.value;
}

describe("time calculator", () => {
  it("23:30:00 + 1:45:00 = 01:15:00 next day — source: Python timedelta modulo 24 h", () => {
    const r = run("23:30:00", "add", "1", "45", "0");
    expect([r.formatted24h, r.dayChange, r.crossesMidnight]).toEqual(["01:15:00", 1, true]);
  });

  it("00:30:00 - 1 h = 23:30:00 previous day, 11:30:00 PM — source: Python timedelta; ISO 8601 24-hour clock", () => {
    const r = run("00:30:00", "subtract", "1", "0", "0");
    expect([r.formatted24h, r.dayChange, r.formatted12h, r.period]).toEqual([
      "23:30:00",
      -1,
      "11:30:00",
      "PM",
    ]);
  });

  it("12-hour clock: 00:00 = 12:00:00 AM, 12:00 = 12:00:00 PM — source: ISO 8601 / NIST time conventions", () => {
    expect(run("00:00:00", "add", "0", "0", "0")).toMatchObject({
      formatted12h: "12:00:00",
      period: "AM",
    });
    expect(run("12:00:00", "add", "0", "0", "0")).toMatchObject({
      formatted12h: "12:00:00",
      period: "PM",
    });
  });

  it("10:00 + 50 h = 12:00 two days later — source: Python timedelta", () => {
    const r = run("10:00", "add", "50", "0", "0");
    expect([r.formatted24h, r.dayChange]).toEqual(["12:00:00", 2]);
  });
});
