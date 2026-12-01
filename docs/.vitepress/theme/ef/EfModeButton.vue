<script setup lang="ts">
/**
 * 终末地主题切换按钮（导航栏）
 * ==================================================================
 * 常驻在深色模式开关旁边。形状语言遵循终末地风格：右下切角 = 可点击，
 * 墨底白字，悬停时黄色从左擦入；开启状态为黄底墨字（当前位置 / 生效中）。
 *
 * 按钮本身在 light / dark 下也是这套皮肤 —— 它是「入口」，不是主题的一部分，
 * 所以样式写在 styles/endfield/switch.css 且不限定 html.ef。
 */
import { useEfMode } from './use-ef-mode'

const { enabled, toggle } = useEfMode()
</script>

<template>
  <button
    type="button"
    class="ef-switch"
    :class="{ 'is-on': enabled }"
    :aria-pressed="enabled"
    :title="enabled ? '退出终末地风格' : '切换到终末地风格'"
    @click="toggle"
  >
    <span class="ef-switch__wipe" aria-hidden="true" />
    <span class="ef-switch__mark" aria-hidden="true" />
    <span class="ef-switch__label">
      <span class="ef-switch__en">ENDFIELD</span>
      <span class="ef-switch__zh">终末地</span>
    </span>
  </button>
</template>
