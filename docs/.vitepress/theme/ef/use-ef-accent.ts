/**
 * 终末地主题 · 强调色状态
 * ==================================================================
 * 与外观开关（use-ef-mode）分开存：切回浅色/深色再切回来时，配色选择不丢。
 * 落点是 `html[data-ef-accent]`，CSS 只在 html.ef 下读它。
 *
 * 首次渲染前由 config.mts 的内联脚本写好属性，避免「先黄一下再变绿」的闪烁。
 */
import { ref, readonly } from 'vue'
import { DEFAULT_PALETTE, isPalette, palettes } from './palettes'

const STORAGE_KEY = 'ef-accent'

const current = ref(DEFAULT_PALETTE)

const hasDom = () => typeof document !== 'undefined'

function apply(id: string) {
  if (!hasDom()) return
  document.documentElement.setAttribute('data-ef-accent', id)
  try {
    localStorage.setItem(STORAGE_KEY, id)
  } catch {
    /* 隐私模式忽略 */
  }
}

export function useEfAccent() {
  if (hasDom()) {
    const fromDom = document.documentElement.getAttribute('data-ef-accent')
    if (isPalette(fromDom)) current.value = fromDom!
  }

  const set = (id: string) => {
    if (!isPalette(id)) return
    current.value = id
    apply(id)
  }

  return { current: readonly(current), palettes, set }
}
