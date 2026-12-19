import { afterEach, describe, expect, it, vi } from "vitest";
import { calculateDueDate } from "@/lib/converters/health/pregnancy-due-date";
import { val } from "./_helpers";

const ACOG =
  "ACOG Committee Opinion 700 'Methods for Estimating the Due Date' https://www.acog.org/clinical/clinical-guidance/committee-opinion/articles/2017/05/methods-for-estimating-the-due-date";

afterEach(() => vi.useRealTimers());

describe("Pregnancy due date reference cases", () => {
  it(`LMP 2024-01-01, 28-day cycle -> due 2024-10-07 (LMP + 280 d) — source: ${ACOG}`, () => {
    expect(val(calculateDueDate({ calculationMethod: "lmp", date: "2024-01-01" })).dueDate).toBe(
      "2024-10-07"
    );
  });
  it(`LMP 2024-01-01, 32-day cycle -> 2024-10-11 (Naegele +4 d) — source: ${ACOG}`, () => {
    expect(
      val(calculateDueDate({ calculationMethod: "lmp", date: "2024-01-01", cycleLength: 32 }))
        .dueDate
    ).toBe("2024-10-11");
  });
  it(`ultrasound 12w3d on 2024-04-01 -> due 2024-10-11 (280 - 87 d) — source: ${ACOG}`, () => {
    expect(
      val(
        calculateDueDate({
          calculationMethod: "ultrasound",
          date: "2024-04-01",
          ultrasoundWeeks: 12,
          ultrasoundDays: 3,
        })
      ).dueDate
    ).toBe("2024-10-11");
  });
  it(`conception 2024-03-01 -> due 2024-11-22 (266 d) — source: ${ACOG}`, () => {
    expect(
      val(calculateDueDate({ calculationMethod: "conception", date: "2024-03-01" })).dueDate
    ).toBe("2024-11-22");
  });
  // v8-bug: page option is labelled "IVF transfer date" but code adds 266 d (valid only for a day-0 / oocyte retrieval date).
  // A day-5 blastocyst transfer on 2024-03-01 -> due 2024-11-17 (transfer + 261 d); day-3 -> +263 d. Code returns 2024-11-22 (5 days late).
  it.fails(`IVF day-5 transfer 2024-03-01 -> due 2024-11-17 — source: ${ACOG}`, () => {
    expect(val(calculateDueDate({ calculationMethod: "ivf", date: "2024-03-01" })).dueDate).toBe(
      "2024-11-17"
    );
  });
  it(`gestational age 12w0d (LMP + 84 d) is trimester 1 — source: ${ACOG}`, () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2024-03-25T12:00:00Z"));
    const r = val(calculateDueDate({ calculationMethod: "lmp", date: "2024-01-01" }));
    expect([r.currentWeeks, r.currentDays, r.trimester]).toEqual([12, 0, 1]);
  });
  // v8-bug: code ends trimester 1 at 13w0d (weeks < 13). ACOG/WHO: first trimester runs through 13w6d, second 14w0d-27w6d, third from 28w0d.
  it.fails(`gestational age 13w0d is still trimester 1 — source: ${ACOG}`, () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2024-04-01T12:00:00Z"));
    expect(val(calculateDueDate({ calculationMethod: "lmp", date: "2024-01-01" })).trimester).toBe(
      1
    );
  });
  it.fails(`gestational age 27w0d is still trimester 2 (third starts at 28w0d) — source: ${ACOG}`, () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2024-07-08T12:00:00Z"));
    expect(val(calculateDueDate({ calculationMethod: "lmp", date: "2024-01-01" })).trimester).toBe(
      2
    );
  });
  it(`gestational age 28w0d is trimester 3 — source: ${ACOG}`, () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2024-07-15T12:00:00Z"));
    expect(val(calculateDueDate({ calculationMethod: "lmp", date: "2024-01-01" })).trimester).toBe(
      3
    );
  });
});
