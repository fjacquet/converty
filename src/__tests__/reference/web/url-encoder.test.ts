import { describe, expect, it } from "vitest";
import {
  decodeBase64,
  decodeURL,
  encodeBase64,
  encodeURL,
  escapeHtml,
  unescapeHtml,
} from "@/lib/converters/web/url-encoder";

describe("url-encoder reference cases", () => {
  it("percent-encoding of reserved chars and UTF-8: 'a b&c=d/é' -> a%20b%26c%3Dd%2F%C3%A9; unreserved - . _ ~ untouched — source: RFC 3986 §2.1-2.3", () => {
    expect(encodeURL("a b&c=d/é").encoded).toBe("a%20b%26c%3Dd%2F%C3%A9");
    expect(encodeURL("AZaz09-._~").encoded).toBe("AZaz09-._~");
    expect(encodeURL("?q=1#frag").encoded).toBe("%3Fq%3D1%23frag");
  });

  // v8-bug: uses encodeURIComponent, which leaves the RFC 3986 reserved sub-delims ! ' ( ) * unencoded
  // (and the page's own reference table lists them as %21 %27 %28 %29).
  it.fails("sub-delims are percent-encoded: !'()* -> %21%27%28%29%2A — source: RFC 3986 §2.2 (sub-delims are reserved; only unreserved chars may stay literal)", () => {
    expect(encodeURL("!'()*").encoded).toBe("%21%27%28%29%2A");
  });

  it("decoding %E2%9C%93 -> ✓, '+' stays '+' (not a space), malformed '%E0%A4%A' is returned unchanged — source: RFC 3986 §2.1; WHATWG URL (only form encoding maps + to space)", () => {
    expect(decodeURL("%E2%9C%93").decoded).toBe("✓");
    expect(decodeURL("a+b").decoded).toBe("a+b");
    expect(decodeURL("%E0%A4%A").decoded).toBe("%E0%A4%A");
  });

  it("byte length of 'é✓😀' is 9 UTF-8 bytes (2+3+4) — source: RFC 3629 UTF-8", () => {
    expect(encodeURL("é✓😀").byteLength).toBe(9);
  });

  // v8-bug: characterCount uses String.length (UTF-16 code units): 'é✓😀' reports 4, Unicode has 3 characters (code points).
  it.fails("character count of 'é✓😀' is 3 code points — source: Unicode Standard glossary 'character' / code point", () => {
    expect(encodeURL("é✓😀").characterCount).toBe(3);
  });

  it("Base64 test vectors: '' '' / f Zg== / fo Zm8= / foo Zm9v / foob Zm9vYg== / fooba Zm9vYmE= / foobar Zm9vYmFy — source: RFC 4648 §10", () => {
    const v: Array<[string, string]> = [
      ["f", "Zg=="],
      ["fo", "Zm8="],
      ["foo", "Zm9v"],
      ["foob", "Zm9vYg=="],
      ["fooba", "Zm9vYmE="],
      ["foobar", "Zm9vYmFy"],
    ];
    expect(encodeBase64("")).toBe("");
    for (const [plain, b64] of v) {
      expect(encodeBase64(plain)).toBe(b64);
      expect(decodeBase64(b64)).toBe(plain);
    }
  });

  it("Base64 of UTF-8: 'é' -> w6k=, '✓' -> 4pyT — source: RFC 4648 over RFC 3629 bytes (node Buffer, independent)", () => {
    expect(encodeBase64("é")).toBe(Buffer.from("é", "utf8").toString("base64"));
    expect(encodeBase64("✓")).toBe("4pyT");
    expect(decodeBase64("w6k=")).toBe("é");
  });

  it('HTML escaping of <script>alert("x")</script> and round trip — source: OWASP XSS Prevention Cheat Sheet rule 1 (& < > " \' escaped)', () => {
    expect(escapeHtml('<script>alert("x")</script>')).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;"
    );
    expect(escapeHtml("a&b'c")).toMatch(/^a&amp;b&(#39|#x27);c$/);
    expect(unescapeHtml("&lt;b&gt;&amp;amp;&lt;/b&gt;")).toBe("<b>&amp;</b>");
  });
});
