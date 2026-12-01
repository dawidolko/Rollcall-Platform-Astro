<script setup lang="ts">
/*
 * Interactive Vue 3 island for filtering Sejm or European Parliament roll-call votes by topic.
 */
import { computed, ref } from 'vue';

export interface VoteDirectoryItem {
  id: string;
  date: string;
  meta: string;
  topic: string;
  yes: number;
  no: number;
  abstain: number;
  href: string;
}

export interface VoteDirectoryLabels {
  searchLabel: string;
  searchPlaceholder: string;
  countTemplate: string;
  empty: string;
  yes: string;
  no: string;
  abstain: string;
}

const props = defineProps<{
  items: VoteDirectoryItem[];
  labels: VoteDirectoryLabels;
}>();

const query = ref('');

const filtered = computed(() => {
  const needle = query.value.trim().toLowerCase();
  if (!needle) return props.items;
  return props.items.filter((item) =>
    `${item.topic} ${item.meta} ${item.date}`.toLowerCase().includes(needle),
  );
});

const countText = computed(() =>
  props.labels.countTemplate
    .replace('{shown}', String(filtered.value.length))
    .replace('{total}', String(props.items.length)),
);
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
    </div>

    <p class="muted" aria-live="polite">{{ countText }}</p>

    <ul v-if="filtered.length > 0" class="vote-list">
      <li v-for="item in filtered" :key="item.id" class="vote-item">
        <p class="vote-item-meta">{{ item.date }} · {{ item.meta }}</p>
        <h2 class="vote-item-title">
          <a :href="item.href">{{ item.topic }}</a>
        </h2>
        <div class="vote-counts">
          <span class="pill pill-yes">{{ labels.yes }}: {{ item.yes }}</span>
          <span class="pill pill-no">{{ labels.no }}: {{ item.no }}</span>
          <span class="pill pill-abstain">{{ labels.abstain }}: {{ item.abstain }}</span>
        </div>
      </li>
    </ul>
    <p v-else class="card muted">{{ labels.empty }}</p>
  </div>
</template>
