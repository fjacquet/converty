import { describe, expect, it } from "vitest";
import { validateWalletAddress, type WalletType } from "@/lib/converters/crypto/wallet-validator";

// Sources:
// - BTC legacy/genesis: https://en.bitcoin.it/wiki/Genesis_block
// - BTC bech32 (P2WPKH, P2WSH): BIP-173 https://github.com/bitcoin/bips/blob/master/bip-0173.mediawiki
// - BTC P2SH, LTC: test vectors of https://github.com/ognus/wallet-address-validator (test/)
// - ETH: EIP-55 https://eips.ethereum.org/EIPS/eip-55
const VALID: [WalletType, string][] = [
  ["BTC", "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa"],
  ["BTC", "3NJZLcZEEYBpxYEUGewU4knsQRn1WM5Fkt"],
  ["BTC", "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4"],
  ["BTC", "bc1qrp33g0q5c5txsp9arysrx4k6zdkfs4nce4xj0gdcccefvpysxf3qccfmv3"],
  ["ETH", "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"],
  ["ETH", "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359"],
  ["LTC", "LVg2kJoFNg45Nbpy53h7Fe1wKyeXVRhMH9"],
  ["LTC", "MLUTAtDQFcfo1QACWocLuufFq5fBDTpCHE"],
];

// Same addresses with one character altered (checksum broken)
const INVALID: [WalletType, string][] = [
  ["BTC", "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNb"],
  ["BTC", "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t5"],
  ["ETH", "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAEd"],
  ["ETH", "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d358"],
  ["LTC", "LVg2kJoFNg45Nbpy53h7Fe1wKyeXVRhMH8"],
  ["LTC", "MLUTAtDQFcfo1QACWocLuufFq5fBDTpCHF"],
];

const isValid = (type: WalletType, address: string) => {
  const r = validateWalletAddress(address, type);
  return r.ok && r.value.isValid;
};

describe("wallet validation non-regression", () => {
  it.each(VALID)("%s %s is valid", (type, address) => {
    expect(isValid(type, address)).toBe(true);
  });

  it.each(INVALID)("%s %s is invalid", (type, address) => {
    expect(isValid(type, address)).toBe(false);
  });

  it("accepts a BTC testnet address", () => {
    // https://en.bitcoin.it/wiki/Testnet
    expect(isValid("BTC", "mipcBbFg9gMiCh81Kj8tqqdgoZub1ZJRfn")).toBe(true);
  });
});
