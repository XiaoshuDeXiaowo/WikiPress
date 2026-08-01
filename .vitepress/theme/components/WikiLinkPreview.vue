<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { data as wikiPages } from '../../wiki.data'
import type { WikiPage } from '../../wiki/types'

type ReferencePreview = { title: string; summary: string; link: string }
type PreviewSettings = { pages: boolean; references: boolean }

const current = ref<WikiPage>()
const reference = ref<ReferencePreview>()
const visible = ref(false)
const left = ref(0)
const top = ref(0)
const arrowLeft = ref(28)
const placement = ref<'above' | 'below'>('below')
const imageMode = ref<'none' | 'landscape' | 'side'>('none')
const settingsOpen = ref(false)
const pagePreviewsEnabled = ref(true)
const referencePreviewsEnabled = ref(true)
const draftPages = ref(true)
const draftReferences = ref(true)
let activeAnchor: HTMLAnchorElement | null = null
let showTimer: ReturnType<typeof setTimeout> | undefined
let hideTimer: ReturnType<typeof setTimeout> | undefined
let requestId = 0

const style = computed(() => ({
  left: `${left.value}px`,
  top: `${top.value}px`,
  '--preview-arrow-left': `${arrowLeft.value}px`
}))
const previewTitle = computed(() => current.value?.title || reference.value?.title || '')
const previewSummary = computed(() => current.value?.summary || reference.value?.summary || '')
const previewNamespace = computed(() => current.value?.namespace || '参考文献')
const previewLink = computed(() => current.value?.link || reference.value?.link || '')
const previewImage = computed(() => {
  const source = current.value?.image
  if (!source) return ''
  return source.startsWith('/') ? withBase(source) : source
})

function normalizedPath(value: string) {
  const path = decodeURI(new URL(value, window.location.origin).pathname).replace(/\/$/, '')
  return path || '/'
}

function findPage(anchor: HTMLAnchorElement) {
  if (anchor.origin !== window.location.origin) return
  const path = normalizedPath(anchor.href)
  return wikiPages.find(page =>
    [page.link, ...page.aliasLinks].some(link => normalizedPath(withBase(link)) === path)
  )
}

function findReference(anchor: HTMLAnchorElement): ReferencePreview | undefined {
  if (!anchor.hash) return
  const id = decodeURIComponent(anchor.hash.slice(1))
  const target = document.getElementById(id)
  if (!target) return
  const looksLikeReference =
    anchor.matches('.footnote-ref a, a[role="doc-noteref"], a[href^="#cite"], a[href^="#ref"], a[href^="#reference"]') ||
    target.matches('.footnote-item, [role="doc-endnote"], [id^="cite"], [id^="ref"], [id^="reference"]')
  if (!looksLikeReference) return
  const summary = (target.textContent || '').replace(/\s+/g, ' ').trim()
  if (!summary) return
  return { title: '参考文献', summary: summary.slice(0, 260), link: anchor.hash }
}

function positionPreview(anchor: HTMLAnchorElement, mode: typeof imageMode.value) {
  const rect = anchor.getBoundingClientRect()
  const width = mode === 'landscape' ? 640 : mode === 'side' ? 560 : 520
  const height = mode === 'landscape' ? 570 : mode === 'side' ? 300 : 245
  const cardLeft = Math.max(12, Math.min(rect.left + rect.width / 2 - 34, window.innerWidth - width - 12))
  const fitsBelow = rect.bottom + height + 18 < window.innerHeight

  left.value = cardLeft
  placement.value = fitsBelow ? 'below' : 'above'
  top.value = fitsBelow ? rect.bottom + 12 : Math.max(12, rect.top - height - 12)
  arrowLeft.value = Math.max(18, Math.min(rect.left + rect.width / 2 - cardLeft, width - 18))
}

function revealPage(anchor: HTMLAnchorElement, page: WikiPage, mode: typeof imageMode.value, id: number) {
  if (id !== requestId || activeAnchor !== anchor) return
  current.value = page
  reference.value = undefined
  imageMode.value = mode
  positionPreview(anchor, mode)
  visible.value = true
}

function revealReference(anchor: HTMLAnchorElement, item: ReferencePreview, id: number) {
  if (id !== requestId || activeAnchor !== anchor) return
  current.value = undefined
  reference.value = item
  imageMode.value = 'none'
  positionPreview(anchor, 'none')
  visible.value = true
}

function scheduleShow(anchor: HTMLAnchorElement) {
  const citation = referencePreviewsEnabled.value ? findReference(anchor) : undefined
  const page = !citation && pagePreviewsEnabled.value ? findPage(anchor) : undefined
  if ((!page && !citation) || window.innerWidth < 760 || settingsOpen.value) return

  if (showTimer) clearTimeout(showTimer)
  if (hideTimer) clearTimeout(hideTimer)
  activeAnchor = anchor
  visible.value = false
  const id = ++requestId

  showTimer = setTimeout(() => {
    if (citation) {
      revealReference(anchor, citation, id)
      return
    }
    if (!page?.image) {
      if (page) revealPage(anchor, page, 'none', id)
      return
    }

    const image = new Image()
    image.onload = () => {
      const ratio = image.naturalWidth / Math.max(image.naturalHeight, 1)
      revealPage(anchor, page, ratio >= 1.35 ? 'landscape' : 'side', id)
    }
    image.onerror = () => revealPage(anchor, page, 'none', id)
    image.src = page.image.startsWith('/') ? withBase(page.image) : page.image
  }, 480)
}

function hide() {
  visible.value = false
  activeAnchor = null
  current.value = undefined
  reference.value = undefined
  requestId += 1
}

function scheduleHide() {
  if (settingsOpen.value) return
  if (showTimer) clearTimeout(showTimer)
  if (hideTimer) clearTimeout(hideTimer)
  hideTimer = setTimeout(hide, visible.value ? 140 : 0)
}

function openSettings() {
  draftPages.value = pagePreviewsEnabled.value
  draftReferences.value = referencePreviewsEnabled.value
  hide()
  settingsOpen.value = true
}

function closeSettings() {
  settingsOpen.value = false
}

function saveSettings() {
  pagePreviewsEnabled.value = draftPages.value
  referencePreviewsEnabled.value = draftReferences.value
  const settings: PreviewSettings = { pages: draftPages.value, references: draftReferences.value }
  try { localStorage.setItem('wikipress.previewSettings', JSON.stringify(settings)) } catch {}
  closeSettings()
}

function loadSettings() {
  try {
    const value = JSON.parse(localStorage.getItem('wikipress.previewSettings') || '{}') as Partial<PreviewSettings>
    pagePreviewsEnabled.value = value.pages ?? true
    referencePreviewsEnabled.value = value.references ?? true
  } catch {}
}

function handleMouseOver(event: MouseEvent) {
  const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>('.vp-doc a, .home-page a')
  if (anchor && anchor !== activeAnchor) scheduleShow(anchor)
}

function handleMouseOut(event: MouseEvent) {
  if (!activeAnchor) return
  const next = event.relatedTarget as Node | null
  if (next && (activeAnchor.contains(next) || document.querySelector('.wiki-link-preview')?.contains(next))) return
  scheduleHide()
}

function handleFocusIn(event: FocusEvent) {
  const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>('.vp-doc a, .home-page a')
  if (anchor) scheduleShow(anchor)
}

function handleFocusOut() { scheduleHide() }
function keepOpen() { if (hideTimer) clearTimeout(hideTimer) }
function handleKeydown(event: KeyboardEvent) { if (event.key === 'Escape' && settingsOpen.value) closeSettings() }

onMounted(() => {
  loadSettings()
  document.addEventListener('mouseover', handleMouseOver)
  document.addEventListener('mouseout', handleMouseOut)
  document.addEventListener('focusin', handleFocusIn)
  document.addEventListener('focusout', handleFocusOut)
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('wikipress:open-preview-settings', openSettings)
})

onUnmounted(() => {
  document.removeEventListener('mouseover', handleMouseOver)
  document.removeEventListener('mouseout', handleMouseOut)
  document.removeEventListener('focusin', handleFocusIn)
  document.removeEventListener('focusout', handleFocusOut)
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('wikipress:open-preview-settings', openSettings)
  if (showTimer) clearTimeout(showTimer)
  if (hideTimer) clearTimeout(hideTimer)
})
</script>

<template>
  <aside
    v-if="visible && (current || reference)"
    class="wiki-link-preview"
    :class="[`preview-${placement}`, `preview-image-${imageMode}`]"
    :style="style"
    role="tooltip"
    @mouseenter="keepOpen"
    @mouseleave="scheduleHide"
  >
    <img v-if="previewImage" class="preview-image" :src="previewImage" alt="">
    <div class="preview-copy">
      <span>{{ previewNamespace }}</span>
      <strong>{{ previewTitle }}</strong>
      <p>{{ previewSummary }}</p>
      <a :href="withBase(previewLink)">{{ current ? '打开条目' : '跳到参考文献' }} →</a>
      <button class="preview-settings" type="button" title="更改页面预览设置" aria-label="更改页面预览设置" @click="openSettings">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9.8 2h4.4l.5 2.2 1.5.9 2.1-.7 2.2 3.8-1.6 1.5v1.8l1.6 1.5-2.2 3.8-2.1-.7-1.5.9-.5 2.2H9.8L9.3 17l-1.5-.9-2.1.7L3.5 13l1.6-1.5V9.7L3.5 8.2l2.2-3.8 2.1.7 1.5-.9L9.8 2Zm2.2 5.8a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2Z"/>
        </svg>
      </button>
    </div>
  </aside>

  <Teleport to="body">
    <div v-if="settingsOpen" class="preview-settings-overlay" role="presentation" @click.self="closeSettings">
      <form class="preview-settings-dialog" role="dialog" aria-modal="true" aria-labelledby="preview-settings-title" @submit.prevent="saveSettings">
        <header>
          <button class="preview-settings-close" type="button" aria-label="关闭预览设置" @click="closeSettings"><span></span></button>
          <h2 id="preview-settings-title">预览设置</h2>
          <button class="preview-settings-save" type="submit">保存</button>
        </header>
        <div class="preview-settings-options">
          <label>
            <input v-model="draftPages" type="checkbox">
            <span><strong>页面预览</strong><small>阅读页面时，快速预览站内条目。</small></span>
          </label>
          <label>
            <input v-model="draftReferences" type="checkbox">
            <span><strong>参考文献预览</strong><small>阅读页面时，快速预览引用的参考文献。</small></span>
          </label>
        </div>
      </form>
    </div>
  </Teleport>
</template>
