// The right-hand panel: style controls, content fields, page settings and checks.
// Controls are generated from the tables in styles.js and the field lists in elements.js.

import {
  state, page, findNode, selectionNodes, primaryNode, setStyle, setProp, hasOverride,
  effectiveStyle, styleAt, pushHistory, saveProject, readIndex, deleteProject, loadProject,
  useProject, saveSnapshot, restoreSnapshot, projectJSON, importProject, addAsset,
  findAsset, nextId, defaultTheme, stats, BP_WIDTH
} from './store.js';
import { CONTROLS, CONTROL_MAP, SECTIONS, controlsFor, FONTS, PALETTE, SHADOWS, GRADIENTS } from './styles.js';
import { elementDef, elementLabel, h, lines } from './elements.js';
import { rerenderStyles, refresh } from './editor.js';
import { t, pick } from './i18n.js';
import { runChecks } from './checks.js';

let rightTab = 'style';
let openSections = {};

export function setRightTab(tab) {
  rightTab = tab;
  renderRight();
}

export function getRightTab() { return rightTab; }

export function renderRight() {
  const body = document.getElementById('right-body');
  if (!body) return;
  body.innerHTML = '';
  if (rightTab === 'page') return renderPageTab(body);
  if (rightTab === 'checks') return renderChecksTab(body);
  if (!state.selection.length) {
    const hint = h('div', 'empty-hint');
    hint.innerHTML = '<strong>' + t('panel.noSelection') + '</strong>';
    body.appendChild(hint);
    const quick = h('div', 'sec');
    quick.appendChild(sectionHead('sec.theme', 'theme', false));
    const qb = h('div', 'sec-body');
    qb.appendChild(themeQuick());
    quick.appendChild(qb);
    body.appendChild(quick);
    return;
  }
  if (rightTab === 'layout') return renderLayoutTab(body);
  return renderStyleTab(body);
}

function sectionHead(key, id, openDefault) {
  const open = openSections[id] === undefined ? (openDefault !== false) : openSections[id];
  const btn = h('button', 'sec-head');
  btn.setAttribute('data-section', id);
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  const chev = h('span', 'chev');
  chev.textContent = '▼';
  btn.appendChild(chev);
  const label = h('span');
  label.textContent = t(key);
  btn.appendChild(label);
  btn.addEventListener('click', function () {
    openSections[id] = !(openSections[id] === undefined ? (openDefault !== false) : openSections[id]);
    renderRight();
  });
  return btn;
}

function section(id, key, content, openDefault) {
  const wrap = h('div', 'sec');
  const open = openSections[id] === undefined ? (openDefault !== false) : openSections[id];
  if (!open) wrap.classList.add('closed');
  wrap.appendChild(sectionHead(key, id, openDefault));
  const body = h('div', 'sec-body');
  body.appendChild(content);
  wrap.appendChild(body);
  return wrap;
}

function row(children, cls) {
  const r = h('div', 'row' + (cls ? ' ' + cls : ''));
  for (const c of children) if (c) r.appendChild(c);
  return r;
}

function labelEl(text) {
  const l = h('label');
  l.textContent = text;
  return l;
}

function numberInput(value, opts) {
  const o = opts || {};
  const wrap = h('div', 'num-wrap');
  const input = h('input', 'input');
  input.type = 'number';
  input.value = value === undefined || value === null ? '' : String(value).replace(/[^0-9.\-]/g, '');
  if (o.min !== undefined) input.min = String(o.min);
  if (o.max !== undefined) input.max = String(o.max);
  if (o.step !== undefined) input.step = String(o.step);
  if (o.key) input.setAttribute('data-key', o.key);
  wrap.appendChild(input);
  if (o.unit) {
    const unit = h('span', 'unit');
    unit.textContent = o.unit;
    wrap.appendChild(unit);
  }
  return { wrap: wrap, input: input };
}

function selectInput(options, value, key) {
  const sel = h('select', 'select');
  if (key) sel.setAttribute('data-key', key);
  for (const opt of options) {
    const o = h('option');
    if (typeof opt === 'object') {
      o.value = opt.value;
      o.textContent = opt.label;
    } else {
      o.value = String(opt);
      o.textContent = String(opt);
    }
    if (String(opt.value !== undefined ? opt.value : opt) === String(value)) o.selected = true;
    sel.appendChild(o);
  }
  return sel;
}

function colorInput(value, key) {
  const wrap = h('div', 'color-field');
  const swatch = h('label', 'color-swatch');
  const picker = h('input');
  picker.type = 'color';
  picker.value = value && /^#/.test(value) ? value : '#000000';
  if (key) picker.setAttribute('data-key', key + '-picker');
  swatch.appendChild(picker);
  const hex = h('input', 'input color-hex');
  hex.type = 'text';
  hex.value = value || '';
  hex.placeholder = '#000000';
  if (key) hex.setAttribute('data-key', key);
  const clear = h('button', 'mini-btn');
  clear.textContent = '×';
  clear.title = t('btn.reset');
  wrap.appendChild(swatch);
  wrap.appendChild(hex);
  wrap.appendChild(clear);
  wrap.picker = picker;
  wrap.hex = hex;
  wrap.clear = clear;
  return wrap;
}

function toggleInput(checked, key) {
  const wrap = h('label', 'switch');
  const input = h('input');
  input.type = 'checkbox';
  input.checked = !!checked;
  if (key) input.setAttribute('data-key', key);
  const span = h('span');
  wrap.appendChild(input);
  wrap.appendChild(span);
  wrap.input = input;
  return wrap;
}

function paletteStrip(onPick) {
  const box = h('div', 'swatches');
  for (const color of PALETTE) {
    const b = h('button');
    b.type = 'button';
    b.style.background = color;
    b.title = color;
    b.setAttribute('data-color', color);
    b.addEventListener('click', function () { onPick(color); });
    box.appendChild(b);
  }
  return box;
}

function styleControlRow(control) {
  const ids = state.selection;
  const node = primaryNode();
  const bp = state.bp;
  const current = effectiveStyle(node, bp);
  const raw = current[control.key];
  const overridden = hasOverride(node, control.key, bp);
  const wrap = h('div', 'field');
  wrap.setAttribute('data-control', control.key);

  const head = h('div', 'row between');
  const lab = labelEl(pick(control.ar, control.en));
  head.appendChild(lab);
  if (bp !== 'desktop') {
    const note = h('span', 'mini-btn');
    note.textContent = overridden ? t('panel.bpOverride') : t('panel.inherited');
    note.setAttribute('data-bp-state', overridden ? 'override' : 'inherited');
    note.addEventListener('click', function () {
      if (!overridden) return;
      pushHistory('reset-bp');
      setStyle(ids, control.key, '', bp);
      rerenderStyles();
      commit();
      renderRight();
    });
    head.appendChild(note);
  }
  wrap.appendChild(head);

  let inputEl = null;
  if (control.type === 'select') {
    const values = (control.options || []).map(function (o) { return typeof o === 'object' ? o.value : o; });
    const sel = selectInput(control.options || [], raw || '', control.key);
    if (!raw) {
      const empty = h('option');
      empty.value = '';
      empty.textContent = '—';
      sel.insertBefore(empty, sel.firstChild);
      sel.value = '';
    }
    sel.addEventListener('change', function () { commitStyle(control, sel.value); });
    sel.addEventListener('focus', function () { pushHistory('style-' + control.key); });
    wrap.appendChild(sel);
    inputEl = sel;
  } else if (control.type === 'number') {
    const num = numberInput(raw, { min: control.min, max: control.max, step: control.step, unit: control.unit, key: control.key });
    num.input.addEventListener('focus', function () { pushHistory('style-' + control.key); });
    num.input.addEventListener('input', function () {
      const v = num.input.value;
      if (v === '') { commitStyle(control, ''); return; }
      let n = parseFloat(v);
      if (Number.isNaN(n)) return;
      if (control.min !== undefined && n < control.min) n = control.min;
      if (control.max !== undefined && n > control.max) n = control.max;
      commitStyle(control, String(n));
    });
    wrap.appendChild(num.wrap);
    inputEl = num.input;
  } else if (control.type === 'color') {
    const color = colorInput(raw || '', control.key);
    color.picker.addEventListener('input', function () { color.hex.value = color.picker.value; commitStyle(control, color.picker.value); });
    color.hex.addEventListener('change', function () { commitStyle(control, color.hex.value.trim()); });
    color.hex.addEventListener('focus', function () { pushHistory('style-' + control.key); });
    color.clear.addEventListener('click', function () { commitStyle(control, ''); color.hex.value = ''; });
    wrap.appendChild(color);
    wrap.appendChild(paletteStrip(function (c) { color.hex.value = c; commitStyle(control, c); }));
    inputEl = color.hex;
  } else if (control.type === 'image') {
    const field = h('div', 'row');
    const input = h('input', 'input');
    input.type = 'text';
    input.value = raw || '';
    input.setAttribute('data-key', control.key);
    input.addEventListener('change', function () { commitStyle(control, input.value.trim()); });
    const btn = h('button', 'mini-btn');
    btn.textContent = pick('رفع', 'Upload');
    btn.addEventListener('click', function () {
      window.dispatchEvent(new CustomEvent('ebni:request-upload', { detail: { key: control.key } }));
    });
    field.appendChild(input);
    field.appendChild(btn);
    wrap.appendChild(field);
    inputEl = input;
  } else {
    const input = h('input', 'input');
    input.type = 'text';
    input.value = raw || '';
    input.setAttribute('data-key', control.key);
    input.addEventListener('change', function () { commitStyle(control, input.value.trim()); });
    input.addEventListener('focus', function () { pushHistory('style-' + control.key); });
    wrap.appendChild(input);
    inputEl = input;
  }
  wrap.inputEl = inputEl;
  return wrap;
}

function commitStyle(control, value) {
  setStyle(state.selection, control.key, value, state.bp);
  rerenderStyles();
  commit();
}

function commit() {
  state.dirty = true;
  window.dispatchEvent(new CustomEvent('ebni:changed', { detail: { reason: 'style' } }));
}

function renderStyleTab(body) {
  const node = primaryNode();
  if (!node) return;
  const def = elementDef(node.type);
  if (state.selection.length > 1) {
    const note = h('div', 'bp-note');
    note.textContent = t('panel.multi', { n: state.selection.length });
    body.appendChild(note);
  }
  if (state.bp !== 'desktop') {
    const note = h('div', 'bp-note');
    note.textContent = t('panel.bpNote', { bp: state.bp === 'tablet' ? t('bp.tablet') : t('bp.phone') });
    body.appendChild(note);
  }

  if (def && def.fields && def.fields.length) {
    body.appendChild(section('content', 'sec.content', contentFields(node, def)));
  }
  for (const sec of SECTIONS) {
    const controls = controlsFor(sec.id);
    if (!controls.length) continue;
    const box = h('div');
    box.style.display = 'flex';
    box.style.flexDirection = 'column';
    box.style.gap = '7px';
    for (const control of controls) box.appendChild(styleControlRow(control));
    body.appendChild(section(sec.id, 'sec.' + sec.id, box, sec.id === 'typography' || sec.id === 'spacing'));
  }
  body.appendChild(section('advanced', 'sec.advanced', advancedBlock(node), false));
}

function contentFields(node, def) {
  const box = h('div');
  box.style.display = 'flex';
  box.style.flexDirection = 'column';
  box.style.gap = '8px';
  for (const field of def.fields) {
    const wrap = h('div', 'field');
    wrap.setAttribute('data-field', field.key);
    wrap.appendChild(labelEl(pick(field.ar, field.en)));
    const value = node.props[field.key];
    if (field.type === 'textarea') {
      const area = h('textarea', 'input');
      area.rows = 3;
      area.value = value === undefined ? '' : String(value);
      area.setAttribute('data-key', 'prop-' + field.key);
      area.style.height = 'auto';
      area.style.minHeight = '64px';
      area.style.padding = '6px 9px';
      area.addEventListener('focus', function () { pushHistory('prop-' + field.key); });
      area.addEventListener('input', function () { applyProp(node, field.key, area.value); });
      wrap.appendChild(area);
    } else if (field.type === 'toggle') {
      const tg = toggleInput(value, 'prop-' + field.key);
      tg.input.addEventListener('change', function () {
        pushHistory('prop-' + field.key);
        applyProp(node, field.key, tg.input.checked);
      });
      wrap.appendChild(tg);
    } else if (field.type === 'select') {
      const sel = selectInput(field.options || [], value, 'prop-' + field.key);
      sel.addEventListener('change', function () {
        pushHistory('prop-' + field.key);
        let v = sel.value;
        if ((field.options || []).every(function (o) { return typeof o === 'number'; })) v = Number(v);
        applyProp(node, field.key, v);
      });
      wrap.appendChild(sel);
    } else if (field.type === 'number') {
      const num = numberInput(value, { min: field.min, max: field.max, key: 'prop-' + field.key });
      num.input.addEventListener('input', function () {
        const n = parseFloat(num.input.value);
        if (!Number.isNaN(n)) applyProp(node, field.key, n);
      });
      num.input.addEventListener('focus', function () { pushHistory('prop-' + field.key); });
      wrap.appendChild(num.wrap);
    } else if (field.type === 'image') {
      const rowEl = h('div', 'row');
      const input = h('input', 'input');
      input.type = 'text';
      input.value = value || '';
      input.placeholder = pick('رابط أو وسيط', 'URL or media');
      input.setAttribute('data-key', 'prop-' + field.key);
      input.addEventListener('change', function () {
        pushHistory('prop-' + field.key);
        applyProp(node, field.key, input.value.trim());
      });
      const up = h('button', 'mini-btn');
      up.textContent = pick('رفع', 'Upload');
      up.addEventListener('click', function () {
        window.dispatchEvent(new CustomEvent('ebni:request-upload', { detail: { propKey: field.key } }));
      });
      const lib = h('button', 'mini-btn');
      lib.textContent = pick('المكتبة', 'Library');
      lib.addEventListener('click', function () { window.dispatchEvent(new CustomEvent('ebni:open-assets', { detail: { propKey: field.key } })); });
      rowEl.appendChild(input);
      rowEl.appendChild(up);
      rowEl.appendChild(lib);
      wrap.appendChild(rowEl);
      if (value) {
        const prev = h('img');
        prev.src = value.indexOf('asset:') === 0 ? (findAsset(value.slice(6)) || {}).data : value;
        prev.style.maxHeight = '70px';
        prev.style.borderRadius = '6px';
        prev.style.objectFit = 'cover';
        wrap.appendChild(prev);
      }
    } else {
      const input = h('input', 'input');
      input.type = 'text';
      input.value = value === undefined ? '' : String(value);
      input.setAttribute('data-key', 'prop-' + field.key);
      input.addEventListener('focus', function () { pushHistory('prop-' + field.key); });
      input.addEventListener('input', function () { applyProp(node, field.key, input.value); });
      wrap.appendChild(input);
    }
    box.appendChild(wrap);
  }
  return box;
}

function applyProp(node, key, value) {
  setProp(node.id, key, value);
  refresh();
  state.dirty = true;
  window.dispatchEvent(new CustomEvent('ebni:changed', { detail: { reason: 'prop', id: node.id, key: key } }));
}

function advancedBlock(node) {
  const box = h('div');
  box.style.display = 'flex';
  box.style.flexDirection = 'column';
  box.style.gap = '8px';

  const nameWrap = h('div', 'field');
  nameWrap.appendChild(labelEl(pick('اسم الطبقة', 'Layer name')));
  const nameInput = h('input', 'input');
  nameInput.type = 'text';
  nameInput.value = node.name || '';
  nameInput.setAttribute('data-key', 'node-name');
  nameInput.addEventListener('change', function () {
    pushHistory('rename');
    node.name = nameInput.value;
    commit();
    window.dispatchEvent(new CustomEvent('ebni:changed', { detail: { reason: 'rename' } }));
  });
  nameWrap.appendChild(nameInput);
  box.appendChild(nameWrap);

  const lockRow = h('div', 'toggle');
  const lockLabel = h('span');
  lockLabel.textContent = pick('قفل العنصر', 'Lock element');
  const lock = toggleInput(node.locked, 'node-locked');
  lock.input.addEventListener('change', function () {
    pushHistory('lock');
    node.locked = lock.input.checked;
    commit();
  });
  lockRow.appendChild(lockLabel);
  lockRow.appendChild(lock);
  box.appendChild(lockRow);

  const hideRow = h('div', 'toggle');
  const hideLabel = h('span');
  hideLabel.textContent = pick('إخفاء العنصر', 'Hide element');
  const hide = toggleInput(node.hidden, 'node-hidden');
  hide.input.addEventListener('change', function () {
    pushHistory('hide');
    node.hidden = hide.input.checked;
    commit();
    refresh();
  });
  hideRow.appendChild(hideLabel);
  hideRow.appendChild(hide);
  box.appendChild(hideRow);

  const idRow = h('div', 'bp-note');
  idRow.innerHTML = 'id: <span class="mono">' + node.id + '</span> · ' + node.type;
  box.appendChild(idRow);

  const btnRow = h('div', 'row wrap');
  const resetBtn = h('button', 'btn');
  resetBtn.textContent = pick('تصفير التنسيق', 'Reset styles');
  resetBtn.setAttribute('data-action', 'reset-styles');
  resetBtn.addEventListener('click', function () {
    pushHistory('reset-styles');
    for (const n of selectionNodes()) n.style = { desktop: {}, tablet: {}, phone: {} };
    commit();
    refresh();
    renderRight();
  });
  const copyBtn = h('button', 'btn');
  copyBtn.textContent = pick('نسخ التنسيق', 'Copy style');
  copyBtn.setAttribute('data-action', 'copy-style');
  copyBtn.addEventListener('click', function () {
    state.styleClip = JSON.parse(JSON.stringify(node.style));
    window.dispatchEvent(new CustomEvent('ebni:message', { detail: { key: 'toast.copiedStyle' } }));
  });
  const pasteBtn = h('button', 'btn');
  pasteBtn.textContent = pick('لصق التنسيق', 'Paste style');
  pasteBtn.setAttribute('data-action', 'paste-style');
  pasteBtn.addEventListener('click', function () {
    if (!state.styleClip) return;
    pushHistory('paste-style');
    for (const n of selectionNodes()) n.style = JSON.parse(JSON.stringify(state.styleClip));
    commit();
    refresh();
    renderRight();
    window.dispatchEvent(new CustomEvent('ebni:message', { detail: { key: 'toast.pastedStyle' } }));
  });
  btnRow.appendChild(resetBtn);
  btnRow.appendChild(copyBtn);
  btnRow.appendChild(pasteBtn);
  box.appendChild(btnRow);
  return box;
}

function renderLayoutTab(body) {
  const node = primaryNode();
  if (!node) return;
  const box = h('div');
  box.style.display = 'flex';
  box.style.flexDirection = 'column';
  box.style.gap = '8px';

  const alignSec = h('div');
  alignSec.appendChild(labelEl(pick('محاذاة داخل الأب', 'Align inside parent')));
  const grid = h('div', 'seg');
  [['flex-start', '⇤'], ['center', '↔'], ['flex-end', '⇥'], ['stretch', '↕']].forEach(function (pair) {
    const b = h('button');
    b.type = 'button';
    b.textContent = pair[1];
    b.title = pair[0];
    b.setAttribute('data-align-self', pair[0]);
    b.addEventListener('click', function () {
      pushHistory('align-self');
      setStyle(state.selection, 'alignSelf', pair[0], state.bp);
      commit();
      rerenderStyles();
    });
    grid.appendChild(b);
  });
  alignSec.appendChild(grid);
  box.appendChild(alignSec);

  const dirSec = h('div');
  dirSec.appendChild(labelEl(pick('ترتيب الأبناء', 'Children direction')));
  const dirSeg = h('div', 'seg');
  [['row', '→'], ['column', '↓'], ['row-reverse', '←'], ['column-reverse', '↑']].forEach(function (pair) {
    const b = h('button');
    b.type = 'button';
    b.textContent = pair[1];
    b.setAttribute('data-flex-direction', pair[0]);
    b.addEventListener('click', function () {
      pushHistory('flex-direction');
      setStyle(state.selection, 'display', 'flex', state.bp);
      setStyle(state.selection, 'flexDirection', pair[0], state.bp);
      commit();
      rerenderStyles();
    });
    dirSeg.appendChild(b);
  });
  dirSec.appendChild(dirSeg);
  box.appendChild(dirSec);

  const justSec = h('div');
  justSec.appendChild(labelEl(pick('توزيع أفقي', 'Justify content')));
  const justSeg = h('div', 'seg');
  [['flex-start', '⇤'], ['center', '↔'], ['flex-end', '⇥'], ['space-between', '⇹']].forEach(function (pair) {
    const b = h('button');
    b.type = 'button';
    b.textContent = pair[1];
    b.setAttribute('data-justify', pair[0]);
    b.addEventListener('click', function () {
      pushHistory('justify');
      setStyle(state.selection, 'display', 'flex', state.bp);
      setStyle(state.selection, 'justifyContent', pair[0], state.bp);
      commit();
      rerenderStyles();
    });
    justSeg.appendChild(b);
  });
  justSec.appendChild(justSeg);
  box.appendChild(justSec);

  const sizeSec = h('div');
  sizeSec.appendChild(labelEl(pick('الحجم', 'Size')));
  const wNum = numberInput(effectiveStyle(node, state.bp).width, { key: 'width', unit: 'px' });
  const hNum = numberInput(effectiveStyle(node, state.bp).height, { key: 'height', unit: 'px' });
  wNum.input.addEventListener('input', function () {
    setStyle(state.selection, 'width', wNum.input.value ? wNum.input.value + 'px' : '', state.bp);
    rerenderStyles();
    commit();
  });
  hNum.input.addEventListener('input', function () {
    setStyle(state.selection, 'height', hNum.input.value ? hNum.input.value + 'px' : '', state.bp);
    rerenderStyles();
    commit();
  });
  sizeSec.appendChild(row([wNum.wrap, hNum.wrap]));
  box.appendChild(sizeSec);

  const padSec = h('div');
  padSec.appendChild(labelEl(pick('حشو سريع', 'Quick padding')));
  const padSeg = h('div', 'seg');
  [0, 8, 16, 24, 40, 64].forEach(function (v) {
    const b = h('button');
    b.type = 'button';
    b.textContent = String(v);
    b.setAttribute('data-pad', String(v));
    b.addEventListener('click', function () {
      pushHistory('padding');
      setStyle(state.selection, 'padding', v + 'px', state.bp);
      commit();
      rerenderStyles();
    });
    padSeg.appendChild(b);
  });
  padSec.appendChild(padSeg);
  box.appendChild(padSec);

  body.appendChild(section('layout-quick', 'sec.layout', box));

  const bpBox = h('div');
  bpBox.style.display = 'flex';
  bpBox.style.flexDirection = 'column';
  bpBox.style.gap = '6px';
  for (const bp of ['desktop', 'tablet', 'phone']) {
    const count = Object.keys(styleAt(node, bp)).length;
    const r = h('div', 'row between');
    const name = h('span');
    name.textContent = t('bp.' + bp) + ' · ' + BP_WIDTH[bp] + 'px';
    const info = h('span', 'mini-btn');
    info.textContent = count + ' ' + pick('خاصية', 'props');
    info.setAttribute('data-bp-count', bp);
    r.appendChild(name);
    r.appendChild(info);
    bpBox.appendChild(r);
  }
  const resetAll = h('button', 'btn');
  resetAll.textContent = pick('تصفير تخصيصات هذه النقطة', 'Clear this breakpoint');
  resetAll.setAttribute('data-action', 'clear-bp');
  resetAll.addEventListener('click', function () {
    pushHistory('clear-bp');
    for (const n of selectionNodes()) {
      if (n.style && n.style[state.bp]) n.style[state.bp] = {};
    }
    commit();
    refresh();
    renderRight();
  });
  bpBox.appendChild(resetAll);
  body.appendChild(section('layout-bp', 'rtab.layout', bpBox));
}

function themeQuick() {
  const box = h('div');
  box.style.display = 'flex';
  box.style.flexDirection = 'column';
  box.style.gap = '8px';
  const p = h('div', 'field');
  p.appendChild(labelEl(pick('اللون الأساسي', 'Primary colour')));
  const c = colorInput(state.project.theme.primary, 'theme-primary');
  c.picker.addEventListener('input', function () { setTheme('primary', c.picker.value); });
  c.hex.addEventListener('change', function () { setTheme('primary', c.hex.value); });
  p.appendChild(c);
  p.appendChild(paletteStrip(function (color) { setTheme('primary', color); c.hex.value = color; }));
  box.appendChild(p);
  return box;
}

function setTheme(key, value) {
  state.project.theme[key] = value;
  state.dirty = true;
  rerenderStyles();
  window.dispatchEvent(new CustomEvent('ebni:changed', { detail: { reason: 'theme' } }));
}

function renderPageTab(body) {
  const box = h('div');
  box.style.display = 'flex';
  box.style.flexDirection = 'column';
  box.style.gap = '8px';

  const nameField = h('div', 'field');
  nameField.appendChild(labelEl(t('dialog.projectName')));
  const nameInput = h('input', 'input');
  nameInput.type = 'text';
  nameInput.value = state.project.name;
  nameInput.setAttribute('data-key', 'project-name');
  nameInput.addEventListener('change', function () {
    pushHistory('project-name');
    state.project.name = nameInput.value || 'مشروعي';
    commit();
  });
  nameField.appendChild(nameInput);
  box.appendChild(nameField);

  const langRow = h('div', 'field');
  langRow.appendChild(labelEl(pick('لغة الصفحة', 'Page language')));
  const langSeg = h('div', 'seg');
  [['ar', 'العربية'], ['en', 'English']].forEach(function (pair) {
    const b = h('button');
    b.type = 'button';
    b.textContent = pair[1];
    b.className = state.project.lang === pair[0] ? 'active' : '';
    b.setAttribute('data-page-lang', pair[0]);
    b.addEventListener('click', function () {
      pushHistory('page-lang');
      state.project.lang = pair[0];
      state.project.dir = pair[0] === 'ar' ? 'rtl' : 'ltr';
      state.project.meta.lang = pair[0];
      state.project.meta.dir = state.project.dir;
      commit();
      refresh();
      renderRight();
    });
    langSeg.appendChild(b);
  });
  langRow.appendChild(langSeg);
  box.appendChild(langRow);
  body.appendChild(section('page-lang', 'rtab.page', box));

  const themeBox = h('div');
  themeBox.style.display = 'flex';
  themeBox.style.flexDirection = 'column';
  themeBox.style.gap = '8px';
  const themeFields = [
    ['primary', pick('اللون الأساسي', 'Primary'), 'color'],
    ['primaryText', pick('نص على الأساسي', 'On-primary text'), 'color'],
    ['text', pick('لون النص', 'Text'), 'color'],
    ['muted', pick('نص ثانوي', 'Muted text'), 'color'],
    ['background', pick('الخلفية', 'Background'), 'color'],
    ['surface', pick('السطوح', 'Surface'), 'color'],
    ['border', pick('الحدود', 'Border'), 'color']
  ];
  for (const f of themeFields) {
    const field = h('div', 'field');
    field.appendChild(labelEl(f[1]));
    const c = colorInput(state.project.theme[f[0]], 'theme-' + f[0]);
    c.picker.addEventListener('input', function () { setTheme(f[0], c.picker.value); c.hex.value = c.picker.value; });
    c.hex.addEventListener('change', function () { setTheme(f[0], c.hex.value); });
    field.appendChild(c);
    themeBox.appendChild(field);
  }
  const fontField = h('div', 'field');
  fontField.appendChild(labelEl(pick('خط الصفحة', 'Page font')));
  const fontSel = selectInput(Object.keys(FONTS).map(function (k) { return { value: k, label: FONTS[k].ar + ' · ' + FONTS[k].en }; }), state.project.theme.font, 'theme-font');
  fontSel.addEventListener('change', function () { setTheme('font', fontSel.value); });
  fontField.appendChild(fontSel);
  themeBox.appendChild(fontField);

  const radiusField = h('div', 'field');
  radiusField.appendChild(labelEl(pick('استدارة عامة', 'Global radius')));
  const radiusNum = numberInput(state.project.theme.radius, { min: 0, max: 40, unit: 'px', key: 'theme-radius' });
  radiusNum.input.addEventListener('input', function () { setTheme('radius', Number(radiusNum.input.value || 0)); });
  radiusField.appendChild(radiusNum.wrap);
  themeBox.appendChild(radiusField);

  const containerField = h('div', 'field');
  containerField.appendChild(labelEl(pick('عرض الحاوية', 'Container width')));
  const containerNum = numberInput(state.project.theme.container, { min: 480, max: 1600, unit: 'px', key: 'theme-container' });
  containerNum.input.addEventListener('input', function () { setTheme('container', Number(containerNum.input.value || 1120)); });
  containerField.appendChild(containerNum.wrap);
  themeBox.appendChild(containerField);
  body.appendChild(section('page-theme', 'sec.theme', themeBox));

  const metaBox = h('div');
  metaBox.style.display = 'flex';
  metaBox.style.flexDirection = 'column';
  metaBox.style.gap = '8px';
  const metaFields = [
    ['title', pick('عنوان الصفحة (SEO)', 'Page title (SEO)'), 90],
    ['description', pick('الوصف', 'Description'), 160],
    ['canonical', pick('الرابط الأساسي', 'Canonical URL'), 120],
    ['ogImage', pick('صورة المشاركة', 'Social image'), 120],
    ['favicon', pick('الأيقونة', 'Favicon'), 120]
  ];
  for (const f of metaFields) {
    const field = h('div', 'field');
    field.appendChild(labelEl(f[1]));
    const input = h('input', 'input');
    input.type = 'text';
    input.value = state.project.meta[f[0]] || '';
    input.maxLength = f[2];
    input.setAttribute('data-key', 'meta-' + f[0]);
    input.addEventListener('change', function () {
      pushHistory('meta-' + f[0]);
      state.project.meta[f[0]] = input.value;
      commit();
    });
    field.appendChild(input);
    if (f[0] === 'title' || f[0] === 'description') {
      const counter = h('span', 'field-label');
      counter.setAttribute('data-counter', f[0]);
      counter.textContent = input.value.length + ' / ' + f[2];
      input.addEventListener('input', function () { counter.textContent = input.value.length + ' / ' + f[2]; });
      field.appendChild(counter);
    }
    metaBox.appendChild(field);
  }
  const robotsField = h('div', 'field');
  robotsField.appendChild(labelEl(pick('أرشفة', 'Robots')));
  const robotsSel = selectInput(['index,follow', 'noindex,nofollow', 'index,nofollow'], state.project.meta.robots, 'meta-robots');
  robotsSel.addEventListener('change', function () {
    pushHistory('meta-robots');
    state.project.meta.robots = robotsSel.value;
    commit();
  });
  robotsField.appendChild(robotsSel);
  metaBox.appendChild(robotsField);
  body.appendChild(section('page-meta', 'sec.meta', metaBox));

  const pagesBox = h('div');
  pagesBox.style.display = 'flex';
  pagesBox.style.flexDirection = 'column';
  pagesBox.style.gap = '6px';
  for (const p of state.project.pages) {
    const r = h('div', 'row between');
    const nm = h('span');
    nm.textContent = p.name + '  /' + (p.slug || '') + '.html';
    nm.style.fontSize = '12px';
    nm.setAttribute('data-page-row', p.id);
    const acts = h('div', 'row');
    const rename = h('button', 'mini-btn');
    rename.textContent = '✎';
    rename.addEventListener('click', function () { window.dispatchEvent(new CustomEvent('ebni:rename-page', { detail: { id: p.id } })); });
    const del = h('button', 'mini-btn');
    del.textContent = '🗑';
    del.addEventListener('click', function () { window.dispatchEvent(new CustomEvent('ebni:delete-page', { detail: { id: p.id } })); });
    acts.appendChild(rename);
    acts.appendChild(del);
    r.appendChild(nm);
    r.appendChild(acts);
    pagesBox.appendChild(r);
  }
  const addPage = h('button', 'btn');
  addPage.textContent = t('page.new');
  addPage.setAttribute('data-action', 'add-page');
  addPage.addEventListener('click', function () { window.dispatchEvent(new CustomEvent('ebni:add-page')); });
  pagesBox.appendChild(addPage);
  body.appendChild(section('page-pages', 'page.select', pagesBox));

  const snapBox = h('div');
  snapBox.style.display = 'flex';
  snapBox.style.flexDirection = 'column';
  snapBox.style.gap = '6px';
  const takeSnap = h('button', 'btn');
  takeSnap.textContent = pick('خذ لقطة الآن', 'Take a snapshot');
  takeSnap.setAttribute('data-action', 'snapshot');
  takeSnap.addEventListener('click', function () {
    saveSnapshot(new Date().toLocaleString());
    window.dispatchEvent(new CustomEvent('ebni:message', { detail: { key: 'toast.snapshot' } }));
    renderRight();
  });
  snapBox.appendChild(takeSnap);
  for (const snap of state.snapshots) {
    const r = h('div', 'row between');
    const nm = h('span');
    nm.textContent = snap.label;
    nm.style.fontSize = '11.5px';
    const btn = h('button', 'mini-btn');
    btn.setAttribute('data-action', 'restore-snapshot');
    btn.textContent = pick('استعادة', 'Restore');
    btn.addEventListener('click', function () {
      restoreSnapshot(snap.id);
      refresh();
      renderRight();
      window.dispatchEvent(new CustomEvent('ebni:message', { detail: { key: 'toast.restored' } }));
    });
    r.appendChild(nm);
    r.appendChild(btn);
    snapBox.appendChild(r);
  }
  body.appendChild(section('page-snap', 'sec.snapshot', snapBox, false));

  const st = stats();
  const statsBox = h('div', 'diag-list');
  const rows = [
    [pick('الصفحات', 'Pages'), st.pages],
    [pick('العناصر', 'Elements'), st.nodes],
    [pick('الصور', 'Images'), st.images],
    [pick('الكلمات', 'Words'), st.words],
    [pick('حجم المشروع', 'Project size'), Math.round(st.bytes / 1024) + ' KB']
  ];
  for (const r of rows) {
    const kv = h('div', 'kv');
    const a = h('b');
    a.textContent = r[0];
    const b = h('span');
    b.textContent = String(r[1]);
    kv.appendChild(a);
    kv.appendChild(b);
    statsBox.appendChild(kv);
  }
  body.appendChild(section('page-stats', 'sec.advanced', statsBox, false));
}

function renderChecksTab(body) {
  const results = runChecks();
  const wrap = h('div');
  const head = h('div', 'row between');
  const title = h('b');
  title.textContent = t('checks.title');
  const rerun = h('button', 'mini-btn');
  rerun.textContent = t('checks.run');
  rerun.setAttribute('data-action', 'run-checks');
  rerun.addEventListener('click', function () { renderRight(); });
  head.appendChild(title);
  head.appendChild(rerun);
  wrap.appendChild(head);
  const errors = results.filter(function (r) { return r.level === 'error'; });
  const warns = results.filter(function (r) { return r.level === 'warn'; });
  const okAll = results.filter(function (r) { return r.level === 'ok'; });
  const summary = h('div', 'bp-note');
  summary.setAttribute('data-checks-summary', String(errors.length));
  summary.textContent = errors.length || warns.length
    ? t('checks.errors', { n: errors.length + warns.length })
    : t('checks.allGood');
  wrap.appendChild(summary);
  for (const r of results) {
    if (r.level === 'ok') continue;
    const item = h('div', 'check-item ' + r.level);
    item.setAttribute('data-check', r.id);
    const ico = h('span', 'ico');
    ico.textContent = r.level === 'error' ? '✕' : '!';
    const txt2 = h('span', 'txt');
    txt2.textContent = pick(r.ar, r.en);
    item.appendChild(ico);
    item.appendChild(txt2);
    if (r.fix && r.targetId) {
      const fix = h('button', 'fix');
      fix.textContent = t('checks.fix');
      fix.addEventListener('click', function () {
        window.dispatchEvent(new CustomEvent('ebni:fix', { detail: { check: r.id, targetId: r.targetId } }));
      });
      item.appendChild(fix);
    }
    wrap.appendChild(item);
  }
  const okLine = h('div', 'check-item ok');
  const okIco = h('span', 'ico');
  okIco.textContent = '✓';
  const okTxt = h('span', 'txt');
  okTxt.textContent = okAll.length + ' ' + pick('فحص ناجح', 'checks pass');
  okLine.appendChild(okIco);
  okLine.appendChild(okTxt);
  wrap.appendChild(okLine);
  body.appendChild(wrap);
}

export { renderRight as renderPanel };
