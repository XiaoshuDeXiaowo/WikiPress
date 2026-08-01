export type SidebarItem = {
  text: string
  article?: string
  action?: 'random' | 'all-pages' | 'recent-changes'
}

export const sidebarQuickLinks: SidebarItem[] = [
  { text: '参与贡献', article: '帮助:编写条目' },
  { text: '最近更改', action: 'recent-changes' },
  { text: '随机页面', action: 'random' },
  { text: '所有页面', action: 'all-pages' }
]

export const sidebarGroups = [
  {
    title: '社区',
    open: true,
    items: [
      { text: 'Wiki 手册', article: '帮助:快速开始' },
      { text: '编写指南', article: '帮助:编写条目' },
      { text: '讨论区', article: '帮助:讨论功能' }
    ]
  },
  {
    title: '站点资源',
    open: true,
    items: [
      { text: '模板示例', article: '模板:Infobox' },
      { text: '命名空间', article: '帮助:命名空间' },
      { text: '条目目录', action: 'all-pages' }
    ]
  }
] satisfies Array<{ title: string; open?: boolean; items: SidebarItem[] }>
