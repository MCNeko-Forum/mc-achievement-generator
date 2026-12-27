/* 供 AI / 自动化一次调用完成渲染的接口：window.mcAchievement */
import { state, U, S, FONT_FAMILY } from '../core/config.js';
import { languageReady, LANGUAGE_ORDER } from '../i18n/i18n.js';
import { ITEMS, MOB_HEADS, MOB_ICONS, iconURL, iconFallback } from '../data/items.js';
import { loadIcon } from '../ui/icon.js';
import { FONTS, CSS_FONTS, FONT_LIST, fontLabel, applyFont, applyCssFont, ensureGlyphs, loadedUrl } from '../ui/fonts.js';
import { PRESETS, CHALLENGE_COLOR, applyPreset, presetBody } from '../ui/presets.js';
import { textLayout, drawFrame, drawIcon, drawText, render as renderPreview } from '../render/render.js';

(function () {
  const API_VERSION = 1;
  const LIMITS = { title: 40, body: 120 };
  const SCALES = [1, 2, 3, 4, 5, 6];
  const DEFAULT_TITLE = '获得成就！';
  const DEFAULT_BODY = '成就文本';

  const wait = (predicate, timeout, label) => new Promise((resolve, reject) => {
    if (predicate()) return resolve();
    const start = Date.now();
    const timer = setInterval(() => {
      if (predicate()) { clearInterval(timer); resolve(); }
      else if (Date.now() - start > timeout) { clearInterval(timer); reject(new Error(`等待${label}超时（${timeout}ms）`)); }
    }, 100);
  });

  // 网络资源可能长期不返回，给语言、字体等异步加载加超时，避免调用永远挂起
  const raceTimeout = (promise, timeout, label) => Promise.race([
    Promise.resolve(promise),
    new Promise((resolve, reject) => setTimeout(() => reject(new Error(`等待${label}超时（${timeout}ms）`)), timeout)),
  ]);

  const ready = (async () => {
    await raceTimeout(languageReady, 20000, '语言资源').catch(() => {});
    await wait(() => typeof ITEMS === 'object' && ITEMS.length > 0, 20000, '物品列表').catch(() => {});
    await wait(() => typeof PRESETS === 'object' && PRESETS.length > 0, 20000, '原版预设').catch(() => {});
  })();

  const checkColor = (value, name) => {
    if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) throw new Error(`${name} 需要 #RRGGBB 格式：${value}`);
    return value;
  };

  const applyIcon = async ({ iconId, iconUrl, iconDataUrl, iconLabel }) => {
    const count = [iconId, iconUrl, iconDataUrl].filter(Boolean).length;
    if (count > 1) throw new Error('iconId、iconUrl、iconDataUrl 只能提供一个');
    if (iconId) {
      await wait(() => ITEMS.length > 0, 20000, '物品列表');
      const item = [...ITEMS, ...MOB_HEADS].find(entry => entry.id === iconId);
      if (!item) throw new Error(`不存在的图标 ID：${iconId}（可用 ID 见 items.md）`);
      const src = iconId.startsWith('mob:') ? (item.url || MOB_ICONS.get(item.name)) : iconURL(iconId);
      if (!src) throw new Error(`图标没有可用贴图：${iconId}`);
      const fallback = iconId.startsWith('mob:') ? item.fallback || '' : iconFallback(iconId);
      const label = iconLabel || item.label || item.name || item.zh || iconId;
      loadIcon(src, label, fallback, iconId);
      await wait(() => state.iconId === iconId && state.icon, 15000, '图标加载');
      return;
    }
    const src = iconDataUrl || iconUrl;
    if (!src) return;
    loadIcon(src, iconLabel || '自定义图片');
    await wait(() => state.icon && state.iconSrc === src, 15000, '图片加载');
  };

  const applyFontById = async (fontId) => {
    if (fontId === 'link' || fontId === 'local') throw new Error(`字体 ${fontId} 不能直接使用，请改用 fontUrl`);
    const cssFont = CSS_FONTS[fontId];
    if (cssFont) {
      const applied = await raceTimeout(applyCssFont(cssFont, true), 20000, '字体加载').catch(() => false);
      const familyText = (Array.isArray(cssFont.family) ? cssFont.family : [cssFont.family]).map(name => `"${name}"`).join(', ');
      if (applied === false && state.family !== familyText) throw new Error(`字体加载失败：${fontId}`);
      return;
    }
    const url = FONTS[fontId];
    if (!url) throw new Error(`不存在的字体 ID：${fontId}（可用 ID 见 getCapabilities）`);
    const applied = await raceTimeout(applyFont(url, true), 20000, '字体加载').catch(() => false);
    if (applied === false && !(loadedUrl === url && state.family === FONT_FAMILY)) throw new Error(`字体加载失败：${fontId}`);
  };

  const applyFontByUrl = async (fontUrl) => {
    const applied = await raceTimeout(applyFont(fontUrl, true), 20000, '字体加载').catch(() => false);
    if (applied === false && !(loadedUrl === fontUrl && state.family === FONT_FAMILY)) throw new Error(`字体加载失败：${fontUrl}`);
  };

  const safeName = value => value.trim().replace(/[\\/:*?"<>|\r\n]+/g, ' ').trim();

  function drawExport(scale) {
    const layout = textLayout();
    const px = S * scale;
    const canvas = document.createElement('canvas');
    canvas.width = U * px;
    canvas.height = layout.height * px;
    const ctx = canvas.getContext('2d');
    drawFrame(ctx, px, layout.height);
    drawIcon(ctx, px);
    drawText(ctx, px, true, layout, layout.height);
    return canvas;
  }

  async function getCapabilities() {
    await ready;
    const fonts = [];
    for (const id of FONT_LIST) {
      if (id === 'link' || id === 'local') continue;
      if (FONTS[id] || CSS_FONTS[id]) fonts.push({ id, label: fontLabel(id) });
    }
    return {
      version: API_VERSION,
      limits: { title: LIMITS.title, body: LIMITS.body, scales: SCALES.slice() },
      defaults: {
        title: DEFAULT_TITLE, body: DEFAULT_BODY, titleColor: '#ffff00', bodyColor: '#ffffff',
        bold: false, scale: 2, fontId: 'minecraft',
      },
      colors: { title: '#ffff00', body: '#ffffff', challenge: CHALLENGE_COLOR },
      counts: { items: ITEMS.length, mobs: MOB_HEADS.length, presets: PRESETS.length, fonts: fonts.length },
      languages: LANGUAGE_ORDER.slice(),
      fonts,
      presets: PRESETS.map(entry => ({
        id: entry.id, icon: entry.icon, frame: entry.frame, title: presetBody(entry),
      })),
    };
  }

  async function render(options = {}) {
    if (options.version != null && Number(options.version) !== API_VERSION) {
      throw new Error(`不支持的接口版本：${options.version}；当前为 ${API_VERSION}`);
    }
    await ready;

    if (options.presetId) {
      const entry = PRESETS.find(item => item.id === options.presetId);
      if (!entry) throw new Error(`不存在的预设 ID：${options.presetId}（可用 ID 见 presets.md）`);
      applyPreset(entry);
    }

    await applyIcon(options);

    const warnings = [];
    let title = options.title == null ? state.title : String(options.title);
    let body = options.body == null ? state.body : String(options.body);
    if (title.length > LIMITS.title) {
      warnings.push(`标题超过 ${LIMITS.title} 字符，已截断`);
      title = title.slice(0, LIMITS.title);
    }
    if (body.length > LIMITS.body) {
      warnings.push(`正文超过 ${LIMITS.body} 字符，已截断`);
      body = body.slice(0, LIMITS.body);
    }
    state.title = title;
    state.body = body;
    if (options.titleColor != null) state.titleColor = checkColor(options.titleColor, 'titleColor');
    if (options.bodyColor != null) state.bodyColor = checkColor(options.bodyColor, 'bodyColor');
    if (options.bold != null) state.bold = Boolean(options.bold);

    if (options.fontId) await applyFontById(options.fontId);
    else if (options.fontUrl) await applyFontByUrl(options.fontUrl);
    // 分片字体的其他子集按需加载，导出前等当前文字用到的字形就绪，避免导出图缺字
    await ensureGlyphs();

    const scale = options.scale == null ? 2 : Number(options.scale);
    if (!SCALES.includes(scale)) throw new Error(`scale 只支持 ${SCALES.join(' 或 ')}`);

    renderPreview();
    const canvas = drawExport(scale);
    const dataURL = canvas.toDataURL('image/png');
    const filename = 'mcneko-' + ([safeName(state.title), safeName(state.body)].filter(Boolean).join('-') || '成就') + '.png';

    if (options.download !== false) {
      const link = document.createElement('a');
      link.download = filename;
      link.href = dataURL;
      link.click();
    }

    return { version: API_VERSION, width: canvas.width, height: canvas.height, filename, downloadUrl: dataURL, warnings };
  }

  window.mcAchievement = { version: API_VERSION, ready, getCapabilities, render };
})();
