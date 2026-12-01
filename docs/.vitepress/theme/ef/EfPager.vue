<script setup lang="ts">
/**
 * 终末地主题 · 上一条 / 下一条
 * 用记录行形态（方向标签 + 标题），顺序与左栏编号一致。
 */
import { withBase } from 'vitepress'
import { useEfNav } from './use-ef-nav'

const { pager } = useEfNav()
</script>

<template>
  <nav v-if="pager.prev || pager.next" class="ef-pager" aria-label="翻页">
    <a v-if="pager.prev" class="ef-pager__item" :href="withBase(pager.prev.link)">
      <span class="ef-pager__dir">PREV</span>
      <span class="ef-pager__text">{{ pager.prev.text }}</span>
    </a>
    <span v-else class="ef-pager__item is-empty" aria-hidden="true" />

    <a v-if="pager.next" class="ef-pager__item ef-pager__item--next" :href="withBase(pager.next.link)">
      <span class="ef-pager__dir">NEXT</span>
      <span class="ef-pager__text">{{ pager.next.text }}</span>
    </a>
    <span v-else class="ef-pager__item is-empty" aria-hidden="true" />
  </nav>
</template>
