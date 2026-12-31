<script setup lang="ts">
/*
 * One choice out of a few, all in view: native radio buttons drawn as one joined control. Arrow
 * keys move between the options as in any radio group. An option may carry a count, and its
 * vote colour key.
 */
import type { SegmentOption } from '../../lib/options';

defineProps<{ name: string; label: string; options: SegmentOption[] }>();
const model = defineModel<string>({ required: true });
</script>

<template>
  <fieldset class="field field-segments">
    <legend>{{ label }}</legend>
    <div class="segments">
      <label v-for="option in options" :key="option.value" class="segment">
        <input v-model="model" type="radio" :name="name" :value="option.value" />
        <span class="segment-face" :class="option.kind ? `key-${option.kind}` : ''">
          {{ option.label }}
          <span v-if="option.count !== undefined" class="segment-count">{{ option.count }}</span>
        </span>
      </label>
    </div>
  </fieldset>
</template>
