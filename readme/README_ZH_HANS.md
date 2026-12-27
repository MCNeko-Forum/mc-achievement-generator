# 我的世界成就图片生成器

[English](../README.md) | **简体中文** | [梗体中文](README_ZH_MEME.md) | [繁體中文](README_ZH_HANT.md) | [粵語](README_YUE.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | [Deutsch](README_DE.md)

**在线使用**：<https://www.mcneko.com/tools/achievement/>

纯前端《我的世界》成就图片生成器：在浏览器里搜索物品与生物、拼出成就弹窗、调整颜色与字体，并导出透明背景的成就图片，可直接叠加到游戏截图上，无需安装任何程序，也不会上传任何内容。

## 功能特性

- **1685 种物品与 82 种生物** — 支持按 ID、英文名或中文名搜索内置物品与生物图标，物品和生物图片走 jsDelivr（`cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/`），`static/images/` 的本地文件作兜底。
- **原版成就预设** — 内置 127 个原版进度，按故事、下界、末地、冒险、农牧分组，点击即可自动填入图标、标题与描述；挑战进度标题会自动变为淡紫色（`#ff55ff`）。
- **自定义图标** — 上传自己的图片，保留原分辨率不重编码，并按图标槽等比缩放。
- **文字编辑** — 成就标题（最多 40 字符）与正文（最多 120 字符）均可自定义颜色；正文自动换行，画布高度随行数自动增长。
- **丰富字体** — 内置 13 种字体，也支持填写外链字体地址或选择设备上的字体文件，并可切换加粗。
- **导出图片** — 支持 1x（320 像素宽）、2x（640 像素宽）、3x（960 像素宽）、4x（1280 像素宽）、5x（1600 像素宽）、6x（1920 像素宽）透明 PNG，高度随正文行数变化。
- **12 种界面语言** — 简体中文、梗体中文、繁體中文、粵語、文言、日本語、한국어、English、Русский、Bahasa Indonesia、Deutsch 等，支持 `?lang=` 参数切换与按浏览器语言自动识别。
- **AI 友好** — 内置 AI 技能文档与 `window.mcAchievement` 自动化接口，一次调用即可渲染成就图片。

## 使用方法

1. 用浏览器打开页面（建议使用 https 或 localhost 环境）。
2. 搜索物品或生物，也可以上传自定义图标。
3. 可按需点击原版成就预设，自动填入图标、标题与描述。
4. 编辑标题与正文，选择颜色与字体，需要时开启加粗。
5. 选择导出尺寸（1x～6x），导出成就图片。

## 本地开发

```powershell
node server.js              # 启动 https://localhost:58585 与 http://localhost:58584（HTTP 按主机名跳转 HTTPS）
node --check server.js      # 语法检查
node server.js --self-test  # 运行内置离线自检
```

本地 HTTPS 使用 mkcert 证书 `D:\mkcert\localhost.pem` 与 `D:\mkcert\localhost-key.pem`；如果证书不存在，服务器会自动退化为仅 HTTP。其他脚本：

```powershell
node scripts/download-textures.js   # 重新抓取物品清单、CDN 映射、物品 PNG 与生物脸图
node scripts/check-seo.js           # 静态 SEO 自检
node scripts/generate-skill-docs.js # 重新生成 AI 技能文档
```

## 技术栈

- [MDUI 2](https://www.mdui.org/) — Material Design 3 界面组件
- Canvas 2D 渲染管线 — 纯前端实现，所有渲染都在浏览器内完成
- 原生 HTML + CSS + JavaScript，无构建步骤、无运行时依赖；`server.js` 仅使用 Node.js 标准库
- 物品数据在 `static/data/`，贴图在 `static/images/`；物品与生物图片走 jsDelivr（`cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/`），本地文件作兜底

## 相关链接

- 本仓库：<https://github.com/MCNeko-Forum/mc-achievement-generator>
