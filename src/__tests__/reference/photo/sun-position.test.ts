import { describe, expect, it } from "vitest";
import { getSunPosition, getSunTimes } from "@/lib/converters/photo/sun-position";

// Lausanne 46.5197N 6.6323E. Expected values: NOAA/Meeus algorithm via python `astral` 3.2
// (sunrise/sunset/twilight, +/-1 min as NOAA states) and JPL-grade `ephem` for geometric altitude/azimuth.
const LAT = 46.5197;
const LNG = 6.6323;
const utcMin = (d: Date | null) => (d ? d.getUTCHours() * 60 + d.getUTCMinutes() : Number.NaN);
const hm = (h: number, m: number) => h * 60 + m;
const REF =
  "NOAA Solar Calculator algorithm (https://gml.noaa.gov/grad/solcalc/), computed with python astral";

describe("sun position, Lausanne", () => {
  it(`2024-06-21 10:00Z altitude 60.0 / azimuth 132.1 — source: ephem (pyephem, XEphem), ${REF}`, () => {
    const p = getSunPosition(new Date("2024-06-21T10:00:00Z"), LAT, LNG);
    expect(p.altitude).toBeCloseTo(60.0, 0);
    expect(p.azimuth).toBeCloseTo(132.1, 0);
  });
  it(`2024-12-21 10:00Z altitude 17.0 / azimuth 158.0 — source: ephem, ${REF}`, () => {
    const p = getSunPosition(new Date("2024-12-21T10:00:00Z"), LAT, LNG);
    expect(p.altitude).toBeCloseTo(17.0, 0);
    expect(p.azimuth).toBeCloseTo(158.0, 0);
  });
  it(`2024-06-21 19:00Z (evening, west side) altitude 3.5 / azimuth 301.0 — source: ephem`, () => {
    const p = getSunPosition(new Date("2024-06-21T19:00:00Z"), LAT, LNG);
    expect(p.altitude).toBeCloseTo(3.5, 0);
    expect(p.azimuth).toBeCloseTo(301.0, 0);
  });
});

describe("sun times, Lausanne (UTC minutes, tolerance 1 min)", () => {
  it(`2024-06-21 sunrise 03:40Z, solar noon 11:35Z, sunset 19:30Z — source: ${REF}`, () => {
    const t = getSunTimes(new Date("2024-06-21T12:00:00Z"), LAT, LNG);
    expect(Math.abs(utcMin(t.sunrise) - hm(3, 40))).toBeLessThanOrEqual(1);
    expect(Math.abs(utcMin(t.solarNoon) - hm(11, 35))).toBeLessThanOrEqual(1);
    expect(Math.abs(utcMin(t.sunset) - hm(19, 30))).toBeLessThanOrEqual(1);
  });
  it(`2024-12-21 sunrise 07:15Z, noon 11:32Z, sunset 15:49Z — source: ${REF}`, () => {
    const t = getSunTimes(new Date("2024-12-21T12:00:00Z"), LAT, LNG);
    expect(Math.abs(utcMin(t.sunrise) - hm(7, 15))).toBeLessThanOrEqual(1);
    expect(Math.abs(utcMin(t.solarNoon) - hm(11, 32))).toBeLessThanOrEqual(1);
    expect(Math.abs(utcMin(t.sunset) - hm(15, 49))).toBeLessThanOrEqual(1);
  });
  it(`2024-12-21 civil 06:39-16:24Z, nautical 06:00-17:02Z, astronomical 05:24-17:39Z — source: ${REF}`, () => {
    const t = getSunTimes(new Date("2024-12-21T12:00:00Z"), LAT, LNG);
    expect(Math.abs(utcMin(t.civilTwilightStart) - hm(6, 39))).toBeLessThanOrEqual(1);
    expect(Math.abs(utcMin(t.civilTwilightEnd) - hm(16, 24))).toBeLessThanOrEqual(1);
    expect(Math.abs(utcMin(t.nauticalTwilightStart) - hm(6, 0))).toBeLessThanOrEqual(1);
    expect(Math.abs(utcMin(t.nauticalTwilightEnd) - hm(17, 2))).toBeLessThanOrEqual(1);
    expect(Math.abs(utcMin(t.astronomicalTwilightStart) - hm(5, 24))).toBeLessThanOrEqual(1);
    expect(Math.abs(utcMin(t.astronomicalTwilightEnd) - hm(17, 39))).toBeLessThanOrEqual(1);
  });
  it(`2024-06-21 astronomical twilight 00:50-22:20Z — source: ${REF}`, () => {
    const t = getSunTimes(new Date("2024-06-21T12:00:00Z"), LAT, LNG);
    expect(Math.abs(utcMin(t.astronomicalTwilightStart) - hm(0, 50))).toBeLessThanOrEqual(1);
    expect(Math.abs(utcMin(t.astronomicalTwilightEnd) - hm(22, 20))).toBeLessThanOrEqual(1);
  });
});
