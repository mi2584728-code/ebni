// Rendering: the same builder turns a node into DOM for the canvas and into HTML for export.
// One stylesheet generator serves both, so the canvas cannot drift from the exported page.

import { elementDef, h } from './elements.js';
import { styleRules, FONTS } from './styles.js';
import { effectiveStyle, styleAt, state, findAsset, page } from './store.js';

export const PAGE_CSS = `
.eb-box{position:relative}
.eb-section{padding:56px 24px;background:var(--eb-bg);color:var(--eb-text)}
.eb-container{max-width:var(--eb-container);margin:0 auto;padding:0 16px;width:100%}
.eb-row{display:flex;gap:24px;flex-wrap:wrap;align-items:stretch}
.eb-col{flex:1 1 0;min-width:0}
.eb-grid{display:grid;gap:20px}
.eb-stack{display:flex;flex-direction:column;gap:16px}
.eb-card{background:var(--eb-surface);border:1px solid var(--eb-border);border-radius:16px;padding:24px}
.eb-hero{padding:80px 24px;background:var(--eb-surface);color:var(--eb-text)}
.eb-header{padding:16px 24px;border-bottom:1px solid var(--eb-border)}
.eb-footer{padding:40px 24px;background:var(--eb-surface);border-top:1px solid var(--eb-border)}
.eb-aside{padding:20px;background:var(--eb-surface);border-radius:14px}
.eb-placeholder{border:1px dashed rgba(100,116,139,.5);border-radius:10px;padding:18px;text-align:center;color:#94a3b8;font-size:13px}
.eb-heading{margin:0 0 12px;line-height:1.25;font-weight:800;color:var(--eb-text)}
.eb-text{margin:0 0 14px;line-height:1.85;color:var(--eb-text);font-size:17px}
.eb-richtext{line-height:1.85;color:var(--eb-text)}
.eb-richtext p{margin:0 0 12px}
.eb-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:12px 22px;border-radius:var(--eb-radius);font-weight:700;text-decoration:none;border:1px solid transparent;cursor:pointer;font-size:15px;line-height:1.2}
.eb-btn-solid{background:var(--eb-primary);color:var(--eb-primary-text)}
.eb-btn-outline{background:transparent;color:var(--eb-primary);border-color:var(--eb-primary)}
.eb-btn-ghost{background:transparent;color:var(--eb-primary)}
.eb-btn-whatsapp{background:#25d366;color:#053b1d}
.eb-link{color:var(--eb-primary);text-decoration:underline;font-weight:600}
.eb-img{max-width:100%;height:auto;display:block;border-radius:inherit}
.eb-img[data-empty]{min-height:140px;background:repeating-linear-gradient(45deg,#eef2f7,#eef2f7 10px,#e2e8f0 10px,#e2e8f0 20px)}
.eb-figure{margin:0}
.eb-figure figcaption{font-size:13px;color:var(--eb-muted);margin-top:8px;text-align:center}
.eb-avatar{width:72px;height:72px;border-radius:50%;object-fit:cover;display:block}
.eb-video,.eb-iframe{width:100%;border:0;border-radius:12px;display:block}
.eb-video{background:#000}
.eb-embed{width:100%;border-radius:12px;overflow:hidden}
.eb-audio{width:100%}
.eb-icon{display:inline-flex;color:var(--eb-primary)}
.eb-badge-el{display:inline-block;background:rgba(37,99,235,.12);color:var(--eb-primary);font-size:12px;font-weight:700;padding:3px 10px;border-radius:20px}
.eb-code{background:#0f172a;color:#e2e8f0;padding:14px;border-radius:10px;overflow:auto;direction:ltr;text-align:left;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px}
.eb-quote{margin:0;padding:12px 20px;border-inline-start:4px solid var(--eb-primary);background:var(--eb-surface);border-radius:0 10px 10px 0}
.eb-quote p{margin:0 0 6px;font-size:18px;line-height:1.7}
.eb-quote cite{font-size:13px;color:var(--eb-muted);font-style:normal}
.eb-list{padding-inline-start:22px;line-height:1.9;color:var(--eb-text)}
.eb-table{width:100%;border-collapse:collapse;font-size:15px}
.eb-table th,.eb-table td{border:1px solid var(--eb-border);padding:10px 12px;text-align:start}
.eb-table th{background:var(--eb-surface);font-weight:700}
.eb-spacer{width:100%}
.eb-divider{border:0;border-top:1px solid var(--eb-border);margin:20px 0}
.eb-nav{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 20px;background:var(--eb-bg);border-bottom:1px solid var(--eb-border)}
.eb-nav-sticky{position:sticky;top:0;z-index:20}
.eb-nav-brand{font-weight:900;font-size:19px;color:var(--eb-text)}
.eb-nav-links{display:flex;gap:18px;list-style:none;margin:0;padding:0;flex-wrap:wrap}
.eb-nav-links a{color:var(--eb-text);text-decoration:none;font-weight:600;font-size:15px}
.eb-nav-links a:hover{color:var(--eb-primary)}
.eb-nav-toggle{display:none;background:transparent;border:1px solid var(--eb-border);border-radius:8px;font-size:18px;padding:2px 10px;cursor:pointer;color:var(--eb-text)}
.eb-accordion{border:1px solid var(--eb-border);border-radius:12px;overflow:hidden}
.eb-acc-item+.eb-acc-item{border-top:1px solid var(--eb-border)}
.eb-acc-head{width:100%;text-align:start;background:var(--eb-surface);border:0;padding:14px 16px;font-size:16px;font-weight:700;cursor:pointer;color:var(--eb-text);display:flex;justify-content:space-between;gap:10px}
.eb-acc-body{padding:0 16px 16px;line-height:1.8;color:var(--eb-muted)}
.eb-tabs{border:1px solid var(--eb-border);border-radius:12px;overflow:hidden}
.eb-tab-heads{display:flex;background:var(--eb-surface);border-bottom:1px solid var(--eb-border)}
.eb-tab{flex:1;border:0;background:transparent;padding:12px;font-weight:700;cursor:pointer;color:var(--eb-muted)}
.eb-tab[aria-selected="true"]{color:var(--eb-primary);box-shadow:inset 0 -3px 0 var(--eb-primary)}
.eb-tab-panel{padding:16px;line-height:1.8;color:var(--eb-text)}
.eb-modal-trigger{display:inline-block}
.eb-modal-box{position:fixed;inset:0;margin:auto;width:min(520px,90vw);height:fit-content;background:#fff;color:#111827;border-radius:16px;padding:20px;z-index:999;box-shadow:0 30px 80px rgba(0,0,0,.4)}
.eb-modal-box::before{content:"";position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:-1}
.eb-modal-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}
.eb-modal-head h3{margin:0;font-size:18px}
.eb-modal-close{border:0;background:transparent;font-size:18px;cursor:pointer}
.eb-modal-body{line-height:1.8}
.eb-progress{display:flex;flex-direction:column;gap:6px}
.eb-progress-bar{height:10px;background:var(--eb-border);border-radius:20px;overflow:hidden}
.eb-progress-fill{display:block;height:100%;background:var(--eb-primary);border-radius:20px}
.eb-progress small{color:var(--eb-muted);font-size:12px}
.eb-alert{padding:12px 16px;border-radius:10px;font-size:14px;line-height:1.7}
.eb-alert-info{background:rgba(37,99,235,.1);color:#1e40af}
.eb-alert-success{background:rgba(16,185,129,.12);color:#065f46}
.eb-alert-warn{background:rgba(245,158,11,.15);color:#92400e}
.eb-alert-error{background:rgba(239,68,68,.12);color:#991b1b}
.eb-social{display:flex;gap:14px;flex-wrap:wrap}
.eb-social a{color:var(--eb-primary);font-weight:600;text-decoration:none;font-size:14px}
.eb-top-btn{background:var(--eb-primary);color:var(--eb-primary-text);border:0;border-radius:20px;padding:8px 16px;font-weight:700;cursor:pointer}
.eb-countdown{display:flex;flex-direction:column;gap:4px}
.eb-countdown small{color:var(--eb-muted);font-size:12px}
.eb-countdown-out{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:26px;font-weight:800;direction:ltr;color:var(--eb-text)}
.eb-search{display:flex;gap:8px}
.eb-search input{flex:1;padding:10px 14px;border:1px solid var(--eb-border);border-radius:var(--eb-radius);font:inherit}
.eb-form{display:flex;flex-direction:column;gap:14px;padding:20px;border:1px solid var(--eb-border);border-radius:14px;background:var(--eb-surface)}
.eb-field{display:flex;flex-direction:column;gap:5px}
.eb-label{font-size:13px;font-weight:700;color:var(--eb-text)}
.eb-input{padding:10px 12px;border:1px solid var(--eb-border);border-radius:10px;font:inherit;background:#fff;color:#111827}
.eb-input:focus{outline:2px solid var(--eb-primary);outline-offset:1px}
.eb-check{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--eb-text)}
.eb-radio-group{border:1px solid var(--eb-border);border-radius:10px;padding:10px 14px;display:flex;flex-direction:column;gap:8px}
.eb-radio-group legend{font-size:13px;font-weight:700;padding:0 6px}
.eb-honeypot{position:absolute;inset-inline-start:-9999px;width:1px;height:1px;overflow:hidden}
@media (max-width:1024px){
  .eb-section{padding:40px 18px}
  .eb-hero{padding:56px 18px}
  .eb-row{gap:18px}
}
@media (max-width:640px){
  .eb-row{flex-direction:column}
  .eb-col{width:100%}
  .eb-section{padding:32px 14px}
  .eb-nav-links{display:none;width:100%;flex-direction:column;gap:10px;padding-top:10px}
  .eb-nav.open .eb-nav-links{display:flex}
  .eb-nav-toggle{display:block}
  .eb-heading{font-size:1.6em}
  .eb-text{font-size:16px}
}
`;

export const RUNTIME_JS = `
(function(){
  document.addEventListener('click', function (e) {
    var acc = e.target.closest ? e.target.closest('.eb-acc-head') : null;
    if (acc) {
      var body = acc.nextElementSibling;
      var open = acc.getAttribute('aria-expanded') === 'true';
      acc.setAttribute('aria-expanded', open ? 'false' : 'true');
      if (body) body.hidden = open;
      return;
    }
    var tab = e.target.closest ? e.target.closest('.eb-tab') : null;
    if (tab) {
      var heads = tab.parentElement;
      var panels = heads.nextElementSibling;
      Array.prototype.forEach.call(heads.children, function (b, i) {
        b.setAttribute('aria-selected', b === tab ? 'true' : 'false');
        if (panels && panels.children[i]) panels.children[i].hidden = b !== tab;
      });
      return;
    }
    var trigger = e.target.closest ? e.target.closest('.eb-modal-trigger > .eb-btn') : null;
    if (trigger) {
      var box = trigger.parentElement.querySelector('.eb-modal-box');
      if (box) box.hidden = false;
      return;
    }
    var closer = e.target.closest ? e.target.closest('.eb-modal-close') : null;
    if (closer) {
      var dlg = closer.closest('.eb-modal-box');
      if (dlg) dlg.hidden = true;
      return;
    }
    var top = e.target.closest ? e.target.closest('[data-eb-top]') : null;
    if (top) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    var toggle = e.target.closest ? e.target.closest('.eb-nav-toggle') : null;
    if (toggle) {
      var nav = toggle.closest('.eb-nav');
      var isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    }
  });
  function tick() {
    document.querySelectorAll('[data-eb-countdown]').forEach(function (box) {
      var target = new Date(box.getAttribute('data-eb-countdown'));
      if (isNaN(target.getTime())) return;
      var out = box.querySelector('.eb-countdown-out');
      if (!out) return;
      var diff = Math.max(0, target - new Date());
      var d = Math.floor(diff / 86400000);
      var hh = Math.floor(diff / 3600000) % 24;
      var mm = Math.floor(diff / 60000) % 60;
      var ss = Math.floor(diff / 1000) % 60;
      function pad(n) { return String(n).padStart(2, '0'); }
      out.textContent = pad(d) + ' : ' + pad(hh) + ' : ' + pad(mm) + ' : ' + pad(ss);
    });
  }
  tick();
  setInterval(tick, 1000);
})();
`;

export function themeCss(project, selector) {
  const t = project.theme || {};
  const font = FONTS[t.font] || FONTS.cairo;
  const shadow = t.shadow === 'lg' ? '0 18px 48px rgba(15,23,42,.18)'
    : t.shadow === 'none' ? 'none'
      : t.shadow === 'md' ? '0 8px 24px rgba(15,23,42,.12)'
        : '0 2px 8px rgba(15,23,42,.08)';
  return selector + '{'
    + '--eb-primary:' + (t.primary || '#2563eb') + ';'
    + '--eb-primary-text:' + (t.primaryText || '#ffffff') + ';'
    + '--eb-text:' + (t.text || '#111827') + ';'
    + '--eb-muted:' + (t.muted || '#6b7280') + ';'
    + '--eb-bg:' + (t.background || '#ffffff') + ';'
    + '--eb-surface:' + (t.surface || '#f8fafc') + ';'
    + '--eb-border:' + (t.border || '#e2e8f0') + ';'
    + '--eb-radius:' + (t.radius === undefined ? 12 : t.radius) + 'px;'
    + '--eb-space:' + (t.space === undefined ? 8 : t.space) + 'px;'
    + '--eb-shadow:' + shadow + ';'
    + '--eb-container:' + (t.container || 1120) + 'px;'
    + 'font-family:' + font.stack + ';'
    + '}';
}

export function nodeCss(nodes, opts) {
  const mode = opts && opts.mode ? opts.mode : 'canvas';
  const bp = opts && opts.bp ? opts.bp : 'desktop';
  const prefix = opts && opts.prefix ? opts.prefix : '';
  const parts = [];
  const tablet = [];
  const phone = [];

  function rule(selector, styleObj) {
    const rules = styleRules(styleObj);
    const keys = Object.keys(rules);
    if (!keys.length) return '';
    let out = selector + '{';
    for (const k of keys) out += k + ':' + rules[k] + ';';
    return out + '}';
  }

  function walk(node) {
    const sel = prefix + '.n-' + node.id;
    if (mode === 'canvas') {
      const css = rule(sel, effectiveStyle(node, bp));
      if (css) parts.push(css);
    } else {
      const base = rule(sel, styleAt(node, 'desktop'));
      if (base) parts.push(base);
      const t = rule(sel, styleAt(node, 'tablet'));
      if (t) tablet.push(t);
      const p = rule(sel, styleAt(node, 'phone'));
      if (p) phone.push(p);
    }
    for (const child of node.children || []) walk(child);
  }

  for (const node of nodes) walk(node);

  let out = parts.join('\n');
  if (mode === 'export') {
    if (tablet.length) out += '\n@media (max-width:1024px){\n' + tablet.join('\n') + '\n}';
    if (phone.length) out += '\n@media (max-width:640px){\n' + phone.join('\n') + '\n}';
  }
  return out;
}

export function buildCtx(opts) {
  const mode = (opts && opts.mode) || 'canvas';
  return {
    mode: mode,
    lang: state.project ? state.project.lang : 'ar',
    asset: function (id) { return findAsset(id); },
    build: function (node) { return buildNode(node, this); }
  };
}

export function buildNode(node, ctx) {
  const def = elementDef(node.type);
  const wrap = h(def && def.tag ? def.tag : 'div', 'eb-node n-' + node.id);
  if (ctx.mode === 'canvas') {
    wrap.setAttribute('data-id', node.id);
    wrap.setAttribute('data-type', node.type);
    if (node.hidden) wrap.classList.add('eb-hidden');
    if (node.locked) wrap.classList.add('eb-locked');
  }
  let inner;
  try {
    inner = def ? def.render(node, ctx) : h('div', 'eb-unknown');
  } catch (e) {
    inner = h('div', 'eb-unknown');
  }
  // render() may return the wrapper tag itself; keep the outer node wrapper thin.
  if (inner.tagName && inner.tagName.toLowerCase() === wrap.tagName.toLowerCase()
      && inner.className.indexOf('eb-node') === -1) {
    for (const attr of Array.from(inner.attributes)) {
      if (attr.name === 'class') continue;
      wrap.setAttribute(attr.name, attr.value);
    }
    wrap.className = 'eb-node n-' + node.id + ' ' + inner.className;
    while (inner.firstChild) wrap.appendChild(inner.firstChild);
    if (inner.style && inner.style.cssText) wrap.style.cssText = inner.style.cssText;
    return wrap;
  }
  wrap.appendChild(inner);
  return wrap;
}

export function renderPageNodes(container, opts) {
  const p = page();
  container.innerHTML = '';
  if (!p) return;
  const ctx = buildCtx(opts);
  for (const node of p.nodes) container.appendChild(buildNode(node, ctx));
}

export function nodeHtml(node, ctx) {
  const built = buildNode(node, ctx);
  const clone = built.cloneNode(true);
  clone.removeAttribute('data-id');
  clone.removeAttribute('data-type');
  clone.removeAttribute('contenteditable');
  clone.classList.remove('eb-selected', 'eb-multiselected', 'eb-hover', 'eb-hidden', 'eb-locked', 'eb-drop-inside');
  clone.querySelectorAll('[data-id]').forEach(function (el) {
    el.removeAttribute('data-id');
    el.removeAttribute('data-type');
    el.removeAttribute('contenteditable');
    el.classList.remove('eb-selected', 'eb-multiselected', 'eb-hover', 'eb-hidden', 'eb-locked', 'eb-drop-inside');
  });
  clone.querySelectorAll('.eb-badge,.eb-handle,.eb-size-tip').forEach(function (el) { el.remove(); });
  return clone.outerHTML;
}

export function indentHtml(html, startDepth) {
  let depth = startDepth || 0;
  const lines = html.replace(/></g, '>\n<').split('\n');
  const out = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (/^<\//.test(trimmed)) depth = Math.max(0, depth - 1);
    out.push('  '.repeat(depth) + trimmed);
    if (/^<[^!/][^>]*[^/]>$/.test(trimmed) && !/^<(img|br|hr|input|meta|link|source|track)/.test(trimmed)) {
      depth += 1;
    }
  }
  return out.join('\n');
}

export function fontsUsed(project, nodes) {
  const used = new Set([(project.theme && project.theme.font) || 'cairo']);
  const list = [];
  function walk(node) {
    for (const bp of ['desktop', 'tablet', 'phone']) {
      const s = node.style && node.style[bp];
      if (s && s.fontFamily) used.add(s.fontFamily);
    }
    for (const child of node.children || []) walk(child);
  }
  for (const node of nodes) walk(node);
  for (const key of used) {
    const font = FONTS[key];
    if (font && font.google) list.push(font.google);
  }
  return list;
}
