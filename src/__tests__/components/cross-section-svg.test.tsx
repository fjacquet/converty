import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CrossSectionSvg } from "@/app/[locale]/engineering/moment-of-inertia/CrossSectionSvg";

describe("CrossSectionSvg server render", () => {
  // React 19 drops a <title> whose children are several text nodes on the server, but the client
  // renders them: that mismatch was the #418 on moment-of-inertia.
  it("renders the <title> text on the server (single string child)", () => {
    const html = renderToString(
      <CrossSectionSvg shape="rectangle" dimensions={{ width: 100, height: 50 }} />
    );
    expect(html).toContain("<title>Cross-section: rectangle</title>");
  });
});
