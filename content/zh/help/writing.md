---
title: 编写条目
namespace: help
lang: zh-CN
translationKey: writing
description: 使用 Markdown、WikiLink 和 frontmatter 编写条目。
aliases:
  - 帮助:编辑指南
  - 编辑指南
---

# 编写条目

条目使用 Markdown 编写。标题应准确描述内容，正文从定义或结论开始，再补充背景、方法和参考资料。

## WikiLink

使用双方括号链接到其他条目：

```md
[[快速开始]]
[[帮助:命名空间]]
[[模板:Infobox|信息框模板]]
```

冒号前的文字表示命名空间，竖线后的文字是页面上显示的链接名称。

## 站内资源

图片放在 `public` 目录中，并使用绝对路径引用：

```md
![替代文字](/images/example.webp)
```

## 页面元数据

页面顶部的 frontmatter 是条目索引的唯一数据源：

```yaml
---
title: 示例条目
namespace: main
lang: zh-CN
translationKey: example
description: 用于搜索和链接预览的摘要。
aliases:
  - 旧标题
---
```

新增或删除文件时，开发服务器会自动重建路由和搜索索引，不需要登记到 `wikiPages`。
