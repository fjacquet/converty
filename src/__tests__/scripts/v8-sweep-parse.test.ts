import { describe, expect, it } from "vitest";
import { classifyErrors, parseShown } from "../../../scripts/v8-sweep-parse";

describe("v8-sweep parseShown", () => {
  it("reads locale-formatted values", () => {
    expect(parseShown("10,001", "en")).toBe(10001);
    expect(parseShown("10'001", "de")).toBe(10001);
    expect(parseShown("10'001,5", "fr")).toBe(10001.5);
    expect(parseShown("10\u2019001", "de")).toBe(10001);
  });

  it("returns null for unparsable text", () => {
    expect(parseShown("", "fr")).toBeNull();
  });
});

describe("v8-sweep classifyErrors", () => {
  it("separates hydration, distinct missing keys and other errors", () => {
    const miss = (k: string) =>
      `MISSING_MESSAGE: Could not resolve \`${k}\` in messages for locale \`fr\`.`;
    expect(
      classifyErrors([
        "Minified React error #418; visit https://react.dev/errors/418",
        miss("a.b"),
        miss("a.b"),
        miss("c"),
        "boom",
      ])
    ).toEqual({ hydration: 1, other: 1, missingKeys: 2 });
  });
});
