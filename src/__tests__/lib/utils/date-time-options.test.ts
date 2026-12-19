import { describe, expect, it } from "vitest";
import { ZURICH_DATE_TIME_FORMAT } from "@/lib/utils/format";

// next-intl's format.dateTime falls back to Date#toString (time-zone dependent) when Intl throws on the options.
const OPTIONS: Record<string, Intl.DateTimeFormatOptions> = {
  zurichTimestamp: ZURICH_DATE_TIME_FORMAT,
  utcDay: { dateStyle: "medium", timeZone: "UTC" },
  utcDayFull: { dateStyle: "full", timeZone: "UTC" },
};

describe.each(["en", "fr", "de", "it"])("date options in %s", (locale) => {
  it.each(Object.entries(OPTIONS))(
    "%s is valid and formats without a Date#toString fallback",
    (_n, opts) => {
      const out = new Intl.DateTimeFormat(locale, opts).format(new Date("2026-12-19T20:35:18Z"));
      expect(out).not.toMatch(/GMT[+-]\d{4} \(|Coordinated/);
    }
  );

  it("zurichTimestamp shows the Zurich time and zone", () => {
    const out = new Intl.DateTimeFormat(locale, ZURICH_DATE_TIME_FORMAT).format(
      new Date("2026-12-19T20:35:18Z")
    );
    expect(out).toMatch(/(21|9):35/);
    expect(out).toMatch(/\+1|MEZ|CET/);
  });
});

it("documents the bug: dateStyle + timeStyle + timeZoneName is rejected by Intl", () => {
  expect(
    () =>
      new Intl.DateTimeFormat("fr", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Europe/Zurich",
        timeZoneName: "short",
      })
  ).toThrow();
});
