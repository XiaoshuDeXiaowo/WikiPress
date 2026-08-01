---
title: 快速开始
namespace: help
lang: zh-CN
translationKey: getting-started
description: 安装、运行并配置你的第一个 WikiPress 站点。
aliases:
  - 快速开始
  - 开始
  - 新手指南
---

# 快速开始

WikiPress 是一个基于 VitePress 的 Wiki 模板。它保留 Markdown 的简单写法，同时提供 WikiLink、命名空间、信息框和讨论区。

<WikiNotice type="tip" title="开始之前">
请安装 Node.js 20 或更高版本，并准备一个 Git 仓库。
</WikiNotice>

版本要求参考<sup class="footnote-ref"><a href="#reference-nodejs" role="doc-noteref">[1]</a></sup>。

## 安装

```bash
npm install
npm run docs:dev
```

开发服务器启动后，终端会显示本地访问地址。

## 新建条目

在 `content/<语言>/` 下创建 Markdown 文件，并在 frontmatter 中声明标题、命名空间和语言。页面地址由这些元数据生成，不需要再修改 TypeScript 列表。

```yaml
---
title: 示例条目
namespace: main
lang: zh-CN
description: 一句话摘要。
aliases:
  - 示例别名
---
```

主条目的地址是 `/wiki/示例条目`；帮助页的地址形如 `/wiki/帮助:编写条目`。`wiki` 前缀可在 `.vitepress/wiki.config.mjs` 中修改。

## WikiLink

```md
[[帮助:编写条目|查看编辑指南]]
[[模板:Infobox]]
```

效果：[[帮助:编写条目|查看编辑指南]]、[[模板:Infobox]]。

## 下一步

- 阅读 [[帮助:编写条目]]，了解 Markdown 与 WikiLink。
- 阅读 [[帮助:命名空间]]，规划大型站点的内容结构。
- 使用 [[模板:Infobox]]，创建结构化资料卡。

## 参考资料

<ol class="references">
  <li id="reference-nodejs"><a href="https://nodejs.org/en/about/previous-releases">Node.js 版本说明</a>：查看当前长期支持版本与维护周期。</li>
</ol>
