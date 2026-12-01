<script setup lang="ts">
/**
 * 终末地主题 · 首页（展示型页面）
 * ==================================================================
 * 版式来自本站自己的内容，不是模板占位：
 *   1. 首屏 —— 608 / ACM 双行字标（实心 + 空心），右侧切角画框里是「判题机」
 *      这块产品本身的招牌部件（代码逐字打出 → 提交 → Accepted）；
 *   2. 统计条 —— 全部是真实数字：资源链接数、文档篇数、赛事页数；
 *   3. 快速链接 —— 四组站点按「记录行」排（编号 / 名称 / 说明 / 条数）；
 *   4. 收尾 —— 两条真行动点（加入我们 / 训练计划）。
 *
 * 与默认主题的 HomeSections.vue 是并列的两套视图，共用 data/quick-links.ts。
 */
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import HomeJudge from '../components/HomeJudge.vue'
import { groups } from '../data/quick-links'
import { useEfNav } from './use-ef-nav'

const { frontmatter } = useData()
const { sections } = useEfNav()

const pad = (n: number) => String(n).padStart(2, '0')

const linkTotal = computed(() => groups.reduce((sum, g) => sum + g.links.length, 0))
const docTotal = computed(() => sections.value.reduce((sum, g) => sum + g.items.length, 0))
const contestTotal = computed(
  () => sections.value.find((g) => g.text === '下半年比赛说明')?.items.length ?? 0
)

const tagline =
  frontmatter.value?.hero?.tagline ??
  '从第一行 C++ 到 XCPC 领奖台：入门指北、赛事解读、训练资源，还有一路同行的队友。'
</script>

<template>
  <div class="ef-home">
    <!-- 1 · 首屏 -->
    <section class="ef-hero" aria-labelledby="ef-hero-mark">
      <div class="ef-hero__body">
        <p class="ef-eyebrow">// ZHENGZHOU TECHNOLOGY AND BUSINESS UNIVERSITY</p>

        <h1 id="ef-hero-mark" class="ef-hero__mark">
          <span class="ef-hero__solid">608</span>
          <span class="ef-hero__hollow">ACM</span>
        </h1>

        <p class="ef-hero__sub">软件设计创新工作室 · 算法组</p>
        <p class="ef-hero__lead">{{ tagline }}</p>

        <div class="ef-hero__acts">
          <a class="ef-btn ef-btn--primary" :href="withBase('/guide/')">开始入门</a>
          <a class="ef-btn" :href="withBase('/studio/join-us')">加入我们</a>
        </div>

        <p class="ef-field ef-hero__stats">
          <span><b>{{ linkTotal }}</b> 资源链接</span>
          <span class="ef-field__sep" aria-hidden="true">│</span>
          <span><b>{{ docTotal }}</b> 篇文档</span>
          <span class="ef-field__sep" aria-hidden="true">│</span>
          <span><b>{{ contestTotal }}</b> 场赛事</span>
        </p>
      </div>

      <div class="ef-hero__frame">
        <span class="ef-hero__hatch" aria-hidden="true" />
        <HomeJudge />
        <p class="ef-field ef-hero__cap">
          <span>判题机</span>
          <span class="ef-field__sep" aria-hidden="true">│</span>
          <span>快速排序 / Dijkstra / 树状数组</span>
        </p>
      </div>
    </section>

    <!-- 2 · 快速链接：记录行 -->
    <section class="ef-links" aria-labelledby="ef-links-title">
      <header class="ef-sec">
        <p class="ef-eyebrow">// LINKS</p>
        <h2 id="ef-links-title" class="ef-sec__title">快速链接</h2>
        <p class="ef-field ef-sec__meta">
          <span>{{ pad(groups.length) }} 组</span>
          <span class="ef-field__sep" aria-hidden="true">│</span>
          <span>{{ linkTotal }} 条</span>
        </p>
      </header>

      <div class="ef-links__grid">
        <div v-for="(g, gi) in groups" :key="g.title" class="ef-links__group">
          <p class="ef-links__grouphead">
            <span class="ef-links__no">{{ pad(gi + 1) }}</span>
            <span class="ef-links__gt">{{ g.title }}</span>
            <span class="ef-field">{{ g.links.length }} 条</span>
          </p>

          <ul class="ef-links__list">
            <li v-for="l in g.links" :key="l.url">
              <a class="ef-link-row" :href="l.url" target="_blank" rel="noopener noreferrer">
                <span class="ef-link-row__logo" aria-hidden="true">
                  <img :src="withBase(`/icons/${l.icon}`)" alt="" loading="lazy" decoding="async" />
                </span>
                <span class="ef-link-row__body">
                  <span class="ef-link-row__name">{{ l.name }}</span>
                  <span class="ef-link-row__desc">{{ l.desc }}</span>
                </span>
                <span class="ef-link-row__arrow" aria-hidden="true">↗</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- 3 · 收尾行动点 -->
    <section class="ef-cta" aria-labelledby="ef-cta-title">
      <p class="ef-eyebrow">// NEXT</p>
      <h2 id="ef-cta-title" class="ef-sec__title">下一场比赛，从这里开始</h2>
      <p class="ef-cta__lead">每周日晚在工作室集中打牛客周赛，赛后补题；实力较强的同学加训一场。</p>
      <div class="ef-cta__acts">
        <a class="ef-btn ef-btn--primary" :href="withBase('/studio/training')">查看训练计划</a>
        <a class="ef-btn" :href="withBase('/contests/icpc')">比赛说明</a>
      </div>
    </section>
  </div>
</template>
