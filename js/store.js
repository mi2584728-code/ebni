// Project model, tree operations, undo/redo and browser storage.
// Everything lives in the browser: no server, no account, no network calls.

export const BPS = ['desktop', 'tablet', 'phone'];
export const CONTAINER_TYPES = new Set(['section', 'container', 'row', 'column', 'grid', 'stack', 'card', 'hero', 'header', 'footer', 'aside', 'form']);
export const BP_WIDTH = { desktop: 1200, tablet: 820, phone: 420 };
export const BP_MEDIA = { tablet: '(max-width: 1024px)', phone: '(max-width: 640px)' };

const STORE_INDEX = 'ebni.projects';
const STORE_ONE = 'ebni.project.';
const STORE_UI = 'ebni.ui';
const HISTORY_LIMIT = 80;

export const state = {
  project: null,
  pageId: null,
  selection: [],
  bp: 'desktop',
  zoom: 1,
  dirty: false,
  clipboard: null,
  styleClip: null,
  undoStack: [],
  redoStack: [],
  ui: {
    lang: 'ar',
    editorTheme: 'dark',
    grid: false,
    snap: true,
    outline: true,
    leftPane: 'palette',
    rightTab: 'style',
    leftOpen: true,
    rightOpen: true
  },
  snapshots: [],
  lastMessage: ''
};

let idCounter = 1;

export function nextId(prefix) {
  const p = prefix || 'n';
  idCounter += 1;
  return p + idCounter.toString(36);
}

export function resetIds(project) {
  let max = 0;
  const seen = [];
  walkNodes(project.pages, function (node) {
    seen.push(node.id);
  });
  for (const p of project.pages) {
    seen.push(p.id);
    for (const a of project.assets || []) seen.push(a.id);
  }
  for (const id of seen) {
    const m = /^n([0-9a-z]+)$/.exec(id || '');
    if (m) {
      const v = parseInt(m[1], 36);
      if (v > max) max = v;
    }
  }
  // The counter only ever moves forward, so a fresh project can never reuse an id
  // that a page or an asset already holds.
  idCounter = Math.max(idCounter, max);
}

export function defaultTheme() {
  return {
    primary: '#2563eb',
    primaryText: '#ffffff',
    text: '#111827',
    muted: '#6b7280',
    background: '#ffffff',
    surface: '#f8fafc',
    border: '#e2e8f0',
    font: 'cairo',
    radius: 12,
    space: 8,
    shadow: 'soft',
    container: 1120
  };
}

export function newProject(opts) {
  const o = opts || {};
  const lang = o.lang === 'en' ? 'en' : 'ar';
  const pageId = nextId('p');
  const project = {
    v: 1,
    id: nextId('prj'),
    name: o.name || (lang === 'ar' ? 'مشروعي' : 'My project'),
    lang: lang,
    dir: lang === 'ar' ? 'rtl' : 'ltr',
    theme: defaultTheme(),
    pages: [{
      id: pageId,
      name: lang === 'ar' ? 'الرئيسية' : 'Home',
      slug: 'index',
      nodes: []
    }],
    assets: [],
    meta: {
      title: '',
      description: '',
      favicon: '',
      ogImage: '',
      lang: lang,
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      canonical: '',
      robots: 'index,follow'
    },
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  state.project = project;
  state.pageId = pageId;
  state.selection = [];
  state.undoStack = [];
  state.redoStack = [];
  state.snapshots = [];
  state.dirty = false;
  return project;
}

export function page() {
  if (!state.project) return null;
  return state.project.pages.find(function (p) { return p.id === state.pageId; }) || state.project.pages[0];
}

export function pageById(id) {
  return state.project.pages.find(function (p) { return p.id === id; }) || null;
}

export function walkNodes(pages, fn) {
  for (const p of pages) {
    for (const node of p.nodes) walkNode(node, fn, p);
  }
}

export function walkNode(node, fn, p) {
  fn(node, p);
  for (const child of node.children || []) walkNode(child, fn, p);
}

export function eachNode(fn) {
  if (!state.project) return;
  walkNodes(state.project.pages, fn);
}

export function findNode(id, list) {
  const nodes = list || (page() ? page().nodes : []);
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children && node.children.length) {
      const hit = findNode(id, node.children);
      if (hit) return hit;
    }
  }
  return null;
}

export function findParent(id) {
  const nodes = page() ? page().nodes : [];
  function scan(list, parent) {
    for (let i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return { list: list, index: i, parent: parent };
      if (list[i].children && list[i].children.length) {
        const hit = scan(list[i].children, list[i]);
        if (hit) return hit;
      }
    }
    return null;
  }
  return scan(nodes, null);
}

export function nodePath(id) {
  const chain = [];
  const nodes = page() ? page().nodes : [];
  function scan(list, trail) {
    for (const node of list) {
      const next = trail.concat([node]);
      if (node.id === id) return next;
      if (node.children && node.children.length) {
        const hit = scan(node.children, next);
        if (hit) return hit;
      }
    }
    return null;
  }
  const found = scan(nodes, []);
  if (!found) return chain;
  return found;
}

export function countNodes() {
  let n = 0;
  if (!state.project) return 0;
  eachNode(function () { n += 1; });
  return n;
}

export function createNode(type, def) {
  return {
    id: nextId('n'),
    type: type,
    name: def && def.name ? def.name : '',
    props: def && def.props ? JSON.parse(JSON.stringify(def.props)) : {},
    style: { desktop: {}, tablet: {}, phone: {} },
    children: [],
    locked: false,
    hidden: false
  };
}

export function insertNode(node, parentId, index) {
  const p = page();
  if (!p) return null;
  if (!parentId) {
    const at = typeof index === 'number' ? index : p.nodes.length;
    p.nodes.splice(at, 0, node);
    return node;
  }
  const parent = findNode(parentId);
  if (!parent) return null;
  if (!CONTAINER_TYPES.has(parent.type)) return null;
  if (!parent.children) parent.children = [];
  const at = typeof index === 'number' ? index : parent.children.length;
  parent.children.splice(at, 0, node);
  return node;
}

export function detachNode(id) {
  const hit = findParent(id);
  if (!hit) return null;
  const node = hit.list[hit.index];
  hit.list.splice(hit.index, 1);
  return { node: node, parent: hit.parent, index: hit.index };
}

export function removeNode(id) {
  const hit = findParent(id);
  if (!hit) return false;
  hit.list.splice(hit.index, 1);
  state.selection = state.selection.filter(function (s) { return s !== id; });
  return true;
}

export function cloneWithNewIds(node) {
  const copy = JSON.parse(JSON.stringify(node));
  walkNode(copy, function (n) {
    n.id = nextId('n');
  });
  return copy;
}

export function moveNode(id, parentId, index) {
  const hit = findParent(id);
  if (!hit) return false;
  const node = hit.list[hit.index];
  if (parentId && isDescendant(node, parentId)) return false;
  if (parentId) {
    const target = findNode(parentId);
    if (!target || !CONTAINER_TYPES.has(target.type)) return false;
  }
  hit.list.splice(hit.index, 1);
  let targetIndex = index;
  const fromParent = hit.parent ? hit.parent.id : null;
  const toParent = parentId || null;
  if (fromParent === toParent && hit.index < index) targetIndex -= 1;
  insertNode(node, parentId, targetIndex);
  return true;
}

export function isDescendant(node, id) {
  if (!node.children) return false;
  for (const child of node.children) {
    if (child.id === id) return true;
    if (isDescendant(child, id)) return true;
  }
  return false;
}

export function setProp(id, key, value) {
  const node = findNode(id);
  if (!node) return;
  node.props[key] = value;
}

export function setStyle(ids, key, value, bp) {
  const breakpoint = bp || state.bp;
  const list = Array.isArray(ids) ? ids : [ids];
  for (const id of list) {
    const node = findNode(id);
    if (!node) continue;
    if (!node.style) node.style = { desktop: {}, tablet: {}, phone: {} };
    if (!node.style[breakpoint]) node.style[breakpoint] = {};
    if (value === null || value === undefined || value === '') {
      delete node.style[breakpoint][key];
    } else {
      node.style[breakpoint][key] = value;
    }
  }
}

export function styleAt(node, bp) {
  if (!node.style) return {};
  return node.style[bp || 'desktop'] || {};
}

// desktop is the base; tablet and phone override it, matching the export cascade.
export function effectiveStyle(node, bp) {
  const base = Object.assign({}, styleAt(node, 'desktop'));
  if (bp === 'tablet' || bp === 'phone') Object.assign(base, styleAt(node, 'tablet'));
  if (bp === 'phone') Object.assign(base, styleAt(node, 'phone'));
  return base;
}

export function hasOverride(node, key, bp) {
  const s = styleAt(node, bp);
  return Object.prototype.hasOwnProperty.call(s, key);
}

export function snapshotPages() {
  return JSON.stringify({ pages: state.project.pages, pageId: state.pageId });
}

export function pushHistory(label) {
  if (!state.project) return;
  state.undoStack.push({ label: label || '', data: snapshotPages() });
  if (state.undoStack.length > HISTORY_LIMIT) state.undoStack.shift();
  state.redoStack = [];
  state.dirty = true;
}

export function restore(data) {
  const parsed = JSON.parse(data);
  state.project.pages = parsed.pages;
  state.pageId = parsed.pageId;
  if (!pageById(state.pageId) && state.project.pages.length) state.pageId = state.project.pages[0].id;
  const valid = new Set();
  eachNode(function (n) { valid.add(n.id); });
  state.selection = state.selection.filter(function (id) { return valid.has(id); });
}

export function undo() {
  if (!state.undoStack.length) return false;
  state.redoStack.push({ label: '', data: snapshotPages() });
  const entry = state.undoStack.pop();
  restore(entry.data);
  state.dirty = true;
  return true;
}

export function redo() {
  if (!state.redoStack.length) return false;
  state.undoStack.push({ label: '', data: snapshotPages() });
  const entry = state.redoStack.pop();
  restore(entry.data);
  state.dirty = true;
  return true;
}

export function canUndo() { return state.undoStack.length > 0; }
export function canRedo() { return state.redoStack.length > 0; }

export function selectionNodes() {
  return state.selection.map(function (id) { return findNode(id); }).filter(Boolean);
}

export function primaryNode() {
  return state.selection.length ? findNode(state.selection[0]) : null;
}

export function select(id, additive) {
  if (!id) {
    state.selection = [];
    return;
  }
  if (additive) {
    if (state.selection.includes(id)) {
      state.selection = state.selection.filter(function (s) { return s !== id; });
    } else {
      state.selection = state.selection.concat([id]);
    }
  } else {
    state.selection = [id];
  }
}

/* ------------------------------ storage ------------------------------ */

export function storageAvailable() {
  try {
    const k = '__ebni_test__';
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    return true;
  } catch (e) {
    return false;
  }
}

export function readIndex() {
  try {
    const raw = localStorage.getItem(STORE_INDEX);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

export function writeIndex(list) {
  try {
    localStorage.setItem(STORE_INDEX, JSON.stringify(list));
    return true;
  } catch (e) {
    return false;
  }
}

export function saveProject(project) {
  const proj = project || state.project;
  if (!proj) return false;
  proj.updatedAt = Date.now();
  try {
    localStorage.setItem(STORE_ONE + proj.id, JSON.stringify(proj));
  } catch (e) {
    return false;
  }
  const list = readIndex().filter(function (item) { return item.id !== proj.id; });
  list.unshift({
    id: proj.id,
    name: proj.name,
    lang: proj.lang,
    pages: proj.pages.length,
    nodes: countNodes(),
    updatedAt: proj.updatedAt
  });
  writeIndex(list.slice(0, 40));
  localStorage.setItem('ebni.lastProject', proj.id);
  state.dirty = false;
  return true;
}

export function loadProject(id) {
  try {
    const raw = localStorage.getItem(STORE_ONE + id);
    if (!raw) return null;
    const proj = JSON.parse(raw);
    return proj;
  } catch (e) {
    return null;
  }
}

export function deleteProject(id) {
  try {
    localStorage.removeItem(STORE_ONE + id);
  } catch (e) {
    return false;
  }
  writeIndex(readIndex().filter(function (item) { return item.id !== id; }));
  return true;
}

export function useProject(proj) {
  state.project = proj;
  state.pageId = proj.pages.length ? proj.pages[0].id : null;
  state.selection = [];
  state.undoStack = [];
  state.redoStack = [];
  state.dirty = false;
  state.snapshots = [];
  resetIds(proj);
  return proj;
}

export function projectJSON() {
  return JSON.stringify(state.project, null, 2);
}

export function importProject(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    return null;
  }
  if (!data || !Array.isArray(data.pages) || !data.pages.length) return null;
  if (!data.theme) data.theme = defaultTheme();
  if (!data.meta) data.meta = { title: '', description: '', favicon: '', ogImage: '', lang: data.lang || 'ar', dir: data.dir || 'rtl', canonical: '', robots: 'index,follow' };
  if (!data.assets) data.assets = [];
  data.id = nextId('prj');
  data.updatedAt = Date.now();
  return useProject(data);
}

export function readUi() {
  try {
    const raw = localStorage.getItem(STORE_UI);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

export function writeUi(ui) {
  try {
    localStorage.setItem(STORE_UI, JSON.stringify(ui));
    return true;
  } catch (e) {
    return false;
  }
}

export function saveSnapshot(label) {
  const snap = {
    id: nextId('snap'),
    label: label || '',
    at: Date.now(),
    data: JSON.stringify(state.project)
  };
  state.snapshots.unshift(snap);
  state.snapshots = state.snapshots.slice(0, 12);
  return snap;
}

export function restoreSnapshot(id) {
  const snap = state.snapshots.find(function (s) { return s.id === id; });
  if (!snap) return false;
  const data = JSON.parse(snap.data);
  useProject(data);
  return true;
}

export function stats() {
  const s = { nodes: 0, pages: state.project ? state.project.pages.length : 0, images: 0, words: 0, bytes: 0 };
  if (!state.project) return s;
  eachNode(function (n) {
    s.nodes += 1;
    const text = [n.props.text, n.props.label, n.props.alt, n.props.caption].filter(Boolean).join(' ');
    if (text) s.words += text.trim().split(/\s+/).filter(Boolean).length;
    if (n.type === 'image' || n.type === 'figure' || n.type === 'avatar') s.images += 1;
  });
  s.bytes = new Blob([JSON.stringify(state.project)]).size;
  return s;
}

export function findAsset(id) {
  if (!state.project) return null;
  return state.project.assets.find(function (a) { return a.id === id; }) || null;
}

export function addAsset(asset) {
  state.project.assets.push(asset);
  return asset;
}
