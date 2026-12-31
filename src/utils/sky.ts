type Palette = [
  sky: string,
  air: string,
  haze: string,
  horizon: string,
  glow: string,
];
const sunrise: Palette = [
  "#bdd8f0",
  "#deebf8",
  "#f3f2f5",
  "#fae8df",
  "#ffdfc2",
];
const day: Palette = ["#acd3f2", "#cfe7f8", "#e2f1fb", "#edf5f9", "#fffdf2"];
const sunset: Palette = ["#b4bee2", "#e1d9eb", "#fae1dd", "#f9d6c5", "#ffca94"];
const night: Palette = ["#8c9fc9", "#b4c4e3", "#ced6ec", "#dcddef", "#cfc6ef"];

// Local hours. Hold each palette for a while, then blend toward the next one.
const schedule = [
  { hour: 4, colors: night },
  { hour: 6, colors: sunrise },
  { hour: 7, colors: sunrise },
  { hour: 10, colors: day },
  { hour: 16, colors: day },
  { hour: 18, colors: sunset },
  { hour: 19, colors: sunset },
  { hour: 21, colors: night },
];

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

export function skyAt(date: Date) {
  const hour = date.getHours() + date.getMinutes() / 60;
  const next = schedule.findIndex((stop) => hour < stop.hour);
  if (next <= 0) return { colors: night, nightAmount: 1 };

  const start = schedule[next - 1];
  const end = schedule[next];
  if (start.colors === end.colors)
    return { colors: start.colors, nightAmount: 0 };

  const progress = (hour - start.hour) / (end.hour - start.hour);
  const colors = start.colors.map((color, i) =>
    mix(color, end.colors[i], progress),
  );
  const nightAmount =
    start.colors === night ? 1 - progress : end.colors === night ? progress : 0;
  return { colors, nightAmount };
}

export function watchSky() {
  const theme = document.querySelector('meta[name="theme-color"]');
  const style = document.documentElement.style;
  function refresh() {
    if (document.hidden) return;
    const {
      colors: [sky, air, haze, horizon, glow],
      nightAmount,
    } = skyAt(new Date());
    style.setProperty("--sky", sky);
    style.setProperty("--air", air);
    style.setProperty("--haze", haze);
    style.setProperty("--horizon", horizon);
    style.setProperty("--glow", glow + "a6");
    style.setProperty("--night", String(nightAmount));
    theme?.setAttribute("content", sky);
  }

  refresh();
  const timer = window.setInterval(refresh, 60_000);
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("pageshow", refresh);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", refresh);
    window.removeEventListener("pageshow", refresh);
  };
}
