import { describe, expect, it } from "vitest";
import { calculateAudioFilesize } from "@/lib/converters/video/audio-filesize";

function run(...a: Parameters<typeof calculateAudioFilesize>) {
  const r = calculateAudioFilesize(...a);
  if (!r.ok) throw new Error(r.error);
  return r.value;
}

describe("audio filesize", () => {
  it("1 min CD-quality WAV (44.1 kHz/16-bit/stereo) = 10,584,000 bytes — source: Red Book CD-DA 1411.2 kbit/s (Wikipedia 'Compact Disc Digital Audio')", () => {
    expect(run(60, "wav", "typical", 2, 44100, 16).estimatedBytes).toBe(10584000);
  });

  it.fails("1 min CD-quality WAV is 10.58 MB (MB = 10^6 B) — source: IEC 80000-13 / SI prefixes", () => {
    // v8-bug: estimatedMB divides by 1024^2 (MiB): expected 10.58, actual 10.09
    expect(run(60, "wav", "typical", 2, 44100, 16).estimatedMB).toBe(10.58);
  });

  it("3 min 256 kbps MP3 = 5,760,000 bytes — source: size = bitrate x duration / 8 (CBR definition)", () => {
    expect(run(180, "mp3", "typical", 2).estimatedBytes).toBe(5760000);
  });

  it("24-bit/96 kHz stereo WAV = 4608 kbps — source: PCM bitrate = fs x bits x channels", () => {
    expect(run(1, "wav", "typical", 2, 96000, 24).bitrate).toBe(4608);
  });
});
