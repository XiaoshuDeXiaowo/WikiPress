---
title: 命名空间
namespace: help
lang: zh-CN
description: 使用 MediaWiki 风格的标题前缀组织不同用途的页面。
aliases:
  - namespace
---

# 命名空间

命名空间用于区分不同用途的页面，避免正文条目、帮助文档和可复用模板混在一起。

| `namespace` | 中文标题 | 英文标题 | 用途 |
| --- | --- | --- | --- |
| `main` | `条目名` | `Article` | Wiki 的主要内容 |
| `help` | `帮助:页面名` | `Help:Page` | 使用和编辑说明 |
| `template` | `模板:模板名` | `Template:Name` | 可复用组件及示例 |
| `user` | `用户:用户名` | `User:Name` | 贡献者页面 |
| `category` | `分类:分类名` | `Category:Name` | 聚合相关条目 |
| `discussion` | `讨论:条目名` | `Talk:Article` | 系统为每个条目生成的独立讨论页 |

文件存放位置不决定公开地址。公开标题由 `title`、`namespace` 和 `lang` 共同生成，因此可以随时重组 `content` 目录，不会破坏站外链接。

查看 [[特殊:所有页面|所有页面]] 可按命名空间浏览自动发现的条目。
