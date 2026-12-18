// 部署到子目录时，静态资源要按页面基址解析，不能写死根路径
const ASSET_BASE = new URL('./', document.baseURI);
export const assetURL = path => new URL(path, ASSET_BASE).href;
