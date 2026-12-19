import { describe, expect, it } from "vitest";
import { TEST_ADDRESSES, validateWalletAddress, type WalletType } from "@/lib/converters/crypto/wallet-validator";
import { val } from "../_helpers";

const v = (address: string, type: WalletType) => val(validateWalletAddress(address, type));

describe("wallet-validator reference cases", () => {
  it("BTC legacy: genesis address 1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa valid (P2PKH); bad Base58Check checksum rejected — source: Bitcoin wiki 'Address' / genesis block", () => {
    const ok = v("1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa", "BTC");
    expect(ok.isValid).toBe(true);
    expect(ok.addressFormat).toMatch(/P2PKH/);
    expect(v("1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNb", "BTC").isValid).toBe(false);
    // P2SH vector generated with version byte 0x05 + valid Base58Check (python3)
    expect(v("31h38a54tFMrR8kzBnP2241MFD2EUHtGha", "BTC").addressFormat).toMatch(/P2SH/);
  });

  it("BTC testnet P2PKH mipcBbFg9gMiCh81Kj8tqqdgoZub1ZJRfn is valid and detected as testnet — source: Bitcoin wiki 'Testnet'", () => {
    const r = v("mipcBbFg9gMiCh81Kj8tqqdgoZub1ZJRfn", "BTC");
    expect(r.isValid).toBe(true);
    expect(r.networkType).toBe("testnet");
  });

  it("BTC native SegWit v0: BIP-173 vector bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4 valid P2WPKH; changed checksum invalid — source: BIP-173", () => {
    const r = v("bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4", "BTC");
    expect(r.isValid).toBe(true);
    expect(r.addressFormat).toMatch(/P2WPKH/);
    expect(v("bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t5", "BTC").isValid).toBe(false);
  });

  it("BTC P2WSH BIP-173 vector bc1qrp33g0q5c5txsp9arysrx4k6zdkfs4nce4xj0gdcccefvpysxf3qccfmv3 — source: BIP-173", () => {
    const r = v("bc1qrp33g0q5c5txsp9arysrx4k6zdkfs4nce4xj0gdcccefvpysxf3qccfmv3", "BTC");
    expect(r.isValid).toBe(true);
    expect(r.addressFormat).toMatch(/P2WSH/);
  });

  // v8-bug: wallet-address-validator 0.2.4 predates Bech32m: a valid Taproot (SegWit v1) address is reported INVALID.
  it.fails("Taproot BIP-350 vector bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqzk5jj0 is valid P2TR — source: BIP-350 (Bech32m) test vectors", () => {
    const r = v("bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqzk5jj0", "BTC");
    expect(r.isValid).toBe(true);
    expect(r.addressFormat).toMatch(/P2TR/);
  });

  it("Ethereum EIP-55 checksummed addresses are valid (spec vectors) — source: EIP-55", () => {
    for (const a of [
      "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed",
      "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359",
      "0xdbF03B407c01E7cD3CBea99509d93f8DDDC8C6FB",
      "0xD1220A0cf47c7B9Be7A2E6BA89F429762e7b9aDb",
    ]) {
      expect(v(a, "ETH").isValid).toBe(true);
    }
    expect(v("0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed", "ETH").isValid).toBe(true); // all lower-case: no checksum
  });

  it("Ethereum address with a wrong EIP-55 checksum is rejected / checksumValid=false — source: EIP-55 (checksum is the case pattern of keccak256(address))", () => {
    const r = v("0x5AAeb6053F3E94C9b9A09f33669435E7Ef1BeAed", "ETH");
    expect(r.isValid === false || r.checksumValid === false).toBe(true);
  });

  it("LTC: P2PKH LKDyUEtTR1HXamkiEphisSiBJu6o3ZPE34 and P2SH M7uBSTV2qNDHDe2tHfNMqhFkZucgRMpJQk (Base58Check generated with version 0x30/0x32, python3), — source: Litecoin address versions 0x30/0x32 (SLIP-0044)", () => {
    expect(v("LKDyUEtTR1HXamkiEphisSiBJu6o3ZPE34", "LTC").isValid).toBe(true);
    expect(v("M7uBSTV2qNDHDe2tHfNMqhFkZucgRMpJQk", "LTC").isValid).toBe(true);
    expect(v("LKDyUEtTR1HXamkiEphisSiBJu6o3ZPE35", "LTC").isValid).toBe(false);
    // a Bitcoin address is not a Litecoin address
    expect(v("1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa", "LTC").isValid).toBe(false);
  });

  // v8-bug: Litecoin native SegWit (bech32 "ltc1...") addresses are rejected although the checksum is valid
  // (verified bech32 by independent python3 decoder): ltc1qw508d6qejxtdg4y5r3zarvary0c5xw7kgmn4n9.
  it.fails("LTC bech32 ltc1qw508d6qejxtdg4y5r3zarvary0c5xw7kgmn4n9 is valid SegWit — source: SLIP-0173 (hrp 'ltc'), BIP-173", () => {
    const r = v("ltc1qw508d6qejxtdg4y5r3zarvary0c5xw7kgmn4n9", "LTC");
    expect(r.isValid).toBe(true);
    expect(r.addressFormat).toMatch(/SegWit/);
  });

  // v8-bug: the page's own "valid" sample addresses include ones that fail validation (see failing list in PR);
  // BTC P2SH sample 3J98t1Wp... has a bad Base58Check checksum.
  it.fails("the page's own sample addresses (TEST_ADDRESSES valid ones) all validate — source: the module's own claim; BIP-173/BIP-350/Bitcoin wiki", () => {
    const bad = [
      ...Object.entries(TEST_ADDRESSES.BTC.valid).filter(([, a]) => !v(a, "BTC").isValid).map(([k]) => `BTC ${k}`),
      ...Object.entries(TEST_ADDRESSES.LTC.valid).filter(([, a]) => !v(a, "LTC").isValid).map(([k]) => `LTC ${k}`),
      ...(v(TEST_ADDRESSES.ETH.valid, "ETH").isValid ? [] : ["ETH"]),
    ];
    expect(bad).toEqual([]);
  });

  it("a WIF private key is flagged, not validated as an address — source: Bitcoin wiki 'Wallet import format' example 5HueCGU8rMjxEXxiPuD5BDku4MkFqeZyd4dZ1jvhTVqvbTLvyTJ", () => {
    const r = v("5HueCGU8rMjxEXxiPuD5BDku4MkFqeZyd4dZ1jvhTVqvbTLvyTJ", "BTC");
    expect(r.isValid).toBe(false);
    expect(r.warningMessage).toMatch(/private key/i);
  });
});
