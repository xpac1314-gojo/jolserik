# Minted Directory Astro 复用审计

上游为 [masterkram/minted-directory-astro](https://github.com/masterkram/minted-directory-astro)，检出提交 f71c8ae3fcff741285107415701fb6d1390f55b6。仓库最初为空。根目录 LICENSE 保留 Mark Bruderer 的 2025 年 MIT 声明。

## 改造前基线

- package.json 请求 Astro ^5.5.2、Tailwind ^4.0.14。pnpm-lock.yaml 为 v9 格式，实际锁定 Astro 5.5.2、Tailwind 4.0.14。
- 使用 pnpm 10.27.0 完成冻结安装。在 Windows、Node 24.12.0 启动原版开发服务器，原首页 HTTP 200，响应包含原站标题。
- 原版 build 通过类型检查和打包，在构建 OG 图片时由 @vercel/og 抛出 Invalid URL。正式站改用本地静态 WebP 分享图。
- 上游 src/config/settings.toml 选择 brookmint 主题与 JSON 目录，另有 Markdown、CSV、Notion、Airtable、Sheets 和模拟加载器。原页面包括目录、标签、博客与 OG 路由。
- 原目录通过 Search.astro 和 nanostores 传递查询，Grid.astro 检查卡片文本与标签。主题控件读取系统偏好并持久化。BaseLayout 提供标题、Open Graph 和 Sitemap 接入点。

## 正式构建的复用范围

| 原有部件 | 正式站的处理 |
| --- | --- |
| Astro、Tailwind Vite 插件、静态生成、Sitemap | 保留版本与构建架构，增加部署前缀与语言链接 |
| BaseLayout、AppShell、Navbar、Footer、ColorSelector | 继续作为页面入口，添加品牌、语言、抽屉与三态主题 |
| PureGrid、SmallHorizontalCard、Search、store.js | 渲染主页分类，提供搜索表单、快捷键及查询订阅 |
| file 与 glob 内容加载、getListings | 读取 JSON 机会与 Markdown 指南、机会正文，统一筛选公开记录 |
| settings.toml、字体、astro-icon | 继续使用 TOML、Fontsource 和本地图标组件，换用 Manrope 和 Lucide |
| 标签和筛选交互 | 扩展成跨字段交集、URL 同步、排序、历史归档和分页 |

新增内容位于 portal/。astro.config.mjs 的 srcDir 指向该目录，正式路由复用上表的 src/ 组件。上游遗留布局与页面不属于正式路由树。正式依赖已移除 Vue 水合和外部数据源加载器。新增工具、数据校验、浏览器验收及部署工作流分别位于 portal/client、scripts、tests、.github/workflows。