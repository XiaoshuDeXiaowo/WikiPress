export type WikiPage = {
  title: string
  canonicalTitle: string
  routeTitle: string
  link: string
  namespace: string
  namespaceKey: string
  lang: 'zh-CN' | 'en-US'
  translationKey: string
  aliases: string[]
  aliasLinks: string[]
  summary: string
  text: string
  sourcePath: string
  home: boolean
  image: string
  updatedAt: number
}
