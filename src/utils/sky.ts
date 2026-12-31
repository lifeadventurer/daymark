export type Hemisphere = "north" | "south";
type Palette = [sky: string, air: string, horizon: string, glow: string];
type Phase = "sunrise" | "day" | "sunset" | "night";
// Hours added at each end of the day. Positive values lengthen daylight.
type Season = Record<Phase, Palette> & { daylightShift: number };

const winter: Season = {
  daylightShift: -0.5,
  sunrise: ["#c5d2e1", "#e1e5ed", "#f1e6e0", "#ffe1d3"],
  day: ["#c6d8e7", "#dce6ef", "#f0f2f4", "#fffaf1"],
  sunset: ["#adbdd4", "#d4d4e2", "#f1dcd7", "#ffccad"],
  night: ["#101a2d", "#192a42", "#354762", "#7184ab"],
};
const spring: Season = {
  daylightShift: 0,
  sunrise: ["#d5d4e4", "#ede5e9", "#f7ece3", "#ffdabd"],
  day: ["#cedeea", "#e5ebf0", "#f6efee", "#ffe1e2"],
  sunset: ["#bbbedc", "#e1d7e3", "#f4dfdc", "#ffbdae"],
  night: ["#171a30", "#252b46", "#424865", "#a18bb8"],
};
const summer: Season = {
  daylightShift: 0.5,
  sunrise: ["#bed6e6", "#e0e9ec", "#f8ecd9", "#ffdaac"],
  day: ["#b4d4eb", "#d7eaf4", "#f3f2e9", "#fff3cb"],
  sunset: ["#afc6db", "#e4dbdb", "#f8dfc8", "#ffbb84"],
  night: ["#0d1c2c", "#152e43", "#304e64", "#74abc1"],
};
const autumn: Season = {
  daylightShift: 0,
  sunrise: ["#cfced8", "#eae1dc", "#f5e7d6", "#ffcea1"],
  day: ["#d2dbe1", "#e8e8e5", "#f5eee2", "#ffdda8"],
  sunset: ["#c2bdca", "#e1d2d1", "#f3d9c3", "#ffad7c"],
  night: ["#191b2b", "#262c40", "#464456", "#b08782"],
};
const palettes = { winter, spring, summer, autumn };
const seasons = Object.values(palettes);

export interface SkyPreview {
  season: keyof typeof palettes | "auto";
  phase: Phase | "auto";
}

export const seasonLabels = {
  auto: "Auto",
  spring: "Spring",
  summer: "Summer",
  autumn: "Autumn",
  winter: "Winter",
} satisfies Record<SkyPreview["season"], string>;
export const phaseLabels = {
  auto: "Auto",
  sunrise: "Sunrise",
  day: "Daytime",
  sunset: "Sunset",
  night: "Night",
} satisfies Record<SkyPreview["phase"], string>;

function mix(from: string, to: string, progress: number) {
  const channels = [1, 3, 5].map((i) => {
    const a = parseInt(from.slice(i, i + 2), 16);
    const b = parseInt(to.slice(i, i + 2), 16);
    return Math.round(a + (b - a) * progress)
      .toString(16)
      .padStart(2, "0");
  });
  return "#" + channels.join("");
}

function blend(from: Palette, to: Palette, progress: number): Palette {
  return [
    mix(from[0], to[0], progress),
    mix(from[1], to[1], progress),
    mix(from[2], to[2], progress),
    mix(from[3], to[3], progress),
  ];
}

export function skyAt(
  date: Date,
  hemisphere: Hemisphere = "north",
  preview: SkyPreview = { season: "auto", phase: "auto" },
) {
  // Center each season on January, April, July or October. Blend through
  // the intervening months, including December into January.
  const month = (date.getMonth() + (hemisphere === "south" ? 6 : 0)) % 12;
  const days = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const index = Math.floor(month / 3);
  const season =
    preview.season === "auto" ? seasons[index] : palettes[preview.season];
  const following = seasons[(index + 1) % seasons.length];
  const weight =
    preview.season === "auto"
      ? Math.max(0, ((month % 3) + (date.getDate() - 1) / days - 1) / 2)
      : 0;
  const palette = (phase: Phase) =>
    weight === 0
      ? season[phase]
      : blend(season[phase], following[phase], weight);

  if (preview.phase !== "auto") {
    return {
      colors: palette(preview.phase),
      nightAmount: preview.phase === "night" ? 1 : 0,
    };
  }

  // Move each fade as a whole so its pace stays the same year-round.
  const shift =
    season.daylightShift +
    (following.daylightShift - season.daylightShift) * weight;
  const schedule: { hour: number; phase: Phase }[] = [
    { hour: 3 - shift, phase: "night" },
    { hour: 7 - shift, phase: "sunrise" },
    { hour: 10 - shift, phase: "day" },
    { hour: 16 + shift, phase: "day" },
    { hour: 18 + shift, phase: "sunset" },
    { hour: 22 + shift, phase: "night" },
  ];
  const hour = date.getHours() + date.getMinutes() / 60;
  const next = schedule.findIndex((stop) => hour < stop.hour);
  if (next <= 0) return { colors: palette("night"), nightAmount: 1 };

  const start = schedule[next - 1];
  const end = schedule[next];
  const progress = (hour - start.hour) / (end.hour - start.hour);
  const colors = blend(palette(start.phase), palette(end.phase), progress);
  const nightAmount =
    start.phase === "night"
      ? 1 - progress
      : end.phase === "night"
        ? progress
        : 0;
  return { colors, nightAmount };
}
