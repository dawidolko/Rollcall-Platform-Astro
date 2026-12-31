<script setup lang="ts">
/*
 * Interactive Vue 3 island for searching, filtering by outcome and sitting day, sorting by date
 * and paginating Sejm or European Parliament roll-call votes. Neighbouring votes on the same
 * agenda item share one heading, and each vote is one row: the item voted on, the result bar,
 * the three counts and the outcome. Search, filters, sort and page live in the URL.
 */
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import Pager, { type PagerLabels } from './Pager.vue';
import ResultLine from './ui/ResultLine.vue';
import SearchField from './ui/SearchField.vue';
import SegmentedChoice from './ui/SegmentedChoice.vue';
import SelectMenu from './ui/SelectMenu.vue';
import { ALL, readListState, writeListState } from '../lib/listState';
import type { SelectOption } from '../lib/options';
import { matcher } from '../lib/search';
import { usePaged } from '../lib/usePaged';

export interface VoteDirectoryItem {
  id: string;
  day: string;
  date: string;
  sortDate: string;
  meta: string;
  number?: string;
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
  searchClear: string;
  sortLabel: string;
  sortNewest: string;
  sortOldest: string;
  outcomeLabel: string;
  outcomeAll: string;
  outcomeAdopted: string;
  outcomeRejected: string;
  dayLabel: string;
  dayAll: string;
  countTemplate: string;
  empty: string;
  clear: string;
  yes: string;
  no: string;
  abstain: string;
  adopted: string;
  rejected: string;
  pager: PagerLabels;
}

const props = defineProps<{
  items: VoteDirectoryItem[];
  days: SelectOption[];
  labels: VoteDirectoryLabels;
}>();

const DEFAULT_SIZE = 10;
const query = ref('');
const outcome = ref(ALL);
const day = ref(ALL);
const order = ref('new');
const ready = ref(false);

const dayOptions = computed<SelectOption[]>(() => [
  { value: ALL, label: props.labels.dayAll },
  ...props.days,
]);
const orderOptions = [
  { value: 'new', label: props.labels.sortNewest },
  { value: 'old', label: props.labels.sortOldest },
];

const matching = computed(() => {
  const matches = matcher(query.value);
  return props.items.filter(
    (item) =>
      (day.value === ALL || item.day === day.value) &&
      matches(`${item.topic} ${item.sub ?? ''} ${item.meta} ${item.number ?? ''} ${item.date}`),
  );
});
const outcomeOptions = computed(() => {
  const count = (value: string) => matching.value.filter((item) => item.outcome === value).length;
  return [
    { value: ALL, label: props.labels.outcomeAll, count: matching.value.length },
    { value: 'adopted', label: props.labels.outcomeAdopted, count: count('adopted') },
    { value: 'rejected', label: props.labels.outcomeRejected, count: count('rejected') },
  ];
});
const filtered = computed(() => {
  const rows = matching.value.filter(
    (item) => outcome.value === ALL || item.outcome === outcome.value,
  );
  rows.sort((a, b) => a.sortDate.localeCompare(b.sortDate));
  return order.value === 'new' ? rows.reverse() : rows;
});
const isFiltered = computed(
  () => query.value.trim() !== '' || outcome.value !== ALL || day.value !== ALL,
);
const { page, size, top, current, visible, goTo, resize } = usePaged(filtered, DEFAULT_SIZE);

const groups = computed(() => {
  const result: Array<{ key: string; topic: string; meta: string; votes: VoteDirectoryItem[] }> =
    [];
  for (const item of visible.value) {
    const meta = `${item.date} · ${item.meta}`;
    const last = result[result.length - 1];
    if (last && last.topic === item.topic && last.meta === meta) last.votes.push(item);
    else result.push({ key: item.id, topic: item.topic, meta, votes: [item] });
  }
  return result;
});

const countText = computed(() =>
  props.labels.countTemplate
    .replace('{shown}', String(filtered.value.length))
    .replace('{total}', String(props.items.length)),
);

onMounted(async () => {
  const state = readListState(['order', 'outcome', 'day'], DEFAULT_SIZE);
  query.value = state.q;
  order.value = state.filters.order === 'old' ? 'old' : 'new';
  outcome.value = ['adopted', 'rejected'].includes(state.filters.outcome)
    ? state.filters.outcome
    : ALL;
  day.value = props.days.some((option) => option.value === state.filters.day)
    ? state.filters.day
    : ALL;
  size.value = state.size;
  page.value = state.page;
  await nextTick();
  ready.value = true;
});

function clearFilters(): void {
  query.value = '';
  outcome.value = ALL;
  day.value = ALL;
}

function percent(value: number, item: VoteDirectoryItem): number {
  const total = item.yes + item.no + item.abstain;
  return total === 0 ? 0 : (value / total) * 100;
}

watch([query, order, outcome, day], () => {
  if (ready.value) page.value = 1;
});

watch([query, order, outcome, day, page, size], () => {
  if (!ready.value) return;
  writeListState(
    {
      page: current.value,
      size: size.value,
      q: query.value,
      filters: {
        outcome: outcome.value === ALL ? '' : outcome.value,
        day: day.value === ALL ? '' : day.value,
        order: order.value === 'old' ? 'old' : '',
      },
    },
    { size: DEFAULT_SIZE },
  );
});
</script>

<template>
  <div>
    <div class="controls-bar controls-votes">
      <SearchField
        id="vote-search"
        v-model="query"
        :label="labels.searchLabel"
        :placeholder="labels.searchPlaceholder"
        :clear="labels.searchClear"
      />
      <SelectMenu id="vote-day" v-model="day" :label="labels.dayLabel" :options="dayOptions" />
      <SelectMenu
        id="vote-order"
        v-model="order"
        :label="labels.sortLabel"
        :options="orderOptions"
      />
      <SegmentedChoice
        v-model="outcome"
        name="vote-outcome"
        :label="labels.outcomeLabel"
        :options="outcomeOptions"
      />
    </div>

    <ResultLine
      ref="top"
      :text="countText"
      :filtered="isFiltered"
      :clear="labels.clear"
      @clear="clearFilters"
    />

    <div v-if="filtered.length > 0" class="vote-groups">
      <article v-for="group in groups" :key="group.key" class="vote-group">
        <h3 :id="`topic-${group.key}`" class="vote-group-title">{{ group.topic }}</h3>
        <p class="vote-group-meta">{{ group.meta }}</p>
        <ul class="vote-rows">
          <li v-for="item in group.votes" :key="item.id" class="vote-item">
            <p class="vote-item-name">
              <a
                :id="`vote-${item.id}`"
                :href="item.href"
                :aria-labelledby="`vote-${item.id} topic-${group.key}`"
                >{{ item.sub ?? item.topic }}</a
              >
              <span v-if="item.number" class="vote-item-number">{{ item.number }}</span>
            </p>
            <dl class="tally-line">
              <div class="key-yes">
                <dt>{{ labels.yes }}</dt>
                <dd>{{ item.yes }}</dd>
              </div>
              <div class="key-no">
                <dt>{{ labels.no }}</dt>
                <dd>{{ item.no }}</dd>
              </div>
              <div class="key-abstain">
                <dt>{{ labels.abstain }}</dt>
                <dd>{{ item.abstain }}</dd>
              </div>
            </dl>
            <span v-if="item.outcome" class="outcome" :class="`outcome-${item.outcome}`">
              {{ item.outcome === 'adopted' ? labels.adopted : labels.rejected }}
            </span>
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
          </li>
        </ul>
      </article>
    </div>
    <p v-else class="card muted flush">{{ labels.empty }}</p>

    <Pager
      id="vote-pager"
      :total="filtered.length"
      :page="current"
      :size="size"
      :labels="labels.pager"
      @update:page="goTo"
      @update:size="resize"
    />
  </div>
</template>
