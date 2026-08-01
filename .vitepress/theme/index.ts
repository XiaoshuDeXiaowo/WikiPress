import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme-without-fonts'
import Layout from './Layout.vue'
import WikiCardGrid from './components/WikiCardGrid.vue'
import WikiInfobox from './components/WikiInfobox.vue'
import WikiNotice from './components/WikiNotice.vue'
import WikiDirectory from './components/WikiDirectory.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('WikiCardGrid', WikiCardGrid)
    app.component('WikiInfobox', WikiInfobox)
    app.component('WikiNotice', WikiNotice)
    app.component('WikiDirectory', WikiDirectory)
  }
} satisfies Theme
