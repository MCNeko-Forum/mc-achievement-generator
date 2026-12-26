/* 原版成就预设：按原版进度树分组列出，点击填入图标、标题与描述 */
import { assetURL } from '../core/assets.js';
import { state } from '../core/config.js';
import { titleEl, bodyEl, editor } from '../core/editor.js';
import { t, langData, onLanguageChange, languageReady } from '../i18n/i18n.js';
import { iconURL, iconFallback, itemLabel } from '../data/items.js';
import { loadIcon } from './icon.js';
import { ensureGlyphs } from './fonts.js';
import { render } from '../render/render.js';

const PRESETS_URL = assetURL('static/data/advancements.json');
const presetsEl = document.getElementById('presets');

export let PRESETS = [];
let PRESET_CATEGORIES = [];
// 记录当前预设与填入时的文案，切换语言时据此判断用户是否还停留在预设原文
let activePresetId = '';
let presetTitleText = '';
let presetBodyText = '';

export const CHALLENGE_COLOR = '#ff55ff';
const DEFAULT_TITLE_COLOR = '#ffff00';

const presetName = entry => {
  const name = entry.id.split('/').pop().replace(/_/g, ' ');
  return name.charAt(0).toUpperCase() + name.slice(1);
};
// 原版语言文件缺键时退回进度名，描述留空，避免直接显示翻译键
const presetText = (entry, key) => {
  const text = langData[key];
  if (typeof text === 'string' && text.trim()) return text;
  return key.endsWith('.description') ? '' : presetName(entry);
};
// 普通进度沿用默认标题；挑战与目标改用原版提示文案，随语言文件自动本地化
const presetTitle = entry => {
  const key = { challenge: 'advancements.toast.challenge', goal: 'advancements.toast.goal' }[entry.frame];
  const text = key ? langData[key] : '';
  if (typeof text === 'string' && text.trim()) return text;
  if (entry.frame === 'challenge') return 'Challenge Complete!';
  if (entry.frame === 'goal') return 'Goal Reached!';
  return t('titleDefault');
};
// 原版进度的标题写进正文，描述不显示
export const presetBody = entry => presetText(entry, entry.title);

function createPresetItem(entry) {
  const label = presetText(entry, entry.title);
  const description = presetText(entry, entry.description);
  const button = document.createElement('mdui-chip');
  button.className = 'preset-item';
  button.setAttribute('selectable', '');
  button.dataset.preset = entry.id;
  button.dataset.frame = entry.frame;
  button.title = description ? `${label}\n${description}` : label;
  if (entry.hidden) button.dataset.hidden = '';
  if (entry.id === activePresetId) button.setAttribute('selected', '');
  const img = document.createElement('img');
  img.src = iconURL(entry.icon);
  img.alt = '';
  img.loading = 'lazy';
  img.slot = 'icon';
  const fallback = iconFallback(entry.icon);
  if (fallback) img.onerror = () => { img.onerror = null; img.src = fallback; };
  const span = document.createElement('span');
  span.textContent = label;
  button.append(img, span);
  // mdui-chip 在 firstUpdated 里才注册自己的 click 监听（晚于这里的监听），
  // 它会把 selected 取反，所以延后一拍再应用预设，避免刚设上的选中态被取消。
  button.addEventListener('click', () => setTimeout(() => applyPreset(entry), 0));
  return button;
}

function renderPresets() {
  presetsEl.innerHTML = '';
  const fragment = document.createDocumentFragment();
  for (const category of PRESET_CATEGORIES) {
    const items = PRESETS.filter(entry => entry.id.startsWith(category + '/'));
    if (!items.length) continue;
    const group = document.createElement('section');
    group.className = 'preset-group';
    const heading = document.createElement('h3');
    heading.className = 'preset-group-title';
    // 分组名直接用原版进度根节点的标题，随语言文件自动本地化
    const rootTitle = langData[`advancements.${category}.root.title`];
    heading.textContent = typeof rootTitle === 'string' && rootTitle ? rootTitle : category;
    const list = document.createElement('div');
    list.className = 'preset-items';
    for (const entry of items) list.appendChild(createPresetItem(entry));
    group.append(heading, list);
    fragment.appendChild(group);
  }
  presetsEl.appendChild(fragment);
}

export function applyPreset(entry) {
  const title = presetTitle(entry);
  const body = presetBody(entry);
  activePresetId = entry.id;
  presetTitleText = title;
  presetBodyText = body;
  // 预设标题是固定文案，未手动修改时由本文件跟随语言刷新；正文也标记为已编辑
  editor.titleTouched = true;
  editor.bodyTouched = true;
  state.title = title; titleEl.value = title;
  state.body = body; bodyEl.value = body;
  // 挑战进度用原版紫色标题，其余恢复游戏内默认的金黄色
  state.titleColor = entry.frame === 'challenge' ? CHALLENGE_COLOR : DEFAULT_TITLE_COLOR;
  document.getElementById('titleColor').value = state.titleColor;
  for (const button of presetsEl.querySelectorAll('.preset-item')) {
    if (button.dataset.preset === entry.id) button.setAttribute('selected', '');
    else button.removeAttribute('selected');
  }
  loadIcon(iconURL(entry.icon), itemLabel({ id: entry.icon, name: entry.icon }), iconFallback(entry.icon), entry.icon);
  ensureGlyphs();
  render();
}

onLanguageChange(() => {
  if (!PRESETS.length) return;
  const entry = PRESETS.find(item => item.id === activePresetId);
  if (entry) {
    const title = presetTitle(entry);
    const body = presetBody(entry);
    if (state.title === presetTitleText) { state.title = title; titleEl.value = title; }
    if (state.body === presetBodyText) { state.body = body; bodyEl.value = body; }
    presetTitleText = title;
    presetBodyText = body;
  }
  renderPresets();
  ensureGlyphs();
  render();
});

(async function initPresets() {
  // 折叠面板默认收起，展开时把箭头转过来
  const collapse = document.querySelector('#presetCard mdui-collapse');
  if (collapse) {
    collapse.addEventListener('change', () => {
      const value = collapse.value;
      collapse.classList.toggle('preset-open', Array.isArray(value) ? value.includes('presets') : value === 'presets');
    });
  }
  try {
    const data = await fetch(PRESETS_URL).then(response => response.json());
    PRESETS = Array.isArray(data.advancements) ? data.advancements : [];
    PRESET_CATEGORIES = Array.isArray(data.categories) ? data.categories : [];
    await languageReady;
    renderPresets();
  } catch {
    // 预设数据加载失败时移除整块区域，不影响图标搜索与文字编辑
    document.getElementById('presetCard')?.remove();
  }
})();
