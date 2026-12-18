/* 图标加载与自定义图片归一化 */
import { state } from '../core/config.js';
import { t, onLanguageChange } from '../i18n/i18n.js';
import { ITEMS, MOB_HEADS } from '../data/items.js';
import { render } from '../render/render.js';
import { setHint } from './search.js';

export function loadIcon(src, label, fallback, itemId = '') {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => { state.icon = img; state.iconSrc = src; state.iconLabel = label; state.iconId = itemId; showCurrent(label, src); render(); };
  img.onerror = () => {
    if (fallback && fallback !== src) { loadIcon(fallback, label, '', itemId); return; }
    setHint(t('imageLoadFailed', { name: label })); mdui.snackbar({ message: t('imageLoadFailed', { name: label }) });
  };
  img.src = src;
}
let iconSelection = 0;
// 自定义图片直接读取原始文件，不重编码、不缩放，保留原始分辨率与画质
const readImageFile = file => new Promise((ok, no) => {
  const reader = new FileReader();
  reader.onload = () => ok(reader.result);
  reader.onerror = no;
  reader.readAsDataURL(file);
});
const currentEl = document.getElementById('current');
function showCurrent(label, src) { currentEl.innerHTML = ''; const im = new Image(); im.src = src; im.crossOrigin = 'anonymous'; const span = document.createElement('span'); span.textContent = t('currentIcon') + label; currentEl.append(im, span); }
// 切换语言时同步刷新「当前图标」前缀与物品/生物名称；自定义图片只刷新前缀
const localizedIconLabel = () => {
  const item = state.iconId ? (ITEMS.find(it => it.id === state.iconId) || MOB_HEADS.find(it => it.id === state.iconId)) : null;
  return item ? (item.label || item.name) : state.iconLabel;
};
onLanguageChange(() => {
  if (!state.icon) return;
  state.iconLabel = localizedIconLabel();
  showCurrent(state.iconLabel, state.iconSrc);
});
document.getElementById('pick').onclick = () => document.getElementById('file').click();
document.getElementById('file').onchange = async e => {
  const f = e.target.files[0]; if (!f) return; const selection = ++iconSelection;
  try { const src = await readImageFile(f); if (selection !== iconSelection) return; loadIcon(src, f.name); }
  catch { setHint(t('imageProcessFailed', { name: f.name })); mdui.snackbar({ message: t('imageProcessFailed', { name: f.name }) }); }
};
