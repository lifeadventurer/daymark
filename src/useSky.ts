import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { skyAt, type Hemisphere } from "./utils/sky";

const preferenceKey = "daymark:hemisphere";

export function useSky() {
  const hemisphere = ref<Hemisphere>("north");
  let timer: number;

  function refresh() {
    const root = document.documentElement;
    const {
      colors: [sky, air, horizon, glow],
      nightAmount,
    } = skyAt(new Date(), hemisphere.value);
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

    const night = nightAmount >= 0.5;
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
      if (localStorage.getItem(preferenceKey) === "south")
        hemisphere.value = "south";
    } catch {
      // Local preferences are optional.
    }
    refresh();
    timer = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
  });

  watch(hemisphere, (value) => {
    refresh();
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
  return hemisphere;
}
