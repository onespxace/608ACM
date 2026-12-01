<script setup lang="ts">
/**
 * 终末地主题 · 正文页页头
 * ==================================================================
 * 由组件渲染标题（正文里 markdown 的 H1 由 CSS 隐藏，避免重复），
 * 这样「眉标 / 标题 / 字段」三层的间距和切角能统一控制。
 * 三色条只出现在页面开始（终末地规则：全场只此一处 + 详情标题下方）。
 */
import { computed } from 'vue'
import { useData } from 'vitepress'
import { useEfNav } from './use-ef-nav'
import { useEfHeadings } from './use-ef-headings'

const { page } = useData()
const { section, sectionEn, railItems, activeKey } = useEfNav()
const { headings } = useEfHeadings()

const pad = (n: number) => String(n).padStart(2, '0')

const title = computed(() => page.value.title || '')

const index = computed(() => {
  const i = railItems.value.findIndex((it) => it.link.split('#')[0].replace(/\/$/, '') === activeKey.value)
  return i >= 0 ? pad(i + 1) : '--'
})

const updated = computed(() => {
  const ts = page.value.lastUpdated
  if (!ts) return ''
  const d = new Date(ts)
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`
})

const heads = computed(() => headings.value.length)
</script>

<template>
  <header class="ef-doc__head">
    <p class="ef-eyebrow">
      <span class="ef-doc__crumb">// {{ sectionEn }}</span>
      <span class="ef-doc__idx">{{ index }}</span>
    </p>

    <h1 class="ef-doc__title">{{ title }}</h1>

    <p class="ef-field ef-doc__meta">
      <span v-if="section">{{ section.text }}</span>
      <span v-if="section" class="ef-field__sep" aria-hidden="true">│</span>
      <template v-if="heads">
        <span>{{ heads }} 节</span>
        <span class="ef-field__sep" aria-hidden="true">│</span>
      </template>
      <template v-if="updated">
        <span>更新 {{ updated }}</span>
      </template>
    </p>

    <span class="ef-tristrip" aria-hidden="true" />
  </header>
</template>
