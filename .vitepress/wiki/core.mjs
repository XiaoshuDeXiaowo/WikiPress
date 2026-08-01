import wikiConfig from '../wiki.config.mjs'

const namespaceDefinitions = {
  main: { 'zh-CN': '主条目', 'en-US': 'Main' },
  help: { 'zh-CN': '帮助', 'en-US': 'Help' },
  template: { 'zh-CN': '模板', 'en-US': 'Template' },
  category: { 'zh-CN': '分类', 'en-US': 'Category' },
  user: { 'zh-CN': '用户', 'en-US': 'User' },
  discussion: { 'zh-CN': '讨论', 'en-US': 'Talk' },
  special: { 'zh-CN': '特殊', 'en-US': 'Special' }
}

const namespaceAliases = new Map()

for (const [key, labels] of Object.entries(namespaceDefinitions)) {
  namespaceAliases.set(key.toLocaleLowerCase(), key)
  for (const label of Object.values(labels)) namespaceAliases.set(label.toLocaleLowerCase(), key)
}

export function normalizeLang(value) {
  return String(value || 'zh-CN').toLocaleLowerCase().startsWith('en') ? 'en-US' : 'zh-CN'
}

export function normalizeNamespace(value) {
  const key = String(value || 'main').trim().toLocaleLowerCase()
  return namespaceAliases.get(key) || key
}

export function namespaceLabel(namespace, lang) {
  const key = normalizeNamespace(namespace)
  const labels = namespaceDefinitions[key]
  return labels?.[normalizeLang(lang)] || String(namespace || key)
}

export function normalizeTitle(value) {
  return String(value || '')
    .replaceAll('_', ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function routeTitle(value) {
  return normalizeTitle(value).replaceAll(' ', '_')
}

export function wikiRoutePrefix() {
  const value = String(wikiConfig.routePrefix || 'wiki').replace(/^\/+|\/+$/g, '').trim()
  if (!value || value.includes('/')) throw new Error('wikiConfig.routePrefix 必须是单个路径段')
  return value
}

export function wikiUrl(value) {
  return `/${wikiRoutePrefix()}/${routeTitle(value)}`
}

export function canonicalTitle(title, namespace, lang) {
  const key = normalizeNamespace(namespace)
  const cleanTitle = normalizeTitle(title)
  return key === 'main' ? cleanTitle : `${namespaceLabel(key, lang)}:${cleanTitle}`
}

export function stripFrontmatter(source) {
  return String(source || '').replace(/^---\s*\n[\s\S]*?\n---\s*\n?/, '')
}

export function stripMarkdown(source) {
  return stripFrontmatter(source)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, '$2 $1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[>*_~|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function sourcePathFromUrl(url) {
  const path = String(url || '').replace(/^\//, '')
  return path.endsWith('/') ? `${path}index.md` : `${path}.md`
}

export function createWikiPage(entry) {
  const frontmatter = entry.frontmatter || {}
  const lang = normalizeLang(frontmatter.lang)
  const namespaceKey = normalizeNamespace(frontmatter.namespace)
  const title = normalizeTitle(frontmatter.title)
  const fullTitle = canonicalTitle(title, namespaceKey, lang)
  const source = entry.src || ''
  const text = stripMarkdown(source)
  const aliases = Array.isArray(frontmatter.aliases)
    ? [...new Set(frontmatter.aliases.map(normalizeTitle).filter(Boolean))]
    : []
  const link = frontmatter.canonicalPath || wikiUrl(fullTitle)

  return {
    title,
    canonicalTitle: fullTitle,
    routeTitle: routeTitle(fullTitle),
    link,
    namespace: namespaceLabel(namespaceKey, lang),
    namespaceKey,
    lang,
    translationKey: frontmatter.translationKey || '',
    aliases,
    aliasLinks: aliases.map(alias => wikiUrl(alias)),
    summary: frontmatter.description || text.replace(title, '').trim().slice(0, 180),
    text: text.slice(0, 12000),
    sourcePath: sourcePathFromUrl(entry.url),
    home: Boolean(frontmatter.home),
    image: frontmatter.previewImage || ''
  }
}

export function pageRouteTitles(page) {
  const titles = page.link === wikiUrl(page.canonicalTitle)
    ? [page.canonicalTitle, ...page.aliases]
    : [page.canonicalTitle, ...page.aliases]
  return [...new Set(titles.map(routeTitle).filter(Boolean))]
}
