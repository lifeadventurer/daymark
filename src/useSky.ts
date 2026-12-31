import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  detectHemisphere,
  type HemispherePreference,
} from "./utils/hemisphere";
import { skyAt } from "./utils/sky";
import { loadSkyPreferences, saveSkyPreferences } from "./utils/storage";

const preferenceKey = "daymark:hemisphere";

export function useSky() {
  const hemisphere = ref<HemispherePreference>("auto");
  const autoHemisphere = ref(detectHemisphere());
  const preview = ref(loadSkyPreferences());
  let timer: number;
  let night = false;

  function refresh() {
    const root = document.documentElement;
    autoHemisphere.value = detectHemisphere();
    const currentHemisphere =
      hemisphere.value === "auto" ? autoHemisphere.value : hemisphere.value;
    const {
      colors: [sky, air, horizon, glow],
      nightAmount,
    } = skyAt(new Date(), currentHemisphere, preview.value);
    root.style.setProperty("--sky", sky);
    root.style.setProperty("--air", air);
    root.style.setProperty("--horizon", horizon);
    root.style.setProperty("--glow", glow + "59");
    root.style.setProperty("--night", String(nightAmount));
    // At twilight, lift or shade the sky behind text as its contrast reverses.
    root.style.setProperty(
      "--twilight",
      String(Math.min(nightAmount, 1 - nightAmount)),
    );
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", sky);

    // A second preview can arrive before the transition callback runs.
    night = nightAmount >= 0.5;
    if (root.hasAttribute("data-night") === night) return;
    const apply = () => {
      root.toggleAttribute("data-night", night);
    };
    if (
      timer &&
      !document.hidden &&
      document.startViewTransition &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      document.startViewTransition(apply);
    } else {
      apply();
    }
  }

  onMounted(() => {
    try {
      const saved = localStorage.getItem(preferenceKey);
      if (saved === "north" || saved === "south") hemisphere.value = saved;
    } catch {
      // Local preferences are optional.
    }
    refresh();
    timer = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
  });

  watch([hemisphere, preview], refresh);
  watch(preview, (value) => saveSkyPreferences(value));
  watch(hemisphere, (value) => {
    try {
      localStorage.setItem(preferenceKey, value);
    } catch {
      // Keep the setting in memory if storage is unavailable.
    }
  });

  onBeforeUnmount(() => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", refresh);
    window.removeEventListener("pageshow", refresh);
  });
  return { hemisphere, autoHemisphere, preview };
}
