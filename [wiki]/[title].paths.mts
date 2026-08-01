import { createContentLoader, defineRoutes } from 'vitepress'
import { createWikiPage, pageRouteTitles, routeTitle, wikiRoutePrefix, wikiUrl } from '../.vitepress/wiki/core.mjs'

const content = createContentLoader('content/**/*.md', { includeSrc: true })

const specialPages = [
  {
    title: '特殊:所有页面',
    content: `---\ntitle: 所有页面\nnamespace: special\nlang: zh-CN\ntranslationKey: special-all-pages\n---\n\n# 所有页面\n\n<WikiDirectory lang="zh-CN" mode="all" />`
  },
  {
    title: 'Special:AllPages',
    content: `---\ntitle: All Pages\nnamespace: special\nlang: en-US\ntranslationKey: special-all-pages\n---\n\n# All Pages\n\n<WikiDirectory lang="en-US" mode="all" />`
  },
  {
    title: '特殊:最近更改',
    content: `---\ntitle: 最近更改\nnamespace: special\nlang: zh-CN\ntranslationKey: special-recent-changes\n---\n\n# 最近更改\n\n<WikiDirectory lang="zh-CN" mode="recent" />`
  },
  {
    title: 'Special:RecentChanges',
    content: `---\ntitle: Recent Changes\nnamespace: special\nlang: en-US\ntranslationKey: special-recent-changes\n---\n\n# Recent Changes\n\n<WikiDirectory lang="en-US" mode="recent" />`
  }
]

export default defineRoutes({
  watch: ['../content/**/*.md'],
  async paths() {
    const entries = await content.load()
    const routes: Array<{ params: Record<string, string>; content: string }> = []
    const seen = new Set<string>()
    const wiki = wikiRoutePrefix()

    for (const entry of entries) {
      const page = createWikiPage(entry)
      const [canonicalRoute, ...aliasRoutes] = pageRouteTitles(page)
      const canonicalUsesWikiRoute = page.link === wikiUrl(page.canonicalTitle)

      if (canonicalUsesWikiRoute && !seen.has(canonicalRoute)) {
        seen.add(canonicalRoute)
        routes.push({
          params: {
            wiki,
            title: canonicalRoute,
            canonicalUrl: page.link,
            canonicalTitle: page.canonicalTitle,
            sourcePath: page.sourcePath
          },
          content: entry.src || ''
        })
      }

      const redirects = canonicalUsesWikiRoute ? aliasRoutes : [canonicalRoute, ...aliasRoutes]
      for (const alias of redirects) {
        if (!alias || seen.has(alias)) continue
        seen.add(alias)
        routes.push({
          params: {
            wiki,
            title: alias,
            canonicalUrl: page.link,
            canonicalTitle: page.canonicalTitle,
            sourcePath: page.sourcePath,
            redirectTo: page.link
          },
          content: `---\ntitle: ${JSON.stringify(page.title)}\nnamespace: ${page.namespaceKey}\nlang: ${page.lang}\n---\n\n# ${page.title}`
        })
      }

      const discussionTitle = `${page.lang === 'en-US' ? 'Talk' : '讨论'}:${page.canonicalTitle}`
      const discussionRoute = routeTitle(discussionTitle)
      if (!seen.has(discussionRoute)) {
        seen.add(discussionRoute)
        const discussionUrl = wikiUrl(discussionTitle)
        const heading = page.lang === 'en-US' ? `Discussion: ${page.canonicalTitle}` : `讨论：${page.canonicalTitle}`
        const introduction = page.lang === 'en-US'
          ? `This page is dedicated to discussing [${page.canonicalTitle}](${page.link}). Keep proposals and decisions focused on improving that article.`
          : `本页专门用于讨论 [${page.canonicalTitle}](${page.link}) 的内容。请将建议和结论集中在如何改进该条目上。`
        routes.push({
          params: {
            wiki,
            title: discussionRoute,
            canonicalUrl: discussionUrl,
            canonicalTitle: discussionTitle,
            discussionFor: page.link
          },
          content: `---\ntitle: ${JSON.stringify(heading)}\nnamespace: discussion\nlang: ${page.lang}\ndiscussionPage: true\n---\n\n# ${heading}\n\n${introduction}`
        })
      }
    }

    for (const special of specialPages) {
      if (seen.has(special.title)) continue
      seen.add(special.title)
      routes.push({ params: { wiki, title: special.title }, content: special.content })
    }

    return routes
  },
  transformPageData(pageData) {
    const params = pageData.params as Record<string, string> | undefined
    if (!params) return
    Object.assign(pageData.frontmatter, {
      canonicalUrl: params.canonicalUrl,
      canonicalTitle: params.canonicalTitle,
      sourcePath: params.sourcePath,
      redirectTo: params.redirectTo,
      discussionFor: params.discussionFor
    })
  }
})
