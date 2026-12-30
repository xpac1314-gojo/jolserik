# ЖОЛСЕРІК V1.0.2 · QAZAQ SKY

哈萨克天蓝主题已应用于现有 142 个静态页面。此次调整沿用 Minted Directory Astro、全局布局和断点、已有本机主题偏好，以及原有数据与路由。首页的文字区使用深色衬底保证对比度，右侧照片保留原色。

## 颜色与素材

| 用途 | V1.0.0 浅 / 深 | V1.0.2 浅 / 深 |
| --- | --- | --- |
| 品牌主色 | #145C47 / #83C9AA | #008BA3 / #45CDE3 |
| 主按钮、文字链接 | 原品牌色 | #00788D / #45CDE3 |
| 主按钮文字 | 原表面色 | #FFFFFF / #081E29 |
| 悬停 | 原品牌色 | #006C80 / #70DDEC |
| 强调 | #F4B860 | #E9B949 |
| 页面背景 | #F4F3E9 / #101C17 | #F2FAFC / #081E29 |
| 表面 | #FFFFFF / #1C3027 | #FFFFFF / #123340 |
| 次级表面 | #E8EEE4 / #253C30 | #E4F4F8 / #102B38 |
| 正文 | #172B25 / #E8F1EB | #153744 / #E7F5F8 |
| 次级文字 | #52685C / #A9BEB1 | #526D78 / #A5C2CC |
| 分隔线 | #DCE9E0 / #30483B | #D2E7ED / #254653 |
| 页脚 | 原页面背景 | #E4F4F8 / #061720 |

- 六类 Bento 卡片在全局 CSS 按各自用途集中定义两套底色与图标色。原网格、图标和尺寸沿用。
- 按提供的 logo.jfif 描摹圆环、山峰、定位针、指南星与蜿蜒道路，生成 1.4 KB SVG。导航、移动端、页脚、404 和 favicon 使用同一造型。
- 首页主视觉.jfif 转为 1200px 和 520px 宽的本地 WebP，分别为 117,436 和 27,184 字节。Open Graph 复用新的大图。地图纹理保留等高线，增加白色虚线路径及金色节点。
- farabi-logo-crop.png 原样用于页脚上方的独立友情链接区。校徽与本语言大学名称共同链接到 https://farabi.university/。页脚仅展示品牌及站内导航，独立声明可在关于项目及使用声明页查看。

## 颜色审计与可访问性

扫描项目 CSS、SCSS、Astro、JS、TS、Vue、SVG、TOML 及 Tailwind 配置，检查指定的九个旧色值、原主题附加色、RGB/HSL 表达式和 green/emerald/lime 类名。复查构建后的 HTML、CSS、JS 和 SVG，未发现指定的旧品牌色。历史文档与本报告中的旧色值用于版本对照。

表面间的浅色分隔线继续使用设计稿颜色。输入框等交互轮廓单独采用 #6C8994 / #6E929F。浅色警告文字取 #925905，归档文字取 #536477。状态使用独立颜色并保留对应文案，日期判断与审核逻辑沿用现有实现。搜索高亮、金色按钮搭配深蓝文字。

| Chrome 计算样式实测的最低对比度 | 浅色 | 深色 |
| --- | ---: | ---: |
| 检测的正文、次级文字、链接、按钮与状态组合 | 4.57:1 | 7.35:1 |
| 输入框轮廓相对表面 | 3.72:1 | 3.99:1 |
| 分类及工具图标相对其图标底板 | 3.75:1 | 5.57:1 |

## 实际修改文件

- 样式与布局：src/styles/global.css、src/components/app/Footer.astro、portal/pages/404.astro、portal/pages/index.astro。Tailwind v4 语义色映射位于全局 CSS 的 @theme inline。
- 品牌与版本：package.json、src/config/settings.toml、portal/pages/[lang]/[...path].astro、portal/i18n/ui.json。
- 状态样式挂载点：portal/components/Listing.astro、portal/client/main.ts、portal/client/directory.ts、portal/client/search.ts。
- 品牌与图片：public/favicon.svg、public/assets/brand/logo.svg、public/assets/brand/farabi-emblem.png、public/assets/hero/hero-almaty.webp、public/assets/hero/almaty-small.webp、public/assets/hero/map-pattern.svg。
- 验收与文档：scripts/browser.mjs、README.md、CHANGELOG.md、docs/CONTENT-GUIDE.md、THEME-UPDATE-REPORT.md。最终 dist/ 为根路径版本。

## 回归结果

| 检查 | 结果 |
| --- | --- |
| 内容与类型 | pnpm run validate 通过。pnpm run check 检查 32 个文件，0 错误、0 警告；既有剪贴板兼容代码有 1 条弃用提示 |
| 自动化测试 | pnpm run test 共 6 项，全部通过 |
| 双路径构建 | 根路径和 /jolserik/ 分别执行 pnpm build，各输出 142 页 |
| 浏览器 | 分别加载两套产物的全部页面，检查站内路径、图片、控制台错误、320px 溢出和草稿隔离，通过 |
| 交互 | 三态配色、刷新持久化、系统深浅切换、语言切换、搜索、组合筛选、收藏持久化与导入导出、租房计算、清单进度、常用语搜索及复制通过 |
| 响应式 | 320px 验证抽屉、筛选与 ESC 关闭；另外检查 375、768、1024、1440、1920px 首页宽度 |
| 移动端 Lighthouse | 最终根路径哈萨克语首页 Performance **98**、Accessibility **100**，与 V1.0.0 参考成绩相同 |
| 本地预览 | 127.0.0.1:4321 上 kk、zh、ru、en 首页均返回 HTTP 200，并显示 V1.0.2 |

## 验证范围

本轮未发现阻塞发布的主题问题。浏览器验收使用本机 Chrome；操作系统原生确认框与下拉选项的外观由浏览器和系统控制。原站搜索入口进入全局搜索页，租房计算器展示数值结果，本轮沿用这些界面。GitHub Pages 使用 /jolserik/ 子路径。
