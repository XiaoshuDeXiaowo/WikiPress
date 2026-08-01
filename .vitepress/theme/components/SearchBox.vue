<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter, withBase } from 'vitepress'
import { data as wikiPages } from '../../wiki.data'

const router = useRouter()
const query = ref('')
const open = ref(false)
const activeIndex = ref(0)
const input = ref<HTMLInputElement>()

const results = computed(() => {
  const needle = query.value.trim().replaceAll('_', ' ').toLocaleLowerCase()
  if (!needle) return wikiPages.filter(page => !page.home).slice(0, 6)

  return wikiPages
    .map(page => {
      const title = page.title.toLocaleLowerCase()
      const canonical = page.canonicalTitle.toLocaleLowerCase()
      const aliases = page.aliases.map(alias => alias.toLocaleLowerCase())
      const body = `${page.namespace} ${page.summary} ${page.text}`.toLocaleLowerCase()
      let score = 99
      if (canonical === needle || title === needle || aliases.includes(needle)) score = 0
      else if (canonical.startsWith(needle) || title.startsWith(needle) || aliases.some(alias => alias.startsWith(needle))) score = 1
      else if (canonical.includes(needle) || title.includes(needle) || aliases.some(alias => alias.includes(needle))) score = 2
      else if (body.includes(needle)) score = 3
      return { page, score }
    })
    .filter(result => result.score < 99)
    .sort((a, b) => a.score - b.score || a.page.canonicalTitle.localeCompare(b.page.canonicalTitle))
    .slice(0, 8)
    .map(result => result.page)
})

watch([query, results], () => { activeIndex.value = 0 })

function show() {
  open.value = true
  nextTick(() => input.value?.focus())
}

function close() {
  open.value = false
  query.value = ''
  activeIndex.value = 0
}

function go(link?: string) {
  const target = link ?? results.value[activeIndex.value]?.link
  if (!target) return
  close()
  router.go(withBase(target))
}

function move(offset: number) {
  if (!results.value.length) return
  activeIndex.value = (activeIndex.value + offset + results.value.length) % results.value.length
}

function handleInputKey(event: KeyboardEvent) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    move(1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    move(-1)
  } else if (event.key === 'Enter') {
    event.preventDefault()
    go()
  }
}

function globalShortcut(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLocaleLowerCase() === 'k') {
    event.preventDefault()
    show()
  }
  if (event.key === 'Escape' && open.value) close()
}

onMounted(() => window.addEventListener('keydown', globalShortcut))
onUnmounted(() => window.removeEventListener('keydown', globalShortcut))
</script>

<template>
  <button class="search-trigger" type="button" aria-label="搜索 WikiPress" @click="show">
    <span class="search-icon" aria-hidden="true"></span>
    <span>搜索 WikiPress</span>
    <kbd>⌘ K</kbd>
  </button>
  <Teleport to="body">
    <div v-if="open" class="search-overlay" role="presentation" @click.self="close">
      <section class="search-dialog" role="dialog" aria-modal="true" aria-label="搜索 WikiPress">
        <form class="search-field" @submit.prevent="go()">
          <span class="search-icon" aria-hidden="true"></span>
          <input
            ref="input"
            v-model="query"
            type="search"
            placeholder="输入条目名称、别名、命名空间或正文…"
            aria-label="搜索词"
            aria-controls="wiki-search-results"
            :aria-activedescendant="results.length ? `wiki-search-result-${activeIndex}` : undefined"
            @keydown="handleInputKey"
          >
          <button type="button" aria-label="关闭搜索" @click="close">Esc</button>
        </form>
        <div id="wiki-search-results" class="search-results" role="listbox">
          <button
            v-for="(result, index) in results"
            :id="`wiki-search-result-${index}`"
            :key="result.link"
            type="button"
            role="option"
            :aria-selected="index === activeIndex"
            :class="{ active: index === activeIndex }"
            @mouseenter="activeIndex = index"
            @click="go(result.link)"
          >
            <span class="result-icon">{{ result.namespace.slice(0, 1) }}</span>
            <span><strong>{{ result.canonicalTitle }}</strong><small>{{ result.summary }}</small></span>
            <em>{{ result.lang === 'en-US' ? 'EN' : '中' }}</em>
          </button>
          <p v-if="!results.length">没有匹配条目。可以尝试完整标题、页面别名或正文关键词。</p>
        </div>
        <footer><span>↑↓ 浏览</span><span>↵ 打开</span><span>Esc 关闭</span></footer>
      </section>
    </div>
  </Teleport>
</template>
