<script setup lang="ts">
import { withBase } from 'vitepress'

defineProps<{ items: Array<{ icon: string; title: string; link: string }> }>()
</script>

<template>
  <div class="wiki-card-grid">
    <a v-for="item in items" :key="item.link" :href="withBase(item.link)">
      <span>{{ item.icon }}</span><strong>{{ item.title }}</strong>
    </a>
  </div>
</template>
