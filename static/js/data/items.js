/* 物品与生物数据、物品名本地化与贴图地址 */
import { ITEM_CDN_MAP } from './item-cdn-map.js';
import { assetURL } from '../core/assets.js';
import { currentLanguage, langData } from '../i18n/i18n.js';

export const ITEMS_URL = assetURL('static/data/items.json');
export const RENDER_URL = assetURL('static/images/items/');
const CDN_URL = 'https://cdn.jsdmirror.com/gh/InventivetalentDev/minecraft-assets@1.21.11/assets/minecraft/textures/item/';
export const PAGE_SIZE = 120;

export let ITEMS = [];
export function setItems(list) { ITEMS = list; }
// 贴图文件名映射随脚本一起加载，避免子目录部署时再请求一份 JSON
const CDN_ITEMS = typeof ITEM_CDN_MAP === 'object' && ITEM_CDN_MAP ? ITEM_CDN_MAP : {};

const localIconURL = id => RENDER_URL + id + '.png?size=32';
export const iconURL = id => CDN_ITEMS[id] ? CDN_URL + CDN_ITEMS[id] + '.png' : localIconURL(id);
export const iconFallback = id => CDN_ITEMS[id] ? localIconURL(id) : '';

/* ---------- 生物脸图 ---------- */
const mobFaceURL = id => assetURL(`static/images/mobs/faces/${id}.png`);
const MOB_SHEET_URL = assetURL('static/images/mobs/16x16_sheet.png');
const MOB_SPRITES_URL = assetURL('static/images/mobs/16x16_sprites.json');
export const MOB_ICONS = new Map();
const MOB_FACE_PATHS = {
  bat: '2/2d/BatFace.png', blaze: 'e/e3/BlazeFace.png', cave_spider: '6/6b/CaveSpiderFace.png',
  chicken: '5/53/ChickenFace.png', cow: '9/93/CowFace.png', creeper: '5/5e/CreeperFace.png',
  elder_guardian: 'c/c1/ElderGuardianFace.png', ender_dragon: '6/63/EnderDragonFace.png',
  enderman: '2/2d/EndermanFace.png', endermite: '8/83/EndermiteFace.png', ghast: '7/70/GhastFace.png',
  guardian: 'e/e6/GuardianFace.png', horse: '1/17/HorseHead.png', husk: '0/05/HuskFace.png',
  illusioner: 'a/a8/IllusionerFace.png', iron_golem: '2/2a/IronGolemFace.png', llama: 'd/d3/LlamaFace.png',
  magma_cube: '6/69/MagmaCubeFace.png', mooshroom: '3/32/MooshroomFace.png', mule: '9/90/MuleHead.png',
  ocelot: '6/60/OcelotFace.png', pig: '0/03/PigFace.png', polar_bear: '0/07/PolarBearFace.png',
  sheep: 'b/b1/SheepFace.png', silverfish: '4/41/SilverfishFace.png',
  skeleton: 'd/dc/SkeletonFace.png', skeleton_horse: '8/86/SkeletonHorseHead.png', slime: 'c/ca/SlimeFace.png',
  snow_golem: '5/50/SnowGolemFace.png', spider: '0/05/SpiderFace.png', squid: 'e/ea/SquidFace.png',
  villager: '4/4a/VillagerFace.png',
  witch: '4/4e/WitchFace.png', wither: '8/84/WitherFace.png', wither_skeleton: '7/7c/WitherSkeletonFace.png',
  wolf: '6/68/WolfFace.png', zombie: 'b/b2/ZombieFace.png', zombie_horse: '1/1d/ZombieHorseHead.png',
  zombie_villager: '9/9e/ZombieVillagerFace.png', zombified_piglin: 'd/d1/ZombiePigmanFace.png',
};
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
  ['copper_golem', '铜傀儡'], ['zoglin', '僵尸疣猪兽'], ['zombie', '僵尸'], ['zombie_villager', '僵尸村民'], ['zombified_piglin', '僵尸猪灵'],
].map(([id, zh]) => ({
  id: `mob:${id}`, name: id, zh,
  url: MOB_FACE_PATHS[id] ? mobFaceURL(id) : null,
}));

export async function loadMobIcons() {
  const [sprites, sheet] = await Promise.all([
    fetch(MOB_SPRITES_URL).then(r => r.json()),
    new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = MOB_SHEET_URL;
    }),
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
// 原版语言文件缺少的新物品，用内置中文名补齐；繁体按需转换
const ITEM_ZH = {
  chiseled_cinnabar: '雕纹朱砂', chiseled_sulfur: '雕纹硫磺', cinnabar: '朱砂', cinnabar_brick_slab: '朱砂砖台阶', cinnabar_brick_stairs: '朱砂砖楼梯', cinnabar_brick_wall: '朱砂砖墙', cinnabar_bricks: '朱砂砖', cinnabar_slab: '朱砂台阶', cinnabar_stairs: '朱砂楼梯', cinnabar_wall: '朱砂墙', golden_dandelion: '金色蒲公英', music_disc_bounce: '音乐唱片（Bounce）', polished_cinnabar: '磨制朱砂', polished_cinnabar_slab: '磨制朱砂台阶', polished_cinnabar_stairs: '磨制朱砂楼梯', polished_cinnabar_wall: '磨制朱砂墙', polished_sulfur: '磨制硫磺', polished_sulfur_slab: '磨制硫磺台阶', polished_sulfur_stairs: '磨制硫磺楼梯', polished_sulfur_wall: '磨制硫磺墙', potent_sulfur: '浓硫磺', sulfur: '硫磺', sulfur_brick_slab: '硫磺砖台阶', sulfur_brick_stairs: '硫磺砖楼梯', sulfur_brick_wall: '硫磺砖墙', sulfur_bricks: '硫磺砖', sulfur_cube_bucket: '硫磺立方体桶', sulfur_cube_spawn_egg: '硫磺立方体刷怪蛋', sulfur_slab: '硫磺台阶', sulfur_spike: '硫磺尖刺', sulfur_stairs: '硫磺楼梯', sulfur_wall: '硫磺墙',
};
const TO_TRADITIONAL = { 纹: '紋', 砖: '磚', 阶: '階', 楼: '樓', 梯: '梯', 墙: '牆', 制: '製', 乐: '樂', 片: '片', 浓: '濃', 伤: '傷', 体: '體', 术: '術', 颜: '顏', 选: '選', 择: '擇' };
const toTraditional = text => text.replace(/[纹砖阶楼墙制乐浓伤体术颜选择]/g, ch => TO_TRADITIONAL[ch]);
const isChineseLanguage = () => ['zh_hans', 'zh_meme', 'zh_hant', 'yue', 'lzh', 'lzh_hans'].includes(currentLanguage());
export const itemLabel = it => langData['item.minecraft.' + it.id] || langData['block.minecraft.' + it.id] || (isChineseLanguage() && ITEM_ZH[it.id] ? (currentLanguage() === 'zh_hant' ? toTraditional(ITEM_ZH[it.id]) : ITEM_ZH[it.id]) : it.name);
const mobLabel = it => langData['entity.minecraft.' + it.name] || (isChineseLanguage() ? it.zh : it.name);
export function applyLanguageLabels() {
  for (const it of ITEMS) it.label = itemLabel(it);
  for (const it of MOB_HEADS) it.label = mobLabel(it);
}
