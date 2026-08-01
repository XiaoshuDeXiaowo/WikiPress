<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { data as wikiPages } from '../../wiki.data'

const props = defineProps<{ english?: boolean }>()
const { theme } = useData()
const lang = computed<'zh-CN' | 'en-US'>(() => props.english ? 'en-US' : 'zh-CN')
const wikiPrefix = computed(() => String(theme.value.wiki?.routePrefix || 'wiki').replace(/^\/+|\/+$/g, ''))

const text = computed(() => props.english ? {
  welcome: 'Welcome to WikiPress', intro: 'A VitePress template for building fast, organized and maintainable community wikis.',
  contribution: 'Articles, aliases, search and language counterparts are discovered from Markdown automatically.',
  start: 'Read the handbook', edit: 'Writing guide', featured: 'Featured',
  firstTitle: 'Build your wiki', firstText: 'Configure the site, organize namespaces and publish the first article.',
  secondTitle: 'Keep knowledge maintainable', secondText: 'Use reusable components, Git history and page discussions to maintain content together.',
  browse: 'Browse WikiPress', about: 'About WikiPress',
  aboutText: 'WikiPress combines the clarity of a traditional wiki with the speed and version control of VitePress. Content stays in readable Markdown files.',
  community: 'Community and editing', communityText: 'The sidebar keeps only important entrances. Search, links and namespace directories expose individual articles.'
} : {
  welcome: '欢迎来到 WikiPress', intro: '一个用于构建快速、有序、易维护社区 Wiki 的 VitePress 模板。',
  contribution: '条目、别名、搜索和多语言对应关系都从 Markdown 自动发现。',
  start: '阅读 Wiki 手册', edit: '查看编写指南', featured: '重点入口',
  firstTitle: '开始搭建 Wiki', firstText: '完成基础配置，规划命名空间，并发布第一个条目。',
  secondTitle: '共同维护知识', secondText: '使用可复用组件、Git 历史和条目讨论共同维护内容。',
  browse: '浏览 WikiPress', about: '关于 WikiPress',
  aboutText: 'WikiPress 结合传统 Wiki 的清晰结构与 VitePress 的速度和版本管理能力。内容保存在易读的 Markdown 文件中。',
  community: '社区与编辑', communityText: '侧栏只保留重要入口，具体条目通过搜索、链接和命名空间目录发现。'
})

function articleLink(...titles: string[]) {
  const needles = titles.map(title => title.toLocaleLowerCase())
  return wikiPages.find(page =>
    needles.includes(page.canonicalTitle.toLocaleLowerCase()) ||
    page.aliases.some(alias => needles.includes(alias.toLocaleLowerCase()))
  )?.link || '/'
}

const guideLink = computed(() => articleLink(props.english ? 'Help:Getting Started' : '帮助:快速开始'))
const writingLink = computed(() => articleLink(props.english ? 'Help:Writing' : '帮助:编写条目'))
const allPagesLink = computed(() => `/${wikiPrefix.value}/${props.english ? 'Special:AllPages' : '特殊:所有页面'}`)
const localPages = computed(() => wikiPages.filter(page => page.lang === lang.value && !page.home))
const namespaceCount = computed(() => new Set(localPages.value.map(page => page.namespaceKey)).size)

const categories = computed(() => props.english ? [
  { icon: '✦', title: 'Getting started', link: guideLink.value },
  { icon: '[[ ]]', title: 'WikiLink', link: `${writingLink.value}#wikilink` },
  { icon: 'A–Z', title: 'All pages', link: allPagesLink.value },
  { icon: '文', title: '简体中文', link: '/' }
] : [
  { icon: '✦', title: '快速开始', link: guideLink.value },
  { icon: '[[ ]]', title: 'WikiLink', link: `${writingLink.value}#wikilink` },
  { icon: 'Ns', title: '命名空间', link: articleLink('帮助:命名空间') },
  { icon: '▤', title: 'Infobox', link: articleLink('模板:Infobox') },
  { icon: '◌', title: '条目讨论', link: articleLink('帮助:讨论功能') },
  { icon: 'A–Z', title: '所有页面', link: allPagesLink.value }
])
</script>

<template>
  <div class="home-page">
    <section class="welcome-panel">
      <div class="welcome-mark" aria-hidden="true">W</div>
      <h1>{{ text.welcome }}</h1>
      <p class="welcome-intro">{{ text.intro }}</p>
      <p class="welcome-contribution">{{ text.contribution }}</p>
      <div class="welcome-stats" aria-label="站点信息">
        <span><strong>{{ localPages.length }}</strong>{{ english ? 'articles' : '示例条目' }}</span>
        <span><strong>{{ namespaceCount }}</strong>{{ english ? 'namespaces' : '命名空间' }}</span>
        <span><strong>0</strong>{{ english ? 'database required' : '所需数据库' }}</span>
      </div>
      <div class="welcome-actions">
        <a class="home-button primary" :href="withBase(guideLink)">{{ text.start }}</a>
        <a class="home-button" :href="withBase(writingLink)">{{ text.edit }}</a>
      </div>
    </section>

    <section class="home-section">
      <header class="home-section-title"><h2>{{ text.featured }}</h2><span>{{ english ? 'Start here' : '从这里开始' }}</span></header>
      <div class="featured-grid">
        <a class="featured-card" :href="withBase(guideLink)"><small>01</small><h3>{{ text.firstTitle }}</h3><p>{{ text.firstText }}</p><strong>{{ english ? 'Open guide' : '打开指南' }} →</strong></a>
        <a class="featured-card secondary" :href="withBase(writingLink)"><small>02</small><h3>{{ text.secondTitle }}</h3><p>{{ text.secondText }}</p><strong>{{ english ? 'Learn editing' : '了解编辑' }} →</strong></a>
      </div>
    </section>

    <section class="home-section browse-section">
      <header class="home-section-title"><h2>{{ text.browse }}</h2><span>{{ english ? 'Common topics' : '常用分类' }}</span></header>
      <div class="browse-grid">
        <a v-for="item in categories" :key="item.title" :href="withBase(item.link)"><span>{{ item.icon }}</span><strong>{{ item.title }}</strong></a>
      </div>
    </section>

    <section class="home-info-grid">
      <article><h2>{{ text.about }}</h2><p>{{ text.aboutText }}</p><a :href="withBase(guideLink)">{{ english ? 'Learn more' : '深入了解' }} →</a></article>
      <article><h2>{{ text.community }}</h2><p>{{ text.communityText }}</p><a :href="withBase(allPagesLink)">{{ english ? 'Browse all pages' : '浏览所有页面' }} →</a></article>
    </section>
  </div>
</template>

