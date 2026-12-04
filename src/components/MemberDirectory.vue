<script setup lang="ts">
/*
 * Interactive Vue 3 island for searching, filtering, sorting by name or club and paginating
 * Sejm MPs or Polish MEPs. Order is alphabetical by default; no statistic is used to rank
 * members. Search, filters, sort and page live in the URL.
 */
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import Pager, { type PagerLabels } from './Pager.vue';
import { readListState, writeListState } from '../lib/listState';

export interface DirectoryItem {
  slug: string;
  fullName: string;
  sortName: string;
  club: string;
  clubLabel?: string;
  tone?: string;
  district: string;
  active: boolean;
  votesCast: number;
  votesEligible: number;
  href: string;
}

export interface DirectoryLabels {
  searchLabel: string;
  searchPlaceholder: string;
  clubLabel: string;
  clubAll: string;
  statusLabel: string;
  statusActive: string;
  statusAll: string;
  countTemplate: string;
  empty: string;
  colName: string;
  colClub: string;
  colDistrict: string;
  colVotes: string;
  inactive: string;
  sortAsc: string;
  sortDesc: string;
  tableCaption: string;
  pager: PagerLabels;
}

const props = defineProps<{
  items: DirectoryItem[];
  clubs: string[];
  showStatusFilter?: boolean;
  showDistrict?: boolean;
  labels: DirectoryLabels;
}>();

const DEFAULT_SIZE = 25;
const query = ref('');
const selectedClub = ref('');
const statusFilter = ref<'active' | 'all'>('active');
const sortKey = ref<'name' | 'club'>('name');
const sortDir = ref<'asc' | 'desc'>('asc');
const page = ref(1);
const size = ref(DEFAULT_SIZE);
const ready = ref(false);

onMounted(async () => {
  const state = readListState(['club', 'status', 'sort', 'dir'], DEFAULT_SIZE);
  query.value = state.q;
  selectedClub.value = props.clubs.includes(state.filters.club) ? state.filters.club : '';
  statusFilter.value = state.filters.status === 'all' ? 'all' : 'active';
  sortKey.value = state.filters.sort === 'club' ? 'club' : 'name';
  sortDir.value = state.filters.dir === 'desc' ? 'desc' : 'asc';
  size.value = state.size;
  page.value = state.page;
  await nextTick();
  ready.value = true;
});

const filtered = computed(() => {
  const needle = query.value.trim().toLowerCase();
  const rows = props.items.filter((item) => {
    if (props.showStatusFilter && statusFilter.value === 'active' && !item.active) return false;
    if (selectedClub.value && item.club !== selectedClub.value) return false;
    if (!needle) return true;
    return `${item.fullName} ${item.club} ${item.district}`.toLowerCase().includes(needle);
  });
  const factor = sortDir.value === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const left = sortKey.value === 'club' ? `${a.club} ${a.sortName}` : a.sortName;
    const right = sortKey.value === 'club' ? `${b.club} ${b.sortName}` : b.sortName;
    return left.localeCompare(right, 'pl') * factor;
  });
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

watch([query, selectedClub, statusFilter, sortKey, sortDir], () => {
  if (ready.value) page.value = 1;
});

watch([query, selectedClub, statusFilter, sortKey, sortDir, page, size], () => {
  if (!ready.value) return;
  writeListState(
    {
      page: Math.min(page.value, pageCount.value),
      size: size.value,
      q: query.value,
      filters: {
        club: selectedClub.value,
        status: statusFilter.value === 'all' ? 'all' : '',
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
    <div class="controls-bar">
      <div class="field">
        <label for="member-search">{{ labels.searchLabel }}</label>
        <input
          id="member-search"
          v-model="query"
          type="search"
          :placeholder="labels.searchPlaceholder"
          autocomplete="off"
        />
      </div>
      <div class="field">
        <label for="member-club">{{ labels.clubLabel }}</label>
        <select id="member-club" v-model="selectedClub">
          <option value="">{{ labels.clubAll }}</option>
          <option v-for="club in clubs" :key="club" :value="club">
            {{ club.replace(/_/g, ' ') }}
          </option>
        </select>
      </div>
      <div v-if="showStatusFilter" class="field">
        <label for="member-status">{{ labels.statusLabel }}</label>
        <select id="member-status" v-model="statusFilter">
          <option value="active">{{ labels.statusActive }}</option>
          <option value="all">{{ labels.statusAll }}</option>
        </select>
      </div>
    </div>

    <p class="muted" aria-live="polite">{{ countText }}</p>

    <div v-if="filtered.length > 0" class="table-scroll stack-table stack-sortable">
      <table>
        <caption>
          {{
            labels.tableCaption
          }}
        </caption>
        <thead>
          <tr>
            <th scope="col" :aria-sort="ariaSort('name')">
              <button type="button" class="sort-btn" @click="toggleSort('name')">
                {{ labels.colName }}
                <span aria-hidden="true">{{
                  sortKey === 'name' ? (sortDir === 'asc' ? '↑' : '↓') : '↕'
                }}</span>
              </button>
            </th>
            <th scope="col" :aria-sort="ariaSort('club')">
              <button type="button" class="sort-btn" @click="toggleSort('club')">
                {{ labels.colClub }}
                <span aria-hidden="true">{{
                  sortKey === 'club' ? (sortDir === 'asc' ? '↑' : '↓') : '↕'
                }}</span>
              </button>
            </th>
            <th v-if="showDistrict" scope="col">{{ labels.colDistrict }}</th>
            <th scope="col" class="num">{{ labels.colVotes }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in visible" :key="item.slug">
            <td class="stack-head">
              <a :href="item.href">{{ item.fullName }}</a>
              <span v-if="!item.active" class="pill pill-absent">{{ labels.inactive }}</span>
            </td>
            <td :data-label="labels.colClub">
              <span class="club-chip" :class="item.tone">{{ item.clubLabel ?? item.club }}</span>
            </td>
            <td v-if="showDistrict" :data-label="labels.colDistrict">{{ item.district }}</td>
            <td class="num" :data-label="labels.colVotes">
              {{ item.votesCast }} / {{ item.votesEligible }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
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
