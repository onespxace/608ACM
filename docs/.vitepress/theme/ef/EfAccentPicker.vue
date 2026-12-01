<script setup lang="ts">
/**
 * 终末地主题 · 强调色选择器（命令栏内）
 * ==================================================================
 * 只换强调色，不动纸色/墨色/版式。当前色显示成一个小方块，
 * 点开列出 5 套（色块 + 中文名 + 英文标签），选中即生效并记住。
 * 键盘：按钮可聚焦，Esc / 点空白处关闭。
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useEfAccent } from './use-ef-accent'

const { current, palettes, set } = useEfAccent()
const open = ref(false)
const root = ref<HTMLElement | null>(null)

const currentColor = computed(
  () => palettes.find((p) => p.id === current.value)?.color ?? palettes[0].color
)

const choose = (id: string) => {
  set(id)
  open.value = false
}

const onDocClick = (e: MouseEvent) => {
  if (!open.value) return
  if (root.value && !root.value.contains(e.target as Node)) open.value = false
}

const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape') open.value = false
}

onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div ref="root" class="ef-accent">
    <button
      type="button"
      class="ef-accent__btn"
      :aria-expanded="open"
      aria-label="切换强调色"
      title="切换强调色"
      @click="open = !open"
    >
      <span class="ef-accent__dot" :style="{ background: currentColor }" aria-hidden="true" />
    </button>

    <div v-if="open" class="ef-accent__panel" role="listbox" aria-label="强调色">
      <p class="ef-accent__head">强调色</p>
      <button
        v-for="p in palettes"
        :key="p.id"
        type="button"
        class="ef-accent__option"
        :class="{ 'is-active': p.id === current }"
        role="option"
        :aria-selected="p.id === current"
        @click="choose(p.id)"
      >
        <span class="ef-accent__sw" :style="{ background: p.color }" aria-hidden="true" />
        <span class="ef-accent__name">{{ p.name }}</span>
        <span class="ef-accent__en">{{ p.en }}</span>
      </button>
    </div>
  </div>
</template>
