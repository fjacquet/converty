import { describe, expect, it } from "vitest";
import { parseShown } from "../../../scripts/v8-sweep-parse";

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
