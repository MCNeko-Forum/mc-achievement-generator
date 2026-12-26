/* 全局交互绑定与初始化 */
import { t } from '../i18n/i18n.js';
import { state, U, S } from '../core/config.js';
import { titleEl, bodyEl, editor } from '../core/editor.js';
import { searchEl, doSearch } from '../ui/search.js';
import { ensureGlyphs, applyFont, FONTS } from '../ui/fonts.js';
import { textLayout, drawFrame, drawIcon, drawText, render } from '../render/render.js';

searchEl.addEventListener('input', doSearch);
const boldEl = document.getElementById('bold');
boldEl.addEventListener('change', () => { state.bold = boldEl.checked; render(); ensureGlyphs(); });
titleEl.addEventListener('input', e => { editor.titleTouched = true; state.title = e.target.value; render(); ensureGlyphs(); });
document.getElementById('titleColor').addEventListener('input', e => { state.titleColor = e.target.value; render(); });
bodyEl.addEventListener('input', e => { editor.bodyTouched = true; state.body = e.target.value; render(); ensureGlyphs(); });
document.getElementById('bodyColor').addEventListener('input', e => { state.bodyColor = e.target.value; render(); });
document.getElementById('titleColorPick').onclick = () => document.getElementById('titleColor').click();
document.getElementById('bodyColorPick').onclick = () => document.getElementById('bodyColor').click();
document.getElementById('download').onclick = () => {
  const scale = +document.getElementById('scale').value;
  const format = document.getElementById('exportFormat').value;
  const mime = { png: 'image/png', webp: 'image/webp', jpeg: 'image/jpeg' }[format];
  const formatLabel = { png: 'PNG', webp: 'WebP', jpeg: 'JPEG' }[format];
  const layout = textLayout();
  const px = S * scale;
  // 直接按导出分辨率绘制，避免先渲染到低分辨率画布再放大的画质损失
  const out = document.createElement('canvas'); out.width = U * px; out.height = layout.height * px;
  const octx = out.getContext('2d');
  drawFrame(octx, px, layout.height); drawIcon(octx, px); drawText(octx, px, true, layout, layout.height);
  // JPEG 没有透明通道，画完后在下层铺白底再编码，避免弹窗四角变黑
  let target = out;
  if (format === 'jpeg') {
    target = document.createElement('canvas'); target.width = out.width; target.height = out.height;
    const tctx = target.getContext('2d');
    tctx.fillStyle = '#fff'; tctx.fillRect(0, 0, target.width, target.height);
    tctx.drawImage(out, 0, 0);
  }
  target.toBlob(blob => {
    const extension = { 'image/png': 'png', 'image/webp': 'webp', 'image/jpeg': 'jpg' }[blob?.type];
    if (!extension) { mdui.snackbar({ message: t('exportFailed', { format: formatLabel }) }); return; }
    const safe = s => s.trim().replace(/[\\/:*?"<>|\r\n]+/g, ' ').trim();
    const name = [safe(state.title), safe(state.body)].filter(Boolean).join('-') || t('achievementFile');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.download = 'mcneko-' + name + '.' + extension; a.href = url; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    mdui.snackbar({ message: t('exportDone', { label: t('exportImage'), width: out.width, height: out.height, format: formatLabel }) });
  }, mime, format === 'jpeg' ? 0.92 : undefined);
};
render();
applyFont(FONTS.minecraft, true);
