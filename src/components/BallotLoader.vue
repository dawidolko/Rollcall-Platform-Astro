<script setup lang="ts">
/*
 * On-demand Vue 3 island that fetches the compact per-sitting or per-meeting JSON file
 * and renders a searchable table of individual member votes for a single roll-call vote.
 */
import { computed, ref } from 'vue';

export interface BallotLoaderLabels {
  loadButton: string;
  loading: string;
  error: string;
  filterLabel: string;
  filterPlaceholder: string;
  colMember: string;
  colClub: string;
  colBallot: string;
  valueYes: string;
  valueNo: string;
  valueAbstain: string;
  valueAbsent: string;
}

const props = defineProps<{
  dataUrl: string;
  voteId: string;
  labels: BallotLoaderLabels;
}>();

type BallotTuple = [string | number, string, string, string];

const state = ref<'idle' | 'loading' | 'loaded' | 'error'>('idle');
const rows = ref<BallotTuple[]>([]);
const query = ref('');

async function loadBallots() {
  state.value = 'loading';
  try {
    const response = await fetch(props.dataUrl);
    if (!response.ok) throw new Error(String(response.status));
    const payload = (await response.json()) as { votes?: Record<string, BallotTuple[]> };
    const found = payload.votes?.[props.voteId];
    if (!Array.isArray(found)) throw new Error('missing vote');
    rows.value = found;
    state.value = 'loaded';
  } catch {
    state.value = 'error';
  }
}

const filtered = computed(() => {
  const needle = query.value.trim().toLowerCase();
  if (!needle) return rows.value;
  return rows.value.filter(
    ([, name, club]) => name.toLowerCase().includes(needle) || club.toLowerCase().includes(needle),
  );
});

function voteLabel(code: string): string {
  if (code === 'YES') return props.labels.valueYes;
  if (code === 'NO') return props.labels.valueNo;
  if (code === 'ABSTAIN') return props.labels.valueAbstain;
  return props.labels.valueAbsent;
}

function pillClass(code: string): string {
  if (code === 'YES') return 'pill pill-yes';
  if (code === 'NO') return 'pill pill-no';
  if (code === 'ABSTAIN') return 'pill pill-abstain';
  return 'pill pill-absent';
}
</script>

<template>
  <div>
    <button v-if="state === 'idle'" type="button" class="btn-secondary" @click="loadBallots">
      {{ labels.loadButton }}
    </button>
    <p v-else-if="state === 'loading'" class="muted" aria-live="polite">{{ labels.loading }}</p>
    <p v-else-if="state === 'error'" class="card muted" role="alert">{{ labels.error }}</p>
    <div v-else>
      <div class="controls-bar">
        <div class="field">
          <label for="ballot-filter">{{ labels.filterLabel }}</label>
          <input
            id="ballot-filter"
            v-model="query"
            type="search"
            :placeholder="labels.filterPlaceholder"
            autocomplete="off"
          />
        </div>
      </div>
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">{{ labels.colMember }}</th>
              <th scope="col">{{ labels.colClub }}</th>
              <th scope="col">{{ labels.colBallot }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in filtered" :key="String(row[0])">
              <td>{{ row[1] }}</td>
              <td>{{ row[2] }}</td>
              <td>
                <span :class="pillClass(row[3])">{{ voteLabel(row[3]) }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
