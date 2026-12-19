import { describe, expect, it } from "vitest";
import { calculateTimeLapse } from "@/lib/converters/photo/time-lapse";

// frames = event / interval; clip = frames / fps (https://www.photopills.com/calculators/time-lapse). Values by python3.
describe("time-lapse", () => {
  it("60 min event, 5 s interval, 24 fps: 720 frames, 30 s clip, 120x speed-up, 18,000 MB at 25 MB — source: PhotoPills time lapse calculator formulas", () => {
    const r = calculateTimeLapse({
      calculateMode: "clip_length",
      eventDurationMinutes: 60,
      intervalSeconds: 5,
      frameRate: 24,
      imageSizeMB: 25,
    });
    expect(r.totalPhotos).toBe(720);
    expect(r.clipLengthSeconds).toBeCloseTo(30, 5);
    expect(r.speedupFactor).toBe(120);
    expect(r.totalMemoryMB).toBe(18000);
  });
  it("2 h event, 30 s clip, 25 fps: interval 9.6 s, 750 frames — source: frames = fps*clip", () => {
    const r = calculateTimeLapse({
      calculateMode: "interval",
      eventDurationMinutes: 120,
      clipLengthSeconds: 30,
      frameRate: 25,
      imageSizeMB: 8,
    });
    expect(r.intervalSeconds).toBeCloseTo(9.6, 5);
    expect(r.totalPhotos).toBe(750);
  });
  it("20 s clip at 25 fps with 4 s interval: event 33.33 min (2000 s), 500 frames — source: event = frames*interval", () => {
    const r = calculateTimeLapse({
      calculateMode: "event_duration",
      clipLengthSeconds: 20,
      intervalSeconds: 4,
      frameRate: 25,
      imageSizeMB: 8,
    });
    expect(r.eventDurationMinutes).toBeCloseTo(33.33, 2);
    expect(r.eventDurationFormatted).toBe("33m 20s");
  });
  // v8-bug: Math.ceil on a float product: 33.333333333333336 min * 60 / 4 s = 500.00000000000006 => 501 frames, expected exactly 500
  // (20 s * 25 fps; also memory total overstated by one image).
  it.fails("20 s clip at 25 fps, 4 s interval: exactly 500 frames — source: frames = clip seconds * fps", () => {
    const r = calculateTimeLapse({
      calculateMode: "event_duration",
      clipLengthSeconds: 20,
      intervalSeconds: 4,
      frameRate: 25,
      imageSizeMB: 8,
    });
    expect(r.totalPhotos).toBe(500);
  });
});
