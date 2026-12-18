# AGENT.md

给后续 AI Agent / 协作者的说明。页面是**纯静态单页应用**，无构建、无依赖安装；`server.js` 使用 Node.js 标准库提供本地 HTTPS 与参数化 SVG 接口。

## 项目结构

| 文件 | 作用 |
| --- | --- |
| `index.html` | 页面结构：MDUI 2 UI + 外链 `static/` 下的 CSS / JS |
| `server.js` | Node.js HTTPS 纯静态服务器，含离线自检 |
| `static/css/*.css` | 样式，按功能分文件（见下） |
| `static/js/*.js` | 脚本，按功能分文件（见下） |

**样式**（`static/css/`）：`base.css` 布局与通用工具类、`preview.css` 预览区棋盘格、`items.css` 搜索 chips、当前图标与原版预设列表、`fonts.css` 字体名与字体弹窗网格、`export.css` 导出按钮、`skill.css` 技能弹窗与 Markdown 正文。

**脚本**（`static/js/`）：`config.js` 常量与全局状态、`render.js` Canvas 渲染管线、`i18n/` 多语言（`i18n.js` 与各语言 JSON 词典、`simplified.js` 简繁转换）、`items.js` 物品/生物数据、搜索与分批懒加载、`icon.js` 图标加载与自定义图片、`presets.js` 原版成就预设、`fonts.js` 字体数据与弹窗、`main.js` 全局绑定与初始化、`skill.js` 技能弹窗（读取 Markdown、切换技能内容与让 AI 安装的提示词、复制）、`agent-api.js` 供 AI / 自动化一次调用渲染的 `window.mcAchievement` 接口。

**原版成就预设**：`static/data/advancements.json` 由 mcmeta 的 `26.2-data` 生成，含 126 个原版进度的图标、边框类型、标题/描述翻译键与树形顺序；界面用折叠面板按故事、下界、末地、冒险、农牧分组展示，默认收起。点击后填入图标，普通进度用默认标题「获得成就！」，目标与挑战进度改用原版 `advancements.toast.goal` / `advancements.toast.challenge` 文案，挑战标题同时变为淡紫色（`#ff55ff`）；原版进度的标题写入正文，描述不显示。文案直接读取当前语言的 Minecraft 原版语言文件（`langData`），因此随界面语言自动切换；缺键时回退为进度名。

**多语言**与壁纸生成器（`mc-skin-wallpapers-creator`）保持一致：12 种语言（简体中文、梗体中文、繁體中文、粵語、文言、简体文言、日本語、한국어、English (US)、Русский、Bahasa Indonesia），词典为 `static/js/i18n/<code>.json` 扁平键值，界面文案通过 `data-i18n` / `data-i18n-label` 等属性绑定，`t()` 负责 `{name}` 插值与回退。URL 参数 `lang` 优先级最高，支持内部代码（`?lang=en_us`）与常见 BCP 47 标签（`?lang=en`、`?lang=zh-TW`）；参数值无法识别时回退到最近选择的语言（Cookie），没有则用系统语言。页面首次进入时会把自动识别（Cookie 或浏览器语言）的结果写回该参数，手动切换语言后也会同步更新。简体文言由 `lzh.json` 逐字转换生成；物品与生物名取自 Minecraft 原版语言文件。界面像素字体在 `fonts.css` 中按 `html[data-font-lang]` 切换区域字形。

**纯静态**：页面只提供 Canvas 预览与 PNG 导出，不再有在线链接生成，也不再需要服务端动态接口；`server.js` 仅用于本地 HTTPS 预览与静态文件校验。脚本加载顺序必须保持 `config → render → i18n/simplified → i18n/i18n → items → icon → presets → fonts → main → skill → agent-api`。

**自动化接口**：`agent-api.js` 暴露 `window.mcAchievement`，提供 `ready`、`getCapabilities()` 与 `render(options)`。`render` 接受 `presetId`、`iconId` / `iconUrl` / `iconDataUrl`、`title`、`body`、`titleColor`、`bodyColor`、`bold`、`scale`、`fontId` / `fontUrl`、`download`，内部按「预设 → 图标 → 文字 → 字体 → 导出」顺序处理并等待资源就绪，返回 `{ width, height, filename, downloadUrl, warnings }`。改接口时要同步更新技能与 `npm run skill:docs` 生成的清单。

## 运行

```powershell
node server.js
node --check server.js
node server.js --self-test
```

本地 HTTPS 使用 mkcert 证书 `D:\mkcert\localhost.pem` / `D:\mkcert\localhost-key.pem`，监听 `https://localhost:58585/`；HTTP `http://localhost:58584/` 按请求主机名 302 跳转 HTTPS（HTTPS 不可用时保留 HTTP）。开发时请走该 HTTPS 地址；直接双击 `index.html` 可能受到浏览器 `file://` 限制。

纹理资源已离线保存到 `static/data/items.json`、`static/images/items/` 和 `static/images/mobs/`，贴图文件名映射同时生成 `static/js/item-cdn-map.js` 供页面直接加载。重新抓取并校验全部资源：`node scripts/download-textures.js`；报告写入 `static/data/texture-download-report.json`，脚本会复用合法 PNG、对临时网络错误重试，并在有失败或精灵表无法覆盖请求生物时返回非零状态。

## AI 技能

`.trae/skills/mc-achievement/SKILL.md` 是给 AI 生成成就图用的项目技能，数据不写死在技能里，而是读取 `static/data/skill/` 下的 `guide.md`（能力与自定义方式）、`presets.md`（原版预设）、`items.md`（物品与生物）。这三份清单由 `scripts/generate-skill-docs.js`（`npm run skill:docs`）从 `advancements.json`、`items.json`、`items.js`、`fonts.js`、`index.html` 生成，中文名优先取 Minecraft 官方语言文件、失败时回退页面内置名称。同一脚本会把技能原文复制成 `static/data/skill/SKILL.md`，页面底部的「AI生成成就 Skill」弹窗直接读取这份 Markdown 展示与复制。改动物品、预设、字体或文案后重新生成，并把 `static/data/skill/*.md` 随部署一起上传，线上技能与弹窗才能读到新内容。

## SEO

`index.html` 提供无域名依赖的标题、描述、OpenGraph、Twitter summary 和 WebApplication JSON-LD；`static/js/i18n/i18n.js` 会在切换 12 种语言时同步更新这些字段、`og:locale`、JSON-LD 的 `inLanguage` 与可见简介。正式页面地址为 `https://www.mcneko.com/tools/achievement/`，canonical、OpenGraph 的 og:url 和 JSON-LD 的 url 使用此地址，切换语言后保持一致。站点 sitemap 应在主站维护；所有语言共用一个页面，未设置独立 hreflang 地址。使用 `node scripts/check-seo.js` 做静态 SEO 自检；它不代表搜索排名保证。

部署：Windows 本地默认使用 `D:\\mkcert\\localhost.pem` 和 `D:\\mkcert\\localhost-key.pem` 提供 HTTPS；Linux 默认使用 HTTP，适合由 Nginx 等反向代理提供 HTTPS。可用 `MCGEN_CERT` / `MCGEN_KEY` 配置 TLS 证书，`PORT` / `HOST` 配置监听端口与地址。

其余渲染规格、服务端参数、安全约束、字体来源、多语言和 MDUI 约定见现有实现及 `server.js` 自检。
