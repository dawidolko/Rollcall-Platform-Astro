<script setup lang="ts">
/*
 * Labelled search box with a clear button that appears once something is typed and gives the
 * focus back to the box.
 */
import { ref } from 'vue';

defineProps<{ id: string; label: string; placeholder: string; clear: string }>();
const model = defineModel<string>({ required: true });
const input = ref<HTMLInputElement | null>(null);

function reset(): void {
  model.value = '';
  input.value?.focus();
}
</script>

<template>
  <div class="field field-search">
    <label :for="id">{{ label }}</label>
    <div class="search-box">
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="M15.5 15.5L21 21" />
      </svg>
      <input
        :id="id"
        ref="input"
        v-model="model"
        type="search"
        :placeholder="placeholder"
        autocomplete="off"
        spellcheck="false"
        enterkeyhint="search"
      />
      <button v-if="model" type="button" class="search-clear" :aria-label="clear" @click="reset">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  </div>
</template>
