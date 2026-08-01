<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { data as wikiPages } from '../../wiki.data'

const props = defineProps<{
  lang?: 'zh-CN' | 'en-US'
  mode?: 'all' | 'recent'
}>()

const namespaceFilter = ref('')
const language = computed(() => props.lang || 'zh-CN')
const pages = computed(() => {
  const matches = wikiPages.filter(page =>
    !page.home && page.lang === language.value && (!namespaceFilter.value || page.namespaceKey === namespaceFilter.value)
  )
  return props.mode === 'recent'
    ? matches.sort((a, b) => b.updatedAt - a.updatedAt)
    : matches.sort((a, b) => a.canonicalTitle.localeCompare(b.canonicalTitle, language.value))
})
const namespaces = computed(() => {
  const map = new Map<string, string>()
  wikiPages
    .filter(page => !page.home && page.lang === language.value)
    .forEach(page => map.set(page.namespaceKey, page.namespace))
  return [...map].sort((a, b) => a[1].localeCompare(b[1], language.value))
})
const groupedPages = computed(() => {
  if (props.mode === 'recent') return [{ key: 'recent', label: '', pages: pages.value }]
  const groups = new Map<string, typeof pages.value>()
  for (const page of pages.value) {
    const group = groups.get(page.namespace) || []
    group.push(page)
    groups.set(page.namespace, group)
  }
  return [...groups].map(([label, items]) => ({ key: label, label, pages: items }))
})

function formatDate(value: number) {
  if (!value) return ''
  return new Intl.DateTimeFormat(language.value, { dateStyle: 'medium' }).format(value)
}
</script>

<template>
  <div class="wiki-directory">
    <div class="directory-toolbar">
      <label>
        <span>{{ language === 'en-US' ? 'Namespace' : '命名空间' }}</span>
        <select v-model="namespaceFilter">
          <option value="">{{ language === 'en-US' ? 'All namespaces' : '全部命名空间' }}</option>
          <option v-for="[key, label] in namespaces" :key="key" :value="key">{{ label }}</option>
        </select>
      </label>
      <span>{{ pages.length }} {{ language === 'en-US' ? 'pages' : '个页面' }}</span>
    </div>
    <section v-for="group in groupedPages" :key="group.key" class="directory-group">
      <h2 v-if="group.label">{{ group.label }}</h2>
      <ul>
        <li v-for="item in group.pages" :key="item.link">
          <a :href="withBase(item.link)">{{ item.canonicalTitle }}</a>
          <span>{{ item.summary }}</span>
          <time v-if="mode === 'recent'" :datetime="new Date(item.updatedAt).toISOString()">{{ formatDate(item.updatedAt) }}</time>
        </li>
      </ul>
    </section>
  </div>
</template>

