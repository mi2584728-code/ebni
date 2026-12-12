// ابني / Ebni — application wiring: palette, layers, templates, media, dialogs, commands.

import {
  state, newProject, page, pageById, findNode, findParent, insertNode, removeNode, moveNode,
  createNode, cloneWithNewIds, pushHistory, undo, redo, canUndo, canRedo, select, select as selectIds,
  saveProject, loadProject, deleteProject, readIndex, useProject, projectJSON, importProject,
  readUi, writeUi, saveSnapshot, restoreSnapshot, addAsset, findAsset, nextId, setStyle, setProp,
  effectiveStyle, countNodes, BP_WIDTH, defaultTheme, eachNode, stats
} from './store.js';
import { ELEMENTS, elementDef, elementLabel, defaultProps, isContainer, h } from './elements.js';
import { CONTROLS, CONTROL_MAP, SECTIONS, FONTS, PALETTE } from './styles.js';
import { TEMPLATES, BLOCKS, templateById, blockById } from './templates.js';
import { COMMANDS, COMMAND_MAP, commandLabel, shortcutOf, commandForEvent, SHORTCUT_GROUPS, keysFor } from './commands.js';
import { setLang, getLang, t, pick, applyI18n } from './i18n.js';
import { mount, refresh, rerenderStyles, selectNode, setZoom, applyZoom, updateStatus, startEdit, stopEdit, nudgeSelection, scrollToNode, isEditing, beginNodeDrag, canvas } from './editor.js';
import { renderRight, setRightTab, getRightTab } from './panel.js';
import { runChecks, summarizeChecks } from './checks.js';
import { buildDocument, exportPage, exportAllPages, pageHtmlString, previewUrl, downloadFile, pageFileName } from './export.js';
import { nodeCss, PAGE_CSS } from './render.js';

let autosaveTimer = null;
let toastTimer = null;
let searchTerm = '';
let fileInput = null;
let pendingUpload = null;

/* ------------------------------ boot ------------------------------ */

export function boot() {
  const ui = readUi();
  if (ui) {
    state.ui = Object.assign(state.ui, ui);
  }
  setLang(state.ui.lang || 'ar');
  document.documentElement.setAttribute('dir', 'rtl');
  document.documentElement.setAttribute('data-editor', state.ui.editorTheme || 'dark');
  applyI18n(document);
  document.getElementById('lang-label').textContent = getLang() === 'ar' ? 'EN' : 'ع';

  let project = null;
  const lastId = (function () { try { return localStorage.getItem('ebni.lastProject'); } catch (e) { return null; } })();
  if (lastId) project = loadProject(lastId);
  if (!project) project = newProject({ lang: 'ar' });
  useProject(project);

  mount();
  renderPalette();
  renderLayers();
  renderTemplates();
  renderAssets();
  renderPages();
  renderRight();
  bindTopbar();
  bindPanelTabs();
  bindStageTools();
  bindKeyboard();
  bindEvents();
  createFileInput();
  runCommand('zoom-fit');
  window.addEventListener('resize', function () {
    if (state.zoom < 1) runCommand('zoom-fit');
  });
  updateStatus();
  updateSaveState();
  window.Ebni.ready = true;
}

/* ------------------------------ helpers ------------------------------ */

function toast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
}

function message(key, vars) {
  toast(t(key, vars));
}

function markDirty() {
  state.dirty = true;
  updateSaveState();
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(function () { autosave(); }, 1400);
}

function autosave() {
  if (!state.project) return;
  const ok = saveProject();
  updateSaveState();
  if (!ok) toast(pick('تعذّر الحفظ: مساحة المتصفح ممتلئة', 'Save failed: browser storage is full'));
}

function updateSaveState() {
  const el = document.getElementById('save-state');
  if (!el) return;
  if (state.dirty) {
    el.textContent = t('status.dirty');
    el.classList.add('dirty');
  } else {
    el.textContent = t('status.saved');
    el.classList.remove('dirty');
  }
}

function afterChange(opts) {
  const o = opts || {};
  if (o.rerender !== false) refresh();
  if (o.layers !== false) renderLayers();
  if (o.panel !== false) renderRight();
  updateStatus();
  updateStageSizeLabel();
  markDirty();
}

function updateStageSizeLabel() {
  const el = document.getElementById('stage-size');
  const c = canvas();
  if (el && c) el.textContent = BP_WIDTH[state.bp] + ' × ' + Math.round(c.offsetHeight) + 'px';
}

/* ------------------------------ palette ------------------------------ */

const CATS = [
  { id: 'layout', ar: 'تخطيط', en: 'Layout' },
  { id: 'text', ar: 'نصوص', en: 'Text' },
  { id: 'media', ar: 'وسائط', en: 'Media' },
  { id: 'interactive', ar: 'تفاعلي', en: 'Interactive' },
  { id: 'form', ar: 'نماذج', en: 'Forms' },
  { id: 'block', ar: 'بلوكات جاهزة', en: 'Blocks' }
];

export function renderPalette() {
  const pane = document.getElementById('pane-palette');
  if (!pane) return;
  pane.innerHTML = '';
  const term = searchTerm.trim().toLowerCase();
  let shown = 0;
  for (const cat of CATS) {
    const items = cat.id === 'block'
      ? BLOCKS.filter(function (b) { return !term || (b.ar + ' ' + b.en).toLowerCase().includes(term); })
      : ELEMENTS.filter(function (el) { return el.cat === cat.id && (!term || (el.ar + ' ' + el.en + ' ' + el.type).toLowerCase().includes(term)); });
    if (!items.length) continue;
    const group = h('div', 'pal-group');
    group.setAttribute('data-cat', cat.id);
    const title = h('div', 'pal-title');
    const label = h('span');
    label.textContent = pick(cat.ar, cat.en);
    const count = h('span', 'count');
    count.textContent = String(items.length);
    title.appendChild(label);
    title.appendChild(count);
    group.appendChild(title);
    const grid = h('div', 'pal-grid');
    for (const item of items) {
      const isBlock = cat.id === 'block';
      const btn = h('button', 'pal-item');
      btn.type = 'button';
      btn.setAttribute('draggable', 'true');
      btn.setAttribute('data-type', isBlock ? 'block:' + item.id : item.type);
      btn.setAttribute('title', (isBlock ? item.descAr : (item.ar + ' · ' + item.en)) + ' — ' + t('palette.drag'));
      const ico = h('span', 'pal-ico');
      ico.textContent = isBlock ? '◨' : (item.icon || '▭');
      const lab = h('span', 'pal-label');
      lab.textContent = pick(item.ar, item.en);
      btn.appendChild(ico);
      btn.appendChild(lab);
      btn.addEventListener('dragstart', function (ev) {
        ev.dataTransfer.setData('text/ebni-element', isBlock ? 'block:' + item.id : item.type);
        ev.dataTransfer.effectAllowed = 'copy';
        btn.classList.add('dragging');
      });
      btn.addEventListener('dragend', function () { btn.classList.remove('dragging'); });
      btn.addEventListener('click', function () { insertFromPalette(isBlock ? 'block:' + item.id : item.type); });
      grid.appendChild(btn);
      shown += 1;
    }
    group.appendChild(grid);
    pane.appendChild(group);
  }
  if (!shown) {
    const empty = h('div', 'empty-hint');
    empty.textContent = t('palette.noResults');
    pane.appendChild(empty);
  }
}

function targetForInsert() {
  const node = state.selection.length ? findNode(state.selection[0]) : null;
  if (!node) return { parentId: null, index: (page() || { nodes: [] }).nodes.length };
  if (isContainer(node.type)) return { parentId: node.id, index: node.children.length };
  const parent = findParent(node.id);
  if (!parent) return { parentId: null, index: 0 };
  return { parentId: parent.parent ? parent.parent.id : null, index: parent.index + 1 };
}

export function insertFromPalette(type) {
  pushHistory('insert');
  if (type.indexOf('block:') === 0) {
    const block = blockById(type.slice(6));
    if (!block) return null;
    const built = block.build();
    const spot = targetForInsert();
    insertNode(built, spot.parentId, spot.index);
    state.selection = [built.id];
    afterChange();
    message('toast.inserted', { name: pick(block.ar, block.en) });
    return built;
  }
  const def = elementDef(type);
  if (!def) return null;
  const node = createNode(type, { props: defaultProps(type) });
  const spot = targetForInsert();
  insertNode(node, spot.parentId, spot.index);
  state.selection = [node.id];
  afterChange();
  message('toast.inserted', { name: elementLabel(type, getLang()) });
  return node;
}

/* ------------------------------ layers ------------------------------ */

let collapsedLayers = {};

export function renderLayers() {
  const pane = document.getElementById('pane-layers');
  if (!pane) return;
  pane.innerHTML = '';
  const p = page();
  if (!p || !p.nodes.length) {
    const empty = h('div', 'empty-hint');
    empty.textContent = t('layers.empty');
    pane.appendChild(empty);
    return;
  }
  const root = h('div', 'layer-tree');
  for (const node of p.nodes) root.appendChild(layerRow(node, 0));
  pane.appendChild(root);
}

function layerRow(node, depth) {
  const wrap = h('div', 'layer-wrap');
  const row = h('div', 'layer-row');
  row.setAttribute('data-layer', node.id);
  row.setAttribute('data-type', node.type);
  row.style.paddingInlineStart = (4 + depth * 6) + 'px';
  if (state.selection.includes(node.id)) row.classList.add('selected');
  if (node.hidden) row.classList.add('hidden-node');
  if (node.locked) row.classList.add('locked-node');
  const twisty = h('span', 'twisty');
  const hasKids = node.children && node.children.length;
  twisty.textContent = hasKids ? (collapsedLayers[node.id] ? '▸' : '▾') : '·';
  if (hasKids) {
    twisty.style.cursor = 'pointer';
    twisty.addEventListener('click', function (ev) {
      ev.stopPropagation();
      collapsedLayers[node.id] = !collapsedLayers[node.id];
      renderLayers();
    });
  }
  const ico = h('span', 'l-ico');
  const def = elementDef(node.type);
  ico.textContent = def ? (def.icon || '▭') : '▭';
  const name = h('span', 'l-name');
  name.textContent = node.name || elementLabel(node.type, getLang());
  const actions = h('span', 'l-actions');
  const lockBtn = h('button', 'mini');
  lockBtn.textContent = node.locked ? '🔒' : '🔓';
  lockBtn.title = pick('قفل', 'Lock');
  lockBtn.setAttribute('data-layer-lock', node.id);
  lockBtn.addEventListener('click', function (ev) {
    ev.stopPropagation();
    pushHistory('lock');
    node.locked = !node.locked;
    afterChange();
  });
  const hideBtn = h('button', 'mini');
  hideBtn.textContent = node.hidden ? '◌' : '◉';
  hideBtn.title = pick('إخفاء', 'Hide');
  hideBtn.setAttribute('data-layer-hide', node.id);
  hideBtn.addEventListener('click', function (ev) {
    ev.stopPropagation();
    pushHistory('hide');
    node.hidden = !node.hidden;
    afterChange();
  });
  const delBtn = h('button', 'mini');
  delBtn.textContent = '✕';
  delBtn.title = pick('حذف', 'Delete');
  delBtn.setAttribute('data-layer-delete', node.id);
  delBtn.addEventListener('click', function (ev) {
    ev.stopPropagation();
    pushHistory('delete');
    removeNode(node.id);
    afterChange();
  });
  actions.appendChild(lockBtn);
  actions.appendChild(hideBtn);
  actions.appendChild(delBtn);
  row.appendChild(twisty);
  row.appendChild(ico);
  row.appendChild(name);
  row.appendChild(actions);
  row.addEventListener('click', function (ev) {
    selectNode(node.id, ev.shiftKey || ev.ctrlKey || ev.metaKey);
    renderLayers();
    renderRight();
    scrollToNode(node.id);
  });
  row.setAttribute('draggable', 'true');
  row.addEventListener('dragstart', function (ev) {
    ev.dataTransfer.setData('text/ebni-move', node.id);
    ev.dataTransfer.effectAllowed = 'move';
  });
  row.addEventListener('dragover', function (ev) {
    ev.preventDefault();
    row.style.outline = '1px solid #38bdf8';
  });
  row.addEventListener('dragleave', function () { row.style.outline = 'none'; });
  row.addEventListener('drop', function (ev) {
    ev.preventDefault();
    row.style.outline = 'none';
    const id = ev.dataTransfer.getData('text/ebni-move');
    if (!id || id === node.id) return;
    pushHistory('move');
    if (isContainer(node.type)) moveNode(id, node.id, node.children.length);
    else {
      const parent = findParent(node.id);
      moveNode(id, parent && parent.parent ? parent.parent.id : null, parent ? parent.index + 1 : 0);
    }
    afterChange();
  });
  wrap.appendChild(row);
  if (hasKids) {
    const kids = h('div', 'layer-children' + (collapsedLayers[node.id] ? ' collapsed' : ''));
    for (const child of node.children) kids.appendChild(layerRow(child, depth + 1));
    wrap.appendChild(kids);
  }
  return wrap;
}

/* ------------------------------ templates ------------------------------ */

export function renderTemplates() {
  const pane = document.getElementById('pane-templates');
  if (!pane) return;
  pane.innerHTML = '';
  const head = h('div', 'pal-title');
  head.textContent = t('tpl.title');
  pane.appendChild(head);
  for (const tpl of TEMPLATES) {
    const card = h('div', 'tpl-card');
    card.setAttribute('data-template', tpl.id);
    const prev = h('div', 'tpl-preview');
    prev.style.background = tpl.id === 'landing-en' ? 'linear-gradient(135deg,#0f172a,#334155)' : 'linear-gradient(135deg,#dbeafe,#eff6ff)';
    const meta = h('div', 'tpl-meta');
    const nm = h('div', 'tpl-name');
    nm.textContent = pick(tpl.ar, tpl.en);
    const ds = h('div', 'tpl-desc');
    ds.textContent = pick(tpl.descAr, tpl.descEn);
    meta.appendChild(nm);
    meta.appendChild(ds);
    card.appendChild(prev);
    card.appendChild(meta);
    card.addEventListener('click', function () { applyTemplateToPage(tpl.id); });
    pane.appendChild(card);
  }
}

export function applyTemplateToPage(tplId) {
  const tpl = templateById(tplId);
  if (!tpl) return false;
  const p = page();
  if (!p) return false;
  pushHistory('template');
  const nodes = tpl.build();
  p.nodes = nodes;
  if (tpl.lang) {
    state.project.lang = tpl.lang;
    state.project.dir = tpl.lang === 'ar' ? 'rtl' : 'ltr';
    state.project.meta.lang = tpl.lang;
    state.project.meta.dir = state.project.dir;
  }
  state.selection = [];
  afterChange();
  message('toast.templateApplied');
  return true;
}

/* ------------------------------ assets ------------------------------ */

export function renderAssets() {
  const pane = document.getElementById('pane-assets');
  if (!pane) return;
  pane.innerHTML = '';
  const bar = h('div', 'row');
  const up = h('button', 'btn');
  up.textContent = t('assets.upload');
  up.setAttribute('data-action', 'upload-asset');
  up.addEventListener('click', function () { requestUpload({}); });
  const byUrl = h('button', 'btn');
  byUrl.textContent = t('assets.url');
  byUrl.setAttribute('data-action', 'asset-by-url');
  byUrl.addEventListener('click', function () { addAssetByUrl(); });
  bar.appendChild(up);
  bar.appendChild(byUrl);
  pane.appendChild(bar);
  const assets = state.project.assets || [];
  if (!assets.length) {
    const empty = h('div', 'empty-hint');
    empty.textContent = t('assets.empty');
    pane.appendChild(empty);
    return;
  }
  const grid = h('div', 'pal-grid');
  for (const asset of assets) {
    const card = h('div', 'tpl-card');
    card.setAttribute('data-asset', asset.id);
    const img = h('img');
    img.src = asset.data;
    img.style.width = '100%';
    img.style.height = '74px';
    img.style.objectFit = 'cover';
    img.style.display = 'block';
    const meta = h('div', 'tpl-meta');
    const nm = h('div', 'tpl-name');
    nm.textContent = asset.name;
    const actions = h('div', 'row');
    const use = h('button', 'mini-btn');
    use.textContent = pick('استخدم', 'Use');
    use.addEventListener('click', function () { useAsset(asset.id); });
    const del = h('button', 'mini-btn');
    del.textContent = pick('حذف', 'Delete');
    del.addEventListener('click', function () {
      state.project.assets = state.project.assets.filter(function (a) { return a.id !== asset.id; });
      renderAssets();
      markDirty();
      message('toast.assetDeleted');
    });
    actions.appendChild(use);
    actions.appendChild(del);
    meta.appendChild(nm);
    meta.appendChild(actions);
    card.appendChild(img);
    card.appendChild(meta);
    pane.appendChild(card);
  }
}

function useAsset(assetId) {
  const node = state.selection.length ? findNode(state.selection[0]) : null;
  if (node && ['image', 'figure', 'avatar'].includes(node.type)) {
    pushHistory('asset');
    setProp(node.id, 'src', 'asset:' + assetId);
    afterChange();
    return;
  }
  insertFromPalette('image');
  const created = state.selection.length ? findNode(state.selection[0]) : null;
  if (created) {
    setProp(created.id, 'src', 'asset:' + assetId);
    afterChange();
  }
}

function createFileInput() {
  fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.style.display = 'none';
  fileInput.setAttribute('data-role', 'upload');
  document.body.appendChild(fileInput);
  fileInput.addEventListener('change', function () {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    handleUpload(file);
    fileInput.value = '';
  });
}

export function requestUpload(detail) {
  pendingUpload = detail || {};
  fileInput.click();
}

function handleUpload(file) {
  if (!file.type || file.type.indexOf('image/') !== 0) {
    toast(t('msg.notImage'));
    return;
  }
  if (file.size > 4 * 1024 * 1024) {
    toast(t('msg.assetTooBig'));
    return;
  }
  const reader = new FileReader();
  reader.onload = function () {
    const asset = addAsset({
      id: nextId('a'),
      name: file.name || 'image',
      type: file.type,
      size: file.size,
      data: String(reader.result)
    });
    renderAssets();
    const detail = pendingUpload || {};
    if (detail.propKey && state.selection.length) {
      pushHistory('asset');
      setProp(state.selection[0], detail.propKey, 'asset:' + asset.id);
    } else if (detail.key && state.selection.length) {
      pushHistory('asset');
      setStyle(state.selection, detail.key, asset.data, state.bp);
      rerenderStyles();
    } else if (detail.applyToNode) {
      pushHistory('asset');
      setProp(detail.applyToNode, 'src', 'asset:' + asset.id);
    } else {
      useAsset(asset.id);
    }
    pendingUpload = null;
    afterChange();
    message('toast.assetAdded');
  };
  reader.readAsDataURL(file);
}

function addAssetByUrl() {
  const url = window.prompt(pick('رابط الصورة', 'Image URL'), 'https://');
  if (!url) return;
  const asset = addAsset({ id: nextId('a'), name: url.split('/').pop() || 'image', type: 'image/remote', size: 0, data: url });
  renderAssets();
  markDirty();
  message('toast.assetAdded');
  return asset;
}

/* ------------------------------ pages ------------------------------ */

function renderPages() {
  const sel = document.getElementById('page-select');
  if (!sel) return;
  sel.innerHTML = '';
  for (const p of state.project.pages) {
    const opt = h('option');
    opt.value = p.id;
    opt.textContent = p.name;
    if (p.id === state.pageId) opt.selected = true;
    sel.appendChild(opt);
  }
  sel.setAttribute('data-page-count', String(state.project.pages.length));
}

export function addPage() {
  pushHistory('add-page');
  const lang = state.project.lang;
  let newPageId = nextId('p');
  while (state.project.pages.some(function (x) { return x.id === newPageId; })) {
    newPageId = nextId('p');
  }
  const p = {
    id: newPageId,
    name: (lang === 'ar' ? 'صفحة ' : 'Page ') + (state.project.pages.length + 1),
    slug: 'page-' + (state.project.pages.length + 1),
    nodes: []
  };
  state.project.pages.push(p);
  state.pageId = p.id;
  state.selection = [];
  renderPages();
  afterChange();
  message('toast.pageAdded');
  return p;
}

export function renamePage(id, name) {
  const p = pageById(id || state.pageId);
  if (!p) return false;
  pushHistory('rename-page');
  p.name = name || p.name;
  p.slug = (name || p.slug).trim().replace(/\s+/g, '-').replace(/[^\w\u0600-\u06FF\-]/g, '') || p.slug;
  renderPages();
  markDirty();
  return true;
}

export function deletePage(id) {
  if (state.project.pages.length <= 1) {
    toast(t('msg.onlyOnePage'));
    return false;
  }
  pushHistory('delete-page');
  const pid = id || state.pageId;
  state.project.pages = state.project.pages.filter(function (p) { return p.id !== pid; });
  if (state.pageId === pid) state.pageId = state.project.pages[0].id;
  state.selection = [];
  renderPages();
  afterChange();
  message('toast.pageDeleted');
  return true;
}

export function switchPage(id) {
  if (!pageById(id)) return false;
  state.pageId = id;
  state.selection = [];
  renderPages();
  afterChange();
  return true;
}

/* ------------------------------ dialogs ------------------------------ */

function openModal(title, bodyEl, buttons, opts) {
  const overlay = document.getElementById('overlay');
  const modal = document.getElementById('modal');
  document.getElementById('modal-title').textContent = title;
  const body = document.getElementById('modal-body');
  body.innerHTML = '';
  body.appendChild(bodyEl);
  const foot = document.getElementById('modal-foot');
  foot.innerHTML = '';
  for (const b of buttons || []) {
    const btn = h('button', 'btn' + (b.primary ? ' primary' : '') + (b.danger ? ' danger' : ''));
    btn.textContent = b.label;
    btn.setAttribute('data-modal-action', b.id || b.label);
    btn.addEventListener('click', function () {
      if (b.onClick) b.onClick();
      if (b.keepOpen !== true) closeModal();
    });
    foot.appendChild(btn);
  }
  modal.classList.toggle('wide', !!(opts && opts.wide));
  overlay.classList.remove('hidden');
  const firstInput = body.querySelector('input, select, textarea');
  if (firstInput) firstInput.focus();
  return modal;
}

export function closeModal() {
  document.getElementById('overlay').classList.add('hidden');
}

function isModalOpen() {
  return !document.getElementById('overlay').classList.contains('hidden');
}

function formRow(labelText, inputEl) {
  const wrap = h('div');
  const lab = h('label');
  lab.textContent = labelText;
  wrap.appendChild(lab);
  wrap.appendChild(inputEl);
  return wrap;
}

function textField(value, key) {
  const input = h('input', 'input');
  input.type = 'text';
  input.value = value || '';
  if (key) input.setAttribute('data-key', key);
  return input;
}

/* ------------------------------ commands ------------------------------ */

const IMPL = {
  'new-project': function () {
    const body = h('div', 'form-grid');
    const nameInput = textField('', 'new-project-name');
    const langSel = h('select', 'select');
    langSel.setAttribute('data-key', 'new-project-lang');
    [['ar', 'العربية (RTL)'], ['en', 'English (LTR)']].forEach(function (pair) {
      const o = h('option');
      o.value = pair[0];
      o.textContent = pair[1];
      langSel.appendChild(o);
    });
    const nameWrap = formRow(t('dialog.projectName'), nameInput);
    nameWrap.className = 'full';
    body.appendChild(nameWrap);
    body.appendChild(formRow(pick('لغة الصفحة', 'Page language'), langSel));
    openModal(t('dialog.newProject'), body, [
      { id: 'cancel', label: t('btn.cancel') },
      {
        id: 'create', label: t('dialog.newProject'), primary: true, onClick: function () {
          const proj = newProject({ name: nameInput.value || undefined, lang: langSel.value });
          useProject(proj);
          state.selection = [];
          renderPages();
          afterChange();
          autosave();
          toast(pick('مشروع جديد جاهز', 'New project ready'));
        }
      }
    ]);
    const hint = h('p');
    hint.textContent = t('dialog.newProjectHint');
    body.appendChild(hint);
    return true;
  },
  'open-project': function () {
    const list = readIndex();
    const body = h('div');
    if (!list.length) {
      const empty = h('p');
      empty.textContent = t('dialog.noProjects');
      body.appendChild(empty);
    }
    for (const item of list) {
      const rowEl = h('div', 'row between');
      rowEl.style.padding = '8px 0';
      rowEl.style.borderBottom = '1px dashed #22314c';
      const info = h('div');
      const nm = h('b');
      nm.textContent = item.name;
      const meta = h('div');
      meta.style.fontSize = '11px';
      meta.style.color = '#9fb0c9';
      meta.textContent = item.pages + ' pages · ' + item.nodes + ' elements · ' + new Date(item.updatedAt).toLocaleString();
      info.appendChild(nm);
      info.appendChild(meta);
      const acts = h('div', 'row');
      const open = h('button', 'btn');
      open.textContent = pick('فتح', 'Open');
      open.setAttribute('data-open-project', item.id);
      open.addEventListener('click', function () {
        const proj = loadProject(item.id);
        if (proj) {
          useProject(proj);
          state.selection = [];
          renderPages();
          afterChange();
          closeModal();
          toast(pick('تم فتح المشروع', 'Project opened'));
        }
      });
      const del = h('button', 'btn danger');
      del.textContent = t('btn.delete');
      del.addEventListener('click', function () {
        deleteProject(item.id);
        closeModal();
        IMPL['open-project']();
      });
      acts.appendChild(open);
      acts.appendChild(del);
      rowEl.appendChild(info);
      rowEl.appendChild(acts);
      body.appendChild(rowEl);
    }
    const importRow = h('div', 'row');
    importRow.style.marginTop = '12px';
    const importBtn = h('button', 'btn');
    importBtn.textContent = t('dialog.importFile');
    importBtn.addEventListener('click', function () { closeModal(); IMPL['import-json'](); });
    importRow.appendChild(importBtn);
    body.appendChild(importRow);
    openModal(t('dialog.openProject'), body, [{ id: 'close', label: t('btn.close') }]);
    return true;
  },
  save: function () {
    const ok = saveProject();
    updateSaveState();
    toast(ok ? t('toast.saved') : pick('تعذّر الحفظ', 'Save failed'));
    return ok;
  },
  'save-as': function () {
    const name = window.prompt(t('dialog.projectName'), state.project.name);
    if (!name) return false;
    state.project.name = name;
    state.project.id = nextId('prj');
    return IMPL.save();
  },
  'export-html': function () {
    openExportDialog();
    return true;
  },
  'export-all': function () {
    exportAllPages({ pretty: true });
    toast(t('toast.exported'));
    return true;
  },
  'export-json': function () {
    downloadFile((state.project.name || 'ebni-project') + '.json', projectJSON(), 'application/json');
    return true;
  },
  'import-json': function () {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    window.__lastFileInput = input;
    input.addEventListener('change', function () {
      const file = input.files && input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        const proj = importProject(String(reader.result));
        if (!proj) {
          toast(t('toast.invalidFile'));
          return;
        }
        state.selection = [];
        renderPages();
        afterChange();
        message('toast.imported');
      };
      reader.readAsText(file);
    });
    input.click();
    return true;
  },
  publish: function () {
    const url = previewUrl();
    const win = window.open(url, '_blank');
    if (!win) {
      const body = h('div');
      const p = h('p');
      p.textContent = pick('المتصفح منع فتح النافذة. الصفحة جاهزة أدناه.', 'The browser blocked the tab. The page is ready below.');
      const frame = h('iframe', 'preview-frame');
      frame.src = url;
      body.appendChild(p);
      body.appendChild(frame);
      openModal(t('preview.title'), body, [{ id: 'close', label: t('btn.close') }], { wide: true });
    } else {
      message('toast.published');
    }
    return true;
  },
  preview: function () {
    const url = previewUrl();
    const body = h('div');
    const bar = h('div', 'row');
    const devices = [['desktop', 'سطح المكتب'], ['tablet', 'تابلت'], ['phone', 'موبايل']];
    const frame = h('iframe', 'preview-frame');
    frame.src = url;
    for (const d of devices) {
      const b = h('button', 'btn');
      b.textContent = getLang() === 'en' ? d[0] : d[1];
      b.setAttribute('data-preview-device', d[0]);
      b.addEventListener('click', function () {
        frame.style.width = d[0] === 'desktop' ? '100%' : d[0] === 'tablet' ? '820px' : '420px';
      });
      bar.appendChild(b);
    }
    const open = h('button', 'btn primary');
    open.textContent = t('preview.open');
    open.addEventListener('click', function () { window.open(url, '_blank'); });
    bar.appendChild(open);
    body.appendChild(bar);
    body.appendChild(frame);
    openModal(t('preview.title'), body, [{ id: 'close', label: t('btn.close') }], { wide: true });
    return true;
  },
  'show-code': function () {
    const body = h('div');
    const tabs = h('div', 'row');
    const pre = h('pre');
    const p = page();
    const html = pageHtmlString(p);
    const css = nodeCss(p.nodes, { mode: 'export' });
    pre.textContent = html;
    pre.setAttribute('data-code', 'html');
    const htmlBtn = h('button', 'btn');
    htmlBtn.setAttribute('data-code-tab', 'html');
    htmlBtn.textContent = 'HTML';
    htmlBtn.addEventListener('click', function () { pre.textContent = html; pre.setAttribute('data-code', 'html'); });
    const cssBtn = h('button', 'btn');
    cssBtn.setAttribute('data-code-tab', 'css');
    cssBtn.textContent = 'CSS';
    cssBtn.addEventListener('click', function () { pre.textContent = css; pre.setAttribute('data-code', 'css'); });
    const copy = h('button', 'btn');
    copy.textContent = t('code.copy');
    copy.setAttribute('data-action', 'copy-code');
    copy.addEventListener('click', function () {
      copyText(pre.textContent);
      message('msg.copiedCode');
    });
    const dl = h('button', 'btn');
    dl.setAttribute('data-action', 'code-download');
    dl.textContent = t('code.download');
    dl.addEventListener('click', function () { exportPage(); message('toast.exported'); });
    tabs.appendChild(htmlBtn);
    tabs.appendChild(cssBtn);
    tabs.appendChild(copy);
    tabs.appendChild(dl);
    body.appendChild(tabs);
    body.appendChild(pre);
    openModal(t('code.title'), body, [{ id: 'close', label: t('btn.close') }], { wide: true });
    return true;
  },
  help: function () {
    const body = h('div');
    body.innerHTML = '<p><b>ابني</b> باني مواقع كامل يعمل في المتصفح: تسحب العنصر من المكتبة إلى الصفحة، تختاره، وتعدّل خصائصه من اليمين. كل شيء يُحفظ تلقائيًا في هذا المتصفح.</p>'
      + '<h3>الخطوات</h3><ol>'
      + '<li>اختر قالبًا من تبويب «قوالب» أو ابدأ بصفحة فارغة.</li>'
      + '<li>اسحب عنصرًا من «عناصر» وأفلته في الصفحة أو داخل قسم.</li>'
      + '<li>اضغط على العنصر لتظهر خصائصه: النص، الصورة، اللون، المسافات…</li>'
      + '<li>بدّل بين سطح المكتب والتابلت والموبايل لتخصيص كل مقاس على حدة.</li>'
      + '<li>اضغط «تصدير» لتنزيل ملف HTML واحد يعمل في أي متصفح.</li>'
      + '</ol>'
      + '<h3>ملاحظات</h3><ul>'
      + '<li>الحفظ تلقائي في المتصفح؛ وملف المشروع (.json) يعمل كنسخة احتياطية.</li>'
      + '<li>الصور تُحفظ داخل المشروع كبيانات، بحد ٤ ميجابايت للصورة.</li>'
      + '<li>لا يوجد خادم: النماذج تُرسل عبر رابط النموذج إن وضعت له رابطًا، وإلا فهي للعرض فقط.</li>'
      + '</ul>';
    openModal(t('help.title'), body, [{ id: 'close', label: t('btn.close') }]);
    return true;
  },
  shortcuts: function () {
    const body = h('div');
    for (const group of SHORTCUT_GROUPS) {
      const title = h('h3');
      title.textContent = pick(group.ar, group.en);
      body.appendChild(title);
      for (const id of group.ids) {
        const keys = keysFor(id);
        if (!keys.length) continue;
        const rowEl = h('div', 'kv');
        const a = h('span');
        a.textContent = commandLabel(id, getLang());
        const b = h('span', 'mono');
        b.textContent = shortcutOf(id);
        rowEl.appendChild(a);
        rowEl.appendChild(b);
        body.appendChild(rowEl);
      }
    }
    openModal(t('shortcut.title'), body, [{ id: 'close', label: t('btn.close') }], { wide: true });
    return true;
  },
  'toggle-lang': function () {
    const next = getLang() === 'ar' ? 'en' : 'ar';
    setLang(next);
    state.ui.lang = next;
    writeUi(state.ui);
    document.getElementById('lang-label').textContent = next === 'ar' ? 'EN' : 'ع';
    applyI18n(document);
    renderPalette();
    renderLayers();
    renderTemplates();
    renderAssets();
    renderRight();
    message('toast.langSwitched');
    return true;
  },
  'toggle-editor-theme': function () {
    state.ui.editorTheme = state.ui.editorTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-editor', state.ui.editorTheme);
    writeUi(state.ui);
    return true;
  },
  'toggle-left': function () {
    state.ui.leftOpen = !state.ui.leftOpen;
    document.getElementById('left-panel').classList.toggle('collapsed', !state.ui.leftOpen);
    writeUi(state.ui);
    return true;
  },
  'toggle-right': function () {
    state.ui.rightOpen = !state.ui.rightOpen;
    document.getElementById('right-panel').classList.toggle('collapsed', !state.ui.rightOpen);
    writeUi(state.ui);
    return true;
  },
  'toggle-grid': function () {
    state.ui.grid = !state.ui.grid;
    const chk = document.getElementById('chk-grid');
    if (chk) chk.checked = state.ui.grid;
    refresh();
    writeUi(state.ui);
    return true;
  },
  'toggle-snap': function () {
    state.ui.snap = !state.ui.snap;
    const chk = document.getElementById('chk-snap');
    if (chk) chk.checked = state.ui.snap;
    writeUi(state.ui);
    return true;
  },
  'toggle-outline': function () {
    state.ui.outline = !state.ui.outline;
    const chk = document.getElementById('chk-outline');
    if (chk) chk.checked = state.ui.outline;
    refresh();
    writeUi(state.ui);
    return true;
  },
  undo: function () {
    const ok = undo();
    if (ok) {
      afterChange();
      message('toast.undone');
    }
    return ok;
  },
  redo: function () {
    const ok = redo();
    if (ok) {
      afterChange();
      message('toast.redone');
    }
    return ok;
  },
  duplicate: function () {
    if (!state.selection.length) { message('toast.noSelection'); return false; }
    pushHistory('duplicate');
    const newIds = [];
    for (const id of state.selection.slice()) {
      const node = findNode(id);
      if (!node) continue;
      const copy = cloneWithNewIds(node);
      const parent = findParent(id);
      insertNode(copy, parent && parent.parent ? parent.parent.id : null, parent ? parent.index + 1 : 0);
      newIds.push(copy.id);
    }
    state.selection = newIds;
    afterChange();
    return true;
  },
  delete: function () {
    if (!state.selection.length) { message('toast.noSelection'); return false; }
    pushHistory('delete');
    for (const id of state.selection.slice()) removeNode(id);
    state.selection = [];
    afterChange();
    message('toast.deleted');
    return true;
  },
  copy: function () {
    if (!state.selection.length) { message('toast.noSelection'); return false; }
    const node = findNode(state.selection[0]);
    state.clipboard = JSON.parse(JSON.stringify(node));
    message('toast.copied');
    return true;
  },
  cut: function () {
    IMPL.copy();
    return IMPL.delete();
  },
  paste: function () {
    if (!state.clipboard) return false;
    pushHistory('paste');
    const copy = cloneWithNewIds(state.clipboard);
    const spot = targetForInsert();
    insertNode(copy, spot.parentId, spot.index);
    state.selection = [copy.id];
    afterChange();
    return true;
  },
  'select-all': function () {
    const p = page();
    state.selection = p ? p.nodes.map(function (n) { return n.id; }) : [];
    refresh();
    renderLayers();
    renderRight();
    updateStatus();
    return true;
  },
  deselect: function () {
    if (isEditing()) { stopEdit(true); refresh(); return true; }
    if (isModalOpen()) { closeModal(); return true; }
    state.selection = [];
    refresh();
    renderLayers();
    renderRight();
    updateStatus();
    return true;
  },
  'edit-text': function () {
    if (!state.selection.length) return false;
    return startEdit(state.selection[0]);
  },
  'move-up': function () { return moveSelected(-1); },
  'move-down': function () { return moveSelected(1); },
  indent: function () {
    if (!state.selection.length) return false;
    const node = findNode(state.selection[0]);
    const parent = findParent(node.id);
    if (!parent) return false;
    const siblings = parent.list;
    if (parent.index === 0) return false;
    const target = siblings[parent.index - 1];
    if (!isContainer(target.type)) return false;
    pushHistory('indent');
    moveNode(node.id, target.id, target.children.length);
    afterChange();
    return true;
  },
  outdent: function () {
    if (!state.selection.length) return false;
    const node = findNode(state.selection[0]);
    const parent = findParent(node.id);
    if (!parent || !parent.parent) return false;
    const grand = findParent(parent.parent.id);
    pushHistory('outdent');
    moveNode(node.id, grand && grand.parent ? grand.parent.id : null, grand ? grand.index + 1 : 0);
    afterChange();
    return true;
  },
  'move-first': function () { return moveToEdge('first'); },
  'move-last': function () { return moveToEdge('last'); },
  'align-start': function () { return quickStyle({ textAlign: 'start' }); },
  'align-center': function () { return quickStyle({ textAlign: 'center' }); },
  'align-end': function () { return quickStyle({ textAlign: 'end' }); },
  'zoom-in': function () { setZoom(state.zoom + 0.1); message('toast.zoomed', { n: Math.round(state.zoom * 100) }); return true; },
  'zoom-out': function () { setZoom(state.zoom - 0.1); message('toast.zoomed', { n: Math.round(state.zoom * 100) }); return true; },
  'zoom-fit': function () {
    const scroll = document.getElementById('canvas-scroll');
    const avail = scroll.clientWidth - 60;
    setZoom(Math.min(1, avail / BP_WIDTH[state.bp]));
    return true;
  },
  'zoom-reset': function () { setZoom(1); return true; },
  'bp-desktop': function () { return setBp('desktop'); },
  'bp-tablet': function () { return setBp('tablet'); },
  'bp-phone': function () { return setBp('phone'); },
  'add-page': function () { return !!addPage(); },
  'rename-page': function () {
    const p = page();
    const name = window.prompt(t('dialog.projectName'), p.name);
    if (!name) return false;
    return renamePage(p.id, name);
  },
  'delete-page': function () { return deletePage(state.pageId); },
  'clear-page': function () {
    const p = page();
    if (!p) return false;
    pushHistory('clear-page');
    p.nodes = [];
    state.selection = [];
    afterChange();
    message('toast.cleared');
    return true;
  },
  snapshot: function () {
    saveSnapshot(new Date().toLocaleString());
    message('toast.snapshot');
    return true;
  },
  'toggle-lock': function () {
    if (!state.selection.length) return false;
    pushHistory('lock');
    for (const n of state.selection.map(function (id) { return findNode(id); })) {
      if (n) n.locked = !n.locked;
    }
    afterChange();
    return true;
  },
  'toggle-hidden': function () {
    if (!state.selection.length) return false;
    pushHistory('hide');
    for (const n of state.selection.map(function (id) { return findNode(id); })) {
      if (n) n.hidden = !n.hidden;
    }
    afterChange();
    return true;
  },
  'reset-styles': function () {
    if (!state.selection.length) return false;
    pushHistory('reset-styles');
    for (const n of state.selection.map(function (id) { return findNode(id); })) {
      if (n) n.style = { desktop: {}, tablet: {}, phone: {} };
    }
    afterChange();
    message('toast.resetAll');
    return true;
  },
  'run-checks': function () {
    setRightTab('checks');
    renderRight();
    return true;
  },
  'toggle-node-name': function () {
    if (!state.selection.length) return false;
    const node = findNode(state.selection[0]);
    const name = window.prompt(t('dialog.renameNode'), node.name || '');
    if (name === null) return false;
    pushHistory('rename');
    node.name = name;
    afterChange();
    return true;
  },
  'close-modal': function () { closeModal(); return true; },
  fullscreen: function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(function () {});
    return true;
  },
  'focus-canvas': function () { canvas().focus(); return true; },
  'open-assets': function () { switchLeftPane('assets'); return true; },
  'add-asset': function () { requestUpload({}); return true; },
  'toggle-palette': function () {
    switchLeftPane('palette');
    const input = document.getElementById('element-search');
    if (input) input.focus();
    return true;
  }
};

function quickStyle(styleObj) {
  if (!state.selection.length) return false;
  pushHistory('quick-style');
  for (const key of Object.keys(styleObj)) setStyle(state.selection, key, styleObj[key], state.bp);
  rerenderStyles();
  afterChange({ rerender: false });
  return true;
}

function moveSelected(delta) {
  if (!state.selection.length) return false;
  const node = findNode(state.selection[0]);
  const parent = findParent(node.id);
  if (!parent) return false;
  const next = parent.index + delta;
  if (next < 0 || next >= parent.list.length) return false;
  pushHistory('move');
  moveNode(node.id, parent.parent ? parent.parent.id : null, next + (delta > 0 ? 1 : 0));
  afterChange();
  return true;
}

function moveToEdge(edge) {
  if (!state.selection.length) return false;
  const node = findNode(state.selection[0]);
  const parent = findParent(node.id);
  if (!parent) return false;
  pushHistory('move');
  moveNode(node.id, parent.parent ? parent.parent.id : null, edge === 'first' ? 0 : parent.list.length);
  afterChange();
  return true;
}

export function setBp(bp) {
  if (!['desktop', 'tablet', 'phone'].includes(bp)) return false;
  state.bp = bp;
  document.querySelectorAll('.bp-btn').forEach(function (b) {
    const on = b.getAttribute('data-bp') === bp;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  refresh();
  renderRight();
  updateStatus();
  return true;
}

export function runCommand(id) {
  const fn = IMPL[id];
  if (!fn) return false;
  try {
    return fn();
  } catch (e) {
    toast('Error: ' + (e && e.message ? e.message : String(e)));
    return false;
  }
}

/* ------------------------------ bindings ------------------------------ */

function bindTopbar() {
  document.querySelectorAll('[data-cmd]').forEach(function (el) {
    const id = el.getAttribute('data-cmd');
    if (el.tagName === 'INPUT') return;
    el.addEventListener('click', function (ev) {
      ev.preventDefault();
      runCommand(id);
    });
  });
  document.getElementById('page-select').addEventListener('change', function (ev) {
    switchPage(ev.target.value);
  });
  document.querySelectorAll('.bp-btn').forEach(function (b) {
    b.addEventListener('click', function () { setBp(b.getAttribute('data-bp')); });
  });
}

function bindPanelTabs() {
  document.querySelectorAll('.ptab[data-pane]').forEach(function (b) {
    b.addEventListener('click', function () { switchLeftPane(b.getAttribute('data-pane')); });
  });
  document.querySelectorAll('.ptab[data-rtab]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.ptab[data-rtab]').forEach(function (x) {
        x.classList.toggle('active', x === b);
        x.setAttribute('aria-selected', x === b ? 'true' : 'false');
      });
      setRightTab(b.getAttribute('data-rtab'));
    });
  });
  const search = document.getElementById('element-search');
  if (search) {
    search.addEventListener('input', function () {
      searchTerm = search.value;
      renderPalette();
    });
  }
}

export function switchLeftPane(pane) {
  state.ui.leftPane = pane;
  document.querySelectorAll('.ptab[data-pane]').forEach(function (b) {
    const on = b.getAttribute('data-pane') === pane;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  document.querySelectorAll('#left-panel .pane').forEach(function (p) {
    p.classList.toggle('hidden', p.id !== 'pane-' + pane);
  });
  const search = document.querySelector('.panel-search');
  if (search) search.style.display = pane === 'palette' ? '' : 'none';
  writeUi(state.ui);
}

function bindStageTools() {
  ['chk-grid', 'chk-snap', 'chk-outline'].forEach(function (id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.checked = id === 'chk-grid' ? state.ui.grid : id === 'chk-snap' ? state.ui.snap : state.ui.outline;
    el.addEventListener('change', function () {
      if (id === 'chk-grid') { state.ui.grid = el.checked; refresh(); }
      if (id === 'chk-snap') { state.ui.snap = el.checked; }
      if (id === 'chk-outline') { state.ui.outline = el.checked; refresh(); }
      writeUi(state.ui);
    });
  });
}

function bindKeyboard() {
  document.addEventListener('keydown', function (e) {
    const target = e.target;
    const inField = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
    if (inField && !(e.ctrlKey || e.metaKey) && e.key !== 'Escape') return;
    if (isEditing() && !(e.ctrlKey || e.metaKey)) return;
    const cmd = commandForEvent(e);
    if (!cmd) {
      if (state.selection.length && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && !e.altKey && !e.ctrlKey) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        if (e.key === 'ArrowUp') nudgeSelection(0, -step);
        if (e.key === 'ArrowDown') nudgeSelection(0, step);
        if (e.key === 'ArrowLeft') nudgeSelection(-step, 0);
        if (e.key === 'ArrowRight') nudgeSelection(step, 0);
      }
      return;
    }
    if (inField && (cmd.id === 'delete' || cmd.id === 'copy' || cmd.id === 'paste' || cmd.id === 'cut' || cmd.id === 'select-all')) return;
    e.preventDefault();
    runCommand(cmd.id);
  });
}

function bindEvents() {
  window.addEventListener('ebni:changed', function () {
    markDirty();
  });
  window.addEventListener('ebni:message', function (ev) {
    if (ev.detail && ev.detail.key) message(ev.detail.key);
  });
  window.addEventListener('ebni:contextmenu', function (ev) {
    openContextMenu(ev.detail.x, ev.detail.y, ev.detail.id);
  });
  window.addEventListener('ebni:request-upload', function (ev) {
    requestUpload(ev.detail || {});
  });
  window.addEventListener('ebni:open-assets', function () {
    switchLeftPane('assets');
  });
  window.addEventListener('ebni:add-page', function () { addPage(); });
  window.addEventListener('ebni:delete-page', function (ev) { deletePage(ev.detail.id); });
  window.addEventListener('ebni:rename-page', function (ev) {
    const p = pageById(ev.detail.id);
    const name = window.prompt(t('dialog.projectName'), p.name);
    if (name) renamePage(p.id, name);
  });
  window.addEventListener('ebni:fix', function (ev) {
    const check = ev.detail.check;
    if (check === 'alt-missing') {
      const node = findNode(ev.detail.targetId);
      if (node) {
        pushHistory('fix-alt');
        setProp(node.id, 'alt', pick('صورة توضيحية', 'Descriptive image'));
        afterChange();
        renderRight();
      }
    } else if (check === 'heading-fix') {
      const node = findNode(ev.detail.targetId);
      if (node) {
        pushHistory('fix-heading');
        setProp(node.id, 'level', 1);
        afterChange();
        renderRight();
      }
    } else if (ev.detail.targetId) {
      selectNode(ev.detail.targetId, false);
      renderLayers();
      renderRight();
    }
  });
  document.getElementById('overlay').addEventListener('click', function (ev) {
    if (ev.target.id === 'overlay') closeModal();
  });
  document.addEventListener('click', function (ev) {
    const menu = document.getElementById('ctx-menu');
    if (menu && !menu.classList.contains('hidden') && !menu.contains(ev.target)) menu.classList.add('hidden');
  });
  window.addEventListener('beforeunload', function (e) {
    if (state.dirty) {
      saveProject();
      e.preventDefault();
      e.returnValue = '';
    }
  });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden' && state.dirty) saveProject();
  });
}

function openContextMenu(x, y, id) {
  const menu = document.getElementById('ctx-menu');
  menu.innerHTML = '';
  const items = [
    ['duplicate', 'Ctrl+D'],
    ['copy', 'Ctrl+C'],
    ['paste', 'Ctrl+V'],
    ['delete', 'Del'],
    ['sep'],
    ['move-up', 'Alt+↑'],
    ['move-down', 'Alt+↓'],
    ['indent', 'Ctrl+]'],
    ['outdent', 'Ctrl+['],
    ['sep'],
    ['toggle-lock', ''],
    ['toggle-hidden', ''],
    ['edit-text', 'Enter'],
    ['reset-styles', ''],
    ['run-checks', '']
  ];
  for (const item of items) {
    if (item[0] === 'sep') {
      menu.appendChild(h('div', 'ctx-sep'));
      continue;
    }
    const btn = h('button', 'ctx-item');
    btn.setAttribute('data-ctx', item[0]);
    const label = h('span');
    label.textContent = commandLabel(item[0], getLang());
    const sc = h('span', 'sc');
    sc.textContent = item[1];
    btn.appendChild(label);
    btn.appendChild(sc);
    btn.addEventListener('click', function () {
      menu.classList.add('hidden');
      runCommand(item[0]);
    });
    menu.appendChild(btn);
  }
  menu.classList.remove('hidden');
  menu.style.left = Math.min(window.innerWidth - 210, x) + 'px';
  menu.style.top = Math.min(window.innerHeight - 340, y) + 'px';
}

function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(function () {});
    return true;
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  ta.remove();
  return true;
}

function openExportDialog() {
  const body = h('div');
  const hint = h('p');
  hint.textContent = t('export.hint');
  body.appendChild(hint);
  const opts = { pretty: true, runtime: true, fonts: true };
  const rows = [
    ['pretty', t('export.pretty')],
    ['runtime', t('export.runtime')],
    ['fonts', t('export.inline')]
  ];
  for (const r of rows) {
    const rowEl = h('label', 'toggle');
    rowEl.style.padding = '6px 0';
    const span = h('span');
    span.textContent = r[1];
    const sw = h('label', 'switch');
    const input = h('input');
    input.type = 'checkbox';
    input.checked = opts[r[0]];
    input.setAttribute('data-export-option', r[0]);
    input.addEventListener('change', function () { opts[r[0]] = input.checked; });
    const track = h('span');
    sw.appendChild(input);
    sw.appendChild(track);
    rowEl.appendChild(span);
    rowEl.appendChild(sw);
    body.appendChild(rowEl);
  }
  const statsLine = h('p');
  const st = summarizeChecks();
  statsLine.textContent = pick('الصفحة: ', 'Page: ') + page().name + ' · ' + countNodes() + pick(' عنصر', ' elements') + ' · ' + st.errors + pick(' مشكلة', ' errors');
  body.appendChild(statsLine);
  openModal(t('export.title'), body, [
    { id: 'close', label: t('btn.close') },
    { id: 'all', label: t('export.allPages'), onClick: function () { exportAllPages(opts); message('toast.exported'); } },
    { id: 'export', label: t('btn.download'), primary: true, onClick: function () { exportPage(null, opts); message('toast.exported'); } }
  ]);
}

/* ------------------------------ test surface ------------------------------ */

export const Ebni = {
  ready: false,
  state: state,
  run: runCommand,
  insert: insertFromPalette,
  select: function (id, additive) { selectNode(id, additive); renderLayers(); renderRight(); },
  setBp: setBp,
  setZoom: setZoom,
  refresh: refresh,
  renderRight: renderRight,
  renderPalette: renderPalette,
  renderLayers: renderLayers,
  renderTemplates: renderTemplates,
  renderAssets: renderAssets,
  switchLeftPane: switchLeftPane,
  setRightTab: function (tab) { setRightTab(tab); },
  template: applyTemplateToPage,
  page: page,
  node: findNode,
  countNodes: countNodes,
  checks: runChecks,
  exportHtml: function (opts) { return buildDocument(state.project, page(), opts || {}); },
  exportPage: exportPage,
  applyStyle: function (key, value, bp) {
    setStyle(state.selection, key, value, bp || state.bp);
    rerenderStyles();
    refresh();
    markDirty();
    return true;
  },
  applyProp: function (key, value) {
    if (!state.selection.length) return false;
    setProp(state.selection[0], key, value);
    refresh();
    markDirty();
    return true;
  },
  save: function () { return saveProject(); },
  projectJSON: function () { return projectJSON(); },
  stats: function () { return stats(); },
  themeCss: function () { return (document.getElementById('canvas-theme-css') || {}).textContent || ''; },
  isContainer: isContainer,
  projects: readIndex,
  addPage: addPage,
  deletePage: deletePage,
  switchPage: switchPage,
  renamePage: renamePage,
  toast: toast,
  editText: function (id) { return startEdit(id || state.selection[0]); },
  stopEdit: function (commit) { stopEdit(commit); refresh(); },
  undo: function () { return runCommand('undo'); },
  redo: function () { return runCommand('redo'); },
  startEdit: startEdit,
  reset: function () {
    try { localStorage.clear(); } catch (e) { /* ignore */ }
    const proj = newProject({ lang: 'ar' });
    useProject(proj);
    state.selection = [];
    state.snapshots = [];
    state.clipboard = null;
    state.styleClip = null;
    state.bp = 'desktop';
    state.zoom = 1;
    state.ui.grid = false;
    state.ui.snap = true;
    state.ui.outline = true;
    state.ui.lang = 'ar';
    setLang('ar');
    const label = document.getElementById('lang-label');
    if (label) label.textContent = 'EN';
    const search = document.getElementById('element-search');
    if (search) search.value = '';
    searchTerm = '';
    document.getElementById('overlay').classList.add('hidden');
    document.getElementById('ctx-menu').classList.add('hidden');
    switchLeftPane('palette');
    setRightTab('style');
    document.querySelectorAll('.bp-btn').forEach(function (b) {
      const on = b.getAttribute('data-bp') === 'desktop';
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    document.getElementById('left-panel').classList.remove('collapsed');
    document.getElementById('right-panel').classList.remove('collapsed');
    applyI18n(document);
    renderPages();
    renderPalette();
    renderLayers();
    renderTemplates();
    renderAssets();
    refresh();
    renderRight();
    updateStatus();
    updateSaveState();
    runCommand('zoom-fit');
    return true;
  }
};

window.Ebni = Ebni;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
