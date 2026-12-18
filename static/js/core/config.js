/* 常量与全局状态：GUI 单位、渲染倍率、字体规格、元素坐标 */
export const U = 160, V = 32;
export const S = 2;
export const PS = 4;
export const FONT_FAMILY = 'MCGenFont';
export const fontSpec = (s, fallback = true) =>
  `${state.bold ? 'bold ' : ''}${8 * s}px "${state.family}"${fallback ? `, ${state.fallback}` : ''}`;
export const geom = (s) => ({
  icon: { x: 8 * s, y: 8 * s, size: 16 * s },
});

export const state = {
  icon: null,
  iconSrc: '',
  iconLabel: '',
  iconId: '',
  title: '获得成就！', titleColor: '#ffff00',
  body: '成就文本', bodyColor: '#ffffff',
  bold: false,
  family: FONT_FAMILY,
  fallback: 'monospace',
};
