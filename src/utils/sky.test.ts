import { describe, expect, it } from "vitest";
import { skyAt } from "./sky";

const at = (hour: number, minute = 0) =>
  skyAt(new Date(2026, 0, 1, hour, minute));

describe("local sky", () => {
  it("keeps the four palettes distinct and holds the night sky across midnight", () => {
    const phases = [6, 12, 18, 23].map((hour) => at(hour).colors[0]);
    expect(new Set(phases).size).toBe(4);
    expect(at(23, 59)).toEqual(at(0));
    expect(at(0)).toEqual(at(4));
    expect(at(21)).toEqual(at(0));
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

  it("changes every color by at most one shade per channel per minute", () => {
    let previous = at(0).colors;
    let largestStep = 0;
    for (let minute = 1; minute <= 24 * 60; minute++) {
      const current = at(0, minute).colors;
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
    expect(largestStep).toBe(1);
  });
});
