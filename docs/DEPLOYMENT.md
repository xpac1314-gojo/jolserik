# 部署 ЖОЛСЕРІК

正式构建使用 Astro 静态输出。当前检出保留上游历史，发布仓库为 [xpac1314-gojo/jolserik](https://github.com/xpac1314-gojo/jolserik)。

## GitHub Pages

1. 在目标仓库 Settings → Pages → Build and deployment 中选择 GitHub Actions。
2. 确认发布后，将源码和锁文件提交到目标仓库的 main 分支，或在 Actions 中手动运行 Deploy JOLSERIK to Pages。
3. 工作流读取 Pages 的 origin 与 base_path，安装锁定依赖，执行内容校验、类型检查、单元测试和构建，上传 dist，通过官方 Action 部署。
4. 使用自定义域名时，在 Pages 设置中配置域名与 DNS，再运行工作流。

## 本机模拟仓库子路径

在 PowerShell 中运行以下命令，SITE_URL 填源站，BASE_PATH 单独指定仓库路径。

```powershell
$env:SITE_URL = 'https://your-account.github.io'
$env:BASE_PATH = '/your-repository'
pnpm build
pnpm preview
```

预览地址使用终端列出的端口并加上 /your-repository/。自定义域名请将 SITE_URL 改为自己的 HTTPS 域名，将 BASE_PATH 设为 /。本地默认使用 http://localhost:4321 生成元数据，正式发布时由工作流覆盖。

## 浏览器验收

构建后执行 `node scripts/browser.mjs`。Windows 默认使用已安装的 Chrome，其他系统通过 CHROME_PATH 指定 Chromium 可执行文件。子路径验收需沿用构建时的 BASE_PATH。设置 LIGHTHOUSE=1 可额外测量哈萨克语首页。脚本启动临时回环 HTTP 服务并在退出时关闭。