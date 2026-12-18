import { state } from './config.js';

// 标题/正文输入框（main、presets 与 i18n 共用）与「用户是否手动改过」标记
export const titleEl = document.getElementById('title');
export const bodyEl = document.getElementById('body');
export const editor = {
  titleTouched: false,
  bodyTouched: false,
  titleDefaultText: state.title,
  bodyDefaultText: state.body,
};
