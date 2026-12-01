<script setup lang="ts">
/**
 * 布局入口：一套 VitePress 骨架 + 两套外壳。
 *
 * 为什么不是两个平行布局？
 *   VitePress 客户端用的是 lean 构建 —— markdown 正文是服务端渲染好的静态节点，
 *   客户端不会再生成。如果在客户端另起一棵布局树去渲染 <Content />，正文会是空的。
 *   所以正文必须留在原来的 VPDoc 里，终末地主题替换的是「外壳」：
 *     命令栏 / 左栏编号导航 / 正文页头 / 右栏目录 / 翻页 / 页脚 / 首页版式。
 *
 * 插槽分工
 *   公共
 *     layout-top            进度条（默认主题）
 *     layout-bottom         终末地页脚
 *   终末地（efEnabled）
 *     layout-top            EfBar        顶部命令栏（固定，替代 VPNav）
 *     home-hero-before      EfHome       首页整版（隐藏默认 VPHero / VPFeatures）
 *     sidebar-nav-before    EfRail       左栏编号导航（隐藏默认条目列表）
 *     aside-outline-before  EfAside      右栏目录（隐藏默认 outline）
 *     doc-before            EfDocHead    正文页头（隐藏正文里的 H1）
 *     doc-after             EfPager      翻页（隐藏默认 VPDocFooter）
 *   默认主题（light / dark）
 *     home-hero-info-before / home-hero-actions-after / home-hero-image / home-features-after
 *     nav-bar-content-after 终末地主题开关
 */
import DefaultTheme from 'vitepress/theme'
import { onMounted, watch } from 'vue'
import { useRoute, withBase } from 'vitepress'
import imageViewer from 'vitepress-plugin-image-viewer'
import HomeJudge from './components/HomeJudge.vue'
import HomeSections from './components/HomeSections.vue'
import EfBar from './ef/EfBar.vue'
import EfHome from './ef/EfHome.vue'
import EfRail from './ef/EfRail.vue'
import EfAside from './ef/EfAside.vue'
import EfDocHead from './ef/EfDocHead.vue'
import EfPager from './ef/EfPager.vue'
import EfFoot from './ef/EfFoot.vue'
import EfModeButton from './ef/EfModeButton.vue'
import { useReadingProgress } from './composables/use-reading-progress'
import { useMouseFX } from './composables/use-mouse-fx'
import { useEfMode } from './ef/use-ef-mode'

const { Layout } = DefaultTheme
const route = useRoute()

imageViewer(route)

const progress = useReadingProgress()

useMouseFX(() => route.path)

const { enabled: efEnabled } = useEfMode()

/**
 * 「隐藏默认外壳」等挂载后再生效：
 * 加载期间保持默认外壳（配色已是终末地），挂载后换成命令栏 / 编号导航等，
 * 避免首屏出现空白区域。运行时切换同样适用。
 */
watch(efEnabled, (on) => {
  document.documentElement.classList.toggle('ef-ready', !!on)
}, { immediate: false })

onMounted(() => {
  if (efEnabled.value) document.documentElement.classList.add('ef-ready')
})

/**
 * 路由切换：给 html 加一个短命的 ef-nav 类，让正文 / 页头 / 翻页重新播放入场位移
 * （只动 transform，不碰 opacity —— 见 styles/endfield/motion.css 的说明）。
 */
let navTimer = 0
watch(
  () => route.path,
  () => {
    if (!efEnabled.value || typeof document === 'undefined') return
    const root = document.documentElement
    root.classList.remove('ef-nav')
    void root.offsetWidth
    root.classList.add('ef-nav')
    window.clearTimeout(navTimer)
    navTimer = window.setTimeout(() => root.classList.remove('ef-nav'), 300)
  }
)


/** Hero 按钮下方的快捷路径，刻意保持「终端路径」的形态 */
const quickPaths = [
  { path: './guide', text: '入门指北', link: '/guide/' },
  { path: './contests', text: '比赛说明', link: '/contests/icpc' },
  { path: './studio', text: '工作室', link: '/studio/' },
  { path: 'oi-wiki.org', text: 'OI Wiki', link: 'https://oi-wiki.org/', external: true }
]
</script>

<template>
  <Layout>
    <!-- 顶部：终末地命令栏 / 默认主题阅读进度条 -->
    <template #layout-top>
      <EfBar v-if="efEnabled" />
      <div v-else class="hm-progress" aria-hidden="true">
        <span :style="{ transform: `scaleX(${progress})` }" />
      </div>
    </template>

    <!-- 首页：终末地整版 -->
    <template #home-hero-before>
      <EfHome v-if="efEnabled" />
    </template>

    <!-- 左栏：终末地编号导航 -->
    <template #sidebar-nav-before>
      <EfRail v-if="efEnabled" />
    </template>

    <!-- 右栏：终末地目录 -->
    <template #aside-outline-before>
      <EfAside v-if="efEnabled" />
    </template>

    <!-- 正文页头 / 翻页 -->
    <template #doc-before>
      <EfDocHead v-if="efEnabled" />
    </template>

    <template #doc-after>
      <EfPager v-if="efEnabled" />
    </template>

    <!-- 页脚 -->
    <template #layout-bottom>
      <EfFoot v-if="efEnabled" />
    </template>

    <!-- 默认主题首页：状态胶囊 -->
    <template #home-hero-info-before>
      <p v-if="!efEnabled" class="hm-status">
        <span class="hm-status__dot" aria-hidden="true" />
        <span class="hm-status__id">608</span>
        <span class="hm-status__sep" aria-hidden="true">/</span>
        <span class="hm-status__text">Algorithm Training Team</span>
      </p>
    </template>

    <!-- 默认主题首页：快捷路径 -->
    <template #home-hero-actions-after>
      <nav v-if="!efEnabled" class="hm-paths" aria-label="快捷入口">
        <a
          v-for="item in quickPaths"
          :key="item.link"
          class="hm-paths__item"
          :href="item.external ? item.link : withBase(item.link)"
          :target="item.external ? '_blank' : undefined"
          :rel="item.external ? 'noopener noreferrer' : undefined"
        >
          <code class="hm-paths__path">{{ item.path }}</code>
          <span class="hm-paths__label">{{ item.text }}</span>
        </a>
      </nav>
    </template>

    <!-- 默认主题首页：判题机面板 -->
    <template #home-hero-image>
      <HomeJudge v-if="!efEnabled" />
    </template>

    <!-- 默认主题首页：快速链接 / CTA -->
    <template #home-features-after>
      <HomeSections v-if="!efEnabled" />
    </template>

    <!-- 终末地主题开关：紧邻明暗切换 -->
    <template #nav-bar-content-after>
      <EfModeButton />
    </template>
  </Layout>
</template>
