<script setup lang="ts">
/*
 * Interactive Vue 3 island for searching, sorting by date and paginating Sejm or European
 * Parliament roll-call votes. Each item shows the agenda title, the item voted on, the
 * outcome and the result bar. Search, sort and page live in the URL.
 */
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import Pager, { type PagerLabels } from './Pager.vue';
import { readListState, writeListState } from '../lib/listState';

export interface VoteDirectoryItem {
  id: string;
  date: string;
  sortDate: string;
  meta: string;
  topic: string;
  sub?: string;
  outcome?: 'adopted' | 'rejected' | null;
  yes: number;
  no: number;
  abstain: number;
  href: string;
}

export interface VoteDirectoryLabels {
  searchLabel: string;
  searchPlaceholder: string;
  sortLabel: string;
  sortNewest: string;
  sortOldest: string;
  countTemplate: string;
  empty: string;
  yes: string;
  no: string;
  abstain: string;
  adopted: string;
  rejected: string;
  pager: PagerLabels;
}

const props = defineProps<{
  items: VoteDirectoryItem[];
  labels: VoteDirectoryLabels;
}>();

const DEFAULT_SIZE = 10;
const query = ref('');
const order = ref<'new' | 'old'>('new');
const page = ref(1);
const size = ref(DEFAULT_SIZE);
const ready = ref(false);

onMounted(async () => {
  const state = readListState(['order'], DEFAULT_SIZE);
  query.value = state.q;
  order.value = state.filters.order === 'old' ? 'old' : 'new';
  size.value = state.size;
  page.value = state.page;
  await nextTick();
  ready.value = true;
});

const filtered = computed(() => {
  const needle = query.value.trim().toLowerCase();
  const rows = needle
    ? props.items.filter((item) =>
        `${item.topic} ${item.sub ?? ''} ${item.meta} ${item.date}`.toLowerCase().includes(needle),
      )
    : [...props.items];
  rows.sort((a, b) => a.sortDate.localeCompare(b.sortDate));
  return order.value === 'new' ? rows.reverse() : rows;
});

const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / size.value)));
const visible = computed(() => {
  const start = (Math.min(page.value, pageCount.value) - 1) * size.value;
  return filtered.value.slice(start, start + size.value);
});

const countText = computed(() =>
  props.labels.countTemplate
    .replace('{shown}', String(filtered.value.length))
    .replace('{total}', String(props.items.length)),
);

function percent(value: number, item: VoteDirectoryItem): number {
  const total = item.yes + item.no + item.abstain;
  return total === 0 ? 0 : (value / total) * 100;
}

watch([query, order], () => {
  if (ready.value) page.value = 1;
});

watch([query, order, page, size], () => {
  if (!ready.value) return;
  writeListState(
    {
      page: Math.min(page.value, pageCount.value),
      size: size.value,
      q: query.value,
      filters: { order: order.value === 'old' ? 'old' : '' },
    },
    { size: DEFAULT_SIZE },
  );
});
</script>

<template>
  <div>
    <div class="controls-bar">
      <div class="field">
        <label for="vote-search">{{ labels.searchLabel }}</label>
        <input
          id="vote-search"
          v-model="query"
          type="search"
          :placeholder="labels.searchPlaceholder"
          autocomplete="off"
        />
      </div>
      <div class="field">
        <label for="vote-order">{{ labels.sortLabel }}</label>
        <select id="vote-order" v-model="order">
          <option value="new">{{ labels.sortNewest }}</option>
          <option value="old">{{ labels.sortOldest }}</option>
        </select>
      </div>
    </div>

    <p class="muted" aria-live="polite">{{ countText }}</p>

    <ul v-if="filtered.length > 0" class="vote-list">
      <li
        v-for="item in visible"
        :key="item.id"
        class="vote-item"
        :class="item.outcome ? `is-${item.outcome}` : ''"
      >
        <div class="vote-item-head">
          <p class="vote-item-meta">{{ item.date }} · {{ item.meta }}</p>
          <span v-if="item.outcome" class="outcome" :class="`outcome-${item.outcome}`">
            {{ item.outcome === 'adopted' ? labels.adopted : labels.rejected }}
          </span>
        </div>
        <h3 class="vote-item-title">
          <a :href="item.href">{{ item.topic }}</a>
        </h3>
        <p v-if="item.sub" class="vote-item-sub">{{ item.sub }}</p>
        <svg
          class="result-bar"
          viewBox="0 0 100 6"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <rect class="result-yes" x="0" y="0" :width="percent(item.yes, item)" height="6" />
          <rect
            class="result-no"
            :x="percent(item.yes, item)"
            y="0"
            :width="percent(item.no, item)"
            height="6"
          />
          <rect
            class="result-abstain"
            :x="percent(item.yes, item) + percent(item.no, item)"
            y="0"
            :width="percent(item.abstain, item)"
            height="6"
          />
        </svg>
        <dl class="tally">
          <div class="is-yes">
            <dt>{{ labels.yes }}</dt>
            <dd>{{ item.yes }}</dd>
          </div>
          <div class="is-no">
            <dt>{{ labels.no }}</dt>
            <dd>{{ item.no }}</dd>
          </div>
          <div class="is-abstain">
            <dt>{{ labels.abstain }}</dt>
            <dd>{{ item.abstain }}</dd>
          </div>
        </dl>
      </li>
    </ul>
    <p v-else class="card muted">{{ labels.empty }}</p>

    <Pager
      :total="filtered.length"
      :page="Math.min(page, pageCount)"
      :size="size"
      :labels="labels.pager"
      @update:page="page = $event"
      @update:size="
        size = $event;
        page = 1;
      "
    />
  </div>
</template>
