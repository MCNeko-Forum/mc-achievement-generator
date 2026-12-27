# 當個創世神成就圖片生成器

[English](../README.md) | [简体中文](README_ZH_HANS.md) | [梗体中文](README_ZH_MEME.md) | **繁體中文** | [粵語](README_YUE.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | [Deutsch](README_DE.md)

**線上使用**：<https://www.mcneko.com/tools/achievement/>

純前端《當個創世神》成就圖片生成器：在瀏覽器裡搜尋物品與生物、製作成就彈窗、調整顏色與字體，並匯出透明背景的成就圖片，可直接疊加到遊戲截圖上，無需安裝任何程式，也不會上傳任何內容。

## 功能特色

- **1685 種物品與 82 種生物** — 支援依 ID、英文名稱或中文名稱搜尋內建物品與生物圖示，物品與生物圖片走 jsDelivr（`cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/`），`static/images/` 的本地檔案作備援。
- **原版成就預設** — 內建 127 個原版進度，依故事、地獄、終界、冒險、農牧分組，點擊即可自動填入圖示、標題與描述；挑戰進度標題會自動變為淡紫色（`#ff55ff`）。
- **自訂圖示** — 上傳自己的圖片，保留原解析度不重新編碼，並依圖示槽等比例縮放。
- **文字編輯** — 成就標題（最多 40 字元）與正文（最多 120 字元）皆可自訂顏色；正文自動換行，畫布高度隨行數自動增加。
- **豐富字體** — 內建 13 種字體，也支援填寫外鏈字體網址或選擇裝置上的字體檔案，並可切換粗體。
- **匯出圖片** — 支援 1x（320 像素寬）、2x（640 像素寬）、3x（960 像素寬）、4x（1280 像素寬）、5x（1600 像素寬）、6x（1920 像素寬）透明 PNG，高度隨正文行數變化。
- **12 種介面語言** — 簡體中文、梗體中文、繁體中文、粵語、文言、日本語、한국어、English、Русский、Bahasa Indonesia、Deutsch 等，支援 `?lang=` 參數切換與依瀏覽器語言自動辨識。
- **AI 友善** — 內建 AI 技能文件與 `window.mcAchievement` 自動化介面，一次呼叫即可渲染成就圖片。

## 使用方法

1. 用瀏覽器開啟頁面（建議使用 https 或 localhost 環境）。
2. 搜尋物品或生物，也可以上傳自訂圖示。
3. 可依需求點擊原版成就預設，自動填入圖示、標題與描述。
4. 編輯標題與正文，選擇顏色與字體，需要時開啟粗體。
5. 選擇匯出尺寸（1x～6x），匯出成就圖片。

## 本地開發

```powershell
node server.js              # 啟動 https://localhost:58585 與 http://localhost:58584（HTTP 按主機名稱跳轉 HTTPS）
node --check server.js      # 語法檢查
node server.js --self-test  # 執行內建離線自檢
```

本地 HTTPS 使用 mkcert 憑證 `D:\mkcert\localhost.pem` 與 `D:\mkcert\localhost-key.pem`；若憑證不存在，伺服器會自動退化為僅 HTTP。其他腳本：

```powershell
node scripts/download-textures.js   # 重新抓取物品清單、CDN 映射、物品 PNG 與生物臉圖
node scripts/check-seo.js           # 靜態 SEO 自檢
node scripts/generate-skill-docs.js # 重新產生 AI 技能文件
```

## 技術棧

- [MDUI 2](https://www.mdui.org/) — Material Design 3 介面元件
- Canvas 2D 渲染管線 — 純前端實作，所有渲染都在瀏覽器內完成
- 原生 HTML + CSS + JavaScript，無建置步驟、無執行階段相依；`server.js` 僅使用 Node.js 標準函式庫
- 物品資料在 `static/data/`，貼圖在 `static/images/`；物品與生物圖片走 jsDelivr（`cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/`），本地檔案作備援

## 相關連結

- 本儲存庫：<https://github.com/MCNeko-Forum/mc-achievement-generator>
