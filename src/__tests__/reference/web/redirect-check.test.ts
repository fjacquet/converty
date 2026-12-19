import { describe, expect, it } from "vitest";
import {
  analyzeRedirectChain,
  COMMON_STATUS_CODES,
  type RedirectInfo,
} from "@/lib/converters/web/redirect-check";

// Live fetching of redirect chains is network-dependent and not tested: only analysis of a supplied chain.
const hop = (url: string, statusCode: number, location?: string): RedirectInfo => ({
  url,
  statusCode,
  statusText: "",
  location,
  headers: {},
});

describe("redirect-check reference cases (pure chain analysis)", () => {
  it("status names: 301 Moved Permanently, 302 Found, 303 See Other, 307 Temporary Redirect, 308 Permanent Redirect — source: RFC 9110 §15.4", () => {
    expect(COMMON_STATUS_CODES[301].name).toBe("Moved Permanently");
    expect(COMMON_STATUS_CODES[302].name).toBe("Found");
    expect(COMMON_STATUS_CODES[303].name).toBe("See Other");
    expect(COMMON_STATUS_CODES[307].name).toBe("Temporary Redirect");
    expect(COMMON_STATUS_CODES[308].name).toBe("Permanent Redirect");
    expect(COMMON_STATUS_CODES[404].name).toBe("Not Found");
    expect(COMMON_STATUS_CODES[503].name).toBe("Service Unavailable");
  });

  it("a single http->https 301 hop raises no issues and suggests HSTS — source: RFC 6797 (HSTS) deployment advice", () => {
    const r = analyzeRedirectChain([hop("http://example.com/", 301, "https://example.com/")]);
    expect(r.issues).toEqual([]);
    expect(r.recommendations.join(" ")).toMatch(/HSTS/);
  });

  it("a 5-hop chain is reported as too long; a repeated URL is reported as a loop — source: RFC 9110 §15.4 (clients SHOULD detect loops; Google follows at most 10 hops)", () => {
    const long = ["a", "b", "c", "d", "e"].map((p, i, all) =>
      hop(`https://x.test/${p}`, 301, `https://x.test/${all[i + 1] ?? "z"}`)
    );
    expect(analyzeRedirectChain(long).issues.join(" ")).toMatch(/Too many redirects \(5\)/);
    const loop = analyzeRedirectChain([
      hop("https://x.test/a", 301, "https://x.test/b"),
      hop("https://x.test/b", 301, "https://x.test/a"),
      hop("https://x.test/a", 301, "https://x.test/b"),
    ]);
    expect(loop.issues.join(" ")).toMatch(/loop/);
  });

  // v8-bug: any 302 is reported as an "issue"; RFC 9110 §15.4.3 defines 302/307 as legitimate temporary redirects
  // (e.g. geo/login redirects). It is at most advice, not a defect.
  it.fails("a lone 302 is not an issue — source: RFC 9110 §15.4.3 (302 Found is a valid temporary redirect)", () => {
    expect(
      analyzeRedirectChain([hop("https://example.com/login", 302, "https://example.com/signin")])
        .issues
    ).toEqual([]);
  });
});
