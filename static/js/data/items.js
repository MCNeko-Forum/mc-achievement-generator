/* 物品与生物数据、物品名本地化与贴图地址 */
import { assetURL } from '../core/assets.js';
import { currentLanguage, langData } from '../i18n/i18n.js';

export const ITEMS_URL = assetURL('static/data/items.json');
export const RENDER_URL = assetURL('static/images/items/');
// 物品与生物图片统一走 jsDelivr（本仓库 @main），本地 static/images/ 同路径文件只作兜底
const IMAGE_CDN = 'https://cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/';
const cdnAsset = path => IMAGE_CDN + path;
export const PAGE_SIZE = 120;

export let ITEMS = [];
export function setItems(list) { ITEMS = list; }

const cdnIconURL = id => cdnAsset(`static/images/items/${id}.png`);
const localIconURL = id => RENDER_URL + id + '.png?size=32';
export const iconURL = id => cdnIconURL(id);
export const iconFallback = id => localIconURL(id);

/* ---------- 生物脸图 ---------- */
const mobFaceURL = id => cdnAsset(`static/images/mobs/faces/${id}.png`);
const mobFaceFallback = id => assetURL(`static/images/mobs/faces/${id}.png`);
const MOB_SHEET_URL = cdnAsset('static/images/mobs/16x16_sheet.png');
const MOB_SHEET_FALLBACK = assetURL('static/images/mobs/16x16_sheet.png');
const MOB_SPRITES_URL = cdnAsset('static/images/mobs/16x16_sprites.json');
const MOB_SPRITES_FALLBACK = assetURL('static/images/mobs/16x16_sprites.json');
export const MOB_ICONS = new Map();
const MOB_FACE_IDS = new Set([
  'bat', 'blaze', 'cave_spider', 'chicken', 'cow', 'creeper', 'elder_guardian', 'ender_dragon',
  'enderman', 'endermite', 'ghast', 'guardian', 'horse', 'husk', 'illusioner', 'iron_golem', 'llama',
  'magma_cube', 'mooshroom', 'mule', 'ocelot', 'pig', 'polar_bear', 'sheep', 'silverfish',
  'skeleton', 'skeleton_horse', 'slime', 'snow_golem', 'spider', 'squid', 'villager',
  'witch', 'wither', 'wither_skeleton', 'wolf', 'zombie', 'zombie_horse', 'zombie_villager',
  'zombified_piglin', 'frostbite',
  'axolotl', 'cat', 'fox', 'frog', 'happy_ghast', 'parrot', 'rabbit', 'strider', 'trader_llama',
]);
export const MOB_HEADS = [
  ['allay', '悦灵'], ['armadillo', '犰狳'], ['axolotl', '美西螈'], ['bat', '蝙蝠'],
  ['bee', '蜜蜂'], ['blaze', '烈焰人'], ['camel', '骆驼'], ['cat', '猫'],
  ['cave_spider', '洞穴蜘蛛'], ['chicken', '鸡'], ['cod', '鳕鱼'], ['cow', '牛'],
  ['creeper', '苦力怕'], ['dolphin', '海豚'], ['donkey', '驴'], ['drowned', '溺尸'],
  ['elder_guardian', '远古守卫者'], ['ender_dragon', '末影龙'], ['enderman', '末影人'], ['endermite', '末影螨'],
  ['evoker', '唤魔者'], ['fox', '狐狸'], ['frog', '青蛙'], ['ghast', '恶魂'],
  ['glow_squid', '发光鱿鱼'], ['goat', '山羊'], ['guardian', '守卫者'], ['hoglin', '疣猪兽'],
  ['horse', '马'], ['husk', '尸壳'], ['iron_golem', '铁傀儡'], ['llama', '羊驼'],
  ['magma_cube', '岩浆怪'], ['mooshroom', '哞菇'], ['mule', '骡'], ['ocelot', '豹猫'],
  ['panda', '熊猫'], ['parrot', '鹦鹉'], ['phantom', '幻翼'], ['pig', '猪'],
  ['piglin', '猪灵'], ['piglin_brute', '猪灵蛮兵'], ['pillager', '掠夺者'], ['polar_bear', '北极熊'],
  ['pufferfish', '河豚'], ['rabbit', '兔子'], ['ravager', '劫掠兽'], ['salmon', '鲑鱼'],
  ['sheep', '羊'], ['shulker', '潜影贝'], ['silverfish', '蠹虫'], ['skeleton', '骷髅'],
  ['slime', '史莱姆'], ['sniffer', '嗅探兽'], ['snow_golem', '雪傀儡'], ['spider', '蜘蛛'],
  ['squid', '鱿鱼'], ['stray', '流浪者'], ['strider', '炽足兽'], ['tadpole', '蝌蚪'],
  ['trader_llama', '行商羊驼'], ['tropical_fish', '热带鱼'], ['turtle', '海龟'], ['vex', '恼鬼'],
  ['villager', '村民'], ['vindicator', '卫道士'], ['wandering_trader', '流浪商人'], ['warden', '监守者'],
  ['witch', '女巫'], ['wither', '凋灵'], ['wither_skeleton', '凋灵骷髅'], ['wolf', '狼'],
  ['bogged', '沼骸'], ['breeze', '旋风人'], ['creaking', '嘎枝'], ['happy_ghast', '快乐恶魂'],
  ['copper_golem', '铜傀儡'], ['zoglin', '僵尸疣猪兽'], ['zombie', '僵尸'], ['zombie_villager', '僵尸村民'], ['zombified_piglin', '僵尸猪灵'], ['frostbite', '冻尸'],
].map(([id, zh]) => ({
  id: `mob:${id}`, name: id, zh,
  url: MOB_FACE_IDS.has(id) ? mobFaceURL(id) : null,
  fallback: MOB_FACE_IDS.has(id) ? mobFaceFallback(id) : '',
}));

const loadImage = src => new Promise((resolve, reject) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => resolve(img);
  img.onerror = reject;
  img.src = src;
});
const fetchJson = url => fetch(url).then(r => r.json());
export async function loadMobIcons() {
  const [sprites, sheet] = await Promise.all([
    fetchJson(MOB_SPRITES_URL).catch(() => fetchJson(MOB_SPRITES_FALLBACK)),
    loadImage(MOB_SHEET_URL).catch(() => loadImage(MOB_SHEET_FALLBACK)),
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 16;
  const ctx = canvas.getContext('2d');
  for (const [rowKey, entries] of Object.entries(sprites.entities)) {
    if (!Array.isArray(entries)) continue;
    const y = (Number(rowKey.slice(4)) - 1) * 16;
    entries.forEach((entry, column) => {
      const id = entry.entity.replace('minecraft:', '');
      if (entry.variant || entry.special || MOB_ICONS.has(id)) return;
      ctx.clearRect(0, 0, 16, 16);
      ctx.drawImage(sheet, column * 16, y, 16, 16, 0, 0, 16, 16);
      MOB_ICONS.set(id, canvas.toDataURL('image/png'));
    });
  }
}

/* ---------- 物品名本地化 ---------- */
// 物品名与生物名都直接取 Minecraft 原版语言文件（@26.4 已覆盖全部物品）
const isChineseLanguage = () => ['zh_hans', 'zh_meme', 'zh_hant', 'yue', 'lzh', 'lzh_hans'].includes(currentLanguage());
export const itemLabel = it => langData['item.minecraft.' + it.id] || langData['block.minecraft.' + it.id] || it.name;
const mobLabel = it => langData['entity.minecraft.' + it.name] || (isChineseLanguage() ? it.zh : it.name);
export function applyLanguageLabels() {
  for (const it of ITEMS) it.label = itemLabel(it);
  for (const it of MOB_HEADS) it.label = mobLabel(it);
}
