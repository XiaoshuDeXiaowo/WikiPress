<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { Content, useData, useRoute, useRouter, withBase } from 'vitepress'
import SearchBox from './components/SearchBox.vue'
import WikiHome from './components/WikiHome.vue'
import WikiDiscussion from './components/WikiDiscussion.vue'
import WikiLinkPreview from './components/WikiLinkPreview.vue'
import { data as wikiPages } from '../wiki.data'
import type { WikiPage } from '../wiki/types'
import { sidebarGroups, sidebarQuickLinks, type SidebarItem } from './data'

const { frontmatter, page, theme } = useData()
const route = useRoute()
const router = useRouter()
const sidebarOpen = ref(false)

const isHome = computed(() => frontmatter.value.layout === 'home')
const currentLang = computed<'zh-CN' | 'en-US'>(() =>
  String(frontmatter.value.lang || '').startsWith('en') || route.path.startsWith('/en/') ? 'en-US' : 'zh-CN'
)
const wikiPrefix = computed(() => String(theme.value.wiki?.routePrefix || 'wiki').replace(/^\/+|\/+$/g, ''))
const giscusConfig = computed(() => theme.value.giscus ?? {})
const repoConfig = computed(() => theme.value.repo ?? {})

function normalizedPath(value: string) {
  try {
    const path = decodeURI(new URL(value, 'https://wikipress.local').pathname).replace(/\/$/, '')
    return path || '/'
  } catch {
    return value.replace(/\/$/, '') || '/'
  }
}

function findArticle(title: string) {
  const needle = title.replaceAll('_', ' ').toLocaleLowerCase()
  return wikiPages.find(item =>
    item.canonicalTitle.toLocaleLowerCase() === needle ||
    item.aliases.some(alias => alias.toLocaleLowerCase() === needle)
  )
}

function articleLink(title: string) {
  return findArticle(title)?.link || `/${wikiPrefix.value}/${title.replaceAll(' ', '_')}`
}

function specialLink(action: 'all-pages' | 'recent-changes', lang = currentLang.value) {
  const title = action === 'all-pages'
    ? (lang === 'en-US' ? 'Special:AllPages' : '特殊:所有页面')
    : (lang === 'en-US' ? 'Special:RecentChanges' : '特殊:最近更改')
  return `/${wikiPrefix.value}/${title}`
}

function itemLink(item: SidebarItem) {
  if (item.article) return articleLink(item.article)
  if (item.action === 'all-pages' || item.action === 'recent-changes') return specialLink(item.action)
  return '#random'
}

const currentWikiPage = computed(() => {
  const current = normalizedPath(frontmatter.value.canonicalUrl || route.path)
  return wikiPages.find(item => normalizedPath(item.link) === current)
})

function discussionPageLink(target: WikiPage) {
  const prefix = target.lang === 'en-US' ? 'Talk' : '讨论'
  return `/${wikiPrefix.value}/${`${prefix}:${target.canonicalTitle}`.replaceAll(' ', '_')}`
}

const discussionSubject = computed(() => {
  const subject = String(frontmatter.value.discussionFor || '')
  return subject ? wikiPages.find(item => normalizedPath(item.link) === normalizedPath(subject)) : currentWikiPage.value
})
const discussionLink = computed(() => {
  if (frontmatter.value.discussionPage) return route.path
  const target = currentWikiPage.value || wikiPages.find(item => item.home && item.lang === currentLang.value)
  return target ? discussionPageLink(target) : specialLink('all-pages')
})

const namespace = computed(() => {
  if (currentWikiPage.value) return currentWikiPage.value.namespace
  const key = String(frontmatter.value.namespace || 'main')
  const labels: Record<string, [string, string]> = {
    main: ['主条目', 'Main'], help: ['帮助', 'Help'], template: ['模板', 'Template'],
    category: ['分类', 'Category'], user: ['用户', 'User'], discussion: ['讨论', 'Talk'], special: ['特殊', 'Special']
  }
  return labels[key]?.[currentLang.value === 'en-US' ? 1 : 0] || key
})

const translationKey = computed(() => String(frontmatter.value.translationKey || currentWikiPage.value?.translationKey || ''))
const translationLinks = computed(() => {
  if (frontmatter.value.discussionPage && discussionSubject.value?.translationKey) {
    const key = discussionSubject.value.translationKey
    const zh = wikiPages.find(item => item.translationKey === key && item.lang === 'zh-CN')
    const en = wikiPages.find(item => item.translationKey === key && item.lang === 'en-US')
    return { zh: zh ? discussionPageLink(zh) : undefined, en: en ? discussionPageLink(en) : undefined }
  }
  const key = translationKey.value
  if (!key) return undefined
  if (key === 'special-all-pages') return { zh: specialLink('all-pages', 'zh-CN'), en: specialLink('all-pages', 'en-US') }
  if (key === 'special-recent-changes') return { zh: specialLink('recent-changes', 'zh-CN'), en: specialLink('recent-changes', 'en-US') }
  return {
    zh: wikiPages.find(item => item.translationKey === key && item.lang === 'zh-CN')?.link,
    en: wikiPages.find(item => item.translationKey === key && item.lang === 'en-US')?.link
  }
})

const sourcePath = computed(() => String(frontmatter.value.sourcePath || (route.path === '/' ? 'index.md' : route.path === '/en/' ? 'en/index.md' : '')))
const sourceUrl = computed(() => {
  if (!repoConfig.value.url || !sourcePath.value) return ''
  return `${String(repoConfig.value.url).replace(/\/$/, '')}/blob/${repoConfig.value.branch || 'main'}/${sourcePath.value}`
})
const historyUrl = computed(() => {
  if (!repoConfig.value.url || !sourcePath.value) return ''
  return `${String(repoConfig.value.url).replace(/\/$/, '')}/commits/${repoConfig.value.branch || 'main'}/${sourcePath.value}`
})

const navText = computed(() => currentLang.value === 'en-US' ? {
  home: 'Home', discussion: 'Discuss', guide: 'Handbook', read: 'Read', source: 'View source', history: 'History'
} : {
  home: '首页', discussion: '讨论', guide: '使用指南', read: '阅读', source: '查看源代码', history: '查看历史'
})

function openSidebarItem(item: SidebarItem, event: MouseEvent) {
  if (item.action !== 'random') return
  event.preventDefault()
  const candidates = wikiPages.filter(item => !item.home && item.lang === currentLang.value)
  const target = candidates[Math.floor(Math.random() * candidates.length)]
  if (target) router.go(withBase(target.link))
}

function redirectIfNeeded() {
  const target = (frontmatter.value.redirectTo as string | undefined) ||
    (frontmatter.value.redirectTitle ? articleLink(String(frontmatter.value.redirectTitle)) : undefined)
  if (target && normalizedPath(target) !== normalizedPath(route.path)) router.go(withBase(target))
}

function handleEscape(event: KeyboardEvent) {
  if (event.key === 'Escape') sidebarOpen.value = false
}

function openPreviewSettings() {
  window.dispatchEvent(new CustomEvent('wikipress:open-preview-settings'))
}

watch(() => route.path, () => {
  sidebarOpen.value = false
  redirectIfNeeded()
})
watch(() => [frontmatter.value.redirectTo, frontmatter.value.redirectTitle], redirectIfNeeded)

onMounted(() => {
  window.addEventListener('keydown', handleEscape)
  redirectIfNeeded()
})
onUnmounted(() => window.removeEventListener('keydown', handleEscape))
</script>

<template>
  <a class="skip-link" href="#main-content">跳到正文</a>
  <div class="site-shell" :class="{ 'sidebar-is-open': sidebarOpen }">
    <header class="topbar">
      <button class="sidebar-toggle" type="button" aria-label="打开导航" @click="sidebarOpen = !sidebarOpen">
        <span></span><span></span><span></span>
      </button>
      <a class="landscape-brand" :href="withBase(currentLang === 'en-US' ? '/en/' : '/')" aria-label="WikiPress 首页">
        <span class="brand-cube">W</span>
        <span class="landscape-brand-name"><strong>WikiPress</strong><small>KNOWLEDGE, TOGETHER</small></span>
      </a>
      <nav class="topnav" aria-label="主导航">
        <a :class="{ active: isHome }" :href="withBase(currentLang === 'en-US' ? '/en/' : '/')">{{ navText.home }}</a>
        <a :class="{ active: frontmatter.discussionPage }" :href="withBase(discussionLink)">{{ navText.discussion }}</a>
        <a :href="withBase(articleLink(currentLang === 'en-US' ? 'Help:Getting Started' : '帮助:快速开始'))">{{ navText.guide }}</a>
      </nav>
      <nav class="page-nav" aria-label="页面操作">
        <a class="active" href="#main-content">{{ navText.read }}</a>
        <a v-if="sourceUrl" :href="sourceUrl">{{ navText.source }}</a>
        <a v-if="historyUrl" :href="historyUrl">{{ navText.history }}</a>
      </nav>
      <div class="top-actions">
        <SearchBox />
        <div class="language-switcher">
          <span aria-hidden="true">文</span>
          <a :class="{ active: currentLang === 'zh-CN' }" :href="withBase(translationLinks?.zh || '/')">中</a>
          <span>/</span>
          <a :class="{ active: currentLang === 'en-US' }" :href="withBase(translationLinks?.en || '/en/')">EN</a>
        </div>
      </div>
    </header>

    <aside class="wiki-sidebar" aria-label="Wiki 导航">
      <div class="sidebar-title"><strong>WikiPress</strong><span>站点导航</span></div>
      <nav class="sidebar-quick" aria-label="快捷入口">
        <a
          v-for="item in sidebarQuickLinks"
          :key="item.text"
          :href="withBase(itemLink(item))"
          @click="openSidebarItem(item, $event)"
        >{{ item.text }}</a>
      </nav>
      <details v-for="group in sidebarGroups" :key="group.title" class="sidebar-group" :open="group.open">
        <summary>{{ group.title }}</summary>
        <nav>
          <a
            v-for="item in group.items"
            :key="item.text"
            :href="withBase(itemLink(item))"
            :class="{ current: normalizedPath(route.path) === normalizedPath(itemLink(item)) }"
            @click="openSidebarItem(item, $event)"
          >{{ item.text }}</a>
        </nav>
      </details>
      <div class="sidebar-languages">
        <strong>其他语言</strong>
        <a :href="withBase(translationLinks?.zh || '/')">简体中文</a>
        <a :href="withBase(translationLinks?.en || '/en/')">English</a>
      </div>
      <button class="sidebar-preview-settings" type="button" @click="openPreviewSettings">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.8 2h4.4l.5 2.2 1.5.9 2.1-.7 2.2 3.8-1.6 1.5v1.8l1.6 1.5-2.2 3.8-2.1-.7-1.5.9-.5 2.2H9.8L9.3 17l-1.5-.9-2.1.7L3.5 13l1.6-1.5V9.7L3.5 8.2l2.2-3.8 2.1.7 1.5-.9L9.8 2Zm2.2 5.8a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2Z"/></svg>
        <span>预览设置</span>
      </button>
      <p class="sidebar-foot">开放、可编辑的知识站点<br>由 VitePress 生成</p>
    </aside>

    <button class="sidebar-scrim" type="button" aria-label="关闭导航" @click="sidebarOpen = false"></button>

    <main id="main-content" class="main-area">
      <WikiHome v-if="isHome" :english="currentLang === 'en-US'" />
      <template v-else>
        <article class="wiki-article vp-doc" :class="{ 'is-discussion-page': frontmatter.discussionPage }">
          <div class="article-kicker">
            <span>{{ namespace }}</span>
            <span>/</span>
            <span>{{ frontmatter.canonicalTitle || page.title }}</span>
          </div>
          <Content />
          <footer class="article-footer">
            <span>最后更新：{{ page.lastUpdated ? new Date(page.lastUpdated).toLocaleDateString() : '随内容更新' }}</span>
            <a :href="withBase(articleLink(currentLang === 'en-US' ? 'Help:Writing' : '帮助:编写条目'))">{{ currentLang === 'en-US' ? 'Editing help' : '编辑帮助' }}</a>
          </footer>
        </article>
        <WikiDiscussion
          v-if="frontmatter.discussionPage"
          :key="route.path"
          id="page-discussion"
          :config="giscusConfig"
          :lang="currentLang"
        />
      </template>
      <footer class="site-footer">
        <p>WikiPress · 一个清晰、快速、可维护的 Wiki 模板</p>
        <nav>
          <a :href="withBase(articleLink('帮助:快速开始'))">关于</a>
          <a :href="withBase(articleLink('帮助:编写条目'))">贡献</a>
          <a href="https://vitepress.dev">VitePress</a>
        </nav>
      </footer>
    </main>
    <WikiLinkPreview />
  </div>
</template>
