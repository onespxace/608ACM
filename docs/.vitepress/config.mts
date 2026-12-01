import { defineConfig } from 'vitepress'

/**
 * 站点部署在域名根目录（自定义域名 acm.anter.top 直接指向 Pages 站点根）。
 *
 * 历史：此前托管在 GitHub Pages 子路径下，base 为 '/608ACM/'。换自定义域名后
 * 站点在根目录，若仍写 '/608ACM/'，浏览器会去请求 https://<域名>/608ACM/assets/…
 * 而该路径不存在 —— 表现为整站样式与脚本 404、页面只剩纯文本。
 *
 * 注意：VitePress 不会给 head 里的 href 自动加 base，所以这里手动拼接。
 * 若将来需要回到子路径部署，用环境变量覆盖即可，不必改代码：
 *   VITEPRESS_BASE=/608ACM/ npm run docs:build
 */
const base = process.env.VITEPRESS_BASE || '/'

/**
 * 栏目定义 —— 单一数据源。
 * 导航下拉与三处侧边栏共用这一份；调整条目或顺序时只需改这里一处
 * （此前同样内容写了 4 份，改顺序要同步 4 处，容易漏改）。
 */
const navGroups = [
  {
    text: '入门指北',
    items: [
      { text: '算法竞赛入门指北', link: '/guide/' },
      { text: '萌新认识与入门算法竞赛', link: '/guide/xcpc-beginner-guide' },
      { text: '算竞前中期指南 & 训练建议', link: '/guide/satsky-guide' },
      { text: '提问的智慧', link: '/guide/smart-questions' },
      { text: '计算机入门', link: '/guide/computer-intro' }
    ]
  },
  {
    text: '算法组',
    items: [
      { text: '简介', link: '/studio/' },
      { text: '训练计划', link: '/studio/training' },
      { text: '加入我们', link: '/studio/join-us' }
    ]
  },
  {
    text: '下半年比赛说明',
    items: [
      { text: 'ICPC', link: '/contests/icpc' },
      { text: 'CCPC', link: '/contests/ccpc' },
      { text: '牛客多校', link: '/contests/nowcoder' }
    ]
  }
]

// https://vitepress.dev/reference/site-config
export default defineConfig({
  base,
  lang: 'zh-CN',
  title: '608ACM',
  description: '608 算法集训队 · 算法竞赛入门指北、赛事说明与训练资源',
  lastUpdated: true,
  cleanUrls: true,

  head: [
    /**
     * 终末地主题：首屏渲染前就把 html.ef 加上，避免「先闪一下默认主题再切换」。
     * 纯内联、不依赖框架；localStorage 不可用时静默失败（退回默认主题）。
     * 1.5s 内若布局没挂载成功（JS 异常等），加 ef-boot-failed 兜底显示默认布局。
     */
    [
      'script',
      {},
      `(function(){try{if(localStorage.getItem('ef-mode')==='1'){document.documentElement.classList.add('ef');setTimeout(function(){if(!document.documentElement.classList.contains('ef-ready')){document.documentElement.classList.add('ef-boot-failed')}},1500)}}catch(e){}})();`
    ],
    ['link', { rel: 'icon', type: 'image/png', href: `${base}icpc-mark.png` }],
    // 首页改为浅色纸张底，主题色跟随浅色模式（深色模式由阅读器自行处理）
    ['meta', { name: 'theme-color', content: '#ffffff' }],
    ['meta', { name: 'author', content: '608ACM' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: '608ACM · 郑州工商学院软件设计创新工作室算法集训队' }],
    ['meta', { property: 'og:description', content: '从第一行 C++ 到 XCPC 领奖台：入门指北、ICPC/CCPC 赛事说明与备赛资源导航。' }],
    ['meta', { property: 'og:image', content: `${base}icpc.png` }]
  ],

  /**
   * 标题锚点的 slug 规则改为「GitHub 兼容」。
   * 原因：站点会收录来自 GitHub 的文档（如 guide/smart-questions.md 的《提问的智慧》），
   * 它们自带的目录锚点是按 GitHub 规则生成的（标点被删除、空格转连字符、
   * 如 `#第二步使用项目邮件列表`）；而 VitePress 默认把特殊字符替换成连字符
   * （`第二步，使用…` → `第二步-使用…`），两者对不上会导致目录整篇跳转失效。
   * 该规则与 github-slugger 行为一致：小写 → 空白转 `-` → 删除除
   * 字母/数字/组合符/下划线/连字符以外的一切字符。
   */
  markdown: {
    anchor: {
      slugify: (str: string) =>
        str
          .trim()
          .toLowerCase()
          .replace(/\s+/g, '-')
          .replace(/[^\p{L}\p{N}\p{M}_-]+/gu, '')
          .replace(/-{2,}/g, '-')
          .replace(/^-+|-+$/g, '')
    },
    /**
     * 正文图片懒加载：如「萌新认识与入门算法竞赛」一篇含 96 张截图，
     * 开启后只加载滚动到附近的图片，避免一次性拉取整篇。
     */
    image: {
      lazyLoading: true
    }
  },

  /**
   * 两个插件都会被 SSR 引用，必须 noExternal：
   * 否则 Node 侧会以原生 ESM 加载它们内部的 .css / .vue 而报
   * ERR_UNKNOWN_FILE_EXTENSION。Vite 的 mergeConfig 会把这里的数组与内置值拼接。
   */
  vite: {
    ssr: {
      noExternal: ['vitepress-plugin-nprogress', 'vitepress-plugin-image-viewer']
    }
  },

  themeConfig: {
    siteTitle: '608ACM',
    // 导航用裁掉文字标的紧凑图标；1024px 内的小尺寸下完整锁定版会糊成一团
    logo: '/icpc-mark.png',

    nav: navGroups,

    /**
     * 三个分区共用同一份栏目定义（任何页面下都能看到完整站点地图）。
     * 直接引用 navGroups 同一数组，避免三份拷贝各自漂移。
     */
    sidebar: {
      '/guide/': navGroups,
      '/contests/': navGroups,
      '/studio/': navGroups
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/onespxace/608ACM' }
    ],

    outline: {
      level: [2, 3],
      label: '本页目录'
    },

    docFooter: {
      prev: '上一页',
      next: '下一页'
    },

    lastUpdated: {
      text: '最后更新于'
    },

    search: {
      provider: 'local',
      options: {
        /**
         * 中文友好的分词器（构建端建索引 / 浏览器端查询共用；该函数会被序列化、
         * 在客户端用 `new Function` 还原，**必须自包含**、不引用外部变量）。
         *
         * 背景：VitePress 默认只按「空白 / 标点」切词，一整句无标点中文会变成
         * 一个巨大词条，导致搜「入门」命中不到「算法竞赛入门指北」（前缀匹配
         * 对不上）。策略：
         *   · 连续汉字 → 相邻双字(bigram)，如「算法竞赛」→ 算法 / 法竞 / 竞赛，
         *     搜「入门」「图论」「二分」可精确命中相邻字组合；
         *   · 只保留 unigram 的例外：独立成段的单字（两侧是标点/空白）；
         *     —— 若对所有字都发单字词条，「论」「分」这类高频字会把
         *        「提问的智慧」顶到「图论」「二分」的搜索结果前面（实测过）。
         *   · 英文 / 数字保持整词不变。
         */
        miniSearch: {
          options: {
            tokenize: (text: string) => {
              const tokens: string[] = []
              for (const segment of text.split(/[\n\r\p{Z}\p{P}]+/u)) {
                if (!segment) continue
                for (const part of segment.match(/[\p{Script=Han}]+|[^\p{Script=Han}]+/gu) || []) {
                  if (/^\p{Script=Han}/u.test(part)) {
                    const chars = Array.from(part)
                    if (chars.length === 1) {
                      tokens.push(chars[0])
                    } else {
                      for (let i = 0; i + 1 < chars.length; i++) {
                        tokens.push(chars[i] + chars[i + 1])
                      }
                    }
                  } else {
                    tokens.push(part)
                  }
                }
              }
              return tokens
            }
          }
        },
        translations: {
          button: {
            buttonText: '搜索文档',
            buttonAriaLabel: '搜索文档'
          },
          modal: {
            noResultsText: '无法找到相关结果',
            resetButtonTitle: '清除查询条件',
            footer: {
              selectText: '选择',
              navigateText: '切换'
            }
          }
        }
      }
    },

    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2026-present 608ACM'
    }
  }
})
