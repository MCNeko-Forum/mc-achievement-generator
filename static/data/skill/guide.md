# Minecraft成就图片生成器 · 工具说明与能力清单

> 本文件由 `scripts/generate-skill-docs.js` 根据页面代码与数据自动生成；部署时随 `static/data/skill/` 一起上传。
> 技能只需在线读取本文件，工具改版后重新生成即可，不必修改技能本身。
> 数据：物品 Minecraft 26.4（1685 个）、生物 82 个；原版进度 Minecraft 26.4（127 个）。

## 工具是什么

纯静态 Canvas 页面，用来制作 Minecraft 成就弹窗（advancement toast）图片，输出透明背景 PNG。

- 线上地址：<https://www.mcneko.com/tools/achievement/>
- 本地预览：`node server.js` → <https://localhost:58585/>
- 源码目录：`d:\repos\mc-achievement-generator`
- 无后端接口、无构建步骤；所有渲染在浏览器内完成

## 能力清单

| 能力 | 说明 |
| --- | --- |
| 内置图标 | 1685 个物品、82 个生物，可直接搜索 ID、英文名、中文名 |
| 自定义图标 | 上传图片文件，保留原分辨率、不重编码，按图标槽等比缩放 |
| 原版成就预设 | 127 个原版进度，一键填入图标、标题与正文；挑战进度标题为淡紫色 `#ff55ff` |
| 标题 | 最多 40 字符，颜色可自定义 |
| 正文 | 最多 120 字符，自动换行，画布高度随行数增长 |
| 字体 | 20 种内置字体；可填外链字体文件地址，或上传本地字体文件 |
| 加粗 | 开关 |
| 导出 | 1x（320 宽）/ 2x（640 宽）/ 3x（960 宽）/ 4x（1280 宽）/ 5x（1600 宽）/ 6x（1920 宽）透明 PNG，高度随正文行数变化 |
| 界面语言 | 12 种，URL 参数 `?lang=` 切换 |

## 清单文件

| 清单 | 线上地址 | 仓库内位置 |
| --- | --- | --- |
| 工具说明与能力 | <https://www.mcneko.com/tools/achievement/static/data/skill/guide.md> | `static/data/skill/guide.md` |
| 原版成就预设 | <https://www.mcneko.com/tools/achievement/static/data/skill/presets.md> | `static/data/skill/presets.md` |
| 物品与生物 | <https://www.mcneko.com/tools/achievement/static/data/skill/items.md> | `static/data/skill/items.md` |

## AI 渲染接口

页面向自动化暴露 `window.mcAchievement`，一次调用完成渲染、等待资源并返回 PNG：

| 成员 | 作用 |
| --- | --- |
| `mcAchievement.ready` | Promise，语言、物品与预设加载完成（有超时兜底） |
| `mcAchievement.getCapabilities()` | 返回版本、限制、默认值、字体、语言、全部预设与数量统计 |
| `mcAchievement.render(options)` | 应用预设/图标/文字/颜色/字体并导出，返回 `{ width, height, filename, downloadUrl, warnings }` |

`render` 参数：`version`（固定 1）、`presetId`、`iconId`、`iconUrl`、`iconDataUrl`、`iconLabel`、`title`、`body`、`titleColor`、`bodyColor`、`bold`、`scale`（1/2/3/4/5/6）、`fontId`、`fontUrl`、`download`（传 `false` 只返回 `downloadUrl`）。默认会触发 PNG 下载。

## 页面全局接口（浏览器控制台 / 排查问题）

页面脚本不是 ES Module，下列顶层声明都可以在页面上下文直接访问：

| 名称 | 作用 |
| --- | --- |
| `state` | 当前状态：`icon`、`iconSrc`、`iconLabel`、`iconId`、`title`、`titleColor`、`body`、`bodyColor`、`bold`、`family`、`fallback` |
| `render()` | 重绘预览；改完 `state` 后调用 |
| `loadIcon(src, label, fallback, itemId)` | 加载图标；`src` 可为贴图 URL、dataURL 或 blob URL |
| `iconURL(id)` / `iconFallback(id)` | 内置物品贴图地址 / 本地回退地址 |
| `ITEMS` / `MOB_HEADS` / `MOB_ICONS` | 物品与生物数据；生物 ID 形如 `mob:creeper` |
| `PRESETS` / `applyPreset(entry)` | 原版预设数据与填入函数 |
| `textLayout()` | 计算换行与画布高度（GUI 单位） |
| `drawFrame` / `drawIcon` / `drawText` | 按导出倍率绘制到指定 canvas 上下文 |
| `U` / `V` / `S` | 画布宽 160、默认高 32、缩放系数 2 |
| `applyFont(url)` | 应用字体文件地址；成功 `true`、失败 `false`、加载途中被更新的字体切换取代时返回 `null`（不会覆盖当前字体） |
| `FONTS` | 内置字体地址表 |
| `searchEl` / `doSearch()` | 搜索框元素与搜索函数 |

## 可自定义项与自定义方式

| 项目 | 默认 | 可选 / 自定义方式 | AI 操作 |
| --- | --- | --- | --- |
| 图标 | 苹果 | 1685 个物品 + 82 个生物；也可自定义图片（PNG/JPG/WEBP/GIF 等浏览器可解码格式，原分辨率居中缩放） | `render({ iconId: 'diamond_sword' })`；自定义图片用 `iconUrl` 或 `iconDataUrl`（本地文件转 data URL） |
| 原版预设 | 无 | 127 个原版进度 | `render({ presetId: 'story/mine_stone' })` |
| 标题 | 获得成就！ | 最多 40 字符 | `render({ title: '...' })` |
| 标题颜色 | `#ffff00`（游戏内金黄） | 任意 `#RRGGBB` | `render({ titleColor: '#ff55ff' })` |
| 正文 | 成就文本 | 最多 120 字符，支持换行 | `render({ body: '...' })` |
| 正文颜色 | `#ffffff` | 任意 `#RRGGBB` | `render({ bodyColor: '#ffffff' })` |
| 字体 | Minecraft（原版） | 20 种内置；外链字体文件（woff2/woff/otf/ttf/ttc 直链，需允许跨域）；本地字体文件 | 内置：`render({ fontId: 'unifont' })`；自定义：`render({ fontUrl: '...' })`，本地字体转 data URL |
| 加粗 | 关闭 | 开 / 关 | `render({ bold: true })` |
| 导出尺寸 | 2x | 1x（320 × 动态高）/ 2x（640 × 动态高）/ 3x（960 × 动态高）/ 4x（1280 × 动态高）/ 5x（1600 × 动态高）/ 6x（1920 × 动态高） | `render({ scale: 1 })`～`6` |
| 界面语言 | 简体中文 | 12 种 | 地址加 `?lang=<代码>` |

### 内置字体

| 字体 key | 名称 |
| --- | --- |
| `unifont` | Unifont（像素字体） |
| `minecraft` | 我的世界（原版字体） |
| `sans` | 思源黑体 SC |
| `serif` | 思源宋体 |
| `fusion` | 缝合像素字体 12px |
| `smiley` | 得意黑 |
| `kuaile` | 站酷快乐体 |
| `childfun` | 游趣体 |
| `cef` | 快去写作业 CJK |
| `maoken` | 猫啃什锦黑 |
| `wenkai` | 霞鹜文楷 TC |
| `nyan` | 喵块体 |
| `yuruka` | Yuruka Std |
| `monocraft` | Monocraft |
| `jigmo` | Jigmo |
| `zihun` | 字魂焦绿猫体 |
| `delagothic` | Dela Gothic One |
| `unbounded` | 无界黑 |
| `mantou` | Mantou Sans |
| `douyin` | 抖音美好体 |

### 界面语言

| 参数值 | 语言 |
| --- | --- |
| `zh_hans` | 简体中文 |
| `zh_meme` | 梗体中文 |
| `zh_hant` | 繁體中文 |
| `yue` | 粵語 |
| `lzh` | 文言 |
| `lzh_hans` | 简体文言 |
| `ja` | 日本語 |
| `ko` | 한국어 |
| `en_us` | English (US) |
| `ru` | Русский |
| `id` | Bahasa Indonesia |
| `de` | Deutsch |

## 自动化片段

### 就绪

```js
await window.mcAchievement.ready
```

### 一次生成（推荐）

```js
const result = await window.mcAchievement.render({
  version: 1,
  presetId: 'story/mine_stone',
  title: '获得成就！',
  body: '石器时代',
  titleColor: '#ffff00',
  bodyColor: '#ffffff',
  bold: false,
  scale: 2
})
// result: { width, height, filename, downloadUrl, warnings }
```

默认会触发 PNG 下载；浏览器工具接不到下载事件时，用 `result.downloadUrl`（data URL）取图。传 `download: false` 可以只返回 data URL。

### 自定义图片与字体

```js
await window.mcAchievement.render({
  version: 1,
  iconDataUrl: 'data:image/png;base64,...', // 用户本地图片转 data URL
  iconLabel: '我的图标.png',
  title: '自定义图标',
  body: '也可以换成自定义字体',
  fontUrl: 'https://example.com/font.woff2' // 或字体文件的 data URL
})
```

### 能力查询

```js
const caps = await window.mcAchievement.getCapabilities()
// caps.limits / caps.defaults / caps.fonts / caps.languages / caps.presets / caps.counts
```

### 底层接口（排查问题用）

优先使用 `mcAchievement.render`。需要逐项调试时，页面还暴露 `state`、`render()`、`loadIcon()`、`iconURL()`、`applyPreset()`、`applyFont()`、`textLayout()` 等，可手动改 `state` 后调用 `render()`。

## 注意事项

- 物品与生物图片走 jsDelivr（`cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/`），本地 `static/images/` 同路径文件作兜底；Minecraft 语言文件取自 `cdn.jsdmirror.com`；断网时内置图标可能加载失败，可改用 `iconDataUrl`。
- 标题/正文超限时 `mcAchievement.render` 会截断并写入 `warnings`。
- 自定义字体必须是字体文件本身，不是 CSS 地址；加载失败会报错，改用 `fontId`。
- 页面只做本地渲染与下载，不上传图片与文字。
- 内置贴图来自 CDN；画布被跨域污染时 `render` 会抛出错误，可改用 `iconDataUrl`。
