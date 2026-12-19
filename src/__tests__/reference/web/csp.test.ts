import { describe, expect, it } from "vitest";
import { CSP_PRESETS, generateCSP } from "@/lib/converters/web/csp";

const CSP3 = "W3C Content Security Policy Level 3 (w3.org/TR/CSP3)";

describe("csp reference cases", () => {
  it(`serialization: 'name value; name value' joined by '; ' — source: ${CSP3} §2.2 serialized-policy grammar`, () => {
    const r = generateCSP({ "default-src": "'self'", "img-src": "'self' data:" });
    expect(r.policy).toBe("default-src 'self'; img-src 'self' data:");
    expect(r.header).toBe("Content-Security-Policy: default-src 'self'; img-src 'self' data:");
    expect(r.reportOnly).toBe(
      "Content-Security-Policy-Report-Only: default-src 'self'; img-src 'self' data:"
    );
  });

  it(`strict preset has default-src 'none' and no weakening warnings; relaxed preset warns about unsafe-inline, unsafe-eval and wildcards — source: ${CSP3} §8 security considerations; MDN CSP guide`, () => {
    expect(
      generateCSP(CSP_PRESETS.strict).policy.startsWith("default-src 'none'; script-src 'self'")
    ).toBe(true);
    expect(generateCSP(CSP_PRESETS.strict).issues).toEqual([]);
    const relaxed = generateCSP(CSP_PRESETS.relaxed).issues.join("\n");
    expect(relaxed).toMatch(/unsafe-inline/);
    expect(relaxed).toMatch(/unsafe-eval/);
    expect(relaxed).toMatch(/Wildcard/);
  });

  it("empty directive values are omitted — source: CSP3 §2.2 (directive-value may not be empty for source lists except 'none')", () => {
    expect(generateCSP({ "default-src": "'self'", "img-src": "  " }).policy).toBe(
      "default-src 'self'"
    );
  });

  // v8-bug: the <meta> tag includes frame-ancestors; CSP3 §3.1 says frame-ancestors (also report-uri, sandbox) is
  // ignored when delivered via <meta>, so the generated tag gives a false sense of anti-clickjacking protection.
  it.fails("meta tag omits directives that browsers ignore in <meta> (frame-ancestors) — source: W3C CSP3 §3.1 'meta element' / MDN CSP: frame-ancestors not supported in <meta>", () => {
    const r = generateCSP(CSP_PRESETS.strict);
    expect(r.metaTag).not.toContain("frame-ancestors");
  });

  // v8-bug: 'unsafe-inline' in default-src (which is the fallback of script-src) is not reported;
  // the check only looks at directive names containing "script".
  it.fails("default-src 'self' 'unsafe-inline' is flagged because it falls back to script-src — source: W3C CSP3 §6.1.1 default-src fallback list", () => {
    expect(generateCSP({ "default-src": "'self' 'unsafe-inline'" }).issues.length).toBeGreaterThan(
      0
    );
  });
});
