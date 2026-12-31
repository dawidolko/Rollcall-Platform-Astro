<script setup lang="ts">
/*
 * Accessible pagination bar: showing x-y of n, page-size choice (10, 25, 50), previous and
 * next buttons and numbered pages inside a labelled nav landmark. On a phone the previous and
 * next buttons show only their arrow, so the whole bar stays on two rows.
 */
import { computed } from 'vue';
import { PAGE_SIZES, pageWindow } from '../lib/listState';
import SelectMenu from './ui/SelectMenu.vue';

export interface PagerLabels {
  nav: string;
  previous: string;
  next: string;
  page: string;
  showing: string;
  perPage: string;
}

const props = defineProps<{
  id: string;
  total: number;
  page: number;
  size: number;
  labels: PagerLabels;
}>();

const emit = defineEmits<{
  (event: 'update:page', value: number): void;
  (event: 'update:size', value: number): void;
}>();

const sizes = PAGE_SIZES.map((option) => ({ value: String(option), label: String(option) }));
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
</script>

<template>
  <div v-if="total > PAGE_SIZES[0]" class="pager">
    <p class="pager-info">{{ info }}</p>
    <SelectMenu
      :id="`${id}-size`"
      class="pager-size"
      inline
      :label="labels.perPage"
      :options="sizes"
      :model-value="String(size)"
      @update:model-value="emit('update:size', Number($event))"
    />
    <nav v-if="pageCount > 1" class="pager-nav" :aria-label="labels.nav">
      <ul>
        <li>
          <button
            type="button"
            class="pager-btn pager-step"
            :disabled="page <= 1"
            @click="go(page - 1)"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M15 5l-7 7 7 7" />
            </svg>
            <span>{{ labels.previous }}</span>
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
            class="pager-btn pager-step"
            :disabled="page >= pageCount"
            @click="go(page + 1)"
          >
            <span>{{ labels.next }}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </li>
      </ul>
    </nav>
  </div>
</template>
