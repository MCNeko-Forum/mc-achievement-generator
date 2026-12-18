'use strict';
/* 生成给 AI 技能读取的 Markdown 清单（部署时随 static/ 一起上传）：
 *   static/data/skill/guide.md    工具说明、能力与自定义方式
 *   static/data/skill/presets.md  原版成就预设清单
 *   static/data/skill/items.md    物品与生物图标清单
 * 用法：node scripts/generate-skill-docs.js
 * 中文名优先取 Minecraft 官方语言文件；网络不可用时回退到页面内置名称。
 */

const fs = require('node:fs/promises');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'static', 'data');
const OUT_DIR = path.join(DATA_DIR, 'skill');
const SITE = 'https://www.mcneko.com/tools/achievement/';
const LANG_BASE = 'https://cdn.jsdmirror.com/gh/InventivetalentDev/minecraft-assets@1.21.11/assets/minecraft/lang/';

const CATEGORY_ZH = {
  building: '建筑方块', coloured: '染色方块', combat: '战斗', food: '食物与饮品',
  functional: '功能方块', ingredients: '材料', misc: '杂项', music: '音乐与唱片',
  natural: '自然方块', plants: '植物与菌类', redstone: '红石', spawn_eggs: '刷怪蛋', tools: '工具与实用物品',
};
const FRAME_ZH = { task: '普通', goal: '目标', challenge: '挑战' };

const read = file => fs.readFile(file, 'utf8');
const readJson = file => read(file).then(JSON.parse);
const code = text => `\`${text}\``;
const cell = value => String(value ?? '').replace(/\|/g, '\\|').replace(/\s*\r?\n\s*/g, ' ').trim();

async function readLang(language) {
  try {
    const response = await fetch(`${LANG_BASE}${language}.json`, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    console.warn(`[skill-docs] 无法获取 ${language} 语言文件，改用页面内置名称：${error.message}`);
    return {};
  }
}

// 从页面脚本里提取物品中文补充名、生物列表和字体表，避免清单与代码脱节
function parseItemZh(source) {
  const block = (source.match(/const ITEM_ZH = \{([\s\S]*?)\n\};/) || [])[1] || '';
  const map = {};
  for (const match of block.matchAll(/([a-z0-9_]+):\s*'([^']+)'/g)) map[match[1]] = match[2];
  return map;
}

function parseMobs(source) {
  const start = source.indexOf('const MOB_HEADS = [');
  const end = source.indexOf('].map(([id, zh])');
  if (start < 0 || end < 0) return [];
  return [...source.slice(start, end).matchAll(/\['([a-z0-9_]+)',\s*'([^']+)'\]/g)]
    .map(([, name, zh]) => ({ id: `mob:${name}`, name, zh }));
}

function parseFonts(source, labels) {
  const list = (source.match(/const FONT_LIST = \[([^\]]+)\]/) || [])[1] || '';
  const keys = (source.match(/const FONT_LABEL_KEYS = \{([\s\S]*?)\n\};/) || [])[1] || '';
  const labelKeys = {};
  for (const match of keys.matchAll(/([a-z]+):\s*'([A-Za-z0-9]+)'/g)) labelKeys[match[1]] = match[2];
  return [...list.matchAll(/'([a-z]+)'/g)]
    .map(([, key]) => key)
    .map(key => ({ key, label: labels[labelKeys[key]] || key }));
}

function parseLanguages(html) {
  const list = [];
  for (const match of html.matchAll(/<mdui-menu-item value="([a-z_]+)"[^>]*>([^<]+)<\/mdui-menu-item>/g)) {
    list.push({ code: match[1], label: match[2].trim() });
  }
  return list;
}

function parseMaxLength(html, id) {
  const match = html.match(new RegExp(`<mdui-text-field id="${id}"[\\s\\S]*?maxlength="(\\d+)"`));
  return match ? Number(match[1]) : '';
}

const titleCase = id => {
  const name = id.split('/').pop().replace(/_/g, ' ');
  return name.charAt(0).toUpperCase() + name.slice(1);
};

function buildPresets({ adv, zh, en }) {
  const presets = Array.isArray(adv.advancements) ? adv.advancements : [];
  const categories = Array.isArray(adv.categories) ? adv.categories : [];
  const langText = (dictionary, key, fallback) => {
    const text = dictionary[key];
    return typeof text === 'string' && text.trim() ? text : fallback;
  };
  const lines = [
    '# 原版成就预设清单',
    '',
    `- 数据版本：Minecraft ${adv.version || '未知'}（\`static/data/advancements.json\`）`,
    `- 共 ${presets.length} 个预设，按 ${categories.length} 个原版进度分组`,
    `- 网页：<${SITE}>`,
    '- 点击预设会填入图标、标题与正文；挑战进度（challenge）的标题自动变成淡紫色 `#ff55ff`',
    '- 自定义方式：预设只是快捷模板，也可以改用 `items.md` 里的任意物品/生物图标或上传自定义图片，并自由修改标题、正文、颜色、字体（见 `guide.md`）',
    '',
  ];
  for (const category of categories) {
    const entries = presets.filter(entry => entry.id.startsWith(`${category}/`));
    if (!entries.length) continue;
    const rootTitle = langText(zh, `advancements.${category}.root.title`, '');
    const heading = rootTitle && rootTitle !== 'Minecraft' ? `${category} · ${rootTitle}` : category;
    lines.push(`## ${heading}（${entries.length} 个）`, '');
    lines.push('| 预设 ID | 图标 ID | 边框 | 中文标题 | 英文标题 |');
    lines.push('| --- | --- | --- | --- | --- |');
    for (const entry of entries) {
      const fallback = titleCase(entry.id);
      const zhTitle = langText(zh, entry.title, fallback);
      const enTitle = langText(en, entry.title, fallback);
      lines.push(`| ${code(entry.id)} | ${code(entry.icon)} | ${FRAME_ZH[entry.frame] || entry.frame || '普通'} | ${cell(zhTitle)} | ${cell(enTitle)} |`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

function buildItems({ items, mobs, itemZh, zh, en }) {
  const zhOf = item => zh[`item.minecraft.${item.id}`] || zh[`block.minecraft.${item.id}`] || itemZh[item.id] || '';
  const enOf = item => en[`item.minecraft.${item.id}`] || en[`block.minecraft.${item.id}`] || item.name;
  const groups = new Map();
  for (const item of items) {
    if (!groups.has(item.category)) groups.set(item.category, []);
    groups.get(item.category).push(item);
  }
  const order = Object.keys(CATEGORY_ZH).filter(key => groups.has(key));
  for (const key of groups.keys()) if (!order.includes(key)) order.push(key);
  const lines = [
    '# 物品与生物图标清单',
    '',
    `- 共 ${items.length} 个物品、${mobs.length} 个生物（来源：\`static/data/items.json\`、\`static/js/items.js\`）`,
    `- 网页：<${SITE}>`,
    '- 用途：把 ID 作为图标；页面搜索框支持 ID、英文名和中文名',
    '- 自定义方式：清单之外还可以上传任意常见图片文件作为图标（原分辨率、不重编码、按 16×16 图标槽等比缩放），文件名会显示为「当前图标」名称',
    '',
    '## 物品',
    '',
  ];
  for (const key of order) {
    const list = groups.get(key);
    lines.push(`### ${CATEGORY_ZH[key] || list[0].categoryName || key}（${key}）· ${list.length} 个`, '');
    for (const item of list) {
      const zhName = zhOf(item);
      const enName = enOf(item);
      const label = zhName && zhName !== enName ? `${zhName}（${enName}）` : enName || zhName;
      lines.push(`- ${code(item.id)} ${label}`);
    }
    lines.push('');
  }
  lines.push(`## 生物 · ${mobs.length} 个`, '');
  lines.push('生物 ID 需要带 `mob:` 前缀；页面搜索框直接搜名称即可。', '');
  for (const mob of mobs) {
    const enName = en[`entity.minecraft.${mob.name}`] || titleCase(mob.name);
    const label = mob.zh && mob.zh !== enName ? `${mob.zh}（${enName}）` : enName;
    lines.push(`- ${code(mob.id)} ${label}`);
  }
  lines.push('');
  return lines.join('\n');
}

function buildGuide({ adv, presets, items, mobs, fonts, languages, maxTitle, maxBody }) {
  const builtinFonts = fonts.filter(font => font.key !== 'link' && font.key !== 'local');
  const fontRows = builtinFonts.map(font => `| ${code(font.key)} | ${cell(font.label)} |`).join('\n');
  const langRows = languages.map(language => `| ${code(language.code)} | ${cell(language.label)} |`).join('\n');
  return `# Minecraft成就图片生成器 · 工具说明与能力清单

> 本文件由 \`scripts/generate-skill-docs.js\` 根据页面代码与数据自动生成；部署时随 \`static/data/skill/\` 一起上传。
> 技能只需在线读取本文件，工具改版后重新生成即可，不必修改技能本身。
> 数据：Minecraft ${adv.version || '未知'}，原版进度 ${presets} 个，物品 ${items} 个，生物 ${mobs} 个。

## 工具是什么

纯静态 Canvas 页面，用来制作 Minecraft 成就弹窗（advancement toast）图片，输出透明背景 PNG。

- 线上地址：<${SITE}>
- 本地预览：\`node server.js\` → <https://localhost:58585/>
- 源码目录：\`d:\\repos\\mc-achievement-generator\`
- 无后端接口、无构建步骤；所有渲染在浏览器内完成

## 能力清单

| 能力 | 说明 |
| --- | --- |
| 内置图标 | ${items} 个物品、${mobs} 个生物，可直接搜索 ID、英文名、中文名 |
| 自定义图标 | 上传图片文件，保留原分辨率、不重编码，按图标槽等比缩放 |
| 原版成就预设 | ${presets} 个原版进度，一键填入图标、标题与正文；挑战进度标题为淡紫色 \`#ff55ff\` |
| 标题 | 最多 ${maxTitle} 字符，颜色可自定义 |
| 正文 | 最多 ${maxBody} 字符，自动换行，画布高度随行数增长 |
| 字体 | ${builtinFonts.length} 种内置字体；可填外链字体文件地址，或上传本地字体文件 |
| 加粗 | 开关 |
| 导出 | 1x（320 宽）/ 2x（640 宽）透明 PNG，高度随正文行数变化 |
| 界面语言 | ${languages.length} 种，URL 参数 \`?lang=\` 切换 |

## 清单文件

| 清单 | 线上地址 | 仓库内位置 |
| --- | --- | --- |
| 工具说明与能力 | <${SITE}static/data/skill/guide.md> | \`static/data/skill/guide.md\` |
| 原版成就预设 | <${SITE}static/data/skill/presets.md> | \`static/data/skill/presets.md\` |
| 物品与生物 | <${SITE}static/data/skill/items.md> | \`static/data/skill/items.md\` |

## AI 渲染接口

页面向自动化暴露 \`window.mcAchievement\`，一次调用完成渲染、等待资源并返回 PNG：

| 成员 | 作用 |
| --- | --- |
| \`mcAchievement.ready\` | Promise，语言、物品与预设加载完成（有超时兜底） |
| \`mcAchievement.getCapabilities()\` | 返回版本、限制、默认值、字体、语言、全部预设与数量统计 |
| \`mcAchievement.render(options)\` | 应用预设/图标/文字/颜色/字体并导出，返回 \`{ width, height, filename, downloadUrl, warnings }\` |

\`render\` 参数：\`version\`（固定 1）、\`presetId\`、\`iconId\`、\`iconUrl\`、\`iconDataUrl\`、\`iconLabel\`、\`title\`、\`body\`、\`titleColor\`、\`bodyColor\`、\`bold\`、\`scale\`（1/2）、\`fontId\`、\`fontUrl\`、\`download\`（传 \`false\` 只返回 \`downloadUrl\`）。默认会触发 PNG 下载。

## 页面全局接口（浏览器控制台 / 排查问题）

页面脚本不是 ES Module，下列顶层声明都可以在页面上下文直接访问：

| 名称 | 作用 |
| --- | --- |
| \`state\` | 当前状态：\`icon\`、\`iconSrc\`、\`iconLabel\`、\`iconId\`、\`title\`、\`titleColor\`、\`body\`、\`bodyColor\`、\`bold\`、\`family\`、\`fallback\` |
| \`render()\` | 重绘预览；改完 \`state\` 后调用 |
| \`loadIcon(src, label, fallback, itemId)\` | 加载图标；\`src\` 可为贴图 URL、dataURL 或 blob URL |
| \`iconURL(id)\` / \`iconFallback(id)\` | 内置物品贴图地址 / 本地回退地址 |
| \`ITEMS\` / \`MOB_HEADS\` / \`MOB_ICONS\` | 物品与生物数据；生物 ID 形如 \`mob:creeper\` |
| \`PRESETS\` / \`applyPreset(entry)\` | 原版预设数据与填入函数 |
| \`textLayout()\` | 计算换行与画布高度（GUI 单位） |
| \`drawFrame\` / \`drawIcon\` / \`drawText\` | 按导出倍率绘制到指定 canvas 上下文 |
| \`U\` / \`V\` / \`S\` | 画布宽 160、默认高 32、缩放系数 2 |
| \`applyFont(url)\` | 应用字体文件地址，返回 Promise<boolean> |
| \`FONTS\` | 内置字体地址表 |
| \`searchEl\` / \`doSearch()\` | 搜索框元素与搜索函数 |

## 可自定义项与自定义方式

| 项目 | 默认 | 可选 / 自定义方式 | AI 操作 |
| --- | --- | --- | --- |
| 图标 | 苹果 | ${items} 个物品 + ${mobs} 个生物；也可自定义图片（PNG/JPG/WEBP/GIF 等浏览器可解码格式，原分辨率居中缩放） | \`render({ iconId: 'diamond_sword' })\`；自定义图片用 \`iconUrl\` 或 \`iconDataUrl\`（本地文件转 data URL） |
| 原版预设 | 无 | ${presets} 个原版进度 | \`render({ presetId: 'story/mine_stone' })\` |
| 标题 | 获得成就！ | 最多 ${maxTitle} 字符 | \`render({ title: '...' })\` |
| 标题颜色 | \`#ffff00\`（游戏内金黄） | 任意 \`#RRGGBB\` | \`render({ titleColor: '#ff55ff' })\` |
| 正文 | 成就文本 | 最多 ${maxBody} 字符，支持换行 | \`render({ body: '...' })\` |
| 正文颜色 | \`#ffffff\` | 任意 \`#RRGGBB\` | \`render({ bodyColor: '#ffffff' })\` |
| 字体 | Minecraft（原版） | ${builtinFonts.length} 种内置；外链字体文件（woff2/woff/otf/ttf/ttc 直链，需允许跨域）；本地字体文件 | 内置：\`render({ fontId: 'unifont' })\`；自定义：\`render({ fontUrl: '...' })\`，本地字体转 data URL |
| 加粗 | 关闭 | 开 / 关 | \`render({ bold: true })\` |
| 导出尺寸 | 2x | 1x（320 × 动态高）/ 2x（640 × 动态高） | \`render({ scale: 1 })\` 或 \`2\` |
| 界面语言 | 简体中文 | ${languages.length} 种 | 地址加 \`?lang=<代码>\` |

### 内置字体

| 字体 key | 名称 |
| --- | --- |
${fontRows}

### 界面语言

| 参数值 | 语言 |
| --- | --- |
${langRows}

## 自动化片段

### 就绪

\`\`\`js
await window.mcAchievement.ready
\`\`\`

### 一次生成（推荐）

\`\`\`js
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
\`\`\`

默认会触发 PNG 下载；浏览器工具接不到下载事件时，用 \`result.downloadUrl\`（data URL）取图。传 \`download: false\` 可以只返回 data URL。

### 自定义图片与字体

\`\`\`js
await window.mcAchievement.render({
  version: 1,
  iconDataUrl: 'data:image/png;base64,...', // 用户本地图片转 data URL
  iconLabel: '我的图标.png',
  title: '自定义图标',
  body: '也可以换成自定义字体',
  fontUrl: 'https://example.com/font.woff2' // 或字体文件的 data URL
})
\`\`\`

### 能力查询

\`\`\`js
const caps = await window.mcAchievement.getCapabilities()
// caps.limits / caps.defaults / caps.fonts / caps.languages / caps.presets / caps.counts
\`\`\`

### 底层接口（排查问题用）

优先使用 \`mcAchievement.render\`。需要逐项调试时，页面还暴露 \`state\`、\`render()\`、\`loadIcon()\`、\`iconURL()\`、\`applyPreset()\`、\`applyFont()\`、\`textLayout()\` 等，可手动改 \`state\` 后调用 \`render()\`。

## 注意事项

- 页面依赖 \`cdn.jsdmirror.com\` 提供贴图与 Minecraft 语言文件；断网时内置图标可能加载失败，可改用 \`iconDataUrl\`。
- 标题/正文超限时 \`mcAchievement.render\` 会截断并写入 \`warnings\`。
- 自定义字体必须是字体文件本身，不是 CSS 地址；加载失败会报错，改用 \`fontId\`。
- 页面只做本地渲染与下载，不上传图片与文字。
- 内置贴图来自 CDN；画布被跨域污染时 \`render\` 会抛出错误，可改用 \`iconDataUrl\`。
`;
}

(async function main() {
  const [adv, itemsData, itemsSource, fontsSource, html, zhDictionary, enDictionary, zhUi] = await Promise.all([
    readJson(path.join(DATA_DIR, 'advancements.json')),
    readJson(path.join(DATA_DIR, 'items.json')),
    read(path.join(ROOT, 'static', 'js', 'items.js')),
    read(path.join(ROOT, 'static', 'js', 'fonts.js')),
    read(path.join(ROOT, 'index.html')),
    readLang('zh_cn'),
    readLang('en_us'),
    readJson(path.join(ROOT, 'static', 'js', 'i18n', 'zh_hans.json')),
  ]);

  const items = Array.isArray(itemsData.items) ? itemsData.items : [];
  const mobs = parseMobs(itemsSource);
  const fonts = parseFonts(fontsSource, zhUi);
  const languages = parseLanguages(html);
  const presets = Array.isArray(adv.advancements) ? adv.advancements.length : 0;
  const maxTitle = parseMaxLength(html, 'title');
  const maxBody = parseMaxLength(html, 'body');

  const outputs = {
    'guide.md': buildGuide({ adv, presets, items: items.length, mobs: mobs.length, fonts, languages, maxTitle, maxBody }),
    'presets.md': buildPresets({ adv, zh: zhDictionary, en: enDictionary }),
    'items.md': buildItems({ items, mobs, itemZh: parseItemZh(itemsSource), zh: zhDictionary, en: enDictionary }),
  };

  // 技能原文随站点一起上传，页面上的「AI生成成就 Skill」直接读取这份 Markdown
  try {
    outputs['SKILL.md'] = await read(path.join(ROOT, '.trae', 'skills', 'mc-achievement', 'SKILL.md'));
  } catch (error) {
    console.warn(`[skill-docs] 未找到技能文件，跳过复制：${error.message}`);
  }

  await fs.mkdir(OUT_DIR, { recursive: true });
  for (const [name, content] of Object.entries(outputs)) {
    await fs.writeFile(path.join(OUT_DIR, name), content, 'utf8');
    console.log(`[skill-docs] ${path.relative(ROOT, path.join(OUT_DIR, name))} — ${content.length} 字符`);
  }
  console.log(`[skill-docs] 完成：${presets} 个预设、${items.length} 个物品、${mobs.length} 个生物、${fonts.length} 种字体、${languages.length} 种语言`);
})().catch(error => {
  console.error('[skill-docs] 生成失败：', error);
  process.exitCode = 1;
});
