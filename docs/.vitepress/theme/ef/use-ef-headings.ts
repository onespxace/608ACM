/**
 * 终末地主题 · 本页小节（目录数据）
 * ==================================================================
 * VitePress 的正文目录不是从页面元数据读的，而是扫描渲染后的 DOM（见
 * theme-default/components/VPDocAsideOutline.vue 里的 getHeaders）。
 * 这里沿用同一思路：扫描 `.vp-doc` 下的 h2 / h3，取 id 与文字，
 * 并跟随路由变化重新扫描。
 *
 * 用途：右栏目录（EfAside）与页头的「N 节」计数（EfDocHead）。
 */
import { nextTick, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vitepress'

export interface EfHeading {
  level: number
  title: string
  slug: string
}

export function useEfHeadings() {
  const route = useRoute()
  const headings = ref<EfHeading[]>([])

  const scan = () => {
    if (typeof document === 'undefined') return
    const nodes = Array.from(document.querySelectorAll('.vp-doc h2, .vp-doc h3'))
    headings.value = nodes
      .filter((el): el is HTMLElement => el instanceof HTMLElement && !!el.id)
      .map((el) => ({
        level: Number(el.tagName.slice(1)),
        title: (el.textContent || '').replace(/\u200b/g, '').trim(),
        slug: el.id
      }))
  }

  onMounted(() => {
    scan()
    /* 图片、异步内容可能改变布局，但不改变标题集合，这里只在路由切换时重扫 */
    watch(
      () => route.path,
      () => nextTick(scan)
    )
  })

  return { headings }
}
