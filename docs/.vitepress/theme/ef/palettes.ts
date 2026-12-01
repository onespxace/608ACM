/**
 * 终末地主题 · 强调色预设
 * ==================================================================
 * 每套只换「强调色」这一个变量（以及三色条的中间那格），其余纸色 / 墨色 / 细线
 * 全部不变 —— 这样无论选哪套，深浅对比、切角、分区语言都保持一致。
 *
 * 选色原则：都能当「填充块」用，上面的字一律是墨色（#161616），对比度足够；
 * 浅色底上都不会被当作线条或文字颜色使用。
 */

export interface EfPalette {
  /** 写进 html[data-ef-accent] 的值 */
  id: string
  /** 界面上的名字 */
  name: string
  /** 英文标签（在色块旁做小字） */
  en: string
  /** 强调色 */
  color: string
}

export const palettes: EfPalette[] = [
  { id: 'yellow', name: '终末黄', en: 'YELLOW', color: '#FFFA00' },
  { id: 'lime', name: '酸橙', en: 'LIME', color: '#B6F04A' },
  { id: 'cyan', name: '冷青', en: 'CYAN', color: '#5CE1E6' },
  { id: 'orange', name: '警示橙', en: 'ORANGE', color: '#FF8B3D' },
  { id: 'pink', name: '信号粉', en: 'PINK', color: '#FF5C9E' }
]

export const DEFAULT_PALETTE = palettes[0].id

export const isPalette = (id: string | null | undefined): boolean =>
  !!id && palettes.some((p) => p.id === id)
