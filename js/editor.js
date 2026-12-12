// The canvas: rendering, selection, drag and drop, resize handles and inline editing.

import {
  state, page, findNode, findParent, moveNode, insertNode, createNode, select,
  pushHistory, setStyle, setProp, BP_WIDTH, effectiveStyle
} from './store.js';
import { buildNode, buildCtx, nodeCss, PAGE_CSS, themeCss } from './render.js';
import { elementDef, defaultProps, isContainer, elementLabel, h, sanitizeHtml } from './elements.js';

let canvasEl = null;
let holderEl = null;
let dropLineEl = null;
let cssEl = null;
let themeEl = null;
let editingId = null;
let dragState = null;
let resizeState = null;

const TEXT_EDITABLE = ['heading', 'paragraph', 'badge', 'button', 'link', 'richtext', 'code'];

export function canvas() { return canvasEl; }

export function mount() {
  canvasEl = document.getElementById('canvas');
  holderEl = document.getElementById('canvas-holder');
  dropLineEl = document.getElementById('drop-line');

  cssEl = document.createElement('style');
  cssEl.id = 'canvas-node-css';
  themeEl = document.createElement('style');
  themeEl.id = 'canvas-theme-css';
  document.head.appendChild(cssEl);
  document.head.appendChild(themeEl);

  canvasEl.addEventListener('mousedown', onCanvasMouseDown);
  canvasEl.addEventListener('click', onCanvasClick);
  canvasEl.addEventListener('dblclick', onCanvasDblClick);
  canvasEl.addEventListener('contextmenu', onCanvasContextMenu);
  canvasEl.addEventListener('dragstart', onNodeDragStart);
  canvasEl.addEventListener('dragover', onDragOver);
  canvasEl.addEventListener('dragleave', onDragLeave);
  canvasEl.addEventListener('drop', onDrop);
  canvasEl.addEventListener('keydown', onEditKeyDown, true);
  document.addEventListener('mousemove', onResizeMove);
  document.addEventListener('mouseup', onResizeEnd);
  refresh();
}

export function refresh() {
  if (!canvasEl || !state.project) return;
  const p = page();
  const width = BP_WIDTH[state.bp];
  canvasEl.style.width = width + 'px';
  canvasEl.setAttribute('dir', state.project.dir || 'rtl');
  canvasEl.setAttribute('lang', state.project.lang || 'ar');
  canvasEl.classList.toggle('grid-on', !!state.ui.grid);
  canvasEl.classList.toggle('outline-on', !!state.ui.outline);
  canvasEl.innerHTML = '';

  const ctx = buildCtx({ mode: 'canvas' });
  if (p) {
    for (const node of p.nodes) canvasEl.appendChild(buildNode(node, ctx));
  }
  canvasEl.classList.toggle('empty', !p || !p.nodes.length);
  canvasEl.querySelectorAll('.eb-node').forEach(function (el) {
    el.setAttribute('draggable', 'true');
  });

  themeEl.textContent = themeCss(state.project, '#canvas');
  const base = document.createElement('style');
  base.id = 'canvas-base-css';
  base.textContent = PAGE_CSS;
  document.head.querySelectorAll('#canvas-base-css').forEach(function (n) { n.remove(); });
  document.head.appendChild(base);
  cssEl.textContent = nodeCss(p ? p.nodes : [], { mode: 'canvas', bp: state.bp, prefix: '#canvas ' });

  applyZoom();
  decorateSelection();
  updateStageSize();
}

export function rerenderStyles() {
  const p = page();
  if (!cssEl || !p) return;
  themeEl.textContent = themeCss(state.project, '#canvas');
  cssEl.textContent = nodeCss(p.nodes, { mode: 'canvas', bp: state.bp, prefix: '#canvas ' });
}

export function applyZoom() {
  if (!canvasEl) return;
  const z = state.zoom;
  canvasEl.style.transform = z === 1 ? 'none' : 'scale(' + z + ')';
  const h2 = canvasEl.offsetHeight * z;
  const w2 = BP_WIDTH[state.bp] * z;
  holderEl.style.width = w2 + 'px';
  holderEl.style.height = h2 + 'px';
  const label = document.getElementById('zoom-label');
  if (label) label.textContent = Math.round(z * 100) + '%';
}

export function setZoom(z) {
  state.zoom = Math.min(2, Math.max(0.25, Math.round(z * 100) / 100));
  applyZoom();
}

export function updateStageSize() {
  const el = document.getElementById('stage-size');
  if (el && canvasEl) {
    el.setAttribute('dir', 'ltr');
    el.textContent = BP_WIDTH[state.bp] + ' x ' + Math.round(canvasEl.offsetHeight) + 'px';
  }
}

function decorateSelection() {
  if (!canvasEl) return;
  canvasEl.querySelectorAll('.eb-node').forEach(function (el) {
    el.classList.remove('eb-selected', 'eb-multiselected');
    const badge = el.querySelector(':scope > .eb-badge');
    if (badge) badge.remove();
    el.querySelectorAll(':scope > .eb-handle').forEach(function (hn) { hn.remove(); });
    const tip = el.querySelector(':scope > .eb-size-tip');
    if (tip) tip.remove();
  });
  state.selection.forEach(function (id, i) {
    const el = canvasEl.querySelector('.eb-node[data-id="' + id + '"]');
    if (!el) return;
    el.classList.add(i === 0 ? 'eb-selected' : 'eb-multiselected');
    const node = findNode(id);
    if (!node) return;
    if (i === 0) {
      const badge = h('span', 'eb-badge');
      badge.textContent = node.name || elementLabel(node.type, state.ui.lang);
      const s = node.style && node.style[state.bp];
      const hasBp = s && Object.keys(s).length;
      if (hasBp && state.bp !== 'desktop') badge.classList.add('bp');
      el.appendChild(badge);
      ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].forEach(function (pos) {
        const handle = h('span', 'eb-handle ' + pos);
        handle.setAttribute('data-resize', pos);
        handle.setAttribute('data-for', id);
        el.appendChild(handle);
      });
    }
  });
}

export function selectNode(id, additive) {
  select(id, additive);
  decorateSelection();
  updateStatus();
}

export function updateStatus() {
  const sel = document.getElementById('status-selection');
  const nodes = document.getElementById('status-nodes');
  const bp = document.getElementById('status-bp');
  if (sel) {
    if (!state.selection.length) sel.textContent = 'لا يوجد تحديد';
    else if (state.selection.length === 1) {
      const n = findNode(state.selection[0]);
      sel.textContent = 'محدد: ' + (n ? (n.name || elementLabel(n.type, state.ui.lang)) : '');
    } else sel.textContent = state.selection.length + ' عناصر محددة';
  }
  if (nodes) {
    let count = 0;
    if (state.project) {
      const p = page();
      (function walk(list) {
        for (const n of list) { count += 1; walk(n.children || []); }
      })(p ? p.nodes : []);
    }
    nodes.textContent = count + ' عنصر';
  }
  if (bp) {
    bp.textContent = state.bp === 'desktop' ? 'سطح المكتب' : state.bp === 'tablet' ? 'تابلت' : 'موبايل';
  }
}

function nodeFromEvent(e) {
  const el = e.target.closest ? e.target.closest('.eb-node') : null;
  if (!el || !canvasEl.contains(el)) return null;
  return el;
}

function onCanvasMouseDown(e) {
  if (e.target.classList && e.target.classList.contains('eb-handle')) {
    const id = e.target.getAttribute('data-for');
    const pos = e.target.getAttribute('data-resize');
    startResize(e, id, pos);
    return;
  }
  if (editingId) return;
  const el = nodeFromEvent(e);
  if (!el) {
    if (e.target === canvasEl) selectNode(null);
    return;
  }
  const id = el.getAttribute('data-id');
  const node = findNode(id);
  if (!node) return;
  selectNode(id, e.shiftKey || e.ctrlKey || e.metaKey);
  if (node.locked) e.preventDefault();
}

function onCanvasClick(e) {
  const el = nodeFromEvent(e);
  if (!el) return;
  const id = el.getAttribute('data-id');
  const node = findNode(id);
  if (!node) return;
  const interactive = e.target.closest('.eb-btn, .eb-acc-head, .eb-tab, .eb-nav-toggle, .eb-modal-close');
  if (interactive && !e.shiftKey) e.preventDefault();
}

function onCanvasContextMenu(e) {
  const el = nodeFromEvent(e);
  e.preventDefault();
  if (!el) return;
  const id = el.getAttribute('data-id');
  selectNode(id, false);
  const detail = { x: e.clientX, y: e.clientY, id: id };
  window.dispatchEvent(new CustomEvent('ebni:contextmenu', { detail: detail }));
}

function onCanvasDblClick(e) {
  const el = nodeFromEvent(e);
  if (!el) return;
  const id = el.getAttribute('data-id');
  startEdit(id);
}

function editTarget(node) {
  const def = elementDef(node.type);
  if (!def) return null;
  if (!TEXT_EDITABLE.includes(node.type)) return null;
  return node.type;
}

export function startEdit(id) {
  const node = findNode(id);
  if (!node || node.locked) return false;
  if (!editTarget(node)) return false;
  const el = canvasEl.querySelector('.eb-node[data-id="' + id + '"]');
  if (!el) return false;
  let target = el;
  if (node.type === 'button' || node.type === 'link') target = el;
  if (node.type === 'quote') target = el.querySelector('.eb-quote p') || el;
  if (node.type === 'richtext') target = el.querySelector('.eb-richtext') || el;
  editingId = id;
  target.setAttribute('contenteditable', 'true');
  target.classList.add('eb-editing');
  target.addEventListener('blur', function onBlur() {
    target.removeEventListener('blur', onBlur);
    if (editingId === id) {
      stopEdit(true);
      refresh();
      window.dispatchEvent(new CustomEvent('ebni:changed', { detail: { reason: 'text' } }));
    }
  });
  target.focus();
  const range = document.createRange();
  range.selectNodeContents(target);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  pushHistory('edit-text');
  return true;
}

export function stopEdit(commit) {
  if (!editingId) return;
  const id = editingId;
  editingId = null;
  const el = canvasEl.querySelector('.eb-node[data-id="' + id + '"]');
  if (!el) return;
  const node = findNode(id);
  el.querySelectorAll('[contenteditable]').forEach(function (t) {
    t.removeAttribute('contenteditable');
    t.classList.remove('eb-editing');
  });
  if (!node) return;
  if (commit === false) { refresh(); return; }
  if (node.type === 'richtext') {
    const box = el.querySelector('.eb-richtext');
    if (box) setProp(id, 'html', sanitizeHtml(box.innerHTML));
  } else if (node.type === 'button' || node.type === 'link') {
    setProp(id, 'label', (el.textContent || '').trim());
  } else if (node.type === 'quote') {
    const p = el.querySelector('.eb-quote p');
    if (p) setProp(id, 'text', (p.textContent || '').trim());
  } else {
    const text = (el.textContent || '').trim();
    setProp(id, 'text', text);
  }
  window.dispatchEvent(new CustomEvent('ebni:changed', { detail: { reason: 'text' } }));
}

function onEditKeyDown(e) {
  if (!editingId) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    stopEdit(true);
    refresh();
  }
  if (e.key === 'Enter' && !e.shiftKey) {
    const node = findNode(editingId);
    if (node && node.type !== 'paragraph' && node.type !== 'richtext') {
      e.preventDefault();
      stopEdit(true);
      refresh();
    }
  }
}

/* ------------------------------ drag and drop ------------------------------ */

let dropTarget = null;

function computeDrop(clientX, clientY) {
  const rect = canvasEl.getBoundingClientRect();
  const inside = clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
  if (!inside) return { parentId: null, index: null, rect: null };
  const el = document.elementFromPoint(clientX, clientY);
  const nodeEl = el && el.closest ? el.closest('.eb-node') : null;
  if (!nodeEl || !canvasEl.contains(nodeEl)) {
    const p = page();
    return { parentId: null, index: p ? p.nodes.length : 0, rect: rect, root: true };
  }
  const id = nodeEl.getAttribute('data-id');
  const node = findNode(id);
  if (!node) return { parentId: null, index: 0, rect: rect };
  const box = nodeEl.getBoundingClientRect();
  const def = elementDef(node.type);
  const canNest = def && def.container;
  if (canNest) {
    const kids = Array.from(nodeEl.children).filter(function (c) { return c.classList.contains('eb-node'); });
    let index = kids.length;
    for (let i = 0; i < kids.length; i += 1) {
      const r = kids[i].getBoundingClientRect();
      const midY = r.top + r.height / 2;
      if (clientY < midY) { index = i; break; }
    }
    return { parentId: id, index: index, rect: box, container: true };
  }
  const parent = findParent(id);
  const horizontal = parent && parent.parent && (parent.parent.type === 'row' || parent.parent.type === 'navbar');
  const relative = horizontal ? (clientX - box.left) / Math.max(1, box.width) : (clientY - box.top) / Math.max(1, box.height);
  const after = relative > 0.5;
  if (!parent) return { parentId: null, index: 0, rect: box };
  return { parentId: parent.parent ? parent.parent.id : null, index: parent.index + (after ? 1 : 0), rect: box, after: after, horizontal: horizontal };
}

function showDropLine(drop) {
  if (!drop || !drop.rect) { dropLineEl.style.display = 'none'; return; }
  const holderRect = holderEl.getBoundingClientRect();
  const scale = state.zoom;
  if (drop.root) {
    const r = canvasEl.getBoundingClientRect();
    dropLineEl.style.display = 'block';
    dropLineEl.style.left = (r.left - holderRect.left) + 'px';
    dropLineEl.style.top = (r.bottom - holderRect.top - 4) + 'px';
    dropLineEl.style.width = r.width + 'px';
    dropLineEl.style.height = '3px';
    return;
  }
  const r = drop.rect;
  dropLineEl.style.display = 'block';
  if (drop.horizontal) {
    const x = drop.after ? r.right : r.left;
    dropLineEl.style.left = (x - holderRect.left - 1) + 'px';
    dropLineEl.style.top = (r.top - holderRect.top) + 'px';
    dropLineEl.style.height = r.height + 'px';
    dropLineEl.style.width = '3px';
  } else {
    const y = drop.after ? r.bottom : r.top;
    dropLineEl.style.left = (r.left - holderRect.left) + 'px';
    dropLineEl.style.top = (y - holderRect.top - 1) + 'px';
    dropLineEl.style.width = r.width + 'px';
    dropLineEl.style.height = '3px';
  }
  if (drop.container && scale) {
    dropLineEl.style.left = (r.left - holderRect.left) + 'px';
    dropLineEl.style.top = (r.bottom - holderRect.top - 4) + 'px';
    dropLineEl.style.width = r.width + 'px';
    dropLineEl.style.height = '3px';
  }
}

function onNodeDragStart(e) {
  const el = e.target.closest ? e.target.closest('.eb-node') : null;
  if (!el) return;
  const id = el.getAttribute('data-id');
  if (!id) return;
  if (!state.selection.includes(id)) selectNode(id, false);
  if (e.dataTransfer) {
    e.dataTransfer.setData('text/ebni-move', id);
    e.dataTransfer.effectAllowed = 'move';
  }
  e.stopPropagation();
}

function onDragOver(e) {
  e.preventDefault();
  const types = Array.from(e.dataTransfer.types || []);
  if (!types.includes('text/ebni-element') && !types.includes('text/ebni-move')) return;
  e.dataTransfer.dropEffect = types.includes('text/ebni-move') ? 'move' : 'copy';
  dropTarget = computeDrop(e.clientX, e.clientY);
  showDropLine(dropTarget);
  canvasEl.querySelectorAll('.eb-drop-inside').forEach(function (n) { n.classList.remove('eb-drop-inside'); });
}

function onDragLeave(e) {
  if (e.target === canvasEl) {
    dropLineEl.style.display = 'none';
  }
}

function onDrop(e) {
  e.preventDefault();
  dropLineEl.style.display = 'none';
  const moveId = e.dataTransfer.getData('text/ebni-move');
  const type = e.dataTransfer.getData('text/ebni-element');
  const drop = computeDrop(e.clientX, e.clientY);
  if (moveId) {
    if (moveId === drop.parentId) return;
    pushHistory('move');
    const ok = moveNode(moveId, drop.parentId, drop.index);
    if (ok) {
      state.selection = [moveId];
      window.dispatchEvent(new CustomEvent('ebni:changed', { detail: { reason: 'move' } }));
    }
    return;
  }
  if (type) {
    const def = elementDef(type);
    if (!def) return;
    pushHistory('insert');
    const node = createNode(type, { props: defaultProps(type) });
    insertNode(node, drop.parentId, drop.index);
    state.selection = [node.id];
    window.dispatchEvent(new CustomEvent('ebni:changed', { detail: { reason: 'insert', id: node.id } }));
  }
}

export function beginNodeDrag(id, ev) {
  if (!ev.dataTransfer) return;
  ev.dataTransfer.setData('text/ebni-move', id);
  ev.dataTransfer.effectAllowed = 'move';
  const el = canvasEl.querySelector('.eb-node[data-id="' + id + '"]');
  if (el) el.classList.add('dragging');
}

/* ------------------------------ resize ------------------------------ */

function startResize(e, id, pos) {
  e.preventDefault();
  e.stopPropagation();
  const el = canvasEl.querySelector('.eb-node[data-id="' + id + '"]');
  if (!el) return;
  const node = findNode(id);
  if (!node) return;
  if (node.locked) {
    window.dispatchEvent(new CustomEvent('ebni:message', { detail: { key: 'toast.locked' } }));
    return;
  }
  const rect = el.getBoundingClientRect();
  const eff = effectiveStyle(node, state.bp);
  resizeState = {
    id: id,
    pos: pos,
    startX: e.clientX,
    startY: e.clientY,
    startW: rect.width / state.zoom,
    startH: rect.height / state.zoom,
    startWidth: eff.width || '',
    startHeight: eff.height || '',
    el: el,
    tip: null
  };
  pushHistory('resize');
  const tip = h('span', 'eb-size-tip');
  tip.textContent = Math.round(resizeState.startW) + ' × ' + Math.round(resizeState.startH);
  el.appendChild(tip);
  resizeState.tip = tip;
}

function onResizeMove(e) {
  if (!resizeState) return;
  const dx = (e.clientX - resizeState.startX) / state.zoom;
  const dy = (e.clientY - resizeState.startY) / state.zoom;
  let w = resizeState.startW;
  let hgt = resizeState.startH;
  if (resizeState.pos.includes('e')) w = resizeState.startW + dx;
  if (resizeState.pos.includes('w')) w = resizeState.startW - dx;
  if (resizeState.pos.includes('s')) hgt = resizeState.startH + dy;
  if (resizeState.pos.includes('n')) hgt = resizeState.startH - dy;
  w = Math.max(24, Math.round(w));
  hgt = Math.max(16, Math.round(hgt));
  resizeState.w = w;
  resizeState.hgt = hgt;
  if (resizeState.pos !== 'n' && resizeState.pos !== 's') resizeState.el.style.width = w + 'px';
  if (resizeState.pos !== 'e' && resizeState.pos !== 'w') resizeState.el.style.height = hgt + 'px';
  if (resizeState.tip) resizeState.tip.textContent = w + ' × ' + hgt;
}

function onResizeEnd() {
  if (!resizeState) return;
  const r = resizeState;
  resizeState = null;
  if (r.tip) r.tip.remove();
  if (r.w === undefined && r.hgt === undefined) return;
  if (r.pos !== 'n' && r.pos !== 's' && r.w !== undefined) setStyle([r.id], 'width', r.w + 'px', state.bp);
  if (r.pos !== 'e' && r.pos !== 'w' && r.hgt !== undefined) setStyle([r.id], 'height', r.hgt + 'px', state.bp);
  window.dispatchEvent(new CustomEvent('ebni:changed', { detail: { reason: 'resize' } }));
}

export function nudgeSelection(dx, dy) {
  if (!state.selection.length) return;
  const node = findNode(state.selection[0]);
  if (!node || node.locked) return;
  pushHistory('nudge');
  const eff = effectiveStyle(node, state.bp);
  const left = parseFloat(eff.marginLeft || 0) || 0;
  const top = parseFloat(eff.marginTop || 0) || 0;
  if (dx) setStyle(state.selection, 'marginLeft', (left + dx) + 'px', state.bp);
  if (dy) setStyle(state.selection, 'marginTop', (top + dy) + 'px', state.bp);
  window.dispatchEvent(new CustomEvent('ebni:changed', { detail: { reason: 'nudge' } }));
}

export function scrollToNode(id) {
  const el = canvasEl.querySelector('.eb-node[data-id="' + id + '"]');
  if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

export function isEditing() {
  return !!editingId;
}

export function editingNodeId() {
  return editingId;
}
