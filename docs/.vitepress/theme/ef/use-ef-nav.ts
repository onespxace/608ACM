/**
 * 终末地主题的导航派生数据
 * ==================================================================
 * 全部从 `themeConfig.nav`（config.mts 的 navGroups 单一数据源）推出来，
 * 不额外维护第二份栏目配置：
 *   · sections   —— 顶栏的一级栏目
 *   · railItems  —— 左栏编号列表（当前栏目下的条目）
 *   · activeKey  —— 当前页面对应的条目
 *   · pager      —— 上一条 / 下一条（同栏目内的线性顺序，与侧边栏一致）
 *   · section    —— 当前所属栏目对象（给眉标用）
 */

import { computed } from 'vue'
import { useData, useRoute } from 'vitepress'

export interface EfNavItem {
  text: string
  link: string
}

export interface EfNavGroup {
  text: string
  items: EfNavItem[]
}

const normalize = (path: string) => (path.length > 1 ? path.replace(/\/$/, '') : path)

export function useEfNav() {
  const { theme } = useData()
  const route = useRoute()

  const sections = computed<EfNavGroup[]>(() => (theme.value.nav ?? []) as EfNavGroup[])

  const currentPath = computed(() => normalize(route.path))

  /** 当前路径落在哪个栏目（按链接前缀最长匹配） */
  const sectionIndex = computed(() => {
    let best = -1
    let bestLen = -1
    sections.value.forEach((group, gi) => {
      for (const item of group.items ?? []) {
        const href = normalize(item.link.split('#')[0])
        if (currentPath.value === href || currentPath.value.startsWith(href + '/')) {
          if (href.length > bestLen) {
            bestLen = href.length
            best = gi
          }
        }
      }
    })
    return best
  })

  const section = computed<EfNavGroup | null>(() =>
    sectionIndex.value >= 0 ? sections.value[sectionIndex.value] : null
  )

  const railItems = computed<EfNavItem[]>(() => section.value?.items ?? [])

  /**
   * 当前条目：取「最长匹配」的那一条。
   * 不能用 find —— 栏目首页（/guide/）是其它条目的前缀，会永远先命中它。
   */
  const activeKey = computed(() => {
    let best = ''
    let bestLen = -1
    for (const it of railItems.value) {
      const href = normalize(it.link.split('#')[0])
      const hit = currentPath.value === href || (href !== '/' && currentPath.value.startsWith(href + '/'))
      if (hit && href.length > bestLen) {
        bestLen = href.length
        best = href
      }
    }
    return best
  })

  const pager = computed(() => {
    const list = railItems.value
    const i = list.findIndex((it) => normalize(it.link.split('#')[0]) === activeKey.value)
    return {
      prev: i > 0 ? list[i - 1] : null,
      next: i >= 0 && i < list.length - 1 ? list[i + 1] : null
    }
  })

  /** 栏目英文眉标：中文标题的直译，不编造风格词 */
  const EN: Record<string, string> = {
    '/guide/': 'GUIDE',
    '/studio/': 'TEAM',
    '/contests/': 'CONTESTS'
  }

  const sectionEn = computed(() => {
    const first = section.value?.items?.[0]?.link ?? ''
    const key = Object.keys(EN).find((k) => first.startsWith(k))
    return key ? EN[key] : 'SECTION'
  })

  return { sections, section, sectionIndex, sectionEn, railItems, activeKey, pager, currentPath }
}
