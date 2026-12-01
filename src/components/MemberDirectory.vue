<script setup lang="ts">
/*
 * Interactive Vue 3 island for searching and filtering Sejm MPs or Polish MEPs
 * by name, parliamentary club/group, constituency and mandate status.
 */
import { computed, ref } from 'vue';

export interface DirectoryItem {
  slug: string;
  fullName: string;
  club: string;
  district: string;
  active: boolean;
  attendancePct: number | null;
  rebellionPct: number | null;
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
  colAttendance: string;
  colRebellion: string;
  inactive: string;
  noData: string;
}

const props = defineProps<{
  items: DirectoryItem[];
  clubs: string[];
  showStatusFilter?: boolean;
  showDistrict?: boolean;
  labels: DirectoryLabels;
}>();

const query = ref('');
const selectedClub = ref('');
const statusFilter = ref<'active' | 'all'>('active');

const filtered = computed(() => {
  const needle = query.value.trim().toLowerCase();
  return props.items.filter((item) => {
    if (props.showStatusFilter && statusFilter.value === 'active' && !item.active) return false;
    if (selectedClub.value && item.club !== selectedClub.value) return false;
    if (!needle) return true;
    const haystack = `${item.fullName} ${item.club} ${item.district}`.toLowerCase();
    return haystack.includes(needle);
  });
});

const countText = computed(() =>
  props.labels.countTemplate
    .replace('{shown}', String(filtered.value.length))
    .replace('{total}', String(props.items.length)),
);

function formatPct(value: number | null): string {
  return value === null ? props.labels.noData : `${value.toFixed(1)}%`;
}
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
          <option v-for="club in clubs" :key="club" :value="club">{{ club }}</option>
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

    <div v-if="filtered.length > 0" class="table-scroll">
      <table>
        <thead>
          <tr>
            <th scope="col">{{ labels.colName }}</th>
            <th scope="col">{{ labels.colClub }}</th>
            <th v-if="showDistrict" scope="col">{{ labels.colDistrict }}</th>
            <th scope="col" class="num">{{ labels.colAttendance }}</th>
            <th scope="col" class="num">{{ labels.colRebellion }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in filtered" :key="item.slug">
            <td>
              <a :href="item.href">{{ item.fullName }}</a>
              <span v-if="!item.active" class="pill pill-absent">{{ labels.inactive }}</span>
            </td>
            <td>{{ item.club }}</td>
            <td v-if="showDistrict">{{ item.district }}</td>
            <td class="num">{{ formatPct(item.attendancePct) }}</td>
            <td class="num">{{ formatPct(item.rebellionPct) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else class="card muted">{{ labels.empty }}</p>
  </div>
</template>
