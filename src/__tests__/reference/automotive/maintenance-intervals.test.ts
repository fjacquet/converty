import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  calculateMFKDue,
  calculateNextService,
  getServiceById,
} from "@/lib/converters/automotive/maintenance-intervals";

const VTS =
  "Swiss VTS (SR 741.41) Art. 33 para. 2 let. c no. 1: passenger cars first inspection 5 years (at latest 6) after first registration, then after 3 years, then every 2 years — fedlex.admin.ch/eli/cc/1995/4425_4425_4425";
const ymd = (d: Date) => d.toISOString().slice(0, 10);

describe("maintenance-intervals reference cases", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-19T12:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("service due arithmetic: oil last at 100,000 km, odometer 108,000, interval 15,000 km -> due at 115,000 km, 7,000 km remaining, status ok — source: arithmetic on the table interval", () => {
    const oil = getServiceById("oil_synthetic")!;
    expect(oil.intervalKm).toBe(15000);
    const r = calculateNextService(oil, 108000, 100000, null, 1000);
    expect(r.nextDueKm).toBe(115000);
    expect(r.kmRemaining).toBe(7000);
    expect(r.status).toBe("ok");
    expect(r.progressPercent).toBeCloseTo(53.333, 2);
  });

  it("overdue by km: oil last at 100,000 km, odometer 116,000 -> overdue (1,000 km past due) — source: arithmetic", () => {
    const oil = getServiceById("oil_synthetic")!;
    const r = calculateNextService(oil, 116000, 100000, null, 1000);
    expect(r.kmRemaining).toBe(-1000);
    expect(r.status).toBe("overdue");
  });

  // v8-bug: code uses 3 years for the first inspection (data swissMFK.firstInspectionMonths=36);
  // the law says 5 years (max 6). Car registered 2025-06-01: first MFK due 2030-06-01 (code: 2028-06-01).
  it.fails(`new car registered 2025-06-01: first MFK due 2030-06-01 — source: ${VTS}`, () => {
    const r = calculateMFKDue(new Date("2025-06-01T00:00:00Z"));
    expect(r.isFirstInspection).toBe(true);
    expect(ymd(r.dueDate)).toBe("2030-06-01");
  });

  // v8-bug: second inspection 3 years after the first (5+3): car registered 2020-01-01 -> next MFK 2028-01-01 (code: 2027-01-01).
  it.fails(`car registered 2020-01-01 (first MFK at 5 y): second MFK due 2028-01-01 — source: ${VTS}`, () => {
    const r = calculateMFKDue(new Date("2020-01-01T12:00:00Z"));
    expect(ymd(r.dueDate)).toBe("2028-01-01");
  });

  // v8-bug: code switches to a 12-month cycle for vehicles >= 8 years old; the law has no annual
  // passenger-car inspection (every 2 years after the second). Registered 2014-06-01: 2019, 2022, 2024, 2026, next 2028-06-01 (code: 2027-06-01).
  it.fails(`12-year-old car registered 2014-06-01: next MFK 2028-06-01 (no yearly inspection) — source: ${VTS}`, () => {
    const r = calculateMFKDue(new Date("2014-06-01T12:00:00Z"));
    expect(ymd(r.dueDate)).toBe("2028-06-01");
  });
});
