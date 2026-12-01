/**
 * 终末地主题模式（第三套外观）
 * ==================================================================
 * VitePress 原生只有 light / dark 两态（html.dark），这里叠加一个独立的
 * `html.ef` 类作为第三态：
 *
 *   light  → 无类
 *   dark   → html.dark
 *   ef     → html.ef      （终末地主题；与 dark 互斥）
 *
 * 三条约束：
 *   1. 无闪烁：首屏渲染前由 config.mts head 里的内联脚本读 localStorage
 *      并加类，所以这里初始化只「读取」，不负责首次加类。
 *   2. 与原生切换开关互斥：用户点太阳/月亮时把 ef 关掉（观察 html 的 class
 *      变化），否则两套变量会打架。
 *   3. SSR 安全：所有 window / localStorage 访问都要判空。
 */

import { ref, readonly, onMounted, onUnmounted } from 'vue'

const STORAGE_KEY = 'ef-mode'
const CLASS = 'ef'

/** 全局单例：多个组件（切换按钮、布局）读同一份状态 */
const enabled = ref(false)

const hasDom = () => typeof document !== 'undefined'

function apply(on: boolean) {
  if (!hasDom()) return
  const root = document.documentElement
  root.classList.toggle(CLASS, on)
  if (on) root.classList.remove('dark')
  try {
    if (on) localStorage.setItem(STORAGE_KEY, '1')
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* 隐私模式下写入失败不影响使用 */
  }
}

function syncFromDom() {
  if (!hasDom()) return
  enabled.value = document.documentElement.classList.contains(CLASS)
}

export function useEfMode() {
  const set = (on: boolean) => {
    enabled.value = on
    apply(on)
  }

  const toggle = () => set(!enabled.value)

  onMounted(() => {
    syncFromDom()

    /* 用户点原生太阳/月亮 → dark 类出现时退出终末地模式 */
    const observer = new MutationObserver(() => {
      if (document.documentElement.classList.contains('dark') && enabled.value) {
        enabled.value = false
        apply(false)
      }
    })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    onUnmounted(() => observer.disconnect())
  })

  return { enabled: readonly(enabled), set, toggle }
}
