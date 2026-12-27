# Minecraft 成就圖片生成器

[English](../README.md) | [简体中文](README_ZH_HANS.md) | [梗体中文](README_ZH_MEME.md) | [繁體中文](README_ZH_HANT.md) | **粵語** | [日本語](README_JA.md) | [한국어](README_KO.md) | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | [Deutsch](README_DE.md)

**線上使用**：<https://www.mcneko.com/tools/achievement/>

純前端《Minecraft》成就圖片生成器：喺瀏覽器入面搵物品同生物、整成就彈窗、調顏色同字體，再匯出透明背景嘅成就圖片，可以直接疊喺遊戲截圖上面，唔使裝任何程式，亦都唔會上傳任何內容。

## 功能

- **1685 種物品同 82 種生物** — 可以按 ID、英文名或者中文名搵內置物品同生物圖示，物品同生物圖片走 jsDelivr（`cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/`），`static/images/` 嘅本地檔案做後備。
- **原版成就預設** — 內置 127 個原版進度，按故事、下界、末地、冒險、農牧分組，撳一下自動填圖示、標題同描述；挑戰進度標題會自動變淡紫色（`#ff55ff`）。
- **自訂圖示** — 上載自己嘅圖，保留原本解析度唔重新編碼，按圖示位等比縮放。
- **文字編輯** — 成就標題（最多 40 字元）同正文（最多 120 字元）都可以自訂顏色；正文自動換行，畫布高度跟住行數自動變高。
- **字體夠多** — 內置 13 種字體，仲可以填外鏈字體網址或者揀裝置上嘅字體檔案，加粗都可以開關。
- **匯出圖片** — 支援 1x（320 像素闊）、2x（640 像素闊）、3x（960 像素闊）、4x（1280 像素闊）、5x（1600 像素闊）、6x（1920 像素闊）透明 PNG，高度跟住正文行數變化。
- **12 種介面語言** — 簡體中文、梗體中文、繁體中文、粵語、文言、日本語、한국어、English、Русский、Bahasa Indonesia、Deutsch 等等，支援 `?lang=` 參數切換同按瀏覽器語言自動辨識。
- **對 AI 友善** — 內置 AI 技能文件同 `window.mcAchievement` 自動化介面，呼叫一次就搞得掂成就圖片。

## 使用方法

1. 用瀏覽器打開頁面（建議用 https 或者 localhost）。
2. 搵個物品或者生物，又或者上載自訂圖示。
3. 想快手啲就撳原版成就預設，自動填好圖示、標題同描述。
4. 改標題同正文，揀顏色同字體，想加粗就開。
5. 揀匯出大細（1x～6x），匯出成就圖片。

## 本地開發

```powershell
node server.js              # 啟動 https://localhost:58585 同 http://localhost:58584（HTTP 按主機名跳轉 HTTPS）
node --check server.js      # 語法檢查
node server.js --self-test  # 行內置離線自檢
```

本地 HTTPS 用 mkcert 證書 `D:\mkcert\localhost.pem` 同 `D:\mkcert\localhost-key.pem`；冇證書嘅話伺服器會自動退化做只有 HTTP。其他腳本：

```powershell
node scripts/download-textures.js   # 重新抓物品清單、CDN 映射、物品 PNG 同生物臉圖
node scripts/check-seo.js           # 靜態 SEO 自檢
node scripts/generate-skill-docs.js # 重新生成 AI 技能文件
```

## 技術棧

- [MDUI 2](https://www.mdui.org/) — Material Design 3 介面組件
- Canvas 2D 渲染管線 — 純前端實作，所有渲染都喺瀏覽器入面完成
- 原生 HTML + CSS + JavaScript，唔使構建、冇運行時依賴；`server.js` 只用 Node.js 標準庫
- 物品資料喺 `static/data/`，貼圖喺 `static/images/`；物品同生物圖片走 jsDelivr（`cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/`），本地檔案做後備

## 相關連結

- 本倉庫：<https://github.com/MCNeko-Forum/mc-achievement-generator>
