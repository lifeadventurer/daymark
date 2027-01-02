import { onBeforeUnmount, onMounted, shallowRef } from "vue";

type InstallPrompt = Event & { prompt(): Promise<unknown> };

export function useInstall() {
  const prompt = shallowRef<InstallPrompt>();
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && navigator.standalone === true);
  const showIPhoneHint = shallowRef(
    !standalone && /iPhone/.test(navigator.userAgent),
  );

  function capture(event: Event) {
    const phone = window.matchMedia(
      "(pointer: coarse) and (max-width: 600px), (pointer: coarse) and (max-height: 520px)",
    );
    if (
      !phone.matches ||
      !("prompt" in event) ||
      typeof event.prompt !== "function"
    )
      return;
    event.preventDefault();
    prompt.value = event as InstallPrompt;
  }

  function clear() {
    prompt.value = undefined;
    showIPhoneHint.value = false;
  }

  async function install() {
    const pending = prompt.value;
    if (!pending) return;
    // Each browser prompt can only be used once, even if dismissed.
    clear();
    try {
      await pending.prompt();
    } catch {
      // The browser can withdraw the offer before the user taps.
    }
  }

  onMounted(() => {
    if (standalone) return;
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", clear);
  });
  onBeforeUnmount(() => {
    window.removeEventListener("beforeinstallprompt", capture);
    window.removeEventListener("appinstalled", clear);
  });

  return { prompt, install, showIPhoneHint };
}
