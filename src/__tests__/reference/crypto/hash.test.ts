import { describe, expect, it } from "vitest";
import { calculateHash } from "@/lib/converters/crypto/hash";
import { val } from "../_helpers";

const h = async (s: string, a: "MD5" | "SHA-1" | "SHA-256" | "SHA-512") =>
  val(await calculateHash(s, a)).hash;

describe("hash reference cases", () => {
  it("MD5 test suite — source: RFC 1321 Appendix A.5", async () => {
    expect(await h("a", "MD5")).toBe("0cc175b9c0f1b6a831c399e269772661");
    expect(await h("abc", "MD5")).toBe("900150983cd24fb0d6963f7d28e17f72");
    expect(await h("message digest", "MD5")).toBe("f96b697d7cb7938d525a2f31aaf161d0");
    expect(await h("abcdefghijklmnopqrstuvwxyz", "MD5")).toBe("c3fcd3d76192e4007dfb496cca67e13b");
    expect(
      await h(
        "12345678901234567890123456789012345678901234567890123456789012345678901234567890",
        "MD5"
      )
    ).toBe("57edf4a22be3c955ac49da2e2107b67a");
  });

  it("SHA-1/SHA-256/SHA-512 of 'abc' — source: FIPS 180-4 / NIST examples", async () => {
    expect(await h("abc", "SHA-1")).toBe("a9993e364706816aba3e25717850c26c9cd0d89d");
    expect(await h("abc", "SHA-256")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    );
    expect(await h("abc", "SHA-512")).toBe(
      "ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f"
    );
  });

  it("'The quick brown fox...' and a multi-byte UTF-8 string — source: node:crypto createHash (independent implementation, python3/node -e)", async () => {
    const fox = "The quick brown fox jumps over the lazy dog";
    expect(await h(fox, "MD5")).toBe("9e107d9d372bb6826bd81d3542a419d6");
    expect(await h(fox, "SHA-1")).toBe("2fd4e1c67a2d28fced849ee1bb76e7391b93eb12");
    expect(await h(fox, "SHA-256")).toBe(
      "d7a8fbb307d7809469ca9abcb0082e4f8d5651e46d3cdb762d02d0bf37c9e592"
    );
    const u = "héllo wörld ✓";
    expect(await h(u, "MD5")).toBe("aa0c8a307a4488bfe0cb56530da19bc3");
    expect(await h(u, "SHA-1")).toBe("a5e7f35caea50aa6f3bc37d2f24a540fc0b3cb32");
    expect(await h(u, "SHA-256")).toBe(
      "c2a59c71097b678dc5af2eb1f98ddc575b63948b0fa6740071a945673aaada4d"
    );
  });

  // v8-bug: the empty string returns an empty hash. Expected the digest of the empty message:
  // MD5 d41d8cd98f00b204e9800998ecf8427e (RFC 1321 A.5), SHA-256 e3b0c442...b855 (FIPS 180-4).
  it.fails('hash of the empty string is the standard empty-message digest — source: RFC 1321 A.5 (MD5 of ""), FIPS 180-4 / NIST CAVP (SHA-256 of "")', async () => {
    expect(await h("", "MD5")).toBe("d41d8cd98f00b204e9800998ecf8427e");
    expect(await h("", "SHA-256")).toBe(
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    );
  });
});
