import { createContentLoader } from 'vitepress'
import { statSync } from 'node:fs'
import { resolve } from 'node:path'
import { createWikiPage } from './wiki/core.mjs'
import type { WikiPage } from './wiki/types'

declare const data: WikiPage[]
export { data }

export default createContentLoader('content/**/*.md', {
  includeSrc: true,
  transform(entries): WikiPage[] {
    return entries
      .map(entry => {
        const page = createWikiPage(entry)
        let updatedAt = 0
        try {
          updatedAt = statSync(resolve(process.cwd(), page.sourcePath)).mtimeMs
        } catch {}
        return { ...page, updatedAt }
      })
      .filter(page => Boolean(page.title))
      .sort((a, b) => a.canonicalTitle.localeCompare(b.canonicalTitle, a.lang))
  }
})
