<script setup lang="ts">
/*
 * Select built on Reka UI: a button that opens a list with room for a colour key, a full name
 * and a count next to each option. Typing jumps to an option, arrows, Home, End, Enter and
 * Escape work as in a native select, and the focus returns to the button. The library writes
 * inline styles, which the Content-Security-Policy refuses in prerendered HTML, so the server
 * renders a plain button of the same size and the menu takes its place once the island runs.
 * While the list is open, the rest of the page is inert: the library hides it from screen
 * readers, and a hidden part of a page must not hold anything that can take the focus.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
} from 'reka-ui';
import type { SelectOption } from '../../lib/options';

const props = defineProps<{
  id: string;
  label: string;
  options: SelectOption[];
  inline?: boolean;
}>();
const model = defineModel<string>({ required: true });
const mounted = ref(false);
const open = ref(false);
let paused: HTMLElement[] = [];
const current = computed(
  () => props.options.find((option) => option.value === model.value) ?? props.options[0],
);

function resume(): void {
  for (const element of paused) element.inert = false;
  paused = [];
}

async function pause(): Promise<void> {
  await nextTick();
  await nextTick();
  if (!open.value) return;
  paused = (Array.from(document.body.children) as HTMLElement[]).filter(
    (element) => !element.inert && !element.querySelector('[role="listbox"]'),
  );
  for (const element of paused) element.inert = true;
}

watch(open, (value) => (value ? pause() : resume()), { flush: 'sync' });

onMounted(() => {
  mounted.value = true;
});
onBeforeUnmount(resume);
</script>

<template>
  <div class="field" :class="{ 'field-inline': inline }">
    <label :id="`${id}-label`" :for="id">{{ label }}</label>
    <SelectRoot v-if="mounted" v-model="model" v-model:open="open">
      <SelectTrigger :id="id" class="select-trigger" :aria-labelledby="`${id}-label ${id}-value`">
        <span :id="`${id}-value`" class="select-value" :class="current?.tone">
          <span v-if="current?.tone" class="swatch" aria-hidden="true" />
          <span class="select-text">{{ current?.label }}</span>
        </span>
        <SelectIcon as-child>
          <span class="select-chevron" aria-hidden="true" />
        </SelectIcon>
      </SelectTrigger>
      <SelectPortal>
        <SelectContent
          class="select-list"
          position="popper"
          :body-lock="false"
          :side-offset="6"
          :collision-padding="12"
          :aria-labelledby="`${id}-label`"
        >
          <SelectItem
            v-for="option in options"
            :key="option.value"
            :value="option.value"
            class="select-item"
            :class="option.tone"
          >
            <span v-if="option.tone" class="swatch" aria-hidden="true" />
            <span class="select-item-text">
              <SelectItemText>{{ option.label }}</SelectItemText>
              <small v-if="option.hint">{{ option.hint }}</small>
            </span>
            <span v-if="option.count !== undefined" class="select-count">{{ option.count }}</span>
            <SelectItemIndicator as-child>
              <svg class="select-check" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M3 8.5l3 3 7-7" />
              </svg>
            </SelectItemIndicator>
          </SelectItem>
        </SelectContent>
      </SelectPortal>
    </SelectRoot>
    <button
      v-else
      :id="id"
      type="button"
      class="select-trigger"
      :aria-labelledby="`${id}-label ${id}-value`"
      disabled
    >
      <span :id="`${id}-value`" class="select-value" :class="current?.tone">
        <span class="select-text">{{ current?.label }}</span>
      </span>
      <span class="select-chevron" aria-hidden="true" />
    </button>
  </div>
</template>
