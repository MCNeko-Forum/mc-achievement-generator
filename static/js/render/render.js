/* Canvas 渲染管线：导出画布、预览画布与绘制函数 */
import { U, V, S, PS, fontSpec, geom, state } from '../core/config.js';
import { t } from '../i18n/i18n.js';

const preview = document.getElementById('preview');
const pctx = preview.getContext('2d');
const titlePvEl = document.getElementById('titleColorPreview');
const bodyPvEl = document.getElementById('bodyColorPreview');

// 文本布局：固定行距，按可用宽度换行；画布高度随行数自动增长
const LINE_H = 11;          // 行距（GUI 单位）
const TEXT_X = 30;          // 文字起始 x（图标右侧）
const TEXT_MAX_W = U - TEXT_X - 10;
const TEXT_BOTTOM_PAD = 6;  // 末行到底边的留白
const measureCtx = document.createElement('canvas').getContext('2d');

// ASCII 连续串当作一个词整体保留，CJK 逐字；单个词超宽时再按字符硬拆
function wrapText(text, maxW) {
  const lines = [];
  for (const para of String(text ?? '').replace(/\r\n?/g, '\n').split('\n')) {
    const tokens = para.match(/[!-~]+|\s|[^\s]/g) || [];
    let line = '', width = 0;
    for (const token of tokens) {
      const tokenWidth = measureCtx.measureText(token).width;
      if (line && width + tokenWidth > maxW) { lines.push(line.replace(/\s+$/, '')); line = ''; width = 0; }
      if (/^\s+$/.test(token) && !line) continue;
      if (tokenWidth > maxW) {
        for (const ch of token) {
          const chWidth = measureCtx.measureText(ch).width;
          if (line && width + chWidth > maxW) { lines.push(line); line = ''; width = 0; }
          line += ch; width += chWidth;
        }
        continue;
      }
      line += token; width += tokenWidth;
    }
    lines.push(line.replace(/\s+$/, ''));
  }
  return lines;
}

// 计算每行的位置、颜色与整图高度（GUI 单位）
export function textLayout() {
  measureCtx.font = fontSpec(1);
  const lines = [];
  let y = 7;
  for (const text of wrapText(state.title, TEXT_MAX_W)) { lines.push({ text, y, color: state.titleColor }); y += LINE_H; }
  for (const text of wrapText(state.body, TEXT_MAX_W)) { lines.push({ text, y, color: state.bodyColor }); y += LINE_H; }
  const height = Math.max(V, y - LINE_H + 8 + TEXT_BOTTOM_PAD);
  return { lines, height };
}

// 导出尺寸菜单里的高度会随文字行数变化，这里同步一下
function syncScaleLabels(height) {
  for (const [id, scale] of [['scale1', 1], ['scale2', 2], ['scale3', 3], ['scale4', 4], ['scale5', 5], ['scale6', 6]]) {
    const el = document.getElementById(id);
    if (!el) continue;
    const base = t(el.dataset.i18n);
    if (base === el.dataset.i18n) continue; // 词典尚未加载，避免把键名写进界面
    const size = `${U * S * scale} × ${height * S * scale}`;
    el.textContent = /[（(][^）)]*[）)]/.test(base) ? base.replace(/[（(][^）)]*[）)]/, `（${size}）`) : `${base}（${size}）`;
  }
}

// 切角矩形：还原 MC 成就弹窗被削掉四个角的边框
function chamfer(g, x, y, w, h, c) {
  g.beginPath();
  g.moveTo(x + c, y);       g.lineTo(x + w - c, y);
  g.lineTo(x + w, y + c);   g.lineTo(x + w, y + h - c);
  g.lineTo(x + w - c, y + h); g.lineTo(x + c, y + h);
  g.lineTo(x, y + h - c);   g.lineTo(x, y + c);
  g.closePath();
}

export function drawFrame(g, s, hUnits = V) {
  const w = U * s, h = hUnits * s;
  g.clearRect(0, 0, w, h);
  g.fillStyle = '#000000'; chamfer(g, 0, 0, w, h, 3 * s); g.fill();
  g.fillStyle = '#555555'; chamfer(g, s, s, w - 2 * s, h - 2 * s, 2 * s); g.fill();
  g.fillStyle = '#212121'; chamfer(g, 3 * s, 3 * s, w - 6 * s, h - 6 * s, s); g.fill();
}

export function drawIcon(g, s, image = state.icon) {
  if (!image) return;
  const slot = geom(s).icon;
  const img = image;
  const iw = img.naturalWidth || img.displayWidth || img.width;
  const ih = img.naturalHeight || img.displayHeight || img.height;
  if (!iw || !ih) return;
  const k = Math.min(slot.size / iw, slot.size / ih);
  const w = iw * k, h = ih * k;
  // 内置纹理是小图放大，用最近邻保留 MC 像素硬边；自定义高分辨率图缩小绘制时开启平滑，避免细节被抽稀
  g.imageSmoothingEnabled = iw > slot.size || ih > slot.size;
  g.drawImage(img, slot.x + (slot.size - w) / 2, slot.y + (slot.size - h) / 2, w, h);
  g.imageSmoothingEnabled = false;
}

// pixel=false → 保留抗锯齿（矢量观感）；pixel=true → 阈值化 alpha 得到 MC 硬边像素字
export function drawText(g, s, pixel, layout, hUnits = V) {
  const w = U * s, h = hUnits * s;
  const layer = document.createElement('canvas'); layer.width = w; layer.height = h;
  const t = layer.getContext('2d');
  t.save();
  chamfer(t, 3 * s, 3 * s, w - 6 * s, h - 6 * s, s);
  t.clip();
  t.font = fontSpec(s);
  t.textBaseline = 'top';
  for (const line of layout.lines) {
    t.fillStyle = line.color;
    t.fillText(line.text, TEXT_X * s, line.y * s);
  }
  t.restore();
  if (pixel) {
    const d = t.getImageData(0, 0, w, h), p = d.data;
    for (let i = 3; i < p.length; i += 4) p[i] = p[i] < 192 ? 0 : 255;
    t.putImageData(d, 0, 0);
  }
  g.drawImage(layer, 0, 0);
}

export function render() {
  const layout = textLayout();
  // 画布高度跟随文字行数，预览与导出的宽高比保持一致
  const width = U * PS, height = layout.height * PS;
  if (preview.width !== width) preview.width = width;
  if (preview.height !== height) preview.height = height;
  pctx.clearRect(0, 0, width, height);
  drawFrame(pctx, PS, layout.height);
  drawIcon(pctx, PS);
  drawText(pctx, PS, false, layout, layout.height);
  // 颜色行色块：title/body/颜色的改动都会走到 render，在这里同步一次就不会漏
  titlePvEl.style.backgroundColor = state.titleColor;
  bodyPvEl.style.backgroundColor = state.bodyColor;
  syncScaleLabels(layout.height);
}
