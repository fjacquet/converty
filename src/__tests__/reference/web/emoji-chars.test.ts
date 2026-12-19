import { describe, expect, it } from "vitest";
import {
  EMOJI_DATA,
  emojiToHTMLEntity,
  getEmojiUnicode,
  searchEmoji,
} from "@/lib/converters/web/emoji-chars";

describe("emoji-chars reference cases", () => {
  it("code points and decimal references: 😀 = U+1F600 = &#128512;; 🇨🇦 = U+1F1E8 U+1F1E6 = &#127464;&#127462; — source: Unicode emoji-test.txt (Unicode 15); UTS #51 flag sequences", () => {
    expect(getEmojiUnicode("😀")).toBe("U+1F600");
    expect(emojiToHTMLEntity("😀")).toBe("&#128512;");
    expect(getEmojiUnicode("🇨🇦")).toBe("U+1F1E8 U+1F1E6");
    expect(emojiToHTMLEntity("🇨🇦")).toBe("&#127464;&#127462;");
  });

  it("every dataset row's unicode and htmlEntity fields match its emoji (80 rows, recomputed with python3) — source: Unicode code point values", () => {
    const bad = EMOJI_DATA.filter(
      (e) => e.unicode !== getEmojiUnicode(e.emoji) || e.htmlEntity !== emojiToHTMLEntity(e.emoji)
    );
    expect(bad.map((e) => e.name)).toEqual([]);
  });

  it("selected emoji names match CLDR/Unicode: rocket 🚀 U+1F680, fire 🔥 U+1F525, thumbs up 👍 U+1F44D — source: Unicode emoji-test.txt", () => {
    const find = (n: string) => EMOJI_DATA.find((e) => e.name === n)!;
    expect(find("rocket").unicode).toBe("U+1F680");
    expect(find("fire").unicode).toBe("U+1F525");
    expect(find("thumbs up").unicode).toBe("U+1F44D");
    expect(searchEmoji("rocket")[0].emoji).toBe("🚀");
  });

  // v8-bug: text-presentation symbols are stored without the variation selector U+FE0F, so they may render as
  // monochrome text glyphs. Fully-qualified emoji sequences: 2764 FE0F (red heart), 2600 FE0F (sun),
  // 26A0 FE0F (warning), 2708 FE0F (airplane).
  it.fails("red heart, sun, warning and airplane are fully-qualified (end with U+FE0F) — source: Unicode emoji-test.txt (fully-qualified), UTS #51 ED-20", () => {
    for (const name of ["red heart", "sun", "warning", "airplane"]) {
      const e = EMOJI_DATA.find((x) => x.name === name)!;
      expect(e.emoji.endsWith("\uFE0F"), name).toBe(true);
    }
  });
});
