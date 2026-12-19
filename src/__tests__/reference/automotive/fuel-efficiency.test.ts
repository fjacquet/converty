import { describe, expect, it } from "vitest";
import {
  calculateFuelEfficiency,
  lPer100kmToMpgUK,
  lPer100kmToMpgUS,
} from "@/lib/converters/automotive/fuel-efficiency";
import { val } from "../_helpers";

// Constants: mpg(US) = 100 x 3.785411784 / 1.609344 / (L/100km) = 235.2146 / x; mpg(UK) = 282.4811 / x
// Source: NIST SP 811 (US gal = 3.785411784 L, UK gal = 4.54609 L, mile = 1.609344 km); US EPA / Wikipedia "Fuel economy in automobiles".
describe("fuel-efficiency reference cases", () => {
  it("8 L/100 km = 29.40 mpg (US) = 35.31 mpg (UK) = 12.5 km/L — source: NIST SP 811 gallon and mile definitions", () => {
    expect(lPer100kmToMpgUS(8)).toBeCloseTo(29.401823, 4);
    expect(lPer100kmToMpgUK(8)).toBeCloseTo(35.310132, 4);
    const r = val(calculateFuelEfficiency({ mode: "tripPlanning", consumptionLPer100km: 8 }));
    expect(r.kmPerL).toBeCloseTo(12.5, 8);
    expect(r.mpgUS).toBeCloseTo(29.4018, 3);
  });

  it("consumption: 45 L over 600 km = 7.5 L/100 km = 13.33 km/L = 31.36 mpg (US) — source: definition L/100km", () => {
    const r = val(
      calculateFuelEfficiency({
        mode: "consumption",
        distanceKm: 600,
        fuelLiters: 45,
        fuelPricePerLiter: 1.9,
        annualDistanceKm: 15000,
      })
    );
    expect(r.lPer100km).toBeCloseTo(7.5, 8);
    expect(r.kmPerL).toBeCloseTo(13.3333, 4);
    expect(r.mpgUS).toBeCloseTo(31.3619, 3);
    expect(r.costPer100km).toBeCloseTo(14.25, 8);
    expect(r.annualCost).toBeCloseTo(2137.5, 6);
  });

  it("trip: 450 km at 6.2 L/100 km = 27.9 L, at 1.85/L = 51.615 — source: arithmetic", () => {
    const r = val(
      calculateFuelEfficiency({
        mode: "tripPlanning",
        consumptionLPer100km: 6.2,
        tripDistanceKm: 450,
        fuelPricePerLiter: 1.85,
      })
    );
    expect(r.tripFuelNeeded).toBeCloseTo(27.9, 8);
    expect(r.tripCost).toBeCloseTo(51.615, 6);
  });

  it("comparison: 8 vs 6 L/100 km at 1.90/L over 15,000 km saves 3.80 per 100 km = 570 per year; vehicle 2 is better — source: arithmetic", () => {
    const r = val(
      calculateFuelEfficiency({
        mode: "comparison",
        vehicle1LPer100km: 8,
        vehicle2LPer100km: 6,
        fuelPricePerLiter: 1.9,
        comparisonDistanceKm: 15000,
      })
    );
    expect(r.moreEfficientVehicle).toBe(2);
    expect(r.savingsPer100km).toBeCloseTo(3.8, 8);
    expect(r.annualSavings).toBeCloseTo(570, 6);
  });
});
