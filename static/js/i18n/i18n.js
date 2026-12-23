/* 多语言：语言清单、JSON 词典加载、界面文案绑定与语言切换 */
import { state } from '../core/config.js';
import { titleEl, bodyEl, editor } from '../core/editor.js';
import { render } from '../render/render.js';
import { toSimplified } from './simplified.js';

// 同一域名（host）下的工具共用一份语言记录：Path=/ 且不带 Domain（host-only），
// 当前主机名所有路径都能读取，不同子域之间互不干扰。
const LANGUAGE_COOKIE = 'mcnekoLanguage';
const LANGUAGE_COOKIE_SECONDS = 60 * 60 * 24 * 365;
// 迁移用：兼容各工具历史上各自的 Cookie 名，老用户保留此前选过的语言。
const LEGACY_LANGUAGE_COOKIES = ['wallpaperLanguage', 'achievementLanguage', 'langKeyLanguage', 'skinpackLanguage'];
// 与壁纸生成器保持一致的语言顺序与代码
export const LANGUAGE_ORDER = ['zh_hans', 'zh_meme', 'zh_hant', 'yue', 'lzh', 'lzh_hans', 'ja', 'ko', 'en_us', 'ru', 'id', 'de'];
const LOCALES = { zh_hans: 'zh-CN', zh_meme: 'zh-CN', zh_hant: 'zh-TW', yue: 'yue-Hant-HK', lzh: 'lzh-Hant', lzh_hans: 'lzh-Hans', ja: 'ja-JP', ko: 'ko-KR', en_us: 'en-US', ru: 'ru-RU', id: 'id-ID', de: 'de-DE' };
// 简体文言没有独立词典，加载时由文言词典逐字转换
const DERIVED_LANGUAGES = { lzh_hans: 'lzh' };
const LANGUAGE_LABELS = {
  zh_hans: '简体中文', zh_meme: '梗体中文', zh_hant: '繁體中文', yue: '粵語', lzh: '文言', lzh_hans: '简体文言',
  ja: '日本語', ko: '한국어', en_us: 'English (US)', ru: 'Русский', id: 'Bahasa Indonesia', de: 'Deutsch',
};
// 物品与生物名取自 Minecraft 原版语言文件；粤语复用对应原版文件，
// 简体文言的物品名同样由文言语言文件逐字转换成简体
const MC_LANGUAGES = { zh_hans: 'zh_cn', zh_meme: 'zh_cn', zh_hant: 'zh_tw', yue: 'zh_tw', lzh: 'lzh', lzh_hans: 'lzh', ja: 'ja_jp', ko: 'ko_kr', en_us: 'en_us', ru: 'ru_ru', id: 'id_id', de: 'de_de' };
const MC_LANGUAGE_BASE = 'https://cdn.jsdmirror.com/gh/InventivetalentDev/minecraft-assets@26.4/assets/minecraft/lang/';
// 梗体中文物品名对接 Teahouse-Studios/mcwzh-meme-resourcepack（CC BY-SA 4.0），
// 按 commit 固定版本；叠加 lang_sfw 模块（适合公开场合的替换），加载失败时回退原版 zh_cn
const MC_MEME_LANGUAGE_URL = 'https://cdn.jsdmirror.com/gh/Teahouse-Studios/mcwzh-meme-resourcepack@5364f1ed1cf4c8c584862fa8a9641f1000463867/modules/meme_resourcepack/assets/minecraft/lang/zh_meme.json';
const MC_MEME_SFW_URL = 'https://cdn.jsdmirror.com/gh/Teahouse-Studios/mcwzh-meme-resourcepack@5364f1ed1cf4c8c584862fa8a9641f1000463867/modules/lang_sfw/add.json';
const I18N_BASE = 'static/js/i18n/';

let currentLang = 'zh_hans';
export let langData = {};
const dictionaries = new Map();
const minecraftLanguages = new Map();
const derivedMinecraftLanguages = new Map();
const languageListeners = new Set();
let languageTicket = 0;

const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const isLanguage = code => hasOwn(LOCALES, code);
const locale = () => LOCALES[currentLang];
export const currentLanguage = () => currentLang;
const sourceLanguage = code => DERIVED_LANGUAGES[code] || code;

// 缺键回退到简体中文词典，再回退到键名；缺参数保留 {name}，任何情况都不抛错
export function t(key, params = {}) {
  let text = dictionaries.get(currentLang)?.[key];
  if (typeof text !== 'string') text = dictionaries.get('zh_hans')?.[key];
  if (typeof text !== 'string') text = key;
  return text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
}

// 按语言标签匹配受支持语言；无法识别时返回空字符串
function matchLanguageTag(tags) {
  for (const tag of tags || []) {
    const [languageTag, ...rest] = String(tag).toLowerCase().split('-').filter(Boolean);
    if (languageTag === 'yue' || (languageTag === 'zh' && rest.includes('yue'))) return 'yue';
    if (languageTag === 'zh' && rest.includes('meme')) return 'zh_meme';
    if (languageTag === 'ja') return 'ja';
    if (languageTag === 'ko') return 'ko';
    if (languageTag === 'en') return 'en_us';
    if (languageTag === 'ru') return 'ru';
    if (languageTag === 'de') return 'de';
    if (languageTag === 'id' || languageTag === 'in') return 'id';
    if (languageTag === 'zh') return rest.includes('hant') || rest.some(part => ['tw', 'hk', 'mo'].includes(part)) ? 'zh_hant' : 'zh_hans';
  }
  return '';
}

// 浏览器语言无法识别时回退英语
function matchLanguage(tags) { return matchLanguageTag(tags) || 'en_us'; }

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

const convertStrings = value => Array.isArray(value)
  ? value.map(convertStrings)
  : value && typeof value === 'object'
    ? Object.fromEntries(Object.entries(value).map(([key, text]) => [key, convertStrings(text)]))
    : typeof value === 'string' ? toSimplified(value) : value;

async function loadDictionary(code) {
  const dictionary = await fetchJson(new URL(`${I18N_BASE}${sourceLanguage(code)}.json`, document.baseURI));
  return DERIVED_LANGUAGES[code] ? convertStrings(dictionary) : dictionary;
}

function loadMinecraftLanguage(code) {
  const mc = MC_LANGUAGES[code] || 'en_us';
  // 梗体中文与简体中文共用 zh_cn 作为回退，但缓存键要独立，避免互相覆盖
  const cacheKey = code === 'zh_meme' ? 'zh_meme' : mc;
  if (!minecraftLanguages.has(cacheKey)) {
    const request = code === 'zh_meme'
      ? Promise.all([
          fetchJson(MC_MEME_LANGUAGE_URL),
          fetchJson(MC_MEME_SFW_URL).catch(() => ({})),
        ]).then(([meme, sfw]) => ({ ...meme, ...sfw }))
          .catch(() => fetchJson(MC_LANGUAGE_BASE + 'zh_cn.json').catch(() => ({})))
      : fetchJson(MC_LANGUAGE_BASE + mc + '.json').catch(() => ({}));
    minecraftLanguages.set(cacheKey, request);
  }
  const data = minecraftLanguages.get(cacheKey);
  // 简体文言的物品名同样由文言语言文件逐字转换
  if (!DERIVED_LANGUAGES[code]) return data;
  if (!derivedMinecraftLanguages.has(code)) derivedMinecraftLanguages.set(code, data.then(dictionary => convertStrings(dictionary)));
  return derivedMinecraftLanguages.get(code);
}

function applyDocumentMeta(dictionary) {
  // 标题结尾与壁纸生成器保持一致，统一带上站点署名后缀（og / twitter 标题同步）。
  const title = `${dictionary.seoTitle || dictionary.appTitle || ''} - Minecraft(我的世界)MCNeko中文论坛`;
  const canonical = document.querySelector('link[rel="canonical"]')?.href || '';
  const setContent = (id, value) => { const element = document.getElementById(id); if (element && value) element.setAttribute('content', value); };
  document.title = title;
  setContent('metaDescription', dictionary.seoDescription);
  setContent('metaKeywords', dictionary.seoKeywords);
  setContent('ogTitle', title);
  setContent('ogDescription', dictionary.seoDescription);
  setContent('ogLocale', dictionary.ogLocale);
  setContent('twitterTitle', title);
  setContent('twitterDescription', dictionary.seoDescription);
  const siteName = document.querySelector('meta[property="og:site_name"]');
  if (siteName && dictionary.siteName) siteName.setAttribute('content', dictionary.siteName);
  document.getElementById('structuredData').textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'WebApplication', url: canonical,
    name: dictionary.siteName, description: dictionary.seoDescription,
    applicationCategory: 'DesignApplication', operatingSystem: 'Web', isAccessibleForFree: true,
    inLanguage: LANGUAGE_ORDER.map(code => LOCALES[code]).filter((value, index, list) => list.indexOf(value) === index),
    featureList: Array.isArray(dictionary.seoFeatures) ? dictionary.seoFeatures : [],
  });
}

// 把 data-i18n / data-i18n-html / data-i18n-属性 接到当前词典
function bindStaticText(root = document) {
  for (const element of root.querySelectorAll('[data-i18n]')) element.textContent = t(element.dataset.i18n);
  // 含标签的文案（例如页脚署名里的链接）按 HTML 写入，避免显示成纯文本
  for (const element of root.querySelectorAll('[data-i18n-html]')) element.innerHTML = t(element.dataset.i18nHtml);
  for (const property of ['aria-label', 'title', 'content', 'label', 'headline', 'helper', 'placeholder']) {
    for (const element of root.querySelectorAll(`[data-i18n-${property}]`)) {
      const text = t(element.getAttribute(`data-i18n-${property}`));
      // 组件属性（label / helper / placeholder）直接赋值才会触发重绘；aria-* 只能写属性
      if (property.startsWith('aria-') || !(property in element)) element.setAttribute(property, text);
      else element[property] = text;
    }
  }
}

function updateLanguageMenu() {
  const trigger = document.querySelector('.language-dropdown [slot="trigger"]');
  if (trigger) {
    const text = t('language', { name: LANGUAGE_LABELS[currentLang] || LANGUAGE_LABELS.zh_hans });
    trigger.setAttribute('aria-label', text);
    const tooltip = trigger.querySelector('mdui-tooltip');
    if (tooltip) tooltip.setAttribute('content', text);
    else trigger.setAttribute('title', text);
  }
  const menu = document.querySelector('.language-menu');
  if (menu && menu.value !== currentLang) menu.value = currentLang;
  for (const item of document.querySelectorAll('.language-menu mdui-menu-item')) item.selected = item.value === currentLang;
}

export function onLanguageChange(listener) { languageListeners.add(listener); return () => languageListeners.delete(listener); }

async function setLanguage(code) {
  if (!isLanguage(code)) throw new Error(`Unsupported language: ${code}`);
  const ticket = ++languageTicket;
  const [dictionary, mcData] = await Promise.all([
    dictionaries.get(code) || loadDictionary(code),
    loadMinecraftLanguage(code),
  ]);
  if (ticket !== languageTicket) return false;
  dictionaries.set(code, dictionary);
  langData = mcData;
  currentLang = code;
  document.documentElement.lang = locale();
  document.documentElement.dataset.fontLang = code;
  applyDocumentMeta(dictionary);
  bindStaticText();
  updateLanguageMenu();
  if (!editor.titleTouched && state.title === editor.titleDefaultText) { state.title = dictionary.titleDefault; titleEl.value = state.title; }
  if (!editor.bodyTouched && state.body === editor.bodyDefaultText) { state.body = dictionary.bodyDefault; bodyEl.value = state.body; }
  editor.titleDefaultText = dictionary.titleDefault;
  editor.bodyDefaultText = dictionary.bodyDefault;
  for (const listener of languageListeners) { try { listener(code); } catch {} }
  render();
  syncLanguageParam(code);
  return true;
}

// URL 参数 lang 优先级最高：支持内部语言代码（zh_hans / en_us）、
// 常见 BCP 47 标签（zh-CN / en / ja-JP）以及别名（zh / zh-Hant）；
// 无法识别的值返回空字符串，交由最近选择的语言或系统语言决定
function readLanguageParam() {
  let value = '';
  try { value = (new URLSearchParams(location.search).get('lang') || '').trim(); } catch { return ''; }
  if (!value) return '';
  if (isLanguage(value)) return value;
  const normalized = value.toLowerCase().replace(/-/g, '_');
  if (isLanguage(normalized)) return normalized;
  if (normalized === 'lzh_hant') return 'lzh';
  return matchLanguageTag([value]);
}

// 让 URL 中的 lang 参数始终等于当前语言：首次进入时自动识别并写入，
// 手动切换后同步更新，保留页面上的其他查询参数
function syncLanguageParam(code) {
  try {
    const url = new URL(location.href);
    if (url.searchParams.get('lang') === code) return;
    url.searchParams.set('lang', code);
    history.replaceState(history.state, '', url);
  } catch {}
}

function readLanguageCookie() {
  try {
    const cookies = document.cookie.split('; ');
    const valueOf = name => {
      const part = cookies.find(item => item.startsWith(`${name}=`));
      try { return part ? decodeURIComponent(part.slice(name.length + 1)) : ''; } catch { return ''; }
    };
    const shared = valueOf(LANGUAGE_COOKIE);
    if (isLanguage(shared)) return shared;
    for (const name of LEGACY_LANGUAGE_COOKIES) {
      const code = valueOf(name);
      if (isLanguage(code)) {
        // 提升到共享 Cookie，让同域名下其它工具也能沿用此前的选择。
        try { saveLanguageCookie(code); } catch {}
        return code;
      }
    }
    return '';
  } catch { return ''; }
}

// 切换语言时借 localStorage 的 storage 事件即时广播给同源其它标签页；
// 页面重新可见/获焦时再重读共享 Cookie 兜底（Cookie 本身没有变更事件）。
// Chrome 85 / Firefox 79 / Safari 14.1 均支持。
const LANGUAGE_SYNC_KEY = 'mcnekoLanguageSync';
let sharedLanguageBaseline = '';

function saveLanguageCookie(code) {
  document.cookie = `${LANGUAGE_COOKIE}=${encodeURIComponent(code)}; Max-Age=${LANGUAGE_COOKIE_SECONDS}; Path=/; SameSite=Lax; Secure`;
  sharedLanguageBaseline = code;
  try { localStorage.setItem(LANGUAGE_SYNC_KEY, `${code}:${Date.now()}`); } catch {}
}

// 跟随其它标签页的切换：apply 只刷新本页文案/URL/菜单/元信息，
// 不能再写 Cookie 或广播，否则会在同源标签页之间来回弹。
function watchSharedLanguage(apply) {
  sharedLanguageBaseline = readLanguageCookie();
  const follow = code => {
    if (!isLanguage(code) || code === currentLanguage()) return;
    sharedLanguageBaseline = code;
    Promise.resolve(apply(code)).catch(() => {});
  };
  window.addEventListener('storage', event => {
    if (event.key === LANGUAGE_SYNC_KEY && event.newValue) follow(String(event.newValue).split(':')[0]);
  });
  const recheck = () => {
    const code = readLanguageCookie();
    if (code && code !== sharedLanguageBaseline) follow(code);
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) recheck(); });
  window.addEventListener('focus', recheck);
}

function bindLanguageMenu() {
  // 单选菜单在选中项变化时派发 change；菜单项内部焦点元素会拦截 click。
  const menu = document.querySelector('.language-menu');
  menu?.addEventListener('change', async () => {
    const code = menu.value;
    if (!code || code === currentLang) return;
    try {
      if (await setLanguage(code) !== false) saveLanguageCookie(code);
      else menu.value = currentLang;
    } catch (error) {
      menu.value = currentLang;
      mdui.snackbar({ message: t('languageFailed', { reason: error.message }) });
    }
  });
}

export const languageReady = (async () => {
  const initial = readLanguageParam() || readLanguageCookie() || matchLanguage(navigator.languages?.length ? navigator.languages : [navigator.language || '']);
  try { await setLanguage(initial); }
  catch { try { await setLanguage('zh_hans'); } catch {} }
  // setLanguage 内部已刷新文案/URL/菜单/元信息，且不回写 Cookie/广播，可直接跟随。
  watchSharedLanguage(setLanguage);
})();

bindLanguageMenu();
