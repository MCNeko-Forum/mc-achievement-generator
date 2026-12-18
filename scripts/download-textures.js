'use strict';

const fs = require('node:fs');
const fsp = fs.promises;
const path = require('node:path');
const https = require('node:https');

const ROOT = path.resolve(__dirname, '..');
const API_URL = 'https://blockrender.dev/api/items';
const ITEM_URL = id => `https://blockrender.dev/render/item/${encodeURIComponent(id)}.png?size=32`;
// blockrender 不渲染方块实体（箱子、头颅、潜影盒、旗帜等），这些物品的图标改用 minecraftitemids.com
const EXTRA_ITEM_ICON_URL = id => `https://minecraftitemids.com/item/32/${encodeURIComponent(id)}.png`;
const EXTRA_ITEM_IDS = [
  'shield', 'trident',
  'chest', 'trapped_chest', 'ender_chest',
  'shulker_box',
  'white_shulker_box', 'orange_shulker_box', 'magenta_shulker_box', 'light_blue_shulker_box', 'yellow_shulker_box',
  'lime_shulker_box', 'pink_shulker_box', 'gray_shulker_box', 'light_gray_shulker_box', 'cyan_shulker_box',
  'purple_shulker_box', 'blue_shulker_box', 'brown_shulker_box', 'green_shulker_box', 'red_shulker_box', 'black_shulker_box',
  'white_banner', 'orange_banner', 'magenta_banner', 'light_blue_banner', 'yellow_banner',
  'lime_banner', 'pink_banner', 'gray_banner', 'light_gray_banner', 'cyan_banner',
  'purple_banner', 'blue_banner', 'brown_banner', 'green_banner', 'red_banner', 'black_banner',
  'player_head', 'zombie_head', 'creeper_head', 'skeleton_skull', 'wither_skeleton_skull', 'dragon_head',
  'conduit', 'chain',
];
const EXTRA_ITEM_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'image/png,image/*;q=0.8,*/*;q=0.5',
  Referer: 'https://minecraftitemids.com/',
};
const JAVA_ITEM_TEXTURE_BASE = 'https://cdn.jsdmirror.com/gh/InventivetalentDev/minecraft-assets@1.21.11/assets/minecraft/textures/item/';
const FACE_URL = p => `https://images.weserv.nl/?url=${encodeURIComponent(`mineplugin.org/images/${p}`)}`;
const SHEET_URL = 'https://raw.githubusercontent.com/Simplexity-Development/Entity-Icons/main/assets/sprite_sheets/16x16_sheet.png';
const SPRITES_URL = 'https://raw.githubusercontent.com/Simplexity-Development/Entity-Icons/main/assets/sprite_sheets/16x16_sprites.json';
const FACE_PATHS = {
  bat: '2/2d/BatFace.png', blaze: 'e/e3/BlazeFace.png', cave_spider: '6/6b/CaveSpiderFace.png', chicken: '5/53/ChickenFace.png', cow: '9/93/CowFace.png', creeper: '5/5e/CreeperFace.png', elder_guardian: 'c/c1/ElderGuardianFace.png', ender_dragon: '6/63/EnderDragonFace.png', enderman: '2/2d/EndermanFace.png', endermite: '8/83/EndermiteFace.png', ghast: '7/70/GhastFace.png', guardian: 'e/e6/GuardianFace.png', horse: '1/17/HorseHead.png', husk: '0/05/HuskFace.png', illusioner: 'a/a8/IllusionerFace.png', iron_golem: '2/2a/IronGolemFace.png', llama: 'd/d3/LlamaFace.png', magma_cube: '6/69/MagmaCubeFace.png', mooshroom: '3/32/MooshroomFace.png', mule: '9/90/MuleHead.png', ocelot: '6/60/OcelotFace.png', pig: '0/03/PigFace.png', polar_bear: '0/07/PolarBearFace.png', sheep: 'b/b1/SheepFace.png', silverfish: '4/41/SilverfishFace.png', skeleton: 'd/dc/SkeletonFace.png', skeleton_horse: '8/86/SkeletonHorseHead.png', slime: 'c/ca/SlimeFace.png', snow_golem: '5/50/SnowGolemFace.png', spider: '0/05/SpiderFace.png', squid: 'e/ea/SquidFace.png', villager: '4/4a/VillagerFace.png', witch: '4/4e/WitchFace.png', wither: '8/84/WitherFace.png', wither_skeleton: '7/7c/WitherSkeletonFace.png', wolf: '6/68/WolfFace.png', zombie: 'b/b2/ZombieFace.png', zombie_horse: '1/1d/ZombieHorseHead.png', zombie_villager: '9/9e/ZombieVillagerFace.png', zombified_piglin: 'd/d1/ZombiePigmanFace.png'
};
const RETRIES = 3;
const CONCURRENCY = 6;
const pngSignature = Buffer.from('89504e470d0a1a0a', 'hex');

function get(url, redirects = 0, headers = { 'User-Agent': 'MC-Achievement-Generator texture downloader', Accept: '*/*' }) {
  return new Promise((resolve, reject) => {
    const request = https.get(url, { headers }, response => {
      if ([301, 302, 303, 307, 308].includes(response.statusCode)) {
        response.resume();
        if (redirects >= 5 || !response.headers.location) return reject(new Error('too many redirects'));
        return get(new URL(response.headers.location, url).href, redirects + 1, headers).then(resolve, reject);
      }
      if (response.statusCode !== 200) { response.resume(); return reject(new Error(`HTTP ${response.statusCode}`)); }
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => resolve(Buffer.concat(chunks)));
    });
    request.setTimeout(30000, () => request.destroy(new Error('timeout')));
    request.on('error', reject);
  });
}

function isPng(data) { return data.length >= 24 && data.subarray(0, 8).equals(pngSignature) && data.readUInt32BE(12) === 0x49484452; }
function validatePng(data, label) { if (!isPng(data)) throw new Error(`${label}: invalid PNG`); }
async function save(url, file, label, headers) {
  for (let attempt = 1; attempt <= RETRIES; attempt++) {
    try {
      if (fs.existsSync(file)) { const existing = await fsp.readFile(file); validatePng(existing, label); return { bytes: existing.length, reused: true }; }
      const data = await get(url, 0, headers);
      validatePng(data, label);
      const tmp = `${file}.part`;
      await fsp.writeFile(tmp, data);
      await fsp.rename(tmp, file);
      return { bytes: data.length, reused: false };
    } catch (error) {
      try { await fsp.unlink(`${file}.part`); } catch {}
      if (attempt === RETRIES) throw error;
      await new Promise(resolve => setTimeout(resolve, attempt * 1000));
    }
  }
}
function head(url, redirects = 0) {
  return new Promise((resolve, reject) => {
    const request = https.request(url, { method: 'HEAD', headers: { 'User-Agent': 'MC-Achievement-Generator texture downloader', Accept: '*/*' } }, response => {
      response.resume();
      if ([301, 302, 303, 307, 308].includes(response.statusCode)) {
        if (redirects >= 5 || !response.headers.location) return resolve(response.statusCode);
        return head(new URL(response.headers.location, url).href, redirects + 1).then(resolve, reject);
      }
      resolve(response.statusCode);
    });
    request.setTimeout(30000, () => request.destroy(new Error('timeout')));
    request.on('error', reject);
    request.end();
  });
}
// 逐个探测 Java 版资源包里的物品贴图；方块类物品没有独立物品贴图，继续使用本地渲染图
async function javaItemMap(items) {
  const results = await pool(items.map(({ id }) => async () => {
    for (let attempt = 1; attempt <= RETRIES; attempt++) {
      try {
        const status = await head(JAVA_ITEM_TEXTURE_BASE + encodeURIComponent(id) + '.png');
        if (status === 200) return { id, found: true };
        if (status === 404) return { id, found: false };
      } catch {}
      await new Promise(resolve => setTimeout(resolve, attempt * 1000));
    }
    return { id, found: false };
  }));
  const map = {};
  for (const { id, found } of results) if (found) map[id] = id;
  return Object.fromEntries(Object.entries(map).sort(([a], [b]) => a.localeCompare(b)));
}
async function pool(tasks) {
  const results = [];
  let next = 0;
  async function worker() { while (next < tasks.length) { const index = next++; results[index] = await tasks[index](); } }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, tasks.length) }, worker));
  return results;
}
async function main() {
  const dataDir = path.join(ROOT, 'static', 'data');
  const itemDir = path.join(ROOT, 'static', 'images', 'items');
  const mobDir = path.join(ROOT, 'static', 'images', 'mobs');
  const faceDir = path.join(mobDir, 'faces');
  await Promise.all([fsp.mkdir(dataDir, { recursive: true }), fsp.mkdir(itemDir, { recursive: true }), fsp.mkdir(faceDir, { recursive: true })]);
  const api = JSON.parse((await get(API_URL)).toString('utf8'));
  if (!Array.isArray(api.items) || !api.items.length) throw new Error('items API returned no items');
  const knownIds = new Set(api.items.map(item => item.id));
  const extraIds = new Set(EXTRA_ITEM_IDS.filter(id => !knownIds.has(id)));
  const extraItems = [...extraIds].map(id => ({
    id,
    name: id.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
    category: 'misc',
    categoryName: 'Everything else',
    material: id,
    renderable: true,
    flat: false,
    render: EXTRA_ITEM_ICON_URL(id),
    page: '',
  }));
  if (extraItems.length) {
    api.items = [...api.items, ...extraItems].sort((a, b) => a.id.localeCompare(b.id));
    api.count = api.items.length;
  }
  await fsp.writeFile(path.join(dataDir, 'items.json'), JSON.stringify(api, null, 2) + '\n');
  let cdnMap = {};
  try {
    cdnMap = await javaItemMap(api.items);
    await fsp.writeFile(path.join(dataDir, 'item-cdn-map.json'), JSON.stringify(cdnMap, null, 2) + '\n');
    // 页面直接加载这份脚本，避免子目录部署时多一次 JSON 请求
    await fsp.writeFile(path.join(ROOT, 'static', 'js', 'item-cdn-map.js'), '/* 物品 ID 到 Java 版（minecraft-assets@1.21.11）贴图文件名的映射；由 scripts/download-textures.js 生成，页面直接作为脚本加载，避免子目录部署时多一次 JSON 请求。 */\nconst ITEM_CDN_MAP = ' + JSON.stringify(cdnMap, null, 2) + ';\n');
  } catch (error) {
    console.warn(`item CDN map skipped: ${error.message}`);
  }
  const itemResults = await pool(api.items.map(item => async () => {
    const file = path.join(itemDir, `${item.id}.png`);
    const isExtra = extraIds.has(item.id);
    try { return { id: item.id, ...(await save(isExtra ? EXTRA_ITEM_ICON_URL(item.id) : ITEM_URL(item.id), file, item.id, isExtra ? EXTRA_ITEM_HEADERS : undefined)) }; }
    catch (error) { return { id: item.id, error: error.message }; }
  }));
  const faceResults = await pool(Object.entries(FACE_PATHS).map(([id, remote]) => async () => {
    const file = path.join(faceDir, `${id}.png`);
    try { return { id, ...(await save(FACE_URL(remote), file, id)) }; }
    catch (error) { return { id, error: error.message }; }
  }));
  const [sheet, sprites] = await Promise.all([get(SHEET_URL), get(SPRITES_URL)]);
  validatePng(sheet, 'mob sprite sheet');
  const spriteData = JSON.parse(sprites.toString('utf8'));
  await fsp.writeFile(path.join(mobDir, '16x16_sheet.png'), sheet);
  await fsp.writeFile(path.join(mobDir, '16x16_sprites.json'), JSON.stringify(spriteData, null, 2) + '\n');
  const spriteEntries = Object.values(spriteData.entities).filter(Array.isArray).flat();
  const spriteIds = new Set(spriteEntries.filter(entry => !entry.variant && !entry.special).map(entry => entry.entity.replace('minecraft:', '').replace('silver_fish', 'silverfish')));
  const requestedMobs = [...new Set([...Object.keys(FACE_PATHS), ...spriteEntries.filter(entry => !entry.variant && !entry.special).map(entry => entry.entity.replace('minecraft:', '').replace('silver_fish', 'silverfish'))])];
  const missingFaces = faceResults.filter(result => result.error).map(result => `${result.id}: ${result.error}`);
  const missingSprites = requestedMobs.filter(id => !fs.existsSync(path.join(faceDir, `${id}.png`)) && !spriteIds.has(id));
  const failedItems = itemResults.filter(result => result.error).map(result => `${result.id}: ${result.error}`);
  const bytes = [...itemResults, ...faceResults].filter(result => !result.error).reduce((sum, result) => sum + result.bytes, sheet.length + sprites.length);
  const report = { items: api.items.length, itemPngs: itemResults.filter(result => !result.error).length, cdnItems: Object.keys(cdnMap).length, mobFaces: faceResults.filter(result => !result.error).length, mobFaceFailures: missingFaces, mobSpriteEntries: spriteIds.size, mobMissingFromFaceAndSprite: missingSprites, itemFailures: failedItems, totalBytes: bytes };
  await fsp.writeFile(path.join(dataDir, 'texture-download-report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
  if (failedItems.length || missingFaces.length || missingSprites.length) process.exitCode = 2;
}
main().catch(error => { console.error(error.stack || error); process.exitCode = 1; });
