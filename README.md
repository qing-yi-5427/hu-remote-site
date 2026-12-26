# 互 · 在 Windows 上远程控制 Mac

[产品网站](https://huremote.qyvega.top/) · [使用指南](https://huremote.qyvega.top/guides/) · [English](https://huremote.qyvega.top/en/) · [程序源码与下载](https://github.com/qing-yi-5427/hu-remote)

## 本地预览和测试

在站点目录使用 Node.js 24。

```powershell
npm ci
npm run dev
```

运行 `npm run build` 后可以直接打开 `dist/index.html`，也可以运行 `npm run preview`。请保留旁边的图片和许可文件。页面预渲染了正文、指南、截图链接和下载入口。默认直接下载应用仓库最新 Release 的 Windows x64 单文件版。

`npm test` 使用本机 Edge 打开构建产物，检查离线页面、无脚本浏览、导览播放、键盘、触摸、截图缩放、窗口演示和窄屏布局。可选的多浏览器检查如下。

```powershell
npx playwright install firefox webkit
$env:SITE_BROWSERS = 'edge,firefox,webkit'
npm test
```

设置 `SITE_URL` 可以对已部署的站点执行同一组检查。测试输出保存在 `qa-output/`。中文首页也可离线查看。浏览教程、切换语言请使用 `npm run preview` 对应的本地网址。

## 搜索与多语言

- 中文首页在根目录，英文版在 `en/`。两者共用交互组件，由 Vite 分别构建并预渲染。更新文案时请同时维护两种语言。
- 在 `scripts/articles.mjs` 编辑双语教程。构建会生成索引页、各篇教程、双向语言链接、页面描述、结构化数据和 `sitemap.xml`。切换域名时要确保两种语言的页面和资源都已就绪。
- 默认正式域名为 `huremote.qyvega.top`。如在原 GitHub Pages 子路径发布，在构建和测试前设置 `$env:HU_SITE='https://qing-yi-5427.github.io/hu-remote-site/'`。子路径构建不会写入 CNAME 或主机根目录的 robots.txt。
- 保留 `public/` 下的 Google 和 IndexNow 公开所有权验证文件。正式发布后如需通知 IndexNow，运行 `npm run indexnow`。脚本先核对公网验证文件、网站地图和各页规范网址。收到回执不代表网页已经收录。

## 内容和发布

- `src/releases.js` 统一维护中英文首页、指南和结构化数据的发布链接。「查看更新」指向 GitHub 的 `releases/latest`，下载入口指向 `releases/latest/download/hu-remote.exe`。应用新版本发布为 Latest 并保留同名文件即可，网站无需重新构建。截图版本仅用于素材路径和来源说明。
- `src/aurora.frag` 负责光带与粒子，`src/light.jsx` 负责按需渲染。系统选择减少动态效果或设备无法使用 WebGL 时显示本地静态背景。
- `src/tour.jsx` 展示应用界面，`src/sections.jsx` 包含交互示例、指南和问答。窗口大小和传输方向都在浏览器里演示，不会读写访客的文件和剪贴板。
- 更新截图时同步修改 `package.json`、锁文件、`public/screenshots/<版本号>/` 和 `public/credits.txt`，核对版本说明和分享图片。仅使用隔离的空白配置和模拟桌面。历史实测的版本与日期独立于截图版本。
- 将站点源码提交至本仓库的 `main` 分支。GitHub Pages 从 `gh-pages` 分支根目录发布 `dist/` 的内容，包括 `.nojekyll` 和 `CNAME`。Cloudflare 中的 `huremote` 记录以仅 DNS 模式指向 `qing-yi-5427.github.io`。请保留 GitHub 项目名和分支，旧页面依赖 GitHub Pages 的重定向。

[素材与许可](public/credits.txt)
