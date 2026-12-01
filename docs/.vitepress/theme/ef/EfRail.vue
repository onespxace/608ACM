<script setup lang="ts">
/**
 * 终末地主题 · 左栏编号导航
 * ==================================================================
 * 替代默认侧边栏：条目按栏目内顺序编号（01、02…），当前项是一块右下切角的
 * 黄色实心块（终末地规则：黄 = 当前位置，只做填充）。窄屏折叠进顶栏面板。
 */
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { useEfNav } from './use-ef-nav'

const { section, sectionEn, railItems, activeKey } = useEfNav()

const pad = (n: number) => String(n).padStart(2, '0')

const activeNo = computed(() => {
  const i = railItems.value.findIndex((it) => it.link.split('#')[0].replace(/\/$/, '') === activeKey.value)
  return i >= 0 ? pad(i + 1) : '--'
})
</script>

<template>
  <aside v-if="section" class="ef-rail" aria-label="本栏目导航">
    <p class="ef-eyebrow">// {{ sectionEn }}</p>
    <h2 class="ef-rail__title">{{ section.text }}</h2>
    <p class="ef-field ef-rail__meta">
      <span>{{ pad(railItems.length) }} 篇</span>
      <span class="ef-field__sep" aria-hidden="true">│</span>
      <span>当前 {{ activeNo }}</span>
    </p>

    <nav class="ef-rail__list">
      <a
        v-for="(item, i) in railItems"
        :key="item.link"
        class="ef-rail__item"
        :class="{ 'is-active': item.link.split('#')[0].replace(/\/$/, '') === activeKey }"
        :href="withBase(item.link)"
        :aria-current="item.link.split('#')[0].replace(/\/$/, '') === activeKey ? 'page' : undefined"
      >
        <span class="ef-rail__no">{{ pad(i + 1) }}</span>
        <span class="ef-rail__text">{{ item.text }}</span>
      </a>
    </nav>

    <p class="ef-rail__foot">
      <a class="ef-link" :href="withBase('/studio/join-us')">加入算法组</a>
    </p>
  </aside>
</template>
