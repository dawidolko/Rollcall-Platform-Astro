<script setup lang="ts">
/*
 * How every member voted in one roll call: a list that is on the page from the start, with a
 * name search (with or without Polish letters), a club filter and one switch with the count of
 * each kind of vote. Names link to the member's profile. The rows arrive as one compact text,
 * see src/lib/ballots.ts. Search, filters and page live in the URL.
 */
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import Pager, { type PagerLabels } from './Pager.vue';
import ResultLine from './ui/ResultLine.vue';
import SearchField from './ui/SearchField.vue';
import SegmentedChoice from './ui/SegmentedChoice.vue';
import SelectMenu from './ui/SelectMenu.vue';
import { type Ballot, unpackBallots } from '../lib/ballotText';
import { ALL, readListState, writeListState } from '../lib/listState';
import type { SegmentOption, SelectOption } from '../lib/options';
import { matcher } from '../lib/search';
import { usePaged } from '../lib/usePaged';

export interface BallotListLabels {
  searchLabel: string;
  searchPlaceholder: string;
  searchClear: string;
  clubLabel: string;
  clubAll: string;
  ballotLabel: string;
  ballotAll: string;
  countTemplate: string;
  empty: string;
  clear: string;
  colMember: string;
  colClub: string;
  colBallot: string;
  yes: string;
  no: string;
  abstain: string;
  absent: string;
  tableCaption: string;
  pager: PagerLabels;
}

const props = defineProps<{
  ballots: string;
  clubs: SelectOption[];
  profileBase: string;
  labels: BallotListLabels;
}>();

const DEFAULT_SIZE = 25;
const KINDS: Array<{ value: Ballot; kind: SegmentOption['kind'] }> = [
  { value: 'yes', kind: 'yes' },
  { value: 'no', kind: 'no' },
  { value: 'abstain', kind: 'abstain' },
  { value: 'absent', kind: 'absent' },
];
const rows = unpackBallots(props.ballots);
const clubInfo = new Map(props.clubs.map((option) => [option.value, option]));
const query = ref('');
const club = ref(ALL);
const ballot = ref(ALL);
const ready = ref(false);

const clubOptions = computed<SelectOption[]>(() => [
  { value: ALL, label: props.labels.clubAll },
  ...props.clubs,
]);
const matching = computed(() => {
  const matches = matcher(query.value);
  return rows.filter(
    (row) => (club.value === ALL || row.club === club.value) && matches(`${row.name} ${row.club}`),
  );
});
const ballotOptions = computed<SegmentOption[]>(() => [
  { value: ALL, label: props.labels.ballotAll, count: matching.value.length },
  ...KINDS.map(({ value, kind }) => ({
    value,
    kind,
    label: props.labels[value],
    count: matching.value.filter((row) => row.ballot === value).length,
  })),
]);
const filtered = computed(() =>
  matching.value.filter((row) => ballot.value === ALL || row.ballot === ballot.value),
);
const isFiltered = computed(
  () => query.value.trim() !== '' || club.value !== ALL || ballot.value !== ALL,
);
const { page, size, top, current, visible, goTo, resize } = usePaged(filtered, DEFAULT_SIZE);
const countText = computed(() =>
  props.labels.countTemplate
    .replace('{shown}', String(filtered.value.length))
    .replace('{total}', String(rows.length)),
);

onMounted(async () => {
  const state = readListState(['club', 'ballot'], DEFAULT_SIZE);
  query.value = state.q;
  club.value = clubInfo.has(state.filters.club) ? state.filters.club : ALL;
  ballot.value = KINDS.some(({ value }) => value === state.filters.ballot)
    ? state.filters.ballot
    : ALL;
  size.value = state.size;
  page.value = state.page;
  await nextTick();
  ready.value = true;
});

function clearFilters(): void {
  query.value = '';
  club.value = ALL;
  ballot.value = ALL;
}

watch([query, club, ballot], () => {
  if (ready.value) page.value = 1;
});

watch([query, club, ballot, page, size], () => {
  if (!ready.value) return;
  writeListState(
    {
      page: current.value,
      size: size.value,
      q: query.value,
      filters: {
        club: club.value === ALL ? '' : club.value,
        ballot: ballot.value === ALL ? '' : ballot.value,
      },
    },
    { size: DEFAULT_SIZE },
  );
});
</script>

<template>
  <div>
    <div class="controls-bar controls-two">
      <SearchField
        id="ballot-filter"
        v-model="query"
        :label="labels.searchLabel"
        :placeholder="labels.searchPlaceholder"
        :clear="labels.searchClear"
      />
      <SelectMenu
        id="ballot-club"
        v-model="club"
        :label="labels.clubLabel"
        :options="clubOptions"
      />
      <SegmentedChoice
        v-model="ballot"
        class="field-wide"
        name="ballot-type"
        :label="labels.ballotLabel"
        :options="ballotOptions"
      />
    </div>

    <ResultLine
      ref="top"
      :text="countText"
      :filtered="isFiltered"
      :clear="labels.clear"
      @clear="clearFilters"
    />

    <div v-if="filtered.length > 0" class="table-scroll ballot-table">
      <table>
        <caption class="visually-hidden">
          {{
            labels.tableCaption
          }}
        </caption>
        <thead>
          <tr>
            <th scope="col">{{ labels.colMember }}</th>
            <th scope="col">{{ labels.colClub }}</th>
            <th scope="col">{{ labels.colBallot }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in visible" :key="row.key">
            <td>
              <a v-if="row.slug" :href="`${profileBase}${row.slug}/`">{{ row.name }}</a>
              <template v-else>{{ row.name }}</template>
            </td>
            <td>
              <span class="club-chip" :class="clubInfo.get(row.club)?.tone">{{
                clubInfo.get(row.club)?.label ?? row.club
              }}</span>
            </td>
            <td>
              <span class="pill" :class="`pill-${row.ballot}`">{{ labels[row.ballot] }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else class="card muted flush">{{ labels.empty }}</p>

    <Pager
      id="ballot-pager"
      :total="filtered.length"
      :page="current"
      :size="size"
      :labels="labels.pager"
      @update:page="goTo"
      @update:size="resize"
    />
  </div>
</template>
