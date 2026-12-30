import { describe, expect, it } from "vitest";
import { todayLocalISO } from "@/lib/utils/format";

describe("todayLocalISO", () => {
  it("returns the visitor's calendar day, not the UTC day", () => {
    // 00:30 local on 2026-12-19: UTC is still the 18th in any zone east of UTC
    expect(todayLocalISO(new Date(2026, 11, 19, 0, 30))).toBe("2026-12-19");
    expect(todayLocalISO(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});
