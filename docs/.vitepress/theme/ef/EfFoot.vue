<script setup lang="ts">
/**
 * 终末地主题 · 页脚
 * 三栏细线结构：站点标识 / 说明 / 出口。数字用真实年份与统计。
 */
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { groups } from '../data/quick-links'

const year = new Date().getFullYear()
const linkTotal = groups.reduce((sum, g) => sum + g.links.length, 0)
const pad = (n: number) => String(n).padStart(2, '0')
const today = computed(() => {
  const d = new Date()
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`
})
</script>

<template>
  <footer class="ef-foot">
    <div class="ef-foot__row">
      <p class="ef-foot__brand">
        <span class="ef-foot__mark">608</span>
        <span class="ef-foot__name">软件设计创新工作室 · 算法组</span>
      </p>
      <p class="ef-field ef-foot__meta">
        <span>{{ linkTotal }} 链接</span>
        <span class="ef-field__sep" aria-hidden="true">│</span>
        <span>{{ year }}</span>
        <span class="ef-field__sep" aria-hidden="true">│</span>
        <span>{{ today }}</span>
      </p>
    </div>

    <div class="ef-foot__row ef-foot__row--links">
      <p class="ef-foot__note">非官方站点，由队员维护；内容如有出入，以队内通知为准。</p>
      <nav class="ef-foot__links" aria-label="站外链接">
        <a class="ef-link" :href="withBase('/guide/')">入门指北</a>
        <a class="ef-link" :href="withBase('/studio/join-us')">加入我们</a>
        <a class="ef-link" href="https://github.com/onespxace/608ACM" target="_blank" rel="noopener noreferrer">GitHub</a>
      </nav>
    </div>
  </footer>
</template>
