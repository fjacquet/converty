import { describe, expect, it } from "vitest";
import { decodeHTML, encodeHTML, encodeHTMLAdvanced } from "@/lib/converters/web/html-encoder";

const HTML =
  "WHATWG HTML Standard §13.2.5.72-80 (character references), named references table (html.spec.whatwg.org/entities.json)";

describe("html-encoder reference cases", () => {
  it(`named entities: '<b>©€</b>' -> &lt;b&gt;&copy;&euro;&lt;/b&gt;; quotes -> &quot; &#39; — source: ${HTML}`, () => {
    expect(encodeHTML("<b>©€</b>").encoded).toBe("&lt;b&gt;&copy;&euro;&lt;/b&gt;");
    expect(encodeHTML('"x"').encoded).toBe("&quot;x&quot;");
    expect(encodeHTML("'x'").encoded).toBe("&#39;x&#39;");
    expect(encodeHTMLAdvanced('<a href="x">&</a>', "minimal")).toBe(
      "&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;"
    );
  });

  // v8-bug: HTML_ENTITIES maps the ordinary space U+0020 to &nbsp;, so every space in the input becomes &nbsp;.
  // 'a < b' must stay 'a &lt; b' (only U+00A0 maps to &nbsp;).
  it.fails(`ordinary spaces are not encoded as &nbsp; — source: ${HTML} (&nbsp; = U+00A0 only)`, () => {
    expect(encodeHTML("a < b").encoded).toBe("a &lt; b");
    expect(encodeHTML("a\u00a0b").encoded).toBe("a&nbsp;b");
  });

  it(`decoding named, decimal and hex references: '&lt;p&gt;&amp;&copy;&#8364;&#x20AC;' -> '<p>&©€€' — source: ${HTML}`, () => {
    expect(decodeHTML("&lt;p&gt;&amp;&copy;&#8364;&#x20AC;").decoded).toBe("<p>&©€€");
  });

  // v8-bug: decoding is multi-pass: '&amp;lt;' (the literal text &lt;) becomes '<' instead of '&lt;'.
  it.fails(`'&amp;lt;' decodes once to '&lt;' (no double decoding) — source: ${HTML} (single-pass tokenizer)`, () => {
    expect(decodeHTML("&amp;lt;").decoded).toBe("&lt;");
  });

  // v8-bug: numeric references above U+FFFF use String.fromCharCode: '&#128512;' yields a garbage BMP character instead of 😀.
  it.fails(`'&#128512;' and '&#x1F600;' decode to 😀 — source: ${HTML}; Unicode U+1F600 GRINNING FACE`, () => {
    expect(decodeHTML("&#128512;").decoded).toBe("😀");
    expect(decodeHTML("&#x1F600;").decoded).toBe("😀");
  });

  // v8-bug: encodeAll uses charCodeAt on a code point: '😀' becomes '&#55357;' (a lone surrogate) instead of '&#128512;'.
  it.fails(`encode-all of 😀 is &#128512; — source: ${HTML}; Unicode U+1F600 = 128512`, () => {
    expect(encodeHTML("😀", true).encoded).toBe("&#128512;");
  });

  // v8-bug: numeric mode splits surrogate pairs ('😀' -> '&#55357;&#56832;') — lone surrogates are not valid references.
  it.fails("numeric mode of 😀 is &#128512; — source: WHATWG HTML §13.2.5.80 (surrogate references are parse errors)", () => {
    expect(encodeHTMLAdvanced("😀", "numeric")).toBe("&#128512;");
  });

  it("numeric mode: 'é' -> &#233;, '€' -> &#8364;, '<' -> &lt; — source: Unicode code points U+00E9, U+20AC", () => {
    expect(encodeHTMLAdvanced("é€<", "numeric")).toBe("&#233;&#8364;&lt;");
  });
});
