<script setup lang="ts">
defineProps<{
  title: string
  subtitle?: string
  icon?: string
  rows: Array<[string, string]>
}>()
</script>

<template>
  <aside class="wiki-infobox">
    <header>
      <span v-if="icon" class="infobox-icon">{{ icon }}</span>
      <div><strong>{{ title }}</strong><small v-if="subtitle">{{ subtitle }}</small></div>
    </header>
    <dl>
      <template v-for="row in rows" :key="row[0]">
        <dt>{{ row[0] }}</dt><dd>{{ row[1] }}</dd>
      </template>
    </dl>
  </aside>
</template>
