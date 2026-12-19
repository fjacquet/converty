import { describe, expect, it } from "vitest";
import { analyzeSecurityHeaders, TLS_VERSIONS } from "@/lib/converters/web/https-check";

// Network probing (certificate, TLS handshake) is not testable offline: only the header analysis and TLS table are tested.
const get = (h: Record<string, string | null>, name: string) =>
  analyzeSecurityHeaders(h).find((x) => x.name === name)!;

describe("https-check reference cases (pure header analysis only)", () => {
  it("HSTS max-age=31536000; includeSubDomains; preload is good; absent header is 'missing' — source: RFC 6797 §6.1; hstspreload.org requirements (max-age >= 31536000, includeSubDomains, preload)", () => {
    expect(
      get(
        { "strict-transport-security": "max-age=31536000; includeSubDomains; preload" },
        "Strict-Transport-Security"
      ).status
    ).toBe("good");
    expect(get({}, "Strict-Transport-Security").status).toBe("missing");
    expect(
      get({ "strict-transport-security": "max-age=86400" }, "Strict-Transport-Security").status
    ).toBe("warning");
  });

  it("X-Content-Type-Options: nosniff, X-Frame-Options: DENY and a CSP are good — source: Fetch Standard (nosniff); RFC 7034 (X-Frame-Options DENY|SAMEORIGIN)", () => {
    const h = {
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY",
      "content-security-policy": "default-src 'self'",
    };
    expect(get(h, "X-Content-Type-Options").status).toBe("good");
    expect(get(h, "X-Frame-Options").status).toBe("good");
    expect(get(h, "Content-Security-Policy").status).toBe("good");
  });

  // v8-bug: HSTS with max-age=0 is rated "warning"; per RFC 6797 §6.1.1 max-age=0 *removes* the policy — it is a bad configuration.
  it.fails("HSTS max-age=0 (policy removal) is rated 'bad' — source: RFC 6797 §6.1.1", () => {
    expect(
      get(
        { "strict-transport-security": "max-age=0; includeSubDomains" },
        "Strict-Transport-Security"
      ).status
    ).toBe("bad");
  });

  // v8-bug: any non-empty value is accepted: 'X-Content-Type-Options: sniff' is rated "good"; only 'nosniff' is defined.
  it.fails("X-Content-Type-Options with a value other than nosniff is not 'good' — source: Fetch Standard §3.? 'determine nosniff' / MDN: the only valid value is nosniff", () => {
    expect(get({ "x-content-type-options": "sniff" }, "X-Content-Type-Options").status).not.toBe(
      "good"
    );
  });

  // v8-bug: only the exact string "ALLOW-FROM" is detected; real headers are 'ALLOW-FROM https://example.com'.
  it.fails("X-Frame-Options: ALLOW-FROM https://example.com is flagged as deprecated — source: RFC 7034 §2.1 (ALLOW-FROM takes a URI; obsolete, superseded by CSP frame-ancestors)", () => {
    expect(
      get({ "x-frame-options": "ALLOW-FROM https://example.com" }, "X-Frame-Options").status
    ).toBe("warning");
  });

  it("TLS 1.0 / 1.1 insecure (deprecated), TLS 1.2 / 1.3 secure — source: RFC 8996 (TLS 1.0/1.1 deprecated), RFC 8446 (TLS 1.3)", () => {
    expect(TLS_VERSIONS["TLS 1.0"].secure).toBe(false);
    expect(TLS_VERSIONS["TLS 1.1"].secure).toBe(false);
    expect(TLS_VERSIONS["SSL 3.0"].secure).toBe(false);
    expect(TLS_VERSIONS["TLS 1.2"].secure).toBe(true);
    expect(TLS_VERSIONS["TLS 1.3"].secure).toBe(true);
  });
});
