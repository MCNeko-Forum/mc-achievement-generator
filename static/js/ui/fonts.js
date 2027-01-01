/* 字体数据、加载与字体选择弹窗 */
import { state, FONT_FAMILY, S, fontSpec } from '../core/config.js';
import { t, currentLanguage, onLanguageChange, languageReady } from '../i18n/i18n.js';
import { render } from '../render/render.js';

export const FONTS = {
  unifont: 'https://cdn.jsdmirror.com/gh/nkqa/homepage@main/static/fonts/Unifont.woff2',
  minecraft: 'https://cdn.jsdmirror.com/gh/nkqa/3d-totem-generator@main/src/font/minecraft.otf',
  fusion: 'https://cdn.jsdmirror.com/gh/nkqa/homepage@main/static/fonts/fusion-pixel-12px-proportional-zh_hans.otf.woff2',
  nyan: 'https://cdn.jsdmirror.com/gh/MCNeko-Forum/NyanBlockFont@main/fonts/NyanBlockFont-Light.woff2',
  yuruka: 'https://cdn.jsdmirror.com/gh/BedrockDigger/sekai-stickers@main/src/fonts/YurukaStd.woff2',
  monocraft: 'https://registry.npmmirror.com/@fontsource/monocraft/latest/files/files/monocraft-latin-400-normal.woff2',
};
const UNIFONT_FAMILY = 'MCGenUnifont';
document.fonts.add(new FontFace(UNIFONT_FAMILY, `url("${FONTS.unifont}")`));
// Unifont 回退按界面语言切换区域字形（与 mc-skin-wallpapers-creator 名牌字体一致）：
// 572 号字体由 cn-font-split 按 unicode-range 分片，回退家族名随语言取 main / t / jp 分段。
const UNIFONT_FALLBACK_CSS = {
  zh_hans: 'https://fontsapi.zeoseven.com/572/main/result.css', zh_meme: 'https://fontsapi.zeoseven.com/572/main/result.css',
  zh_hant: 'https://fontsapi.zeoseven.com/572/t/result.css', yue: 'https://fontsapi.zeoseven.com/572/t/result.css',
  lzh: 'https://fontsapi.zeoseven.com/572/t/result.css', lzh_hans: 'https://fontsapi.zeoseven.com/572/main/result.css',
  ja: 'https://fontsapi.zeoseven.com/572/jp/result.css',
};
const UNIFONT_FALLBACK_FAMILY = { zh_hans: 'Unifont', zh_meme: 'Unifont', zh_hant: 'Unifont-T', yue: 'Unifont-T', lzh: 'Unifont-T', lzh_hans: 'Unifont', ja: 'Unifont-JP' };
export const unifontFallbackFamily = () => UNIFONT_FALLBACK_FAMILY[currentLanguage()] || 'Unifont';
let fallbackCssLink = null, fallbackCssHref = '';
function ensureUnifontFallbackCss() {
  const href = UNIFONT_FALLBACK_CSS[currentLanguage()] || UNIFONT_FALLBACK_CSS.zh_hans;
  if (!fallbackCssLink) {
    fallbackCssLink = document.createElement('link');
    fallbackCssLink.rel = 'stylesheet';
    fallbackCssLink.dataset.fontCss = '1';
    fallbackCssLink.onload = syncUnifontFallback;
    document.head.appendChild(fallbackCssLink);
  }
  if (fallbackCssHref !== href) { fallbackCssLink.href = href; fallbackCssHref = href; }
  return document.fonts?.ready || Promise.resolve();
}
// Unifont / 原版 / Monocraft 的缺字回退走当前语言的 Unifont 区域字形；其余字体回退 monospace。
const UNIFONT_BACKED_URLS = new Set([FONTS.unifont, FONTS.minecraft, FONTS.monocraft]);
// 换语言后回退 CSS 的 <link> 换了新 href，等 document.fonts.ready 让新 @font-face 注册进来，
// 再用真实标题/正文文本 load，确保对应 unicode-range 分片被下载，然后重绘。
function syncUnifontFallback() {
  if (!loadedUrl || !UNIFONT_BACKED_URLS.has(loadedUrl) || state.family !== FONT_FAMILY) return;
  const token = fontRequest;
  ensureUnifontFallbackCss()
    .then(() => document.fonts.load(`16px "${unifontFallbackFamily()}"`, (state.title || '') + (state.body || '') + FONT_CHECK_TEXT))
    .then(() => { if (token === fontRequest) { state.fallback = unifontFallbackFamily(); return ensureGlyphs(); } })
    .catch(() => {});
}
export const CSS_FONTS = {
  sans: { css: 'https://fontsapi.zeoseven.com/69/main/result.css', family: 'Noto Sans CJK' },
  serif: { css: 'https://fontsapi.zeoseven.com/285/main/result.css', family: 'Noto Serif CJK' },
  smiley: { css: 'https://fontsapi.zeoseven.com/92/main/result.css', family: 'Smiley Sans Oblique' },
  kuaile: { css: 'https://gstatic.aby.pub/css2?family=ZCOOL+KuaiLe&display=swap', family: 'ZCOOL KuaiLe' },
  childfun: { css: 'https://fontsapi.zeoseven.com/219/main/result.css', family: 'Child Fun Sans' },
  cef: { css: 'https://fontsapi.zeoseven.com/119/main/result.css', family: 'CEF Fonts CJK' },
  maoken: { css: 'https://fontsapi.zeoseven.com/382/main/result.css', family: 'MaokenAssortedSans' },
  wenkai: { css: 'https://gstatic.aby.pub/css2?family=LXGW+WenKai+TC&display=swap', family: 'LXGW WenKai TC' },
  jigmo: { css: ['https://fontsapi.zeoseven.com/881/2/result.css', 'https://fontsapi.zeoseven.com/881/3/result.css', 'https://fontsapi.zeoseven.com/881/main/result.css'], family: ['Jigmo2', 'Jigmo3', 'Jigmo'] },
  zihun: { css: 'https://fontsapi.zeoseven.com/2469/main/result.css', family: 'ZHJLMT_MFSY_' },
  delagothic: { css: 'https://fontsapi.zeoseven.com/744/main/result.css', family: 'Dela Gothic One' },
  unbounded: { css: 'https://fontsapi.zeoseven.com/18/main/result.css', family: 'Unbounded Sans' },
  mantou: { css: 'https://fontsapi.zeoseven.com/745/main/result.css', family: 'Mantou Sans' },
  douyin: { css: 'https://fontsapi.zeoseven.com/84/main/result.css', family: 'DouyinSans' },
};
export const FONT_LIST = ['unifont', 'minecraft', 'sans', 'serif', 'fusion', 'smiley', 'kuaile', 'childfun', 'cef', 'maoken', 'wenkai', 'nyan', 'yuruka', 'monocraft', 'jigmo', 'zihun', 'delagothic', 'unbounded', 'mantou', 'douyin', 'link', 'local'];
// 字体名的多语言文案
const FONT_LABEL_KEYS = {
  unifont: 'fontUnifont', minecraft: 'fontMinecraft', sans: 'fontSans', serif: 'fontSerif', fusion: 'fontFusion',
  smiley: 'fontSmiley', kuaile: 'fontKuaile', childfun: 'fontChildfun', cef: 'fontCef', maoken: 'fontMaoken',
  wenkai: 'fontWenkai', nyan: 'fontNyan', yuruka: 'fontYuruka', monocraft: 'fontMonocraft', jigmo: 'fontJigmo',
  zihun: 'fontZihun', delagothic: 'fontDelagothic', unbounded: 'fontUnbounded', mantou: 'fontMantou', douyin: 'fontDouyin', link: 'fontLink', local: 'fontLocal',
};
// 许可说明只展示可见结论，详细来源保留在 tooltip，避免误导商用判断
const FONT_LICENSES = {
  unifont: ['fontLicenseOpen', 'fontLicenseUnifont', 'success'],
  minecraft: ['fontLicenseOpen', 'fontLicenseMinecraftTen', 'success'],
  sans: ['fontLicenseOpen', 'fontLicenseSans', 'success'],
  serif: ['fontLicenseOpen', 'fontLicenseSerif', 'success'],
  fusion: ['fontLicenseOpen', 'fontLicenseFusionPixel', 'success'],
  smiley: ['fontLicenseOpen', 'fontLicenseSmiley', 'success'],
  kuaile: ['fontLicenseOpen', 'fontLicenseKuaile', 'success'],
  childfun: ['fontLicenseOpen', 'fontLicenseChildfun', 'success'],
  cef: ['fontLicenseOpen', 'fontLicenseCef', 'success'],
  maoken: ['fontLicenseOpen', 'fontLicenseMaoken', 'success'],
  wenkai: ['fontLicenseOpen', 'fontLicenseWenkai', 'success'],
  nyan: ['fontLicenseOpen', 'fontLicenseNyan', 'success'],
  yuruka: ['fontLicenseRestricted', 'fontLicenseYuruka', 'orange'],
  monocraft: ['fontLicenseOpen', 'fontLicenseMonocraft', 'success'],
  jigmo: ['fontLicenseOpen', 'fontLicenseJigmo', 'success'],
  zihun: ['fontLicenseOpen', 'fontLicenseZihun', 'success'],
  delagothic: ['fontLicenseOpen', 'fontLicenseDelagothic', 'success'],
  unbounded: ['fontLicenseOpen', 'fontLicenseUnbounded', 'success'],
  mantou: ['fontLicenseOpen', 'fontLicenseMantou', 'success'],
  douyin: ['fontLicenseOpen', 'fontLicenseDouyin', 'success'],
  link: ['fontLicenseCustomShort', 'fontLicenseCustom', 'blue'],
  local: ['fontLicenseCustomShort', 'fontLicenseCustom', 'blue'],
};
export const fontLabel = key => t(FONT_LABEL_KEYS[key] || key);
export let loadedUrl = '';
let loadedCss = '', fontFace = null;
// 字体加载竞态：每次切换字体自增，过期请求加载完成后不得再写回 state（返回 null 表示已被新请求取代）
let fontRequest = 0;
const FONT_CHECK_TEXT = '获得成就！成就文本 Abc123';
const hasFont = name => document.fonts.check(`16px "${name}"`, FONT_CHECK_TEXT);
export async function applyFont(url, quiet) {
  url = (url || '').trim();
  if (!url) return false;
  // 切回已加载的字体时也要作废仍在途的旧请求，避免它加载完成后覆盖当前选择
  if (url === loadedUrl && state.family === FONT_FAMILY) { fontRequest++; return false; }
  const token = ++fontRequest;
  const face = new FontFace(FONT_FAMILY, `url("${url}")`);
  try {
    await face.load();
    if (token !== fontRequest) return null;
    if (!hasFont(FONT_FAMILY)) throw new Error('font not usable');
    // Unifont / 原版 / Monocraft 缺字时落到当前语言的 Unifont 区域字形，其余回退 monospace。
    const fallback = UNIFONT_BACKED_URLS.has(url) ? unifontFallbackFamily() : 'monospace';
    if (fallback !== 'monospace') {
      await ensureUnifontFallbackCss();
      await document.fonts.load(`16px "${fallback}"`, FONT_CHECK_TEXT);
    }
    if (token !== fontRequest) return null;
    if (fontFace) document.fonts.delete(fontFace);
    document.fonts.add(face); fontFace = face; loadedUrl = url; state.family = FONT_FAMILY; loadedCss = '';
    state.fallback = fallback;
    render(); if (!quiet) mdui.snackbar({ message: t('fontApplied') }); return true;
  } catch (e) { if (token !== fontRequest) return null; mdui.snackbar({ message: t('fontLoadFailed') }); return false; }
}
export async function ensureGlyphs() {
  if (!loadedCss) return false;
  const token = fontRequest;
  await document.fonts.load(fontSpec(S, false), state.title + state.body);
  if (token !== fontRequest) return false;
  render(); return true;
}
export async function applyCssFont(spec, quiet) {
  const { css, family } = spec;
  const cssList = Array.isArray(css) ? css : [css];
  const familyList = Array.isArray(family) ? family : [family];
  const familyText = familyList.map(name => `"${name}"`).join(', ');
  const key = cssList.join('|');
  if (key === loadedCss && state.family === familyText) { fontRequest++; return false; }
  const token = ++fontRequest;
  try {
    for (const href of cssList) {
      const existing = [...document.querySelectorAll('link[rel="stylesheet"]')].find(link => link.href === new URL(href, location.href).href);
      const link = existing || document.createElement('link');
      if (!existing) {
        link.rel = 'stylesheet'; link.href = href; link.dataset.fontCss = '1';
        document.head.appendChild(link);
      }
      await new Promise((ok, no) => {
        if (link.sheet) return ok();
        link.onload = ok; link.onerror = no;
      });
      if (token !== fontRequest) return null;
    }
    await document.fonts.ready;
    if (token !== fontRequest) return null;
    for (const name of familyList) {
      await document.fonts.load(`16px "${name}"`, FONT_CHECK_TEXT);
      if (token !== fontRequest) return null;
      if (!hasFont(name)) throw new Error(`font not usable: ${name}`);
    }
    // 分片（unicode-range）字体按需加载命中的子集：先把当前标题/正文用到的字形也加载完再落状态，
    // 否则首帧会用回退字体画出缺字，要等下一次修改重绘才正常（此时 state.family 还是旧字体，spec 直接用新字体名）
    await document.fonts.load(`${state.bold ? 'bold ' : ''}16px ${familyText}`, state.title + state.body);
    if (token !== fontRequest) return null;
    loadedCss = key; state.family = familyText; state.fallback = 'monospace';
    render(); if (!quiet) mdui.snackbar({ message: t('fontApplied') }); return true;
  } catch (e) { if (token !== fontRequest) return null; mdui.snackbar({ message: t('fontLoadFailed') }); return false; }
}
const fontSelectEl = document.getElementById('fontSelect'), fontLicenseEl = document.getElementById('fontLicense');
const fontLicenseTooltipEl = document.getElementById('fontLicenseTooltip'), fontLicenseContentEl = document.getElementById('fontLicenseContent');
// MDUI tooltip 内部 popup 尚未创建时若被 hover/focus 会抛错，等渲染完成再启用。
fontLicenseTooltipEl.disabled = true;
customElements.whenDefined('mdui-tooltip')
  .then(() => fontLicenseTooltipEl.updateComplete)
  .then(() => { if (fontLicenseTooltipEl.isConnected) fontLicenseTooltipEl.disabled = false; })
  .catch(() => {});
const fontUrlEl = document.getElementById('fontUrl'), fontPickEl = document.getElementById('fontPick'), fontFileEl = document.getElementById('fontFile');
fontUrlEl.value = FONTS.minecraft; let fontKey = 'minecraft';
const syncFontLabels = () => {
  for (const item of fontSelectEl.querySelectorAll('mdui-menu-item')) {
    const key = item.value;
    if (FONT_LABEL_KEYS[key]) {
      const label = t(FONT_LABEL_KEYS[key]);
      if (item.firstChild && item.firstChild.nodeType === Node.TEXT_NODE) item.firstChild.textContent = label;
    }
  }
};
const syncFontUI = () => {
  fontSelectEl.value = fontKey;
  fontUrlEl.classList.toggle('hide', fontKey !== 'link');
  fontPickEl.classList.toggle('hide', fontKey !== 'local');
  const license = FONT_LICENSES[fontKey];
  if (!license) return;
  const [labelKey, tooltipKey, color] = license;
  fontLicenseEl.textContent = t(labelKey);
  fontLicenseContentEl.innerHTML = t(tooltipKey);
  fontLicenseEl.className = `font-license-chip font-license-${color}`;
};
const pickFont = key => {
  fontKey = key;
  syncFontUI();
  if (key === 'link') { fontUrlEl.focus(); return; }
  if (key === 'local') return;
  if (CSS_FONTS[key]) { applyCssFont(CSS_FONTS[key], false); return; }
  fontUrlEl.value = FONTS[key];
  applyFont(FONTS[key], false);
};
fontSelectEl.addEventListener('change', () => pickFont(fontSelectEl.value));
fontUrlEl.addEventListener('change', () => applyFont(fontUrlEl.value));
fontPickEl.onclick = () => fontFileEl.click();
fontFileEl.onchange = () => { const f = fontFileEl.files[0]; if (f) applyFont(URL.createObjectURL(f), false); };
onLanguageChange(() => { syncFontLabels(); syncFontUI(); ensureGlyphs(); syncUnifontFallback(); });
languageReady.then(() => { syncFontLabels(); syncFontUI(); }, () => {});
syncFontUI();
