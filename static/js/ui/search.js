/* 图标搜索与结果列表（分批懒加载） */
import { t, onLanguageChange, languageReady } from '../i18n/i18n.js';
import { ITEMS, setItems, MOB_HEADS, MOB_ICONS, ITEMS_URL, PAGE_SIZE, iconURL, iconFallback, applyLanguageLabels, loadMobIcons } from '../data/items.js';
import { loadIcon } from './icon.js';

const hintEl = document.getElementById('hint');
const hintRowEl = document.getElementById('hintRow');
const hintSpinnerEl = document.getElementById('hintSpinner');
const resultsEl = document.getElementById('results');
export const searchEl = document.getElementById('search');

hintEl.setAttribute('role', 'status');
hintEl.setAttribute('aria-live', 'polite');
hintEl.setAttribute('aria-busy', 'true');
export const setHint = t => {
  hintEl.textContent = t;
  hintEl.setAttribute('aria-busy', 'false');
  if (hintSpinnerEl) hintSpinnerEl.hidden = true;
  if (hintRowEl) hintRowEl.classList.remove('loading');
};

let resultList = [];
let renderedCount = 0;
const resultsSentinel = document.createElement('div');
resultsSentinel.className = 'results-sentinel';
resultsSentinel.setAttribute('aria-hidden', 'true');
// 滚动到列表底部附近时再渲染下一批，避免一次创建上千个徽章
const resultLoader = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) renderNextBatch();
}, { root: resultsEl, rootMargin: '0px 0px 240px 0px' });

function createChip(it) {
  const label = it.label || it.name;
  const isMob = it.id.startsWith('mob:');
  const url = isMob ? it.url || MOB_ICONS.get(it.name) : iconURL(it.id);
  if (!url) return null;
  const fallback = isMob ? it.fallback || '' : iconFallback(it.id);
  const chip = document.createElement('mdui-chip');
  chip.setAttribute('selectable', '');
  chip.title = `${label} (${it.id})`;
  // selected-icon 用同一张图，避免选中后被默认对勾图标顶掉
  chip.innerHTML = `<img slot="icon" src="${url}" alt="">` +
                   `<img slot="selected-icon" src="${url}" alt="">` +
                   `<span>${label}</span>`;
  if (fallback) chip.querySelectorAll('img').forEach(img => {
    img.onerror = () => { img.onerror = null; img.src = fallback; };
  });
  chip.addEventListener('click', () => {
    loadIcon(url, label, fallback, it.id);
    resultsEl.querySelectorAll('mdui-chip[selected]').forEach(c => {
      if (c !== chip) c.removeAttribute('selected');
    });
  });
  return chip;
}

function renderNextBatch() {
  if (renderedCount >= resultList.length) { resultsSentinel.hidden = true; return; }
  resultsSentinel.hidden = false;
  const frag = document.createDocumentFragment();
  const end = Math.min(resultList.length, renderedCount + PAGE_SIZE);
  for (let i = renderedCount; i < end; i++) {
    const chip = createChip(resultList[i]);
    if (chip) frag.appendChild(chip);
  }
  renderedCount = end;
  resultsEl.insertBefore(frag, resultsSentinel);
  if (renderedCount >= resultList.length) resultsSentinel.hidden = true;
}

function renderResults(list) {
  resultList = list;
  renderedCount = 0;
  resultsEl.innerHTML = '';
  resultsEl.scrollTop = 0;
  resultsEl.appendChild(resultsSentinel);
  renderNextBatch();
  resultLoader.observe(resultsSentinel);
  if (!list.length) setHint(t('noMatch'));
}

export function doSearch() {
  const q = searchEl.value.trim().toLowerCase();
  const all = ITEMS.concat(MOB_HEADS);
  const matches = q
    ? all.filter(it => (it.id + ' ' + it.name + ' ' + (it.label || it.zh) + ' ' + (it.zh || '')).toLowerCase().includes(q))
    : all;
  renderResults(matches);
  setHint(q ? t('match', { count: matches.length }) : t('count', { count: ITEMS.length }));
}

onLanguageChange(() => {
  if (!ITEMS.length) return;
  applyLanguageLabels();
  doSearch();
});

(async function initItems() {
  try {
    const itemsRes = await fetch(ITEMS_URL).then(r => r.json());
    setItems((itemsRes.items || []).map(it => ({ ...it, label: it.name })));
    await loadMobIcons().catch(() => {});
    await languageReady;
    applyLanguageLabels();
    doSearch();
    const apple = ITEMS.find(it => it.id === 'apple');
    if (apple) loadIcon(iconURL('apple'), apple.label || apple.name, iconFallback('apple'), 'apple');
  } catch (e) {
    setHint(t('itemsLoadFailed'));
    mdui.snackbar({ message: t('itemsLoadFailedShort') });
  }
})();
