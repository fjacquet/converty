import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Live prices are fetched at build time and cannot be verified offline: the pure arithmetic and
// formatting are tested against a fixed price fixture (rates are NOT asserted against the market).
vi.mock("@/lib/data/crypto-prices.json", () => ({
  default: {
    timestamp: "2026-12-18T12:00:00.000Z",
    source: "fixture",
    prices: {
      bitcoin: { chf: 50000, eur: 55000, usd: 60000 },
      ethereum: { chf: 2000, eur: 2200, usd: 2400 },
      litecoin: { chf: 40, eur: 44, usd: 48 },
      ripple: { chf: 0.5, eur: 0.55, usd: 0.6 },
      dogecoin: { chf: 0.1, eur: 0.11, usd: 0.12 },
      cardano: { chf: 0.4, eur: 0.44, usd: 0.48 },
    },
  },
}));

import {
  convertCrypto,
  convertFiatToCrypto,
  formatCurrency,
  getPriceAge,
  isPriceStale,
} from "@/lib/converters/crypto/exchange-rate";

describe("exchange-rate reference cases (pure arithmetic; live rates not testable)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-19T12:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("0.5 BTC at 60,000 USD = 30,000 USD; 1,500 USD buys 0.025 BTC; inverse rate = 1/rate — source: amount x rate (definition of an exchange rate)", () => {
    const a = convertCrypto(0.5, "BTC", "USD");
    expect(a.convertedAmount).toBeCloseTo(30000, 8);
    expect(a.inverseRate).toBeCloseTo(1 / 60000, 12);
    expect(convertFiatToCrypto(1500, "USD", "BTC").convertedAmount).toBeCloseTo(0.025, 10);
    expect(convertCrypto(10, "ETH", "CHF").convertedAmount).toBeCloseTo(20000, 8);
  });

  it("formatting: fiat to 2 decimals with thousands separator; BTC fractions keep significant digits — source: ISO 4217 minor units (2 decimals for CHF/EUR/USD)", () => {
    expect(formatCurrency(1234.5, "CHF")).toBe("1,234.50");
    expect(formatCurrency(0.00012345, "BTC")).toBe("0.00012345");
    expect(formatCurrency(2.5, "ETH")).toBe("2.50");
  });

  it("price data older than 24 h is stale; age reported in hours — source: staleness rule documented in the module (24 h)", () => {
    expect(getPriceAge()).toBeCloseTo(24, 1);
    expect(isPriceStale()).toBe(false);
    vi.setSystemTime(new Date("2026-12-19T13:00:00Z"));
    expect(isPriceStale()).toBe(true);
  });
});
