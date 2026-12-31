import { describe, expect, it } from "vitest";
import { detectHemisphere } from "./hemisphere";

describe("automatic hemisphere", () => {
  it("distinguishes time zones that share an offset", () => {
    expect(detectHemisphere("Australia/Perth")).toBe("south");
    expect(detectHemisphere("Asia/Taipei")).toBe("north");
  });

  it("distinguishes hemispheres within a time zone region", () => {
    expect(detectHemisphere("Pacific/Auckland")).toBe("south");
    expect(detectHemisphere("Pacific/Honolulu")).toBe("north");
  });

  it("recognizes southern zones and older browser names", () => {
    for (const zone of [
      "America/Sao_Paulo",
      "America/Argentina/Buenos_Aires",
      "America/Buenos_Aires",
      "Africa/Johannesburg",
      "Asia/Jakarta",
      "Indian/Mauritius",
    ]) {
      expect(detectHemisphere(zone)).toBe("south");
    }
  });

  it("keeps the northern default for ambiguous or unknown zones", () => {
    expect(detectHemisphere("UTC")).toBe("north");
    expect(detectHemisphere("Etc/GMT+3")).toBe("north");
    expect(detectHemisphere("Unknown")).toBe("north");
  });
});
