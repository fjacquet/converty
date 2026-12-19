import { describe, expect, it } from "vitest";
import { extractKeys, has } from "../../../scripts/check-keys";

describe("check-keys", () => {
  it("resolves dotted paths", () => {
    expect(has({ a: { b: "x" } }, "a.b")).toBe(true);
    expect(has({ a: { b: "x" } }, "a.c")).toBe(false);
  });
  it("extracts literal keys under the declared namespace and counts template keys", () => {
    const dollar = "$";
    const src = `const t = useTranslations("calculator.x");
      t("a"); t.rich('b'); t(\`c.${dollar}{v}\`);`;
    expect(extractKeys(src)).toEqual({ keys: ["calculator.x.a", "calculator.x.b"], dynamic: 1 });
  });
});
