<script setup lang="ts">
/**
 * 终末地主题 · 顶部命令栏
 * ==================================================================
 * 与默认主题的导航条完全不同的一套结构：
 *   · 左侧字标（编号 + 中英成对的栏目名）
 *   · 中间一级栏目：悬停/聚焦展开下拉，当前栏目底部一道 trace 粗线
 *   · 右侧：本地搜索（复用 VitePress 的 local search 组件，索引与分词沿用 config）
 *     + 终末地主题开关
 *   · 窄屏：栏目折叠为面板，由右下菜单键展开
 *
 * 颜色遵循终末地规则：命令栏两套主题都是墨色，黄色只用于「当前 / 可点 / 提醒」。
 */
import { ref, computed } from 'vue'
import { withBase } from 'vitepress'
import VPNavBarSearch from 'vitepress/dist/client/theme-default/components/VPNavBarSearch.vue'
import EfModeButton from './EfModeButton.vue'
import EfAccentPicker from './EfAccentPicker.vue'
import { useEfNav } from './use-ef-nav'

const { sections, sectionIndex, activeKey } = useEfNav()
const open = ref<string | null>(null)
const drawer = ref(false)

const isActiveItem = (link: string) => {
  const href = link.split('#')[0].replace(/\/$/, '') || '/'
  return href === activeKey.value
}

const pad = (n: number) => String(n).padStart(2, '0')

const currentSectionName = computed(() =>
  sectionIndex.value >= 0 ? sections.value[sectionIndex.value].text : '总览'
)
</script>

<template>
  <header class="ef-bar">
    <a class="ef-bar__brand" :href="withBase('/')" aria-label="608ACM 首页">
      <span class="ef-bar__mark">608</span>
      <span class="ef-bar__name">
        <span class="ef-bar__en">ALGORITHM TEAM</span>
        <span class="ef-bar__zh">算法组</span>
      </span>
    </a>

    <nav class="ef-bar__nav" aria-label="主导航">
      <div
        v-for="(group, gi) in sections"
        :key="group.text"
        class="ef-navgroup"
        :class="{ 'is-current': gi === sectionIndex, 'is-open': open === group.text }"
        @mouseenter="open = group.text"
        @mouseleave="open = null"
      >
        <button
          type="button"
          class="ef-navgroup__btn"
          :aria-expanded="open === group.text"
          @focus="open = group.text"
          @click="open = open === group.text ? null : group.text"
        >
          {{ group.text }}
        </button>

        <div class="ef-navgroup__panel" role="menu">
          <a
            v-for="(item, ii) in group.items"
            :key="item.link"
            class="ef-navgroup__item"
            :class="{ 'is-active': isActiveItem(item.link) }"
            :href="withBase(item.link)"
            role="menuitem"
          >
            <span class="ef-navgroup__no">{{ pad(ii + 1) }}</span>
            <span class="ef-navgroup__text">{{ item.text }}</span>
          </a>
        </div>
      </div>
    </nav>

    <div class="ef-bar__tools">
      <div class="ef-bar__search">
        <VPNavBarSearch />
      </div>
      <EfAccentPicker />
      <EfModeButton />
      <button
        type="button"
        class="ef-bar__burger"
        :aria-expanded="drawer"
        aria-label="展开导航"
        @click="drawer = !drawer"
      >
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </button>
    </div>

    <!-- 窄屏面板 -->
    <div v-if="drawer" class="ef-drawer">
      <p class="ef-drawer__meta">
        <span class="ef-field">栏目 {{ pad(sectionIndex + 1) }}</span>
        <span class="ef-field">{{ currentSectionName }}</span>
      </p>
      <div v-for="group in sections" :key="group.text" class="ef-drawer__group">
        <p class="ef-drawer__title">{{ group.text }}</p>
        <a
          v-for="(item, ii) in group.items"
          :key="item.link"
          class="ef-drawer__item"
          :class="{ 'is-active': isActiveItem(item.link) }"
          :href="withBase(item.link)"
          @click="drawer = false"
        >
          <span class="ef-drawer__no">{{ pad(ii + 1) }}</span>
          {{ item.text }}
        </a>
      </div>
    </div>
  </header>
</template>
