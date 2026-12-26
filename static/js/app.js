// 成就生成器入口：只负责引用各功能模块，具体实现按功能分目录存放。
// 目录约定：
//   app/    启动流程（事件绑定与初始化）与对外 AI 接口
//   core/   常量/全局状态、资源基址、输入框共享状态、主题
//   data/   物品/生物数据、贴图映射、预设与字体数据
//   i18n/   界面词典与翻译
//   render/ Canvas 渲染管线（预览与导出绘制）
//   ui/     图标选择、搜索列表、预设、字体、AI 技能弹窗

import './core/theme.js';
import './core/config.js';
import './core/assets.js';
import './core/editor.js';
import './i18n/i18n.js';
import './i18n/meme-credit.js';
import './render/render.js';
import './data/item-cdn-map.js';
import './data/items.js';
import './ui/search.js';
import './ui/icon.js';
import './ui/presets.js';
import './ui/fonts.js';
import './ui/skill.js';
import './app/agent-api.js';
import './app/bootstrap.js';
