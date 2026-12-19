import { describe, expect, it, vi } from "vitest";

// Network data is fetched live at build time; here a self-consistent fixture is used:
// network hash rate H = 700 EH/s (7e8 TH/s) and difficulty D = H * 600 / 2^32 (Bitcoin wiki "Difficulty").
vi.mock("@/lib/data/mining-data.json", () => ({
  default: {
    timestamp: "2026-12-19T00:00:00.000Z",
    source: "fixture",
    difficulty: (7e20 * 600) / 2 ** 32,
    networkHashRate: 7e8,
    btcPrice: { chf: 50000, eur: 55000, usd: 60000 },
    blockReward: 3.125,
    blocksPerDay: 144,
  },
}));

import {
  calculateMiningProfitability,
  formatBtc,
} from "@/lib/converters/crypto/mining-profitability";
import { val } from "../_helpers";

const input = {
  hashRate: 100,
  hashRateUnit: "TH/s" as const,
  powerWatts: 3250,
  electricityCost: 0.1,
  currency: "USD" as const,
};
// Expected BTC/day (Bitcoin wiki "Mining profitability"): hashrate x 86400 x reward / (difficulty x 2^32)
const expectedBtcPerDay = (100e12 * 86400 * 3.125) / (((7e20 * 600) / 2 ** 32) * 2 ** 32);

describe("mining reference cases (formula only; live difficulty/price not testable)", () => {
  it("100 TH/s on a 700 EH/s network: 6.4286e-5 BTC/day by the difficulty formula; 3.857 USD/day revenue — source: Bitcoin wiki Difficulty / Mining profitability", () => {
    const r = val(calculateMiningProfitability(input));
    expect(expectedBtcPerDay).toBeCloseTo(6.428571e-5, 10);
    expect(r.btcPerDay).toBeCloseTo(expectedBtcPerDay, 12);
    expect(r.revenuePerDay).toBeCloseTo(expectedBtcPerDay * 60000, 6);
    expect(r.btcPerYear).toBeCloseTo(expectedBtcPerDay * 365, 10);
  });

  it("3250 W at 0.10 USD/kWh = 7.80 USD/day, 234 USD/30-day month, 2847 USD/year — source: kWh = W/1000 x 24 h", () => {
    const r = val(calculateMiningProfitability(input));
    expect(r.electricityCostPerDay).toBeCloseTo(7.8, 8);
    expect(r.electricityCostPerMonth).toBeCloseTo(234, 8);
    expect(r.electricityCostPerYear).toBeCloseTo(2847, 6);
    expect(r.profitPerDay).toBeCloseTo(expectedBtcPerDay * 60000 - 7.8, 6);
    expect(r.isProfitable).toBe(false);
  });

  it("hash-rate units: 100,000 GH/s = 100 TH/s; 0.1 PH/s = 100 TH/s — source: SI prefixes", () => {
    const a = val(
      calculateMiningProfitability({ ...input, hashRate: 100000, hashRateUnit: "GH/s" })
    );
    const b = val(calculateMiningProfitability({ ...input, hashRate: 0.1, hashRateUnit: "PH/s" }));
    expect(a.btcPerDay).toBeCloseTo(expectedBtcPerDay, 12);
    expect(b.btcPerDay).toBeCloseTo(expectedBtcPerDay, 12);
  });

  it("ROI = hardware cost / daily profit when profitable: free power, 2000 USD hardware — source: payback period definition", () => {
    const r = val(
      calculateMiningProfitability({ ...input, electricityCost: 0, hardwareCost: 2000 })
    );
    expect(r.roiDays).toBeCloseTo(2000 / (expectedBtcPerDay * 60000), 4);
    expect(r.roiMonths).toBeCloseTo(r.roiDays! / 30, 8);
  });

  it("BTC formatting: 1.5 -> 1.5000; 0.00123456 -> 0.00123456 — source: BTC has 8 decimal places (satoshi, Bitcoin whitepaper/protocol)", () => {
    expect(formatBtc(1.5)).toBe("1.5000");
    expect(formatBtc(0.00123456)).toBe("0.00123456");
  });
});
