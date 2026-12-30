# ЖОЛСЕРІК · JOLSERIK V1.0.2

**QAZAQ SKY · 哈萨克天蓝**

哈萨克斯坦外籍大学生信息指南。基于 Minted Directory Astro 二次开发的独立学生项目，提供哈萨克语、中文、俄语、英语四种静态版本。

## 本地启动

环境使用 Node.js 22 或 24、pnpm 10.27.0。在项目根目录运行以下命令。

```sh
pnpm install
pnpm dev
```

打开开发服务器输出的地址。根入口按浏览器语言或已保存的选择跳转。直接进入 /zh/ 可打开中文首页。所有浏览器工具在本机运行。

```sh
pnpm run validate
pnpm run check
pnpm run test
pnpm build
pnpm preview
```

build 在构建前校验内容，将站点写入 dist/。请通过 HTTP 服务预览，以便浏览器加载模块、搜索索引和样式。部署时上传 dist 目录的内容。

## 页面与功能

- 首页收录六类入口、机会与近期截止提醒、学生手册、工具及纠错入口。
- 奖学金、交换与岗位共用筛选、排序、分页、历史记录和详情布局。申请状态按亚洲阿拉木图时区动态计算。历史记录可在筛选栏中打开。
- 数字手册含章节目录、阅读进度、更新时间、来源和相关条目。
- 租房计算器拆分首期与月度、人均与整体成本。新生清单含五阶段 15 项任务。常用语手册含 8 个场景、80 条四语对照。
- 跨语搜索支持快捷键、方向键、分类结果和本机历史。收藏使用稳定 ID，支持跨语言访问、JSON 导入导出及去重。
- 真实投稿渠道配置于 portal/data/site.json。空值会显示暂未开放。

## 主要文件

| 位置 | 用途 |
| --- | --- |
| astro.config.mjs、package.json、pnpm-lock.yaml | 静态输出、部署路径、依赖与命令 |
| src/layouts/BaseLayout.astro、src/components/app/ | 公共页面、导航、主题和页脚 |
| src/components/directory/、src/store.js、src/lib/getListings.ts | 复用的目录卡片、查询状态与公开机会加载 |
| src/config/settings.toml、src/styles/global.css、public/assets/ | 品牌、主题、响应式样式及本地图片 |
| portal/pages/、portal/components/ | 四语路由、首页、目录、手册、工具及详情 |
| portal/data/、portal/i18n/、portal/content.config.ts | JSON、Markdown、翻译、内容集合 |
| portal/client/、portal/lib/ | 浏览器交互、状态计算、校验模型、索引与存储 |
| scripts/、tests/ | 构建前校验、Chrome 验收及自动化测试 |
| .github/workflows/deploy.yml | main 分支与手动触发的 Pages 工作流 |

## 交付文档

- [模板复用审计](TEMPLATE-AUDIT.md)
- [内容维护、来源与待补清单](docs/CONTENT-GUIDE.md)
- [部署与浏览器验收](docs/DEPLOYMENT.md)
- [测试报告](docs/TEST-REPORT.md)
- [原始 MIT 许可证](LICENSE)

项目源码保留上游 Git 历史。[线上访问](https://xpac1314-gojo.github.io/jolserik/)。更新 main 分支时由 GitHub Actions 部署。正式域名和投稿地址由项目维护者确认。
[主题更新报告](THEME-UPDATE-REPORT.md) · [版本记录](CHANGELOG.md)
