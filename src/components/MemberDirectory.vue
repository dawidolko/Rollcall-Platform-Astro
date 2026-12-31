<script setup lang="ts">
/*
 * Interactive Vue 3 island for searching, filtering, sorting by name or club and paginating
 * Sejm MPs or Polish MEPs. The search covers name, club (short and full name), constituency and
 * voivodeship, with or without Polish letters. Order is alphabetical by default; no statistic
 * is used to rank members. Search, filters, sort and page live in the URL.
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

export interface DirectoryItem {
  slug: string;
  fullName: string;
  sortName: string;
  club: string;
  clubLabel: string;
  tone: string;
  district: string;
  region?: string;
  active: boolean;
  votesCast: number;
  votesEligible: number;
  href: string;
}

export interface DirectoryLabels {
  searchLabel: string;
  searchPlaceholder: string;
  searchClear: string;
  clubLabel: string;
  clubAll: string;
  statusLabel: string;
  statusActive: string;
  statusAll: string;
  countTemplate: string;
  empty: string;
  alsoInactive: string;
  clear: string;
  colName: string;
  colClub: string;
  colDistrict: string;
  colVotes: string;
  inactive: string;
  tableCaption: string;
  pager: PagerLabels;
}

const props = defineProps<{
  items: DirectoryItem[];
  clubs: SelectOption[];
  showStatusFilter?: boolean;
  showDistrict?: boolean;
  labels: DirectoryLabels;
}>();

const DEFAULT_SIZE = 25;
const query = ref('');
const club = ref(ALL);
const status = ref('active');
const sortKey = ref<'name' | 'club'>('name');
const sortDir = ref<'asc' | 'desc'>('asc');
const ready = ref(false);

const clubNames = new Map(props.clubs.map((option) => [option.value, option.hint ?? '']));
const clubOptions = computed<SelectOption[]>(() => [
  { value: ALL, label: props.labels.clubAll },
  ...props.clubs,
]);
const statusOptions = [
  { value: 'active', label: props.labels.statusActive },
  { value: ALL, label: props.labels.statusAll },
];

const matching = computed(() => {
  const matches = matcher(query.value);
  return props.items.filter((item) => {
    if (club.value !== ALL && item.club !== club.value) return false;
    return matches(
      `${item.fullName} ${item.clubLabel} ${clubNames.get(item.club) ?? ''} ${item.district} ${item.region ?? ''}`,
    );
  });
});
const activeOnly = computed(() => props.showStatusFilter === true && status.value === 'active');
const filtered = computed(() => {
  const rows = activeOnly.value ? matching.value.filter((item) => item.active) : matching.value;
  const factor = sortDir.value === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const left = sortKey.value === 'club' ? `${a.club} ${a.sortName}` : a.sortName;
    const right = sortKey.value === 'club' ? `${b.club} ${b.sortName}` : b.sortName;
    return left.localeCompare(right, 'pl') * factor;
  });
});
const hiddenInactive = computed(() => matching.value.length - filtered.value.length);
const isFiltered = computed(() => query.value.trim() !== '' || club.value !== ALL);
const { page, size, top, current, visible, goTo, resize } = usePaged(filtered, DEFAULT_SIZE);

const countText = computed(() =>
  props.labels.countTemplate
    .replace('{shown}', String(filtered.value.length))
    .replace('{total}', String(props.items.length)),
);

onMounted(async () => {
  const state = readListState(['club', 'status', 'sort', 'dir'], DEFAULT_SIZE);
  query.value = state.q;
  club.value = clubNames.has(state.filters.club) ? state.filters.club : ALL;
  status.value = state.filters.status === ALL ? ALL : 'active';
  sortKey.value = state.filters.sort === 'club' ? 'club' : 'name';
  sortDir.value = state.filters.dir === 'desc' ? 'desc' : 'asc';
  size.value = state.size;
  page.value = state.page;
  await nextTick();
  ready.value = true;
});

function clearFilters(): void {
  query.value = '';
  club.value = ALL;
  status.value = 'active';
}

function toggleSort(key: 'name' | 'club'): void {
  if (sortKey.value === key) sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc';
  else {
    sortKey.value = key;
    sortDir.value = 'asc';
  }
}

function ariaSort(key: 'name' | 'club'): 'ascending' | 'descending' | 'none' {
  if (sortKey.value !== key) return 'none';
  return sortDir.value === 'asc' ? 'ascending' : 'descending';
}

function sortMark(key: 'name' | 'club'): string {
  if (sortKey.value !== key) return '↕';
  return sortDir.value === 'asc' ? '↑' : '↓';
}

watch([query, club, status, sortKey, sortDir], () => {
  if (ready.value) page.value = 1;
});

watch([query, club, status, sortKey, sortDir, page, size], () => {
  if (!ready.value) return;
  writeListState(
    {
      page: current.value,
      size: size.value,
      q: query.value,
      filters: {
        club: club.value === ALL ? '' : club.value,
        status: status.value === ALL ? ALL : '',
        sort: sortKey.value === 'club' ? 'club' : '',
        dir: sortDir.value === 'desc' ? 'desc' : '',
      },
    },
    { size: DEFAULT_SIZE },
  );
});
</script>

<template>
  <div>
    <div class="controls-bar" :class="{ 'controls-two': !showStatusFilter }">
      <SearchField
        id="member-search"
        v-model="query"
        :label="labels.searchLabel"
        :placeholder="labels.searchPlaceholder"
        :clear="labels.searchClear"
      />
      <SelectMenu
        id="member-club"
        v-model="club"
        :label="labels.clubLabel"
        :options="clubOptions"
      />
      <SegmentedChoice
        v-if="showStatusFilter"
        v-model="status"
        name="member-status"
        :label="labels.statusLabel"
        :options="statusOptions"
      />
    </div>

    <ResultLine
      ref="top"
      :text="countText"
      :filtered="isFiltered"
      :clear="labels.clear"
      @clear="clearFilters"
    />

    <div v-if="filtered.length > 0" class="table-scroll member-table">
      <table>
        <caption class="visually-hidden">
          {{
            labels.tableCaption
          }}
        </caption>
        <thead>
          <tr>
            <th scope="col" :aria-sort="ariaSort('name')">
              <button type="button" class="sort-btn" @click="toggleSort('name')">
                {{ labels.colName }}
                <span aria-hidden="true">{{ sortMark('name') }}</span>
              </button>
            </th>
            <th scope="col" :aria-sort="ariaSort('club')">
              <button type="button" class="sort-btn" @click="toggleSort('club')">
                {{ labels.colClub }}
                <span aria-hidden="true">{{ sortMark('club') }}</span>
              </button>
            </th>
            <th v-if="showDistrict" scope="col" class="cell-district">{{ labels.colDistrict }}</th>
            <th scope="col" class="num">{{ labels.colVotes }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in visible" :key="item.slug">
            <td class="cell-name">
              <a :href="item.href">{{ item.fullName }}</a>
              <span v-if="!item.active" class="pill pill-absent">{{ labels.inactive }}</span>
            </td>
            <td class="cell-club">
              <span class="club-chip" :class="item.tone">{{ item.clubLabel }}</span>
            </td>
            <td v-if="showDistrict" class="cell-district">{{ item.district }}</td>
            <td class="num cell-votes">{{ item.votesCast }} / {{ item.votesEligible }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else class="card muted flush">{{ labels.empty }}</p>
    <p v-if="activeOnly && isFiltered && hiddenInactive > 0" class="list-hint">
      <button type="button" class="text-btn" @click="status = ALL">
        {{ labels.alsoInactive.replace('{count}', String(hiddenInactive)) }}
      </button>
    </p>

    <Pager
      id="member-pager"
      :total="filtered.length"
      :page="current"
      :size="size"
      :labels="labels.pager"
      @update:page="goTo"
      @update:size="resize"
    />
  </div>
</template>
