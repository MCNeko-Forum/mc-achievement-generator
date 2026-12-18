/* AI 技能弹窗：读取 static/data/skill/SKILL.md，展示 Markdown、安装提示词并支持复制 */
import { assetURL } from '../core/assets.js';
import { t, onLanguageChange } from '../i18n/i18n.js';

const skillDialogEl = document.getElementById('skillDialog');
const skillBodyEl = document.getElementById('skillBody');
const skillInstallBodyEl = document.getElementById('skillInstallBody');
const skillCopyEl = document.getElementById('copySkill');
const skillCopyLabelEl = document.getElementById('copySkillLabel');
const skillOpenEl = document.getElementById('openSkill');
const skillTabsEl = document.getElementById('skillTabs');
const SKILL_MD_URL = assetURL('static/data/skill/SKILL.md');
// 安装提示词里使用正式站点地址，避免复制到其它 AI 工具时带上本地或镜像地址
const SKILL_DOWNLOAD_URL = new URL('static/data/skill/SKILL.md', 'https://www.mcneko.com/tools/achievement/').href;
const MARKED_URL = 'https://cdn.jsdmirror.com/npm/marked@12/marked.min.js';

let skillText = '';
let skillRequest = null;
let skillState = 'idle';
let activeTab = 'content';
let installPrompt = '';

// Markdown 库按需加载；加载失败时退回纯文本展示，复制不受影响
function loadMarked() {
  if (window.marked && typeof window.marked.parse === 'function') return Promise.resolve(window.marked);
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = MARKED_URL;
    script.onload = () => (window.marked && typeof window.marked.parse === 'function' ? resolve(window.marked) : reject(new Error('marked missing')));
    script.onerror = () => reject(new Error('marked load failed'));
    document.head.appendChild(script);
  });
}

function showPlainSkill(text) {
  const pre = document.createElement('pre');
  pre.className = 'skill-plain';
  pre.textContent = text;
  skillBodyEl.replaceChildren(pre);
}

// 弹窗里隐藏给技能系统用的 YAML frontmatter，复制时仍保留完整原文
const stripFrontmatter = text => text.replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n/, '');

function showSkill(text) {
  loadMarked().then(marked => {
    try { skillBodyEl.innerHTML = marked.parse(stripFrontmatter(text), { gfm: true, breaks: false }); }
    catch { showPlainSkill(text); }
  }).catch(() => { showPlainSkill(text); });
}

function buildInstallPrompt() {
  return `请帮我安装「Minecraft成就图片生成器」的 AI 技能 mc-achievement，并在安装后确认它可以用来生成Minecraft成就图片。

技能下载地址：
${SKILL_DOWNLOAD_URL}

安装步骤：
1. 直接访问上面的链接，下载或读取 SKILL.md 原文，不要改写内容。
2. 按你所在 Agent/IDE 的技能安装方式，把文件放到对应的技能目录，目录名用 mc-achievement。
3. 保留开头的 YAML frontmatter（name、description）。
4. 如果不确定技能目录在哪里，先告诉我你使用的 Agent/IDE，或询问我要安装到项目级还是用户级。
5. 安装完成后告诉我技能已就绪，并简单说明怎么用它生成成就图片。`;
}

function renderInstall() {
  installPrompt = buildInstallPrompt();
  const pre = document.createElement('pre');
  pre.className = 'skill-plain';
  pre.textContent = installPrompt;
  skillInstallBodyEl.replaceChildren(pre);
}

function ensureInstallPanel() {
  if (!installPrompt) renderInstall();
}

function syncCopyLabel() {
  skillCopyLabelEl.dataset.i18n = activeTab === 'install' ? 'copyInstall' : 'copySkill';
  skillCopyLabelEl.textContent = t(skillCopyLabelEl.dataset.i18n);
}

function setTab(tab) {
  activeTab = tab === 'install' ? 'install' : 'content';
  const isContent = activeTab === 'content';
  if (skillTabsEl && skillTabsEl.value !== activeTab) skillTabsEl.value = activeTab;
  syncCopyLabel();
  if (!isContent) ensureInstallPanel();
}

function loadSkill() {
  if (skillText) return Promise.resolve(skillText);
  if (skillRequest) return skillRequest;
  if (skillState === 'idle') skillState = 'loading';
  skillRequest = fetch(SKILL_MD_URL, { cache: 'no-cache' })
    .then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.text();
    })
    .then(text => {
      skillText = text;
      skillState = 'ready';
      showSkill(text);
      if (activeTab === 'install') renderInstall();
      return text;
    })
    .catch(error => {
      skillRequest = null;
      skillState = 'failed';
      skillBodyEl.replaceChildren();
      const message = document.createElement('p');
      message.className = 'dim';
      message.textContent = t('skillLoadFailed');
      skillBodyEl.appendChild(message);
      throw error;
    });
  return skillRequest;
}

async function copySkillText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  const copied = document.execCommand('copy');
  area.remove();
  if (!copied) throw new Error('copy failed');
}

skillOpenEl.addEventListener('click', () => {
  skillDialogEl.open = true;
  if (skillState === 'idle') skillState = 'loading';
  loadSkill().catch(() => {});
});
if (skillTabsEl) skillTabsEl.addEventListener('change', () => setTab(skillTabsEl.value));
document.getElementById('closeSkill').addEventListener('click', () => { skillDialogEl.open = false; });

skillCopyEl.addEventListener('click', async () => {
  try {
    if (activeTab === 'install') {
      if (!installPrompt) renderInstall();
      await copySkillText(installPrompt);
      mdui.snackbar({ message: t('installCopied') });
    } else {
      const text = skillText || await loadSkill();
      await copySkillText(text);
      mdui.snackbar({ message: t('skillCopied') });
    }
  } catch {
    mdui.snackbar({ message: t('skillCopyFailed') });
  }
});

// 语言切换时刷新内容页的加载/失败提示（复制按钮文案由 data-i18n 自动同步）
onLanguageChange(() => {
  if (skillState !== 'ready') {
    const message = skillBodyEl.querySelector('.dim');
    if (message) message.textContent = t(skillState === 'failed' ? 'skillLoadFailed' : 'skillLoading');
  }
  syncCopyLabel();
});
