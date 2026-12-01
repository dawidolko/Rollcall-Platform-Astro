<script setup lang="ts">
/*
 * Accessible pagination bar: showing x-y of n, page-size choice (10, 25, 50), previous and
 * next buttons and numbered pages inside a labelled nav landmark.
 */
import { computed } from 'vue';
import { PAGE_SIZES, pageWindow } from '../lib/listState';

export interface PagerLabels {
  nav: string;
  previous: string;
  next: string;
  page: string;
  showing: string;
  perPage: string;
}

const props = defineProps<{
  total: number;
  page: number;
  size: number;
  labels: PagerLabels;
}>();

const emit = defineEmits<{
  (event: 'update:page', value: number): void;
  (event: 'update:size', value: number): void;
}>();

const pageCount = computed(() => Math.max(1, Math.ceil(props.total / props.size)));
const from = computed(() => (props.total === 0 ? 0 : (props.page - 1) * props.size + 1));
const to = computed(() => Math.min(props.total, props.page * props.size));
const pages = computed(() => pageWindow(props.page, pageCount.value));
const info = computed(() =>
  props.labels.showing
    .replace('{from}', String(from.value))
    .replace('{to}', String(to.value))
    .replace('{total}', String(props.total)),
);

function go(value: number): void {
  emit('update:page', Math.min(pageCount.value, Math.max(1, value)));
}

function onSize(event: Event): void {
  emit('update:size', Number((event.target as HTMLSelectElement).value));
}
</script>

<template>
  <div v-if="total > 0" class="pager">
    <p class="pager-info" aria-live="polite">{{ info }}</p>
    <label class="pager-size">
      <span>{{ labels.perPage }}</span>
      <select :value="size" @change="onSize">
        <option v-for="option in PAGE_SIZES" :key="option" :value="option">{{ option }}</option>
      </select>
    </label>
    <nav v-if="pageCount > 1" class="pager-nav" :aria-label="labels.nav">
      <ul>
        <li>
          <button type="button" class="pager-btn" :disabled="page <= 1" @click="go(page - 1)">
            {{ labels.previous }}
          </button>
        </li>
        <template v-for="(entry, index) in pages" :key="index">
          <li v-if="entry === null" aria-hidden="true"><span class="pager-gap">…</span></li>
          <li v-else>
            <button
              type="button"
              class="pager-btn"
              :aria-current="entry === page ? 'page' : undefined"
              :aria-label="`${labels.page} ${entry}`"
              @click="go(entry)"
            >
              {{ entry }}
            </button>
          </li>
        </template>
        <li>
          <button
            type="button"
            class="pager-btn"
            :disabled="page >= pageCount"
            @click="go(page + 1)"
          >
            {{ labels.next }}
          </button>
        </li>
      </ul>
    </nav>
  </div>
</template>
