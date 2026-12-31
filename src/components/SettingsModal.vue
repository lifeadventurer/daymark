<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import type { Hemisphere, SkyPreview } from "../utils/sky";

const hemisphere = defineModel<Hemisphere>("hemisphere", { required: true });
const preview = defineModel<SkyPreview>("preview", { required: true });
type SettingsTab = "general" | "sky" | "shortcuts";

const seasons = {
  auto: "Auto",
  spring: "Spring",
  summer: "Summer",
  autumn: "Autumn",
  winter: "Winter",
} satisfies Record<SkyPreview["season"], string>;
const phases = {
  auto: "Auto",
  sunrise: "Sunrise",
  day: "Daytime",
  sunset: "Sunset",
  night: "Night",
} satisfies Record<SkyPreview["phase"], string>;

const props = withDefaults(
  defineProps<{
    initialTab?: SettingsTab;
  }>(),
  {
    initialTab: "general",
  },
);

const emit = defineEmits<{ close: [] }>();
const dialogRef = ref<HTMLElement | null>(null);
const activeTab = ref<SettingsTab>(props.initialTab);
const isPhone = ref(
  typeof window !== "undefined" &&
    window.matchMedia("(max-width: 600px) and (pointer: coarse)").matches,
);
let phoneMediaQuery: MediaQueryList | undefined;
const showShortcutsTab = computed(
  () => !isPhone.value || activeTab.value === "shortcuts",
);
function updatePhoneMode() {
  isPhone.value = phoneMediaQuery?.matches ?? false;
}

onMounted(() => {
  dialogRef.value?.focus();
  phoneMediaQuery = window.matchMedia(
    "(max-width: 600px) and (pointer: coarse)",
  );
  phoneMediaQuery.addEventListener("change", updatePhoneMode);
});

onBeforeUnmount(() => {
  phoneMediaQuery?.removeEventListener("change", updatePhoneMode);
});

function trapFocus(event: KeyboardEvent) {
  if (event.key !== "Tab") return;

  const dialog = dialogRef.value;
  if (!dialog) return;

  const focusableElements = Array.from(
    dialog.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    ),
  );
  if (focusableElements.length === 0) return;

  const first = focusableElements[0];
  const last = focusableElements.at(-1);
  if (!last) return;

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (event.shiftKey && document.activeElement === dialog) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
</script>

<template>
  <div class="modal" @click.self="emit('close')">
    <section
      ref="dialogRef"
      class="modal__panel"
      tabindex="-1"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      @keydown="trapFocus"
    >
      <header class="modal__header">
        <h2 id="settings-modal-title">Settings</h2>
        <button
          class="modal__close"
          type="button"
          aria-label="Close settings"
          @click="emit('close')"
        >
          ×
        </button>
      </header>

      <div class="settings-modal__tabs" role="tablist" aria-label="Settings">
        <button
          id="settings-tab-general"
          class="settings-modal__tab"
          type="button"
          role="tab"
          aria-controls="settings-panel-general"
          :aria-selected="activeTab === 'general'"
          @click="activeTab = 'general'"
        >
          General
        </button>
        <button
          id="settings-tab-sky"
          class="settings-modal__tab"
          type="button"
          role="tab"
          aria-controls="settings-panel-sky"
          :aria-selected="activeTab === 'sky'"
          @click="activeTab = 'sky'"
        >
          Sky
        </button>
        <button
          v-if="showShortcutsTab"
          id="settings-tab-shortcuts"
          class="settings-modal__tab"
          type="button"
          role="tab"
          aria-label="Keyboard shortcuts"
          aria-controls="settings-panel-shortcuts"
          :aria-selected="activeTab === 'shortcuts'"
          @click="activeTab = 'shortcuts'"
        >
          Shortcuts
        </button>
      </div>

      <div
        v-if="activeTab === 'general'"
        id="settings-panel-general"
        class="settings-modal__content"
        role="tabpanel"
        aria-labelledby="settings-tab-general"
        tabindex="0"
      >
        <h3>How to play</h3>
        <p>
          Cover every square except the highlighted date. Select a piece to
          rotate or flip it, then drag it onto the calendar or tap a date to
          place it.
        </p>
        <p>
          You may have pieces left over. Choose an easier difficulty for more
          shapes to try.
        </p>
        <h3>Your progress</h3>
        <p>
          Daymark saves your progress on this device for each date and
          difficulty.
        </p>
        <slot />
      </div>

      <div
        v-else-if="activeTab === 'sky'"
        id="settings-panel-sky"
        class="settings-modal__content"
        role="tabpanel"
        aria-labelledby="settings-tab-sky"
        tabindex="0"
      >
        <div class="sky-preview__header">
          <h3>Sky preview</h3>
          <button
            type="button"
            :disabled="preview.season === 'auto' && preview.phase === 'auto'"
            @click="preview = { season: 'auto', phase: 'auto' }"
          >
            Back to auto
          </button>
        </div>
        <div class="sky-preview__landscape" aria-hidden="true"></div>
        <fieldset class="sky-options">
          <legend>Season</legend>
          <div>
            <label v-for="(label, season) in seasons" :key="season">
              <input
                type="radio"
                name="sky-season"
                :checked="preview.season === season"
                @change="preview = { ...preview, season }"
              />
              <span>{{ label }}</span>
            </label>
          </div>
        </fieldset>
        <fieldset class="sky-options">
          <legend>Time of day</legend>
          <div>
            <label v-for="(label, phase) in phases" :key="phase">
              <input
                type="radio"
                name="sky-time"
                :checked="preview.phase === phase"
                @change="preview = { ...preview, phase }"
              />
              <span>{{ label }}</span>
            </label>
          </div>
        </fieldset>
        <p>Auto follows your local date and time. Previews reset on reload.</p>
        <label class="season-setting">
          <span>Hemisphere</span>
          <select v-model="hemisphere">
            <option value="north">Northern hemisphere</option>
            <option value="south">Southern hemisphere</option>
          </select>
        </label>
      </div>

      <div
        v-else
        id="settings-panel-shortcuts"
        class="settings-modal__content"
        role="tabpanel"
        aria-labelledby="settings-tab-shortcuts"
        tabindex="0"
      >
        <p class="settings-modal__description">
          Use these shortcuts while arranging pieces.
        </p>

        <dl class="settings-modal__list">
          <div class="settings-modal__row">
            <dt><kbd>R</kbd> / <kbd>Shift + R</kbd></dt>
            <dd>Rotate right or left</dd>
          </div>
          <div class="settings-modal__row">
            <dt><kbd>H</kbd> / <kbd>V</kbd></dt>
            <dd>Flip horizontally or vertically</dd>
          </div>
          <div class="settings-modal__row">
            <dt>
              <span class="settings-modal__arrow-keys" aria-label="Arrow keys">
                <kbd aria-hidden="true">↑</kbd>
                <kbd aria-hidden="true">↓</kbd>
                <kbd aria-hidden="true">←</kbd>
                <kbd aria-hidden="true">→</kbd>
              </span>
            </dt>
            <dd>Move a piece one square</dd>
          </div>
          <div class="settings-modal__row">
            <dt><kbd>Enter</kbd> / <kbd>Space</kbd></dt>
            <dd>Select or place a piece</dd>
          </div>
          <div class="settings-modal__row">
            <dt><kbd>Cmd / Ctrl + /</kbd></dt>
            <dd>Show or hide these shortcuts</dd>
          </div>
        </dl>
      </div>
    </section>
  </div>
</template>
