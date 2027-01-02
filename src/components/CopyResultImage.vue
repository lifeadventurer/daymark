<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { BoardDefinition, RenderedPiece } from "../engine/types";
import type { DateContext } from "../utils/date";
import { createResultImage } from "../utils/resultImage";

const props = defineProps<{
  board: BoardDefinition;
  date: DateContext;
  stats: string;
  solution?: RenderedPiece[];
}>();
const download = ref(
  !navigator.clipboard?.write || typeof ClipboardItem === "undefined",
);
const label = computed(
  () =>
    `${download.value ? "Download" : "Copy"} ${props.solution ? "solution" : "result"} image`,
);
const busy = ref(false);
const status = ref<"copied" | "downloaded" | "blocked" | "error">();
const succeeded = computed(
  () => status.value === "copied" || status.value === "downloaded",
);
const messages = {
  copied: "Image copied",
  downloaded: "Download started",
  blocked: "Tap again to download",
  error: "Couldn’t save image",
};
watch(status, (value, _, onCleanup) => {
  if (!value) return;
  const timer = window.setTimeout(() => {
    status.value = undefined;
  }, 2500);
  onCleanup(() => window.clearTimeout(timer));
});

async function saveImage() {
  busy.value = true;
  status.value = undefined;
  const png = createResultImage(
    props.board,
    props.date,
    props.stats,
    props.solution,
  );
  try {
    if (download.value) {
      const link = document.createElement("a");
      link.download = `daymark-${props.solution ? "solution-" : ""}${props.date.isoDate}.png`;
      const url = URL.createObjectURL(await png);
      link.href = url;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      status.value = "downloaded";
    } else {
      // Start the clipboard write during the tap, before PNG encoding finishes.
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": png }),
      ]);
      status.value = "copied";
    }
  } catch {
    // A failed render also rejects the clipboard write. Only offer a
    // download when there is a valid image to save.
    if (!download.value && (await png.catch(() => null))) {
      download.value = true;
      status.value = "blocked";
    } else {
      status.value = "error";
    }
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div class="image-action">
    <button
      type="button"
      class="share-result__button share-result__button--secondary"
      :aria-label="label"
      :title="label"
      :disabled="busy"
      @click="saveImage"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" class="piece-control-icon">
        <path v-if="succeeded" d="m4 12 5 5L20 6" />
        <path v-else-if="download" d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />
        <g v-else>
          <rect x="6" y="6" width="15" height="15" rx="3" />
          <path d="M16 3H6a3 3 0 0 0-3 3v10m3 2 5-5 3 3 3-3 4 4" />
          <circle cx="16.5" cy="10.5" r="1" />
        </g>
      </svg>
    </button>
    <span
      role="status"
      :class="succeeded ? 'sr-only' : 'image-action__message'"
      >{{ status ? messages[status] : "" }}</span
    >
  </div>
</template>

<style scoped>
@container (min-width: 400px) {
  .image-action {
    position: relative;
  }
}
.image-action button {
  height: 100%;
  width: 44px;
  min-height: 44px;
  display: grid;
  place-items: center;
  padding: 0;
}
.image-action__message:not(:empty) {
  position: absolute;
  right: 0;
  bottom: calc(100% + 6px);
  width: min(180px, 100cqw);
  font-size: 14px;
  text-align: center;
  padding: 6px 10px;
  border-radius: 8px;
  background: var(--ink);
  color: var(--paper);
  pointer-events: none;
}
</style>
