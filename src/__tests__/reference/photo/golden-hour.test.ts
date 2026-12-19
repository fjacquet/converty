import { describe, expect, it } from "vitest";
import { getSunTimes } from "@/lib/converters/photo/sun-position";

const LAT = 46.5197;
const LNG = 6.6323;
const utcMin = (d: Date | null) => (d ? d.getUTCHours() * 60 + d.getUTCMinutes() : Number.NaN);
const hm = (h: number, m: number) => h * 60 + m;
const REF =
  "NOAA Solar Calculator algorithm (https://gml.noaa.gov/grad/solcalc/), computed with python astral time_at_elevation";

// golden-hour page: uses getSunTimes / getTimeUntilGoldenHour; golden = sunrise..+6 deg, blue = -6..-4 deg (astral time_at_elevation)
describe("golden / blue hour, Lausanne 2024-06-21 (UTC)", () => {
  it(`golden hour morning ends 04:27Z, evening starts 18:44Z; blue hour morning 03:01-03:16Z, evening 19:54-20:10Z — source: ${REF}`, () => {
    const t = getSunTimes(new Date("2024-06-21T12:00:00Z"), LAT, LNG);
    expect(Math.abs(utcMin(t.goldenHourMorningEnd) - hm(4, 27))).toBeLessThanOrEqual(1);
    expect(Math.abs(utcMin(t.goldenHourEveningStart) - hm(18, 44))).toBeLessThanOrEqual(1);
    expect(Math.abs(utcMin(t.blueHourMorningStart) - hm(3, 1))).toBeLessThanOrEqual(1);
    expect(Math.abs(utcMin(t.blueHourMorningEnd) - hm(3, 16))).toBeLessThanOrEqual(1);
    expect(Math.abs(utcMin(t.blueHourEveningStart) - hm(19, 54))).toBeLessThanOrEqual(1);
    expect(Math.abs(utcMin(t.blueHourEveningEnd) - hm(20, 10))).toBeLessThanOrEqual(1);
  });
  it(`2024-12-21 golden hour morning ends 08:05Z, evening starts 14:59Z — source: ${REF}`, () => {
    const t = getSunTimes(new Date("2024-12-21T12:00:00Z"), LAT, LNG);
    expect(Math.abs(utcMin(t.goldenHourMorningEnd) - hm(8, 5))).toBeLessThanOrEqual(1);
    expect(Math.abs(utcMin(t.goldenHourEveningStart) - hm(14, 59))).toBeLessThanOrEqual(1);
  });
});
