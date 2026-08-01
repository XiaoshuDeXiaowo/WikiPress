<script setup lang="ts">
withDefaults(defineProps<{ type?: 'info' | 'tip' | 'warning'; title?: string }>(), {
  type: 'info',
  title: '说明'
})
</script>

<template>
  <aside class="wiki-notice" :class="`notice-${type}`">
    <span class="notice-sign" aria-hidden="true">{{ type === 'warning' ? '!' : type === 'tip' ? '✓' : 'i' }}</span>
    <div><strong>{{ title }}</strong><div><slot /></div></div>
  </aside>
</template>
