# 我的世界成就图生成器

[English](../README.md) | [简体中文](README_ZH_HANS.md) | **梗体中文** | [繁體中文](README_ZH_HANT.md) | [粵語](README_YUE.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | [Deutsch](README_DE.md)

**在线使用**：<https://www.mcneko.com/tools/achievement/>

纯前端整活工具：在浏览器里搜物品和生物、拼成就弹窗、调颜色和字体，一键导出透明背景成就图片，直接糊到游戏截图上，啥都不用装，也不会上传半点东西。

## 功能特性

- **1685 种物品 + 82 种生物** — 按 ID、英文名或中文名搜内置物品和生物图标，物品和生物图片走 jsDelivr（`cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/`），`static/images/` 的本地文件兜底。
- **原版成就预设** — 内置 127 个原版进度，按故事、下界、末地、冒险、农牧分好组，点一下自动填图标、标题和描述；挑战进度标题自动变淡紫色（`#ff55ff`）。
- **自定义图标** — 传自己的图，保留原分辨率不重新编码，按图标槽等比缩放。
- **文字随便改** — 成就标题（最多 40 字符）和正文（最多 120 字符）颜色随便调，正文自动换行，画布高度跟着行数长。
- **字体管够** — 内置 13 种字体，还能填外链字体地址或者传本地字体文件，加粗也能开。
- **导出图片** — 1x（320 像素宽）/ 2x（640 像素宽）/ 3x（960 像素宽）/ 4x（1280 像素宽）/ 5x（1600 像素宽）/ 6x（1920 像素宽）透明 PNG 任选，高度随正文行数变化。
- **12 种界面语言** — 简体中文、梗体中文、繁體中文、粵語、文言、日本語、한국어、English、Русский、Bahasa Indonesia、Deutsch 等等，支持 `?lang=` 参数和按浏览器语言自动识别。
- **对 AI 友好** — 自带 AI 技能文档和 `window.mcAchievement` 自动化接口，调一次就能出成就图片。

## 使用方法

1. 用浏览器打开页面（建议 https 或者 localhost）。
2. 搜个物品或者生物，也可以传自定义图标。
3. 想省事就点原版成就预设，自动帮你填图标、标题和描述。
4. 改标题正文，挑颜色和字体，想加粗就开加粗。
5. 选导出尺寸（1x～6x），导出成就图片。

## 本地开发

```powershell
node server.js              # 启动 https://localhost:58585 和 http://localhost:58584（HTTP 按主机名跳转 HTTPS）
node --check server.js      # 语法检查
node server.js --self-test  # 跑一下内置离线自检
```

本地 HTTPS 用 mkcert 证书 `D:\mkcert\localhost.pem` 和 `D:\mkcert\localhost-key.pem`；证书不存在的话服务器会自动退化成只有 HTTP。其他脚本：

```powershell
node scripts/download-textures.js   # 重新抓取物品清单、CDN 映射、物品 PNG 和生物脸图
node scripts/check-seo.js           # 静态 SEO 自检
node scripts/generate-skill-docs.js # 重新生成 AI 技能文档
```

## 技术栈

- [MDUI 2](https://www.mdui.org/) — Material Design 3 界面组件
- Canvas 2D 渲染管线 — 纯前端实现，渲染全在浏览器里搞定
- 原生 HTML + CSS + JavaScript，不用构建、没有运行时依赖；`server.js` 只用 Node.js 标准库
- 物品数据在 `static/data/`，贴图在 `static/images/`；物品与生物图片走 jsDelivr（`cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/`），本地文件兜底

## 相关链接

- 本仓库：<https://github.com/MCNeko-Forum/mc-achievement-generator>
