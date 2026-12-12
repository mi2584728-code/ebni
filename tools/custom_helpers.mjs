// Shared helpers for the custom verification tests.
export async function nodeBox(ctx, id) {
  return ctx.ev((nodeId) => {
    const el = document.querySelector('#canvas .eb-node[data-id="' + nodeId + '"]');
    if (!el) return null;
    el.scrollIntoView({ block: 'center', inline: 'center' });
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, top: r.top, left: r.left };
  }, id);
}

export async function clickNode(ctx, id, mods) {
  const box = await nodeBox(ctx, id);
  if (!box) throw new Error('node not visible: ' + id);
  const m = mods || {};
  if (m.shift) await ctx.page.keyboard.down('Shift');
  if (m.ctrl) await ctx.page.keyboard.down('Control');
  await ctx.page.mouse.click(box.x, box.y);
  if (m.shift) await ctx.page.keyboard.up('Shift');
  if (m.ctrl) await ctx.page.keyboard.up('Control');
  await new Promise((r) => setTimeout(r, 80));
  return true;
}

export async function dblclickNode(ctx, id) {
  await nodeBox(ctx, id);
  await ctx.ev((nodeId) => {
    const el = document.querySelector('#canvas .eb-node[data-id="' + nodeId + '"]');
    const r = el.getBoundingClientRect();
    el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
  }, id);
  await new Promise((r) => setTimeout(r, 120));
  return true;
}

export async function rootIds(ctx) {
  return ctx.ev(() => ctxNodes(Ebni.page().nodes));
}

// In-page helper available through ev(); defined on the page by prepare().
export async function prepare(ctx) {
  await ctx.ev(() => {
    window.ctxNodes = function (list) { return list.map(function (n) { return n.id; }); };
    window.ctxNode = function (id) { return Ebni.node(id); };
    window.ctxFirst = function (type) {
      let found = null;
      (function walk(list) {
        for (const n of list) {
          if (!type || n.type === type) { found = n; return; }
          walk(n.children || []);
          if (found) return;
        }
      })(Ebni.page().nodes);
      return found;
    };
  });
}

export async function dropOn(ctx, dragType, targetId, where) {
  return ctx.ev(({ t, id, pos }) => {
    const dt = new DataTransfer();
    dt.setData('text/ebni-element', t);
    const canvas = document.getElementById('canvas');
    const target = id ? document.querySelector('#canvas .eb-node[data-id="' + id + '"]') : canvas;
    target.scrollIntoView({ block: 'center' });
    const r = target.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = pos === 'top' ? r.top + 4 : pos === 'bottom' ? r.bottom - 4 : r.top + r.height / 2;
    canvas.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, clientX: x, clientY: y, dataTransfer: dt }));
    const lineShown = document.getElementById('drop-line').style.display === 'block';
    canvas.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, clientX: x, clientY: y, dataTransfer: dt }));
    return lineShown;
  }, { t: dragType, id: targetId || '', pos: where || 'center' });
}

export async function moveNodeOnto(ctx, sourceId, targetId, where) {
  return ctx.ev(({ src, id, pos }) => {
    const dt = new DataTransfer();
    const source = document.querySelector('#canvas .eb-node[data-id="' + src + '"]');
    source.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
    const canvas = document.getElementById('canvas');
    const target = id ? document.querySelector('#canvas .eb-node[data-id="' + id + '"]') : canvas;
    target.scrollIntoView({ block: 'center' });
    const r = target.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = pos === 'top' ? r.top + 4 : pos === 'bottom' ? r.bottom - 4 : r.top + r.height / 2;
    canvas.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, clientX: x, clientY: y, dataTransfer: dt }));
    canvas.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, clientX: x, clientY: y, dataTransfer: dt }));
    return true;
  }, { src: sourceId, id: targetId || '', pos: where || 'center' });
}

export async function uploadFile(ctx, path, which) {
  const handle = await ctx.page.evaluateHandle((mode) => (mode === 'import'
    ? window.__lastFileInput
    : (document.querySelector('input[data-role=upload]') || window.__lastFileInput)), which || 'upload');
  if (!handle || !handle.asElement()) throw new Error('no file input');
  await handle.asElement().uploadFile(path);
  await new Promise((r) => setTimeout(r, 800));
  return true;
}

export async function withExportedPage(ctx, html, fn) {
  const other = await ctx.page.browser().newPage();
  try {
    await other.setContent(html, { waitUntil: 'domcontentloaded' });
    return await fn(other);
  } finally {
    await other.close();
  }
}

export async function typeInto(ctx, selector, text) {
  return ctx.ev(({ sel, val }) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    el.focus();
    el.value = val;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }, { sel: selector, val: text });
}

export async function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
