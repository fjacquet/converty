import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { calculatePeriod } from "@/lib/converters/health/period-calculator";
import { val } from "./_helpers";

const SRC =
  "Cycle day 1 = first day of bleeding (ACOG https://www.acog.org/womens-health/faqs/your-first-period); ovulation ~14 d before next period";

describe("Period reference cases (TZ=UTC, fake clock)", () => {
  let tz: string | undefined;
  beforeEach(() => {
    tz = process.env.TZ;
    process.env.TZ = "UTC";
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    if (tz === undefined) delete process.env.TZ;
    else process.env.TZ = tz;
  });
  const run = (today: string) => {
    vi.setSystemTime(new Date(`${today}T10:00:00Z`));
    return val(calculatePeriod({ lastPeriodDate: "2024-03-10", cycleLength: 28, periodLength: 5 }));
  };
  it(`14 days after LMP: next period 2024-04-07, ovulation 2024-03-24, in 14 days — source: ${SRC}`, () => {
    const r = run("2024-03-24");
    expect(r.nextPeriodDate).toBe("2024-04-07");
    expect(r.daysUntilNextPeriod).toBe(14);
    expect(r.ovulationDate).toBe("2024-03-24");
  });
  it(`day before next period: 1 day left — source: ${SRC}`, () => {
    expect(run("2024-04-06").daysUntilNextPeriod).toBe(1);
  });
  it(`fertile window 2024-03-19..2024-03-25 — source: ${SRC}`, () => {
    const r = run("2024-03-12");
    expect(r.fertileWindowStart).toBe("2024-03-19");
    expect(r.fertileWindowEnd).toBe("2024-03-25");
  });
  it(`upcoming periods follow every 28 days: 04-07, 05-05 — source: ${SRC}`, () => {
    const r = run("2024-03-24");
    expect(r.upcomingPeriods[0].startDate).toBe("2024-04-07");
    expect(r.upcomingPeriods[1].startDate).toBe("2024-05-05");
    expect(r.upcomingPeriods[0].endDate).toBe("2024-04-11");
  });
  // v8-bug: on the first day of bleeding (today == LMP) cycle day is computed as 28 (d mod L, 0 -> L) instead of 1,
  // so the phase is "luteal" with phaseDay 1 and the ovulation date jumps to the NEXT cycle (2024-04-21).
  it.fails(`today = LMP (cycle day 1) is menstrual phase day 1 — source: ${SRC}`, () => {
    const r = run("2024-03-10");
    expect(r.currentPhase).toBe("menstrual");
    expect(r.phaseDay).toBe(1);
  });
  it.fails(`today = LMP: this cycle's ovulation is 2024-03-24 — source: ${SRC}`, () => {
    expect(run("2024-03-10").ovulationDate).toBe("2024-03-24");
  });
  // v8-bug: cycle day is off by one everywhere (day 3 of bleeding is reported as day 2).
  it.fails(`2024-03-12 is cycle day 3, still menstrual (period 5 d); 2024-03-14 day 5 menstrual, 03-15 day 6 follicular — source: ${SRC}`, () => {
    expect(run("2024-03-14").currentPhase).toBe("menstrual");
    expect(run("2024-03-14").phaseDay).toBe(5);
  });
});
