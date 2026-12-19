import { describe, expect, it } from "vitest";
import { calculateSpotStars } from "@/lib/converters/photo/spot-stars";

// NPF rule: t = (35 N + 30 p) / (F cos(dec)) — Frederic Michaud, https://www.photopills.com/articles/npf-rule ;
// 500 rule = 500/(F*crop). Values by python3.
const ff = { sensorWidth: 36, accuracy: "default" as const };
describe("spot-stars", () => {
  it("FF 22.12 MP (p=6.25 um, Canon 5D III class) 24mm f/2.8 dec 0: NPF 11.9 s — source: PhotoPills NPF rule", () => {
    const r = calculateSpotStars({
      ...ff,
      focalLength: 24,
      aperture: 2.8,
      megapixels: 22.1184,
      declination: 0,
    });
    expect(r.npfRule).toBeCloseTo(11.9, 1);
  });
  it("FF 24 MP (p=6.0) 14mm f/2.8 dec 0: NPF 19.9 s; dec 60: 39.7 s — source: PhotoPills NPF rule", () => {
    expect(
      calculateSpotStars({ ...ff, focalLength: 14, aperture: 2.8, megapixels: 24, declination: 0 })
        .npfRule
    ).toBeCloseTo(19.9, 1);
    expect(
      calculateSpotStars({ ...ff, focalLength: 14, aperture: 2.8, megapixels: 24, declination: 60 })
        .npfRule
    ).toBeCloseTo(39.7, 1);
  });
  it("FF 24mm: 500 rule 20.8 s, 400 rule 16.7 s — source: 500/F, 400/F", () => {
    const r = calculateSpotStars({
      ...ff,
      focalLength: 24,
      aperture: 2.8,
      megapixels: 24,
      declination: 0,
    });
    expect(r.rule500).toBeCloseTo(20.8, 1);
    expect(r.rule400).toBeCloseTo(16.7, 1);
  });
  it("recommended is capped at 30 s even when NPF is longer — source: product rule (30 s typical max), NPF 14mm dec 60 = 39.7 s", () => {
    const r = calculateSpotStars({
      ...ff,
      focalLength: 14,
      aperture: 2.8,
      megapixels: 24,
      declination: 60,
    });
    expect(r.recommended).toBe(30);
  });
});
