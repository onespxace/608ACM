<script setup lang="ts">
/**
 * 终末地主题 · 右栏目录
 * ==================================================================
 * 替代默认 Aside：目录项带顺序编号，当前小节在左侧落一道墨色 trace；
 * 下方是这一页的真实元数据（更新日期），不做假的进度条。
 * 数据来自 use-ef-headings（扫描 DOM 里的 h2/h3，与 VitePress 默认目录同源）。
 */
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { useEfHeadings } from './use-ef-headings'

const { page } = useData()
const { headings } = useEfHeadings()

const active = ref('')
let observer: IntersectionObserver | null = null

const observe = () => {
  observer?.disconnect()
  const nodes = headings.value
    .map((h) => document.getElementById(h.slug))
    .filter((el): el is HTMLElement => !!el)
  if (!nodes.length) return

  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (visible[0]) active.value = visible[0].target.id
    },
    { rootMargin: '-120px 0px -70% 0px', threshold: [0, 1] }
  )
  nodes.forEach((el) => observer!.observe(el))
}

onMounted(() => {
  observe()
  watch(headings, () => nextTick(observe))
})

onUnmounted(() => observer?.disconnect())

const pad = (n: number) => String(n).padStart(2, '0')

const updated = computed(() => {
  const ts = page.value.lastUpdated
  if (!ts) return ''
  const d = new Date(ts)
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`
})
</script>

<template>
  <aside class="ef-aside" aria-label="本页目录">
    <template v-if="headings.length">
      <p class="ef-eyebrow">// ON THIS PAGE</p>
      <p class="ef-field ef-aside__meta">{{ pad(headings.length) }} 节</p>

      <nav class="ef-aside__list">
        <a
          v-for="(h, i) in headings"
          :key="h.slug"
          class="ef-aside__item"
          :class="{ 'is-active': active === h.slug, 'is-sub': h.level === 3 }"
          :href="`#${h.slug}`"
        >
          <span class="ef-aside__no">{{ pad(i + 1) }}</span>
          <span class="ef-aside__text">{{ h.title }}</span>
        </a>
      </nav>
    </template>

    <!-- 没有小节的页面（资源清单、训练计划等）：给一块极简信息，避免右栏空白 -->
    <template v-else>
      <p class="ef-eyebrow">// PAGE</p>
      <p class="ef-field ef-aside__meta">单页内容</p>
    </template>

    <p v-if="updated" class="ef-field ef-aside__stamp">
      <span>更新</span>
      <span class="ef-field__sep" aria-hidden="true">│</span>
      <span>{{ updated }}</span>
    </p>
  </aside>
</template>
