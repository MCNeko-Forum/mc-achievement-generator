// 与 mc-skin-wallpapers-creator 一致：MDUI 主题色在脚本加载后设置，避免样式回退为默认紫色
if (window.mdui?.setColorScheme) mdui.setColorScheme('#ff9800');
