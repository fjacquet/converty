import { describe, expect, it } from "vitest";
import {
  analyzeSEO,
  generateRecommendations,
  type SEOMetrics,
} from "@/lib/converters/web/seo-performance";

// The 0-100 score itself is a proprietary heuristic with no authoritative formula (not testable);
// only rules that follow directly from Google Search Central guidance are asserted.
const good: SEOMetrics = {
  titleLength: 55,
  descriptionLength: 155,
  h1Count: 1,
  imageCount: 4,
  imagesWithAlt: 4,
  wordCount: 800,
  linkCount: 10,
  externalLinks: 2,
  internalLinks: 8,
};
const GOOGLE =
  "Google Search Central SEO Starter Guide (developers.google.com/search/docs/fundamentals/seo-starter-guide)";

describe("seo-performance reference cases", () => {
  it(`a page with no <title>, no meta description and no <h1> scores 0 in those categories and gets high-priority advice — source: ${GOOGLE} ('Create unique, accurate page titles')`, () => {
    const m = { ...good, titleLength: 0, descriptionLength: 0, h1Count: 0 };
    const s = analyzeSEO(m);
    expect([s.title.score, s.description.score, s.headings.score]).toEqual([0, 0, 0]);
    expect(generateRecommendations(m).filter((r) => r.priority === "high")).toHaveLength(3);
  });

  it(`images without alt text lower the image score and trigger a recommendation — source: ${GOOGLE} ('Use the alt attribute'); WCAG 2.2 SC 1.1.1`, () => {
    expect(analyzeSEO(good).images.score).toBe(100);
    const m = { ...good, imagesWithAlt: 2 };
    expect(analyzeSEO(m).images.score).toBeLessThan(100);
    expect(generateRecommendations(m).some((r) => r.category === "seo_category_images")).toBe(true);
  });

  // v8-bug: a page with no images gets an images score of 50 (and drags the overall score down) although
  // there is nothing to fix; alt-text requirements only apply to images that exist.
  it.fails("a page without images is not penalised in the image category — source: WCAG 2.2 SC 1.1.1 (applies to non-text content that is present)", () => {
    expect(analyzeSEO({ ...good, imageCount: 0, imagesWithAlt: 0 }).images.score).toBe(100);
  });
});
