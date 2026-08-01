import { defineConfig } from 'vitepress'
import { wikiRoutePrefix, wikiUrl } from './wiki/core.mjs'

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\p{Letter}\p{Number}\-\u4e00-\u9fff]/gu, '')
}

function wikiHref(target: string) {
  const [rawPage, rawHash] = target.split('#', 2)
  const href = wikiUrl(rawPage)
  return rawHash ? `${href}#${slugify(rawHash)}` : href
}

export default defineConfig({
  title: 'WikiPress',
  description: 'A MediaWiki-inspired VitePress template',
  lang: 'zh-CN',
  cleanUrls: true,
  lastUpdated: true,
  srcExclude: ['content/**'],
  head: [
    ['meta', { name: 'viewport', content: 'width=device-width, initial-scale=1.0' }],
    ['link', { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
    ['meta', { name: 'theme-color', content: '#215c45' }]
  ],
  markdown: {
    config(md) {
      md.inline.ruler.before('link', 'wiki-link', (state, silent) => {
        const source = state.src.slice(state.pos)
        const match = source.match(/^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/)
        if (!match) return false

        if (!silent) {
          const token = state.push('link_open', 'a', 1)
          token.attrs = [['href', wikiHref(match[1])], ['class', 'wiki-link']]
          const text = state.push('text', '', 0)
          text.content = match[2] ?? match[1]
          state.push('link_close', 'a', -1)
        }

        state.pos += match[0].length
        return true
      })
    }
  },
  themeConfig: {
    wiki: {
      routePrefix: wikiRoutePrefix()
    },
    repo: {
      url: process.env.WIKIPRESS_REPO_URL || '',
      branch: process.env.WIKIPRESS_REPO_BRANCH || 'main'
    },
    giscus: {
      repo: process.env.WIKIPRESS_GISCUS_REPO || '',
      repoId: process.env.WIKIPRESS_GISCUS_REPO_ID || '',
      category: process.env.WIKIPRESS_GISCUS_CATEGORY || 'Announcements',
      categoryId: process.env.WIKIPRESS_GISCUS_CATEGORY_ID || ''
    }
  }
})
