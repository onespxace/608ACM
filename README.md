# 608ACM

软件设计创新工作室 —— 算法小组非官方网

由某科学的不知名人维护，个人项目不能代表工作室

## 技术栈

- [VitePress](https://vitepress.dev/) — 基于 Vite 的静态站点生成器
- TypeScript
- 部署于 GitHub Pages，线上地址 <https://acm.anter.top>

> **关于 base**：站点跑在自定义域名的根目录，`config.mts` 里 `base` 为 `/`。
> 历史原因曾部署在 `https://onespxace.github.io/608ACM/` 子路径下（base 为 `/608ACM/`），
> 那时所有资源路径都带该前缀；换自定义域名后若仍保留前缀，浏览器会去请求
> `https://acm.anter.top/608ACM/assets/…` 而全部 404，表现为整站样式丢失、只剩纯文本。
> 需要回到子路径部署时用环境变量覆盖，不必改代码：`VITEPRESS_BASE=/608ACM/ npm run docs:build`。
> 另外 `theme/styles/doc.css` 里 6 处资源清单图标是写死的根路径 `url('/…')`，
> VitePress 不会改写 CSS 中的 `url()`，改 base 时需同步（文件内有注释标注）。

## 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run docs:dev

# 构建生产版本
npm run docs:build

# 预览构建结果
npm run docs:preview
```

## 目录结构

```
608ACM-site/
├── docs/
│   ├── .vitepress/
│   │   ├── config.mts          # 站点配置（栏目定义在顶部 navGroups 常量）
│   │   └── theme/
│   │       ├── index.ts        # 主题入口（注册布局与插件）
│   │       ├── Layout.vue      # 插槽注入：进度条 / 快捷路径 / 判题机 / 快速链接
│   │       ├── components/     # 首页视图组件（HomeJudge / HomeSections）
│   │       ├── composables/    # 可复用行为（判题机状态机 / 鼠标特效 / 阅读进度）
│   │       ├── data/           # 静态数据（快速链接清单）
│   │       ├── styles/         # 样式模块（tokens / hero / judge / sections / doc / …）
│   │       └── style.css       # 样式入口（@import 聚合）
│   ├── public/                 # 静态资源（站点图标、链接图标）
│   ├── guide/                  # 入门指北
│   ├── contests/               # 比赛说明
│   ├── studio/                 # 算法组
│   └── index.md                # 首页 hero 文案
├── src/                        # Cloudflare Worker 源码
├── .editorconfig               # 编辑器约定（UTF-8 / LF / 2 空格）
└── package.json
```

## 工程约定

- **单一数据源**：导航下拉与三处侧边栏共用 `config.mts` 顶部的 `navGroups` 常量，
  调整栏目或顺序只改这一处（此前分散在 4 份重复定义里，容易漏改）。
- **样式分层**：`theme/style.css` 只是入口，规则在 `theme/styles/` 的 8 个模块中，
  `@import` 顺序即层叠顺序
  （tokens → hero → judge → sections → doc → motion → responsive → interactions）。
  新增样式请放进对应模块，不要往入口文件里塞规则。
- **视图 / 行为 / 数据分离**：视图在 `components/`，行为在 `composables/`，
  静态数据在 `data/`；单个组件超过约 200 行或内含大段数据时应拆分。
- **设计令牌**：颜色、间距、缓动一律使用 `--hm-*` 令牌（`styles/tokens.css`），
  业务规则里不写裸色值；类名统一 `.hm-` 前缀。
- **可访问性**：装饰性图标用 CSS 伪元素实现（不进入读屏），
  交互元素保留可见 focus 样式；所有动效可被 `prefers-reduced-motion` 关闭。
- **格式**：UTF-8 / LF / 2 空格缩进（见 `.editorconfig`）。

## 首页主题

首页不写正文 Markdown，而是由 `index.md` 的 hero 文案 + `theme/Layout.vue`
注入的四个插槽拼装：

| 插槽 | 内容 | 组件 |
| --- | --- | --- |
| `home-hero-info-before` | 状态胶囊（608 / Algorithm Training Team） | Layout.vue 内联 |
| `home-hero-actions-after` | 终端风格快捷路径（`./guide` 等） | Layout.vue 内联 |
| `home-hero-image` | 「判题机」面板（代码打字 + 提交 → AC + 终端） | `components/HomeJudge.vue` |
| `home-features-after` | 快速链接（四组 59 条，带本地图标）/ CTA | `components/HomeSections.vue` |

几个维护要点：

- 右侧面板**不通过 frontmatter 的 `hero.image` 配置**：VPHero 会检测
  `home-hero-image` 插槽是否存在，存在即启用双栏（`.has-image`）布局。
- 首页样式在 `theme/styles/`（`hero.css` / `judge.css` / `sections.css`），
  `doc.css` 只负责内容页，两者解耦，改首页不会影响内容页。
- 动效只发生在首屏入场与悬停（不做 scroll-driven reveal），
  全部可被 `prefers-reduced-motion` 关闭。
- 快速链接的数据在 `theme/data/quick-links.ts`：增删条目只改该文件；
  图标是**本地打包**的 favicon（`docs/public/icons/`），新增链接时把图标文件
  放进该目录并在数据里登记文件名。
- 「判题机」面板是脚本驱动的小状态机（`theme/composables/use-judge-demo.ts`）：
  三段经典算法逐字打出（长文自动下滚）→ 鼠标点「提交」→ Accepted，循环演示；
  时间线常数在 `use-judge-demo.ts` 顶部（`CHAR_MS` 等），改一处即可调速。

## 内容页主题

内容页（guide / contests / studio）在**不改动任何正文文本**的前提下做了表现层增强：
阅读进度条（`Layout.vue` 注入 `layout-top`）、标题装饰线、链接悬停渐变下划线、
侧边栏/目录/翻页器状态、自定义块（tip / warning）与引用块的绿调重绘、
资源清单（`guide/computer-intro` 的 `.hm-entry`）等。

- 全站品牌色统一为「Accepted 绿」，定义在 `styles/tokens.css` §2 的 `--vp-c-brand-*`；
  侧边栏激活态与目录滑块等由 VitePress 自身的 `var()` 驱动，改品牌变量即可生效。
- 注意：部分 VitePress 组件的状态色带 scoped 属性（`.text[data-v-xxx]`），
  权重很高，直接覆盖很费劲 —— 优先改上游 CSS 变量，其次才考虑提权。
- 从 GitHub 收录的文档依赖「GitHub 兼容」的标题 slug（`config.mts` 的
  `markdown.anchor.slugify`），保证原文自带目录的锚点有效。

## 终末地主题（第三套外观）

全站有**三**种外观：浅色、深色（VitePress 原生两态）与「终末地风格」。
导航栏右侧、深色模式开关旁边的 `ENDFIELD / 终末地` 按钮负责切换，选择记在
`localStorage` 的 `ef-mode`（`1` 表示开启）。

**它不是换色，而是另一套外壳与版式**：

| 区域 | 默认主题 | 终末地主题 |
| --- | --- | --- |
| 顶部 | VPNav（浅/深两套配色） | `ef/EfBar.vue` 深色命令栏：字标 + 栏目下拉 + 搜索 + 开关 |
| 左栏 | 侧边栏文字列表 | `ef/EfRail.vue` 编号导航（01…），当前项是黄块切角 |
| 正文页头 | markdown 的 H1 | `ef/EfDocHead.vue`：`// 栏目` 眉标 + 编号 + 标题 + 字段 + 三色条 |
| 右栏 | VitePress 目录 | `ef/EfAside.vue` 编号目录（DOM 扫描 h2/h3）+ 更新日期 |
| 翻页 | VPDocFooter | `ef/EfPager.vue` 记录行（PREV / NEXT） |
| 首页 | VPHero + VPFeatures | `ef/EfHome.vue` 整版（双行字标 + 判题机画框 + 记录行链接） |
| 页脚 | VPFooter | `ef/EfFoot.vue` 细线两行 |

### 为什么复用 VitePress 的正文 DOM

VitePress 客户端用的是 **lean 构建**：markdown 正文是服务端渲染好的静态节点，
客户端不会重新生成。如果另起一棵布局树在客户端渲染 `<Content />`，正文会是空的。
所以终末地主题**保留 VPDoc 里的正文**，只把外壳（导航 / 左栏 / 页头 / 目录 / 翻页 /
页脚 / 首页）换成自己的组件 —— 正文、代码高亮、图片放大、搜索索引全部照旧。

### 文件与约定

```
theme/ef/
├── use-ef-mode.ts       # 第三态开关：html.ef + localStorage + 与 dark 互斥
├── use-ef-nav.ts        # 栏目派生（左栏编号 / 当前项 / 翻页），源自 navGroups
├── use-ef-headings.ts   # 本页小节：扫描 DOM 的 h2/h3（与默认目录同源）
├── EfModeButton.vue     # 导航里的切换按钮（浅/深色下也是这套皮肤）
├── EfBar.vue            # 顶栏
├── EfRail.vue           # 左栏编号导航
├── EfAside.vue          # 右栏目录
├── EfDocHead.vue        # 正文页头
├── EfPager.vue          # 翻页
├── EfHome.vue           # 首页整版
└── EfFoot.vue           # 页脚
theme/styles/endfield/
├── tokens.css    # 终末地令牌 + VitePress 变量桥接（只在 html.ef 下）
├── base.css      # 底色 / 字体 / 眉标 / 字段 / 按钮 / 三色条 / 焦点
├── bar.css       # 命令栏与下拉、窄屏抽屉
├── shell.css     # 三列骨架、正文排版、目录、翻页、页脚、响应式
├── home.css      # 首页版式
├── doc.css       # 内容页自定义块（资源清单 / 荣誉 / 纳新 / 时间轴 / 判题机）
├── motion.css    # 入场动效（短、硬、一次性）
└── switch.css    # 切换按钮本身（不限定 html.ef，浅/深色下也要可见）
```

- **首屏不闪烁**：`config.mts` 的 head 里有一段内联脚本，渲染前读 `ef-mode` 并给
  `<html>` 加 `ef` 类（配色立即正确）；「隐藏默认外壳」等布局挂载后再加 `ef-ready`，
  避免加载期出现空白。
- 强调色只有一个（`--ef-signal: #FFFA00`），只用于「当前位置 / 可点击 / 需留意」，且只做填充；
  浅色底上不用它当字色或线色。红色只留给删除。
- 字体：`Saira`（可变字重/字宽，SIL OFL）自托管在 `docs/public/fonts/`，中文用系统中黑；
  许可证随字体放在同一目录。
- 动效全部可被 `prefers-reduced-motion` 关闭；不做滚动驱动动画。

### 配色（5 套强调色）

命令栏里、外观开关左边是一个色块按钮，点开可选五套强调色：
终末黄（默认）/ 酸橙 / 冷青 / 警示橙 / 信号粉。**只换强调色一个变量**
（纸色、墨色、细线、切角、版式都不动），选择存在 `localStorage.ef-accent`，
落点是 `html[data-ef-accent]`（`styles/endfield/accent.css` 里定义各套的值）。
首屏由 head 内联脚本先写好属性，避免「先黄一下再变绿」。

强调色出现的位置：当前栏目下划线、左栏当前项、分组编号块、页头编号、
判题机「提交」按钮悬停、切换按钮本身、三色条中间一格。都是「当前位置 / 可点击 /
需留意」这三种含义，不做大面积铺底。

### 动效约定

- **入场动画不用 opacity 做起始帧**，只用位移（`translate`）与描边展开。
  无头截图、后台标签页、低电量模式下动画可能不执行，用 opacity 会让内容永久消失
  （踩过：左栏和目录整块不可见）。
- 清单：命令栏下落 8px；首页眉标→字标→说明→按钮→统计依次推入；判题机画框与
  斜线纹影子落位；左栏条目 38ms 错开推入；页头三色条从左展开；路由切换时正文轻推
  10px（`Layout.vue` 给 html 加短命的 `ef-nav` 类）；悬停有箭头外移、图标反色、
  编号块反色、翻页擦黄。
- 全部可被 `prefers-reduced-motion: reduce` 关闭。

### 超宽屏

外壳宽度是 `--ef-shell: 1200px`（侧栏 232 + 正文 640 + 目录 200 + 间距）。
视口更宽时命令栏、侧栏、正文、目录一起居中，不再出现「左栏贴最左、正文飘中间」
的空隙。注意 VitePress 在 ≥1440 会用
`.VPContent.has-sidebar[data-v-*]` 加左右留白（权重高于普通类），这里用
`!important` 显式接管，改 `--ef-shell` 时不需要再动别处。
