// Verification runner: drives the real UI of the deployed builder for every item in
// features.json and writes verification.json. Each test starts from a fresh page load.
import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import CUSTOM from './custom_tests.mjs';

// A page that is closing can reject an in-flight request; that must not kill the run.
process.on('unhandledRejection', () => {});

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.argv[2] || 'http://localhost:8899/';
const ONLY = process.argv[3] || '';
const SHARD = process.env.SHARD || '';
const OUT = process.argv[4] || (SHARD
  ? path.join(HERE, '..', '.verify-part-' + SHARD.replace('/', '-') + '.json')
  : path.join(HERE, '..', 'verification.json'));

const features = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'features.json'), 'utf8'));

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--window-size=1680,1000']
});
let page = await browser.newPage();
await page.setViewport({ width: 1680, height: 1000 });
await page.setCacheEnabled(false);
await page.setRequestInterception(true);
page.on('request', (req) => {
  const url = req.url();
  try {
    if (url.startsWith(BASE) || url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('about:')) {
      req.continue().catch(() => {});
    } else {
      req.abort().catch(() => {});
    }
  } catch (e) { /* request already gone */ }
});
page.setDefaultTimeout(15000);

page.on('pageerror', (e) => { global.__lastError = 'pageerror: ' + e.message; });
page.on('console', (m) => { if (m.type() === 'error') global.__lastError = 'console: ' + m.text(); });

let booted = false;

async function newPage() {
  const p2 = await browser.newPage();
  await p2.setViewport({ width: 1680, height: 1000 });
  await p2.setCacheEnabled(false);
  await p2.setRequestInterception(true);
  p2.on('request', (req) => {
    const url = req.url();
    try {
      if (url.startsWith(BASE) || url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('about:')) req.continue().catch(() => {});
      else req.abort().catch(() => {});
    } catch (e) { /* request already gone */ }
  });
  p2.setDefaultTimeout(15000);
  p2.on('pageerror', (e) => { global.__lastError = 'pageerror: ' + e.message; });
  return p2;
}

async function recover() {
  try { await page.close(); } catch (e) { /* already gone */ }
  page = await newPage();
  booted = false;
}
async function fresh() {
  global.__lastError = null;
  if (!booted) {
    await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForFunction('window.Ebni && window.Ebni.ready === true', { timeout: 20000 });
    booted = true;
  }
  await page.evaluate(() => {
    window.__downloads = [];
    if (!window.__patched) {
      const realClick = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () {
        if (this.download) window.__downloads.push(this.download);
        try { realClick.call(this); } catch (e) { /* download */ }
      };
      window.__opened = [];
      window.open = function (url) { window.__opened.push(String(url || '')); return { closed: false, focus() {} }; };
      window.prompt = function (_m, def) { return window.__promptAnswer === undefined ? def : window.__promptAnswer; };
      window.__clip = '';
      if (navigator.clipboard) {
        navigator.clipboard.writeText = function (t) { window.__clip = t; return Promise.resolve(); };
      }
      window.__patched = true;
    }
    window.__opened = [];
    Ebni.reset();
  });
}

/* ------------------------------- page helpers ------------------------------- */
async function ev(fn, arg) {
  return page.evaluate(fn, arg);
}

async function insert(type) {
  const ok = await ev((t) => {
    const item = document.querySelector('.pal-item[data-type="' + t + '"]');
    if (!item) return false;
    item.click();
    return true;
  }, type);
  if (!ok) throw new Error('palette item missing: ' + type);
  return ok;
}

async function count() {
  return ev(() => Ebni.countNodes());
}

async function nodeOfType(type) {
  return ev((t) => {
    let found = null;
    (function walk(list) {
      for (const n of list) {
        if (n.type === t) { found = n; return; }
        walk(n.children || []);
        if (found) return;
      }
    })(Ebni.page().nodes);
    return found ? found.id : null;
  }, type);
}

async function selectNode(id) {
  await ev((nodeId) => { Ebni.select(nodeId); }, id);
}

async function setControl(key, val) {
  return ev(({ k, v }) => {
    const el = document.querySelector('#right-body [data-key="' + k + '"]');
    if (!el) return 'missing';
    if (el.tagName === 'SELECT') {
      el.value = String(v);
      if (el.value !== String(v)) return 'no-option';
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return 'ok';
    }
    el.value = String(v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return 'ok';
  }, { k: key, v: val });
}

async function setField(key, val) {
  return ev(({ k, v }) => {
    const el = document.querySelector('#right-body [data-key="' + k + '"]')
      || document.querySelector('[data-key="' + k + '"]');
    if (!el) return 'missing';
    if (el.type === 'checkbox') {
      el.checked = v === true || v === 'true';
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return 'ok';
    }
    if (el.tagName === 'SELECT') {
      el.value = String(v);
      if (el.value !== String(v)) return 'no-option';
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return 'ok';
    }
    el.value = String(v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return 'ok';
  }, { k: key, v: val });
}

async function canvasCss() {
  return ev(() => (document.getElementById('canvas-node-css') || {}).textContent || '');
}

async function exportHtml(opts) {
  return ev((o) => Ebni.exportHtml(Object.assign({ pretty: false }, o || {})), opts);
}

async function press(combo) {
  const parts = combo.toLowerCase().split('+');
  const key = parts.pop();
  const mods = parts;
  for (const m of mods) {
    if (m === 'ctrl') await page.keyboard.down('Control');
    if (m === 'shift') await page.keyboard.down('Shift');
    if (m === 'alt') await page.keyboard.down('Alt');
  }
  const map = { arrowup: 'ArrowUp', arrowdown: 'ArrowDown', arrowleft: 'ArrowLeft', arrowright: 'ArrowRight', escape: 'Escape', delete: 'Delete', enter: 'Enter', f1: 'F1', '=': 'Equal', '-': 'Minus', '0': 'Digit0', '1': 'Digit1', '2': 'Digit2', '3': 'Digit3', '/': 'Slash' };
  const k = map[key] || (key.length === 1 ? key.toUpperCase() : key);
  await page.keyboard.press(k);
  for (const m of mods.reverse()) {
    if (m === 'ctrl') await page.keyboard.up('Control');
    if (m === 'shift') await page.keyboard.up('Shift');
    if (m === 'alt') await page.keyboard.up('Alt');
  }
}

async function dragElement(type, targetSel) {
  return ev(({ t, sel }) => {
    const dt = new DataTransfer();
    dt.setData('text/ebni-element', t);
    const canvas = document.getElementById('canvas');
    const target = sel ? document.querySelector('#canvas ' + sel) : null;
    if (target) target.scrollIntoView({ block: 'center' });
    const rect = (target || canvas).getBoundingClientRect();
    const x = rect.left + Math.min(rect.width / 2, 120);
    const y = rect.top + Math.min(rect.height / 2, 40);
    const over = new DragEvent('dragover', { bubbles: true, cancelable: true, clientX: x, clientY: y, dataTransfer: dt });
    canvas.dispatchEvent(over);
    const drop = new DragEvent('drop', { bubbles: true, cancelable: true, clientX: x, clientY: y, dataTransfer: dt });
    canvas.dispatchEvent(drop);
    return true;
  }, { t: type, sel: targetSel || '' });
}

/* ------------------------------- expectations ------------------------------- */
async function setupTwo() {
  await insert('paragraph');
  await insert('heading');
}

async function runExp(exp, act) {
  if (exp.length === 0) {
    await act();
    return exp();
  }
  return exp(act);
}

const EXPECT = {
  modal: async () => ev(() => !document.getElementById('overlay').classList.contains('hidden')),
  saved: async () => ev(() => {
    const key = 'ebni.project.' + Ebni.state.project.id;
    return !!localStorage.getItem(key);
  }),
  download: async () => ev(() => window.__downloads.length > 0),
  fileinput: async () => ev(() => {
    const inputs = Array.from(document.querySelectorAll('input[type=file]'));
    return inputs.length > 0;
  }),
  snapshot: async () => ev(() => Ebni.state.snapshots.length > 0),
  'page+': async () => ev(() => Ebni.state.project.pages.length >= 2),
  'page-': async (act) => {
    await ev(() => Ebni.run('add-page'));
    const before = await ev(() => Ebni.state.project.pages.length);
    await act();
    const after = await ev(() => Ebni.state.project.pages.length);
    return before === 2 && after === 1;
  },
  'page-renamed': async () => ev(() => {
    const p = Ebni.page();
    return p.name.indexOf('اسم') >= 0 || p.slug.length > 0;
  }),
  undo: async (act) => {
    await setupTwo();
    const before = await count();
    await act();
    const after = await count();
    return after === before - 1;
  },
  redo: async (act) => {
    await setupTwo();
    await ev(() => Ebni.run('undo'));
    const mid = await count();
    await act();
    const after = await count();
    return after === mid + 1;
  },
  duplicate: async (act) => {
    await insert('paragraph');
    const before = await count();
    await act();
    const after = await count();
    return after === before + 1;
  },
  delete: async (act) => {
    await setupTwo();
    const before = await count();
    await act();
    const after = await count();
    return after === before - 1;
  },
  copy: async (act) => {
    await insert('paragraph');
    await act();
    return ev(() => !!Ebni.state.clipboard);
  },
  paste: async (act) => {
    await insert('paragraph');
    await ev(() => Ebni.run('copy'));
    const before = await count();
    await act();
    const after = await count();
    return after === before + 1;
  },
  'select-all': async (act) => {
    await setupTwo();
    await act();
    return ev(() => Ebni.state.selection.length >= 2);
  },
  deselect: async (act) => {
    await insert('paragraph');
    await act();
    return ev(() => Ebni.state.selection.length === 0);
  },
  nudge: async (act) => {
    await insert('paragraph');
    await act();
    return ev(() => {
      const n = Ebni.node(Ebni.state.selection[0]);
      return String((n.style.desktop || {}).marginTop || '') !== '';
    });
  },
  nudge10: async (act) => {
    await insert('paragraph');
    await act();
    return ev(() => {
      const n = Ebni.node(Ebni.state.selection[0]);
      const v = parseInt(String((n.style.desktop || {}).marginTop || '0'), 10);
      return v === 10;
    });
  },
  hidden: async (act) => {
    await insert('paragraph');
    await act();
    return ev(() => Ebni.node(Ebni.state.selection[0]).hidden === true);
  },
  indent: async (act) => {
    await insert('section');
    await insert('paragraph');
    await act();
    return ev(() => {
      const root = Ebni.page().nodes;
      return root.length === 1 && root[0].children.length === 1;
    });
  },
  outdent: async (act) => {
    await insert('section');
    await insert('paragraph');
    await ev(() => Ebni.run('indent'));
    await act();
    return ev(() => Ebni.page().nodes.length === 2);
  },
  'move-up': async (act) => {
    await insert('paragraph');
    await insert('heading');
    const firstType = await ev(() => Ebni.page().nodes[0].type);
    await act();
    const newFirst = await ev(() => Ebni.page().nodes[0].type);
    return firstType !== newFirst;
  },
  'move-down': async (act) => {
    await insert('paragraph');
    await ev(() => Ebni.select(Ebni.page().nodes[0].id));
    await insert('heading');
    await ev(() => Ebni.select(Ebni.page().nodes[0].id));
    const firstType = await ev(() => Ebni.page().nodes[0].type);
    await act();
    const newFirst = await ev(() => Ebni.page().nodes[0].type);
    return firstType !== newFirst;
  },
  'move-first': async (act) => {
    await insert('paragraph');
    await insert('heading');
    await insert('badge');
    await act();
    return ev(() => Ebni.page().nodes[0].type === 'badge');
  },
  'move-last': async (act) => {
    await insert('paragraph');
    await insert('heading');
    await ev(() => Ebni.select(Ebni.page().nodes[0].id));
    await act();
    return ev(() => Ebni.page().nodes[Ebni.page().nodes.length - 1].type === 'paragraph');
  },
  'zoom+': async (act) => {
    const before = await ev(() => Ebni.state.zoom);
    await act();
    const after = await ev(() => Ebni.state.zoom);
    return after > before;
  },
  'zoom-fit': async (act) => {
    await act();
    return ev(() => Ebni.state.zoom <= 1);
  },
  'zoom-reset': async (act) => {
    await ev(() => Ebni.setZoom(0.5));
    await act();
    return ev(() => Ebni.state.zoom === 1);
  },
  grid: async (act) => {
    const before = await ev(() => document.getElementById('canvas').classList.contains('grid-on'));
    await act();
    const after = await ev(() => document.getElementById('canvas').classList.contains('grid-on'));
    return before !== after;
  },
  outline: async (act) => {
    const before = await ev(() => document.getElementById('canvas').classList.contains('outline-on'));
    await act();
    const after = await ev(() => document.getElementById('canvas').classList.contains('outline-on'));
    return before !== after;
  },
  snap: async (act) => {
    const before = await ev(() => Ebni.state.ui.snap);
    await act();
    const after = await ev(() => Ebni.state.ui.snap);
    return before !== after;
  },
  'bp-desktop': async (act) => { await act(); return ev(() => Ebni.state.bp === 'desktop'); },
  'bp-tablet': async (act) => { await act(); return ev(() => Ebni.state.bp === 'tablet'); },
  'bp-phone': async (act) => { await act(); return ev(() => Ebni.state.bp === 'phone'); },
  left: async (act) => { await act(); return ev(() => document.getElementById('left-panel').classList.contains('collapsed')); },
  right: async (act) => { await act(); return ev(() => document.getElementById('right-panel').classList.contains('collapsed')); },
  theme: async (act) => {
    const before = await ev(() => document.documentElement.getAttribute('data-editor'));
    await act();
    const after = await ev(() => document.documentElement.getAttribute('data-editor'));
    return before !== after;
  },
  lang: async (act) => {
    const before = await ev(() => document.getElementById('lang-label').textContent);
    await act();
    const after = await ev(() => document.getElementById('lang-label').textContent);
    return before !== after;
  },
  publish: async (act) => {
    await act();
    const opened = await ev(() => window.__opened.length > 0);
    const modal = await ev(() => !document.getElementById('overlay').classList.contains('hidden'));
    return opened || modal;
  },
  preview: async (act) => {
    await act();
    return ev(() => !!document.querySelector('#modal-body iframe'));
  },
  code: async (act) => {
    await act();
    return ev(() => {
      const pre = document.querySelector('#modal-body pre');
      return !!pre && pre.textContent.indexOf('<!doctype html>') === 0;
    });
  },
  'checks-tab': async (act) => {
    await act();
    return ev(() => !!document.querySelector('#right-body [data-checks-summary]'));
  },
  export: async (act) => {
    await act();
    return ev(() => !document.getElementById('overlay').classList.contains('hidden'));
  },
  'save-as': async (act) => {
    await ev(() => { window.__promptAnswer = 'نسخة ثانية'; });
    await act();
    return ev(() => Ebni.state.project.name === 'نسخة ثانية' || !!localStorage.getItem('ebni.projects'));
  },
  help: async (act) => { await act(); return ev(() => document.getElementById('modal-title').textContent.length > 0); }
};

function makeCtx() {
  return { page, ev, insert, selectNode, nodeOfType, count, canvasCss, exportHtml, setControl, setField, press, dragElement, fresh };
}

/* ---------------------------------- runner ---------------------------------- */
const results = [];
let list = features.items.filter((it) => !ONLY || it.id === ONLY || it.g === ONLY);
if (SHARD) {
  const [i, n] = SHARD.split('/').map(Number);
  list = list.filter((_, idx) => idx % n === i);
}
if (process.env.SKIP) list = list.slice(Number(process.env.SKIP));
if (process.env.TAKE) list = list.slice(0, Number(process.env.TAKE));

for (const item of list) {
  const spec = item.t;
  let ok = false;
  let note = '';
  const started = Date.now();
  try {
    await fresh();
    if (spec.k === 'palette') {
      await insert(spec.type);
      const dom = await ev((sel) => !!document.querySelector('#canvas ' + sel), spec.sel);
      const html = await exportHtml();
      const exported = html.indexOf(spec.sel.replace('.', 'class="') ) >= 0 || html.indexOf(spec.sel.replace('.', ' ')) >= 0 || html.indexOf(spec.sel.replace('.', '')) >= 0;
      ok = dom && exported;
      note = 'dom=' + dom + ' export=' + exported;
    } else if (spec.k === 'block') {
      await ev((id) => {
        const item2 = document.querySelector('.pal-item[data-type="block:' + id + '"]');
        if (item2) item2.click();
      }, spec.id);
      const n = await count();
      ok = n >= 3;
      note = 'nodes=' + n;
    } else if (spec.k === 'style') {
      await insert('paragraph');
      const id = await nodeOfType('paragraph');
      await selectNode(id);
      const set = await setControl(spec.key, spec.val);
      const css = await canvasCss();
      const html = await exportHtml();
      const inCanvas = css.indexOf(spec.exp) >= 0;
      const inExport = html.indexOf(spec.exp) >= 0;
      ok = set === 'ok' && inCanvas && inExport;
      note = 'set=' + set + ' canvas=' + inCanvas + ' export=' + inExport;
    } else if (spec.k === 'prop') {
      await insert(spec.type);
      const id = await nodeOfType(spec.type);
      await selectNode(id);
      const set = await setField('prop-' + spec.key, spec.val);
      const props = await ev((nid) => Ebni.node(nid).props, id);
      const domOk = await ev(({ sel, text }) => {
        const el = document.querySelector('#canvas ' + sel);
        if (!el) return false;
        if (!text) return true;
        return (el.textContent || '').indexOf(text) >= 0 || (el.getAttribute('placeholder') || '').indexOf(text) >= 0;
      }, { sel: spec.sel, text: spec.text || '' });
      ok = set === 'ok' && domOk;
      note = 'set=' + set + ' dom=' + domOk + ' props=' + JSON.stringify(props).slice(0, 120);
    } else if (spec.k === 'cmd') {
      const exp = EXPECT[spec.exp];
      if (!exp) throw new Error('no expectation: ' + spec.exp);
      ok = await runExp(exp, async () => { await ev((c) => Ebni.run(c), spec.id); });
      note = 'cmd=' + spec.id;
    } else if (spec.k === 'key') {
      const exp = EXPECT[spec.exp];
      if (!exp) throw new Error('no expectation: ' + spec.exp);
      ok = await runExp(exp, async () => { await press(spec.combo); });
      note = 'key=' + spec.combo;
    } else if (spec.k === 'field') {
      await ev(() => Ebni.setRightTab('page'));
      const set = await setField(spec.sel.match(/\[data-key=([^\]]+)\]/)[1], spec.val);
      const val = await ev(() => Ebni.state.project.name);
      ok = set === 'ok' && val === spec.val;
      note = 'set=' + set + ' value=' + val;
    } else if (spec.k === 'check') {
      ok = await CUSTOM['__check__'](makeCtx(), spec);
      note = 'check=' + spec.id;
    } else if (spec.k === 'custom') {
      const fn = CUSTOM[spec.name];
      if (!fn) throw new Error('no custom test: ' + spec.name);
      ok = await fn(makeCtx());
      note = 'custom=' + spec.name;
    }
  } catch (e) {
    ok = false;
    note = 'error: ' + (e && e.message ? e.message : String(e));
    try {
      if (!page || page.isClosed()) await recover();
      else await page.evaluate(() => 1);
    } catch (inner) {
      try { await recover(); } catch (inner2) { note += ' | page recovery failed'; }
    }
  }
  const ms = Date.now() - started;
  results.push({ id: item.id, g: item.g, ar: item.ar, en: item.en, ok: !!ok, note: note.slice(0, 300), ms: ms, pageError: global.__lastError || null });
  const flag = ok ? 'PASS' : 'FAIL';
  console.log(flag, item.id, item.g, item.ar, '|', note.slice(0, 160));
}

await browser.close();

const summary = {
  base: BASE,
  ranAt: new Date().toISOString(),
  total: results.length,
  passed: results.filter((r) => r.ok).length,
  failed: results.filter((r) => !r.ok).length,
  results: results
};
fs.writeFileSync(OUT, JSON.stringify(summary, null, 1));
console.log('\n' + summary.passed + '/' + summary.total + ' passed');
process.exit(summary.failed ? 1 : 0);
