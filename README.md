# WikiPress

WikiPress 是一个基于 VitePress 的 Wiki 模板。它提供 MediaWiki 风格的条目地址、WikiLink、命名空间、全文搜索、别名跳转、多语言对应页、条目预览和 Giscus 讨论区。

## 本地预览

```bash
npm install
npm run docs:dev
```

## 新增条目

在 `content/<语言>/` 下新建 Markdown 文件即可。文件名和目录只用于维护源码，公开地址由 frontmatter 生成。

```yaml
---
title: 示例条目
namespace: main
lang: zh-CN
translationKey: example
description: 用于搜索和条目预览的摘要。
aliases:
  - 旧标题
previewImage: /images/example.webp
---
```

开发服务器会自动发现新文件，并同步生成：

- MediaWiki 风格地址与别名跳转
- 标题、别名、摘要和正文搜索
- 随机页面和命名空间目录
- WikiLink 条目预览
- 基于 `translationKey` 的多语言切换

不需要修改任何集中页面列表。

## 地址和命名空间

默认地址形如：

```text
/wiki/示例条目
/wiki/帮助:编写条目
/wiki/模板:Infobox
```

要修改 `/wiki/` 前缀，编辑 `.vitepress/wiki.config.mjs`：

```js
export default {
  routePrefix: 'entry'
}
```

修改后，动态路由、WikiLink、搜索、预览和导航会一起使用 `/entry/`。

`namespace` 使用稳定的内部名：`main`、`help`、`template`、`user`、`category`。公开标题会按 `lang` 自动显示为“帮助:”、“模板:”或 `Help:`、`Template:`。讨论页由系统自动生成，使用“讨论:”或 `Talk:` 前缀。

## WikiLink

```md
[[快速开始]]
[[帮助:命名空间]]
[[模板:Infobox|信息框模板]]
```

目标是别名时，访问后会自动跳到规范标题。

## 条目预览

鼠标在站内条目链接上停留约 480ms 后显示预览。没有 `previewImage` 时使用纯文本卡片；有图时按图片比例自动选择顶部横图或右侧图文布局。预览卡中的设置按钮可分别启用或关闭页面预览和参考文献预览，选项保存在当前浏览器中。

## 仓库和 Giscus

顶部的“查看源代码”和“查看历史”只在配置仓库后显示：

```bash
WIKIPRESS_REPO_URL=https://github.com/owner/repository
WIKIPRESS_REPO_BRANCH=main
```

Giscus 使用以下环境变量：

```bash
WIKIPRESS_GISCUS_REPO=owner/repository
WIKIPRESS_GISCUS_REPO_ID=R_...
WIKIPRESS_GISCUS_CATEGORY=Announcements
WIKIPRESS_GISCUS_CATEGORY_ID=DIC_...
```

每个条目都会自动生成独立讨论页；Giscus 只在讨论页加载，不会嵌入条目正文。
