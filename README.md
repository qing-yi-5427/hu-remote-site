# 互 · 在 Windows 上远程控制 Mac

[产品网站](https://qing-yi-5427.github.io/hu-remote-site/) · [程序源码与下载](https://github.com/qing-yi-5427/hu-remote)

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

设置 `SITE_URL` 可以对已部署的站点执行同一组检查。测试输出保存在 `qa-output/`。

## 内容和发布

- `src/aurora.frag` 负责光带与粒子，`src/light.jsx` 负责按需渲染。系统选择减少动态效果或设备无法使用 WebGL 时显示本地静态背景。
- `src/tour.jsx` 展示应用界面，`src/sections.jsx` 包含交互示例、指南和问答。窗口大小和传输方向都在浏览器里演示，不会读写访客的文件和剪贴板。
- 更新截图时同步修改 `package.json`、锁文件、`public/screenshots/<版本号>/` 和 `public/credits.txt`，核对版本说明和分享图片。仅使用隔离的空白配置和模拟桌面。历史实测的版本与日期独立于截图版本。
- 将站点源码提交至本仓库的 `main` 分支。GitHub Pages 从 `gh-pages` 分支根目录发布 `dist/` 的内容，包括 `.nojekyll`。

[素材与许可](public/credits.txt)
