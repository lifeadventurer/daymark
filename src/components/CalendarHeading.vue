<script setup lang="ts">
defineProps<{ monthName: string; dateValue: string }>();
defineEmits<{ change: [event: Event] }>();
</script>

<template>
  <div class="board-heading">
    <h1 aria-live="polite">
      {{ monthName }} <span>{{ dateValue.split("-")[0] }}</span>
    </h1>
    <label class="date-picker" title="Choose puzzle date">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M3 10h18M8 3v4m8-4v4" />
        <path
          d="M8 14h.1M12 14h.1M16 14h.1M8 17h.1M12 17h.1"
          stroke-width="2"
        />
      </svg>
      <input
        :value="dateValue"
        type="date"
        aria-label="Choose puzzle date"
        @change="$emit('change', $event)"
      />
    </label>
  </div>
</template>
