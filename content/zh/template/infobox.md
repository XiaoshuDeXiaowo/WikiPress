---
title: Infobox
namespace: template
lang: zh-CN
description: 条目右侧信息框组件的用法与参数。
previewImage: /wikipress-preview.svg
aliases:
  - 信息框模板
---

# Infobox

<WikiInfobox
  title="WikiPress"
  subtitle="VitePress Wiki 模板"
  icon="W"
  :rows="[
    ['技术', 'VitePress + Vue'],
    ['许可', 'MIT'],
    ['语言', '简体中文 / English'],
    ['状态', '模板示例']
  ]"
 />

`WikiInfobox` 用于展示条目的结构化属性。它在宽屏页面中浮动到正文右侧，在窄屏设备上回到正文流中。

```vue
<WikiInfobox
  title="条目名称"
  subtitle="简短说明"
  icon="W"
  :rows="[
    ['类别', '示例'],
    ['状态', '可用']
  ]"
/>
```

## 提示框

<WikiNotice type="warning" title="需要注意">
组件属性中的 HTML 会经过 Vue 处理，不要插入未经检查的外部内容。
</WikiNotice>

## 相关条目

- [[帮助:编写条目]]
- [[帮助:命名空间]]
- [[帮助:讨论功能]]
