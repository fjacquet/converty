import { describe, expect, it } from "vitest";
import { md5 } from "@/lib/converters/crypto/md5";

describe("md5", () => {
  // RFC 1321 appendix A.5: https://www.rfc-editor.org/rfc/rfc1321#appendix-A.5
  it.each([
    ["", "d41d8cd98f00b204e9800998ecf8427e"],
    ["a", "0cc175b9c0f1b6a831c399e269772661"],
    ["abc", "900150983cd24fb0d6963f7d28e17f72"],
    ["message digest", "f96b697d7cb7938d525a2f31aaf161d0"],
    ["abcdefghijklmnopqrstuvwxyz", "c3fcd3d76192e4007dfb496cca67e13b"],
    [
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",
      "d174ab98d277d9f5a5611c2c9f419d9f",
    ],
    [
      "12345678901234567890123456789012345678901234567890123456789012345678901234567890",
      "57edf4a22be3c955ac49da2e2107b67a",
    ],
  ])("md5(%j) — RFC 1321", (input, hex) => expect(md5(input)).toBe(hex));

  // Value computed with crypto-js 4.2.0 before its removal (same as node:crypto)
  it("hashes non-ASCII input as UTF-8", () => {
    expect(md5("é🙂")).toBe("93aecbf32b30fc4b9444a1e26c48abe4");
  });
});
