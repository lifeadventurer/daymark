import { describe, expect, it } from "vitest";
import { skyAt, type SkyPreview } from "./sky";

const at = (hour: number, minute = 0) =>
  skyAt(new Date(2026, 0, 1, hour, minute));

describe("local sky", () => {
  it("keeps the four palettes distinct and holds the night sky across midnight", () => {
    const phases = [6, 12, 18, 23].map((hour) => at(hour).colors[0]);
    expect(new Set(phases).size).toBe(4);
    expect(at(23, 59)).toEqual(at(0));
    expect(at(0)).toEqual(at(3));
    expect(at(22)).toEqual(at(0));
    expect(at(10)).toEqual(at(16));
  });

  it("blends the sky and label contrast in both directions", () => {
    expect(at(5).nightAmount).toBe(0.5);
    expect(at(20).nightAmount).toBe(0.5);
    expect(at(12).nightAmount).toBe(0);
    expect(at(0).nightAmount).toBe(1);
    expect(at(17).colors).not.toEqual(at(16).colors);
    expect(at(17).colors).not.toEqual(at(18).colors);
  });

  it("follows local seasons and reverses them in the southern hemisphere", () => {
    for (const hour of [0, 7, 12, 18]) {
      const colors = [0, 3, 6, 9].map((month) => {
        const north = skyAt(new Date(2026, month, 15, hour));
        const south = skyAt(new Date(2026, month + 6, 15, hour), "south");
        expect(north).toEqual(south);
        return north.colors[0];
      });
      expect(new Set(colors).size).toBe(4);
    }
  });

  it("previews all sixteen skies independently of the local date and hemisphere", () => {
    const seasons = ["winter", "spring", "summer", "autumn"] as const;
    const phases = ["night", "sunrise", "day", "sunset"] as const;
    const now = new Date(2026, 5, 14, 9, 15);
    seasons.forEach((season, i) => {
      phases.forEach((phase, j) => {
        const peak = new Date(2026, i * 3, 15, [0, 7, 12, 18][j]);
        expect(skyAt(now, "south", { season, phase })).toEqual(skyAt(peak));
      });
    });
  });

  it("preserves automatic blending for whichever setting is left on auto", () => {
    const now = new Date(2026, 4, 15, 20, 15);
    const auto: SkyPreview = { season: "auto", phase: "auto" };
    expect(skyAt(now, "south", auto)).toEqual(skyAt(now, "south"));
    expect(skyAt(now, "south", { ...auto, season: "summer" })).toEqual(
      skyAt(new Date(2026, 6, 15, 20, 15)),
    );
    expect(skyAt(now, "south", { ...auto, phase: "sunset" })).toEqual(
      skyAt(new Date(2026, 4, 15, 18), "south"),
    );
  });

  it("changes every color by at most one shade per channel per minute", () => {
    let largestStep = 0;
    for (const month of [0, 3, 6, 9]) {
      const colors = (minute: number) =>
        skyAt(new Date(2026, month, 1, 0, minute)).colors;
      let previous = colors(0);
      for (let minute = 1; minute <= 24 * 60; minute++) {
        const current = colors(minute);
        current.forEach((color, i) => {
          for (const offset of [1, 3, 5]) {
            const channel = (hex: string) =>
              parseInt(hex.slice(offset, offset + 2), 16);
            const step = Math.abs(channel(color) - channel(previous[i]));
            largestStep = Math.max(largestStep, step);
          }
        });
        previous = current;
      }
    }
    expect(largestStep).toBe(1);
  });
});
