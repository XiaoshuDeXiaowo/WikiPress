<script setup lang="ts">
import { onMounted, ref } from 'vue'

const props = defineProps<{
  config: {
    repo?: string
    repoId?: string
    category?: string
    categoryId?: string
  }
  lang?: 'zh-CN' | 'en-US'
}>()

const container = ref<HTMLElement>()
const configured = Boolean(props.config.repo && props.config.repoId && props.config.categoryId)

onMounted(() => {
  if (!configured || !container.value) return
  const script = document.createElement('script')
  script.src = 'https://giscus.app/client.js'
  script.async = true
  script.crossOrigin = 'anonymous'
  script.setAttribute('data-repo', props.config.repo!)
  script.setAttribute('data-repo-id', props.config.repoId!)
  script.setAttribute('data-category', props.config.category ?? 'Announcements')
  script.setAttribute('data-category-id', props.config.categoryId!)
  script.setAttribute('data-mapping', 'pathname')
  script.setAttribute('data-strict', '0')
  script.setAttribute('data-reactions-enabled', '1')
  script.setAttribute('data-emit-metadata', '0')
  script.setAttribute('data-input-position', 'top')
  script.setAttribute('data-theme', 'light')
  script.setAttribute('data-lang', props.lang || 'zh-CN')
  container.value.appendChild(script)
})
</script>

<template>
  <section ref="container" class="discussion-panel">
    <header>
      <span aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M4 4h16v11H9l-5 4V4Zm3 4v2h10V8H7Zm0 4v2h7v-2H7Z"/></svg>
      </span>
      <div>
        <strong>{{ lang === 'en-US' ? 'Article discussion' : '条目讨论' }}</strong>
        <small>{{ lang === 'en-US' ? 'A dedicated discussion page powered by GitHub Discussions' : '独立讨论页，由 GitHub Discussions 提供服务' }}</small>
      </div>
    </header>
    <p v-if="!configured" class="giscus-placeholder">
      {{ lang === 'en-US' ? 'The discussion service is not connected. See README.md for the required Giscus environment variables.' : '讨论服务尚未连接。维护者可按 README.md 填写 Giscus 环境变量。' }}
    </p>
  </section>
</template>
