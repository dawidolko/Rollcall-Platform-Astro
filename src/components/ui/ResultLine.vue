<script setup lang="ts">
/*
 * The line above a list: how many rows match, announced politely when it changes, and a button
 * that clears every filter at once while any is set. Paging moves the focus here.
 */
import { ref } from 'vue';

defineProps<{ text: string; filtered: boolean; clear: string }>();
const emit = defineEmits<{ (event: 'clear'): void }>();
const line = ref<HTMLElement | null>(null);

defineExpose({
  focus: (options?: FocusOptions) => line.value?.focus(options),
  scrollIntoView: (options?: ScrollIntoViewOptions) => line.value?.scrollIntoView(options),
});
</script>

<template>
  <div class="result-line">
    <p ref="line" tabindex="-1" aria-live="polite">{{ text }}</p>
    <button v-if="filtered" type="button" class="text-btn" @click="emit('clear')">
      {{ clear }}
    </button>
  </div>
</template>
