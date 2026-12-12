// Custom verification tests, part C: editor UX, media library, metadata, exported-page
// behaviour, code view, checks, guards and onboarding.
import { clickNode, dropOn, uploadFile, wait, withExportedPage, typeInto } from './custom_helpers.mjs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PNG = path.join(HERE, 'fixtures', 'tiny.png');
const BAD = path.join(HERE, 'fixtures', 'bad.json');

async function addAsset(ctx) {
  await ctx.ev(() => Ebni.switchLeftPane('assets'));
  await uploadFile(ctx, PNG);
  return ctx.ev(() => (Ebni.state.project.assets[0] || {}).id || null);
}

const C = {
  /* ------------------------------- G26 ------------------------------- */
  async 'left-tabs'(ctx) {
    await ctx.ev(() => document.querySelector('.ptab[data-pane="layers"]').click());
    return ctx.ev(() => !document.getElementById('pane-layers').classList.contains('hidden')
      && document.getElementById('pane-palette').classList.contains('hidden'));
  },
  async 'right-tabs'(ctx) {
    await ctx.ev(() => document.querySelector('.ptab[data-rtab="page"]').click());
    return ctx.ev(() => !!document.querySelector('#right-body [data-key="project-name"]'));
  },
  async 'palette-search'(ctx) {
    const before = await ctx.ev(() => document.querySelectorAll('.pal-item').length);
    await ctx.ev(() => {
      const input = document.getElementById('element-search');
      input.value = 'صورة';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const after = await ctx.ev(() => document.querySelectorAll('.pal-item').length);
    return after > 0 && after < before;
  },
  async 'palette-noresult'(ctx) {
    await ctx.ev(() => {
      const input = document.getElementById('element-search');
      input.value = 'zzzzzz';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    return ctx.ev(() => {
      const hint = document.querySelector('#pane-palette .empty-hint');
      return !!hint && hint.textContent.trim().length > 3;
    });
  },
  async 'context-menu'(ctx) {
    const id = await ctx.ev(() => { Ebni.insert('paragraph'); return Ebni.page().nodes[0].id; });
    const box = await ctx.ev((nid) => {
      const el = document.querySelector('#canvas .eb-node[data-id="' + nid + '"]');
      el.scrollIntoView({ block: 'center' });
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }, id);
    await ctx.page.mouse.click(box.x, box.y, { button: 'right' });
    return ctx.ev(() => {
      const menu = document.getElementById('ctx-menu');
      return !menu.classList.contains('hidden') && menu.querySelectorAll('.ctx-item').length >= 8;
    });
  },
  async 'context-action'(ctx) {
    await ctx.ev(() => { Ebni.insert('paragraph'); });
    const id = await ctx.ev(() => Ebni.page().nodes[0].id);
    const box = await ctx.ev((nid) => {
      const el = document.querySelector('#canvas .eb-node[data-id="' + nid + '"]');
      el.scrollIntoView({ block: 'center' });
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }, id);
    await ctx.page.mouse.click(box.x, box.y, { button: 'right' });
    await ctx.ev(() => document.querySelector('[data-ctx="duplicate"]').click());
    return ctx.ev(() => Ebni.page().nodes.length === 2);
  },
  async toast(ctx) {
    await ctx.ev(() => Ebni.toast('رسالة اختبار'));
    return ctx.ev(() => {
      const el = document.getElementById('toast');
      return el.classList.contains('show') && el.textContent === 'رسالة اختبار';
    });
  },
  async 'modal-escape'(ctx) {
    await ctx.ev(() => Ebni.run('help'));
    await ctx.page.keyboard.press('Escape');
    return ctx.ev(() => document.getElementById('overlay').classList.contains('hidden'));
  },
  async 'modal-outside'(ctx) {
    await ctx.ev(() => Ebni.run('help'));
    await ctx.page.mouse.click(4, 4);
    return ctx.ev(() => document.getElementById('overlay').classList.contains('hidden'));
  },
  async 'panel-sections'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.selectNode(id);
    const before = await ctx.ev(() => document.querySelector('#right-body .sec').classList.contains('closed'));
    await ctx.ev(() => document.querySelector('#right-body .sec-head').click());
    const after = await ctx.ev(() => document.querySelector('#right-body .sec').classList.contains('closed'));
    return before !== after;
  },
  async 'status-bar'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.selectNode(id);
    return ctx.ev(() => ['status-selection', 'status-nodes', 'status-bp'].every((sid) => document.getElementById(sid).textContent.trim().length > 0));
  },

  /* ------------------------------- G27 ------------------------------- */
  async 'assets-empty'(ctx) {
    await ctx.ev(() => Ebni.switchLeftPane('assets'));
    return ctx.ev(() => {
      const hint = document.querySelector('#pane-assets .empty-hint');
      return !!hint && hint.textContent.trim().length > 5;
    });
  },
  async 'assets-upload-btn'(ctx) {
    await ctx.ev(() => Ebni.switchLeftPane('assets'));
    return ctx.ev(() => !!document.querySelector('#pane-assets [data-action="upload-asset"]'));
  },
  async 'assets-url-btn'(ctx) {
    await ctx.ev(() => Ebni.switchLeftPane('assets'));
    return ctx.ev(() => !!document.querySelector('#pane-assets [data-action="asset-by-url"]'));
  },
  async 'assets-thumb'(ctx) {
    await addAsset(ctx);
    return ctx.ev(() => {
      const img = document.querySelector('#pane-assets [data-asset] img');
      return !!img && img.src.indexOf('data:image') === 0;
    });
  },
  async 'assets-name'(ctx) {
    await addAsset(ctx);
    return ctx.ev(() => {
      const name = document.querySelector('#pane-assets [data-asset] .tpl-name');
      return !!name && name.textContent.indexOf('tiny') >= 0;
    });
  },
  async 'asset-use'(ctx) {
    const assetId = await addAsset(ctx);
    await ctx.insert('image');
    const id = await ctx.nodeOfType('image');
    await ctx.selectNode(id);
    await ctx.ev(() => Ebni.switchLeftPane('assets'));
    await ctx.ev(() => document.querySelector('#pane-assets [data-asset] .mini-btn').click());
    return ctx.ev((nid) => String(Ebni.node(nid).props.src).indexOf('asset:') === 0, id);
  },
  async 'asset-delete'(ctx) {
    await addAsset(ctx);
    await ctx.ev(() => {
      const buttons = document.querySelectorAll('#pane-assets [data-asset] .mini-btn');
      buttons[buttons.length - 1].click();
    });
    return ctx.ev(() => Ebni.state.project.assets.length === 0);
  },
  async 'asset-ref'(ctx) {
    const assetId = await addAsset(ctx);
    await ctx.insert('image');
    const id = await ctx.nodeOfType('image');
    await ctx.selectNode(id);
    await ctx.ev(() => Ebni.switchLeftPane('assets'));
    await ctx.ev(() => document.querySelector('#pane-assets [data-asset] .mini-btn').click());
    return ctx.ev(({ nid, aid }) => Ebni.node(nid).props.src === 'asset:' + aid, { nid: id, aid: assetId });
  },
  async 'asset-export-embed'(ctx) {
    await addAsset(ctx);
    await ctx.insert('image');
    const id = await ctx.nodeOfType('image');
    await ctx.selectNode(id);
    await ctx.ev(() => Ebni.switchLeftPane('assets'));
    await ctx.ev(() => document.querySelector('#pane-assets [data-asset] .mini-btn').click());
    const html = await ctx.exportHtml();
    return html.indexOf('data:image/png;base64') >= 0;
  },
  async 'asset-size'(ctx) {
    const before = await ctx.ev(() => Ebni.stats().bytes);
    await addAsset(ctx);
    const after = await ctx.ev(() => Ebni.stats().bytes);
    return after > before + 100;
  },

  /* ------------------------------- G28 ------------------------------- */
  async 'meta-title-field'(ctx) {
    await ctx.ev(() => Ebni.setRightTab('page'));
    await ctx.setField('meta-title', 'عنوان الصفحة الجديد');
    return ctx.ev(() => Ebni.state.project.meta.title === 'عنوان الصفحة الجديد');
  },
  async 'meta-desc-field'(ctx) {
    await ctx.ev(() => Ebni.setRightTab('page'));
    await ctx.setField('meta-description', 'وصف جديد للصفحة');
    return ctx.ev(() => Ebni.state.project.meta.description === 'وصف جديد للصفحة');
  },
  async 'meta-counter'(ctx) {
    await ctx.ev(() => Ebni.setRightTab('page'));
    await ctx.ev(() => {
      const el = document.querySelector('[data-key="meta-title"]');
      el.value = 'عشرة حروف';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    return ctx.ev(() => {
      const counter = document.querySelector('[data-counter="title"]');
      return !!counter && /\d+ \/ 90/.test(counter.textContent);
    });
  },
  async 'meta-canonical'(ctx) {
    await ctx.ev(() => Ebni.setRightTab('page'));
    await ctx.setField('meta-canonical', 'https://example.com/page');
    const html = await ctx.exportHtml();
    return html.indexOf('rel="canonical" href="https://example.com/page"') >= 0;
  },
  async 'meta-robots'(ctx) {
    await ctx.ev(() => Ebni.setRightTab('page'));
    await ctx.setField('meta-robots', 'noindex,nofollow');
    const html = await ctx.exportHtml();
    return html.indexOf('content="noindex,nofollow"') >= 0;
  },
  async 'meta-og'(ctx) {
    await ctx.ev(() => Ebni.setRightTab('page'));
    await ctx.setField('meta-ogImage', 'https://example.com/og.png');
    const html = await ctx.exportHtml();
    return html.indexOf('og:image" content="https://example.com/og.png') >= 0;
  },
  async 'meta-favicon'(ctx) {
    await ctx.ev(() => Ebni.setRightTab('page'));
    await ctx.setField('meta-favicon', 'https://example.com/fav.ico');
    const html = await ctx.exportHtml();
    return html.indexOf('rel="icon" href="https://example.com/fav.ico"') >= 0;
  },
  async 'export-title'(ctx) {
    await ctx.ev(() => { Ebni.state.project.meta.title = 'عنوان في التصدير'; });
    return (await ctx.exportHtml()).indexOf('<title>عنوان في التصدير</title>') >= 0;
  },
  async 'export-description'(ctx) {
    await ctx.ev(() => { Ebni.state.project.meta.description = 'وصف في التصدير'; });
    return (await ctx.exportHtml()).indexOf('<meta name="description" content="وصف في التصدير">') >= 0;
  },
  async 'export-og'(ctx) {
    await ctx.ev(() => { Ebni.state.project.meta.ogImage = 'https://example.com/o.png'; });
    const html = await ctx.exportHtml();
    return html.indexOf('property="og:title"') >= 0 && html.indexOf('property="og:image"') >= 0;
  },

  /* ------------------------------- G31 ------------------------------- */
  async 'export-accordion'(ctx) {
    await ctx.insert('accordion');
    const html = await ctx.exportHtml();
    return withExportedPage(ctx, html, async (p) => {
      const before = await p.$eval('.eb-acc-body', (el) => el.hidden);
      await p.click('.eb-acc-head');
      const after = await p.$eval('.eb-acc-body', (el) => el.hidden);
      return before === true && after === false;
    });
  },
  async 'export-tabs'(ctx) {
    await ctx.insert('tabs');
    const html = await ctx.exportHtml();
    return withExportedPage(ctx, html, async (p) => {
      const hiddenBefore = await p.$$eval('.eb-tab-panel', (els) => els.map((e) => e.hidden));
      await p.click('.eb-tab:nth-child(2)');
      const hiddenAfter = await p.$$eval('.eb-tab-panel', (els) => els.map((e) => e.hidden));
      return hiddenBefore[0] === false && hiddenBefore[1] === true && hiddenAfter[0] === true && hiddenAfter[1] === false;
    });
  },
  async 'export-modal'(ctx) {
    await ctx.insert('modal');
    const html = await ctx.exportHtml();
    return withExportedPage(ctx, html, async (p) => {
      const before = await p.$eval('.eb-modal-box', (el) => el.hidden);
      await p.click('.eb-modal-trigger .eb-btn');
      const open = await p.$eval('.eb-modal-box', (el) => el.hidden);
      await p.click('.eb-modal-close');
      const closed = await p.$eval('.eb-modal-box', (el) => el.hidden);
      return before === true && open === false && closed === true;
    });
  },
  async 'export-nav-toggle'(ctx) {
    await ctx.insert('navbar');
    const html = await ctx.exportHtml();
    return withExportedPage(ctx, html, async (p) => {
      await p.setViewport({ width: 420, height: 800 });
      await p.click('.eb-nav-toggle');
      return p.$eval('.eb-nav', (el) => el.classList.contains('open'));
    });
  },
  async 'export-countdown'(ctx) {
    await ctx.insert('countdown');
    const id = await ctx.nodeOfType('countdown');
    await ctx.selectNode(id);
    await ctx.setField('prop-date', '2030-01-01T00:00:00');
    const html = await ctx.exportHtml();
    return withExportedPage(ctx, html, async (p) => {
      await new Promise((r) => setTimeout(r, 1200));
      const txt = await p.$eval('.eb-countdown-out', (el) => el.textContent);
      return /\d\d : \d\d : \d\d/.test(txt) && txt.indexOf('00 : 00 : 00') !== 0;
    });
  },
  async 'export-required'(ctx) {
    await ctx.ev(() => {
      Ebni.insert('form');
      Ebni.select(Ebni.page().nodes[0].id);
      Ebni.insert('input');
    });
    const id = await ctx.ev(() => Ebni.page().nodes[0].children[0].id);
    await ctx.selectNode(id);
    await ctx.setField('prop-required', true);
    const html = await ctx.exportHtml();
    return withExportedPage(ctx, html, async (p) => p.$eval('.eb-form', (f) => f.checkValidity() === false));
  },
  async 'export-whatsapp'(ctx) {
    await ctx.insert('whatsapp');
    const html = await ctx.exportHtml();
    return withExportedPage(ctx, html, async (p) => p.$eval('.eb-btn-whatsapp', (a) => a.href.indexOf('https://wa.me/201223291624') === 0));
  },

  /* ------------------------------- G32 ------------------------------- */
  async 'code-html'(ctx) {
    await ctx.insert('paragraph');
    await ctx.ev(() => Ebni.run('show-code'));
    return ctx.ev(() => {
      const pre = document.querySelector('#modal-body pre');
      return !!pre && pre.getAttribute('data-code') === 'html' && pre.textContent.indexOf('<!doctype html>') === 0;
    });
  },
  async 'code-css'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.selectNode(id);
    await ctx.setControl('fontSize', '21');
    await ctx.ev(() => Ebni.run('show-code'));
    await ctx.ev(() => document.querySelector('[data-code-tab="css"]').click());
    return ctx.ev(() => {
      const pre = document.querySelector('#modal-body pre');
      return pre.getAttribute('data-code') === 'css' && pre.textContent.indexOf('.n-') >= 0;
    });
  },
  async 'code-copy'(ctx) {
    await ctx.insert('paragraph');
    await ctx.ev(() => Ebni.run('show-code'));
    await ctx.ev(() => document.querySelector('[data-action="copy-code"]').click());
    return ctx.ev(() => window.__clip.indexOf('<!doctype html>') === 0);
  },
  async 'code-download'(ctx) {
    await ctx.insert('paragraph');
    await ctx.ev(() => Ebni.run('show-code'));
    await ctx.ev(() => document.querySelector('[data-action="code-download"]').click());
    return ctx.ev(() => window.__downloads.length === 1);
  },
  async 'node-id'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.selectNode(id);
    return ctx.ev((nid) => document.getElementById('right-body').textContent.indexOf(nid) >= 0, id);
  },

  /* ------------------------------- G33 ------------------------------- */
  async 'checks-summary'(ctx) {
    await ctx.ev(() => Ebni.setRightTab('checks'));
    return ctx.ev(() => !!document.querySelector('#right-body [data-checks-summary]'));
  },
  async 'checks-weight'(ctx) {
    return ctx.ev(() => {
      const item = Ebni.checks().find((c) => c.id === 'slow-page');
      return !!item && item.level === 'ok';
    });
  },
  async 'checks-rerun'(ctx) {
    await ctx.ev(() => Ebni.setRightTab('checks'));
    await ctx.ev(() => document.querySelector('[data-action="run-checks"]').click());
    return ctx.ev(() => !!document.querySelector('#right-body [data-checks-summary]'));
  },

  /* ------------------------------- G34 ------------------------------- */
  async 'import-invalid'(ctx) {
    await ctx.ev(() => Ebni.run('import-json'));
    await uploadFile(ctx, BAD, 'import');
    await wait(250);
    const toast = await ctx.ev(() => document.getElementById('toast').textContent);
    return ctx.ev(() => Ebni.countNodes() === 0) && toast.length > 0;
  },
  async 'storage-full'(ctx) {
    const ok = await ctx.ev(() => {
      const real = localStorage.setItem.bind(localStorage);
      localStorage.setItem = function () { throw new Error('QuotaExceededError'); };
      const result = Ebni.run('save');
      localStorage.setItem = real;
      return result;
    });
    const toast = await ctx.ev(() => document.getElementById('toast').textContent);
    return ok === false && toast.indexOf('تعذّر') >= 0;
  },
  async 'last-page-guard'(ctx) {
    await ctx.ev(() => Ebni.run('delete-page'));
    const toast = await ctx.ev(() => document.getElementById('toast').textContent);
    return ctx.ev(() => Ebni.state.project.pages.length === 1) && toast.indexOf('الأخيرة') >= 0;
  },
  async 'paste-empty'(ctx) {
    return ctx.ev(() => Ebni.run('paste') === false && Ebni.countNodes() === 0);
  },
  async 'edit-non-text'(ctx) {
    const id = await ctx.ev(() => { Ebni.insert('section'); return Ebni.page().nodes[0].id; });
    return ctx.ev((nid) => Ebni.editText(nid) === false, id);
  },
  async 'resize-min'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await clickNode(ctx, id);
    const h = await ctx.ev((nid) => {
      const el = document.querySelector('.eb-handle.e[data-for="' + nid + '"]');
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }, id);
    await ctx.page.mouse.move(h.x, h.y);
    await ctx.page.mouse.down();
    await ctx.page.mouse.move(h.x - 900, h.y, { steps: 5 });
    await ctx.page.mouse.up();
    const w = await ctx.ev((nid) => parseInt((Ebni.node(nid).style.desktop || {}).width || '0', 10), id);
    return w >= 24;
  },
  async 'clamp-number'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.selectNode(id);
    await ctx.ev(() => {
      const el = document.querySelector('#right-body [data-key="fontSize"]');
      el.value = '999';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    return ctx.ev((nid) => Ebni.node(nid).style.desktop.fontSize === '160', id);
  },

  /* ------------------------------- G35 ------------------------------- */
  async 'help-content'(ctx) {
    await ctx.ev(() => Ebni.run('help'));
    return ctx.ev(() => document.querySelectorAll('#modal-body ol li').length >= 5);
  },
  async 'shortcuts-dialog'(ctx) {
    await ctx.ev(() => Ebni.run('shortcuts'));
    return ctx.ev(() => document.querySelectorAll('#modal-body .kv').length >= 10);
  },
  async 'help-limits'(ctx) {
    await ctx.ev(() => Ebni.run('help'));
    return ctx.ev(() => document.getElementById('modal-body').textContent.indexOf('خادم') >= 0);
  },
  async 'palette-hint'(ctx) {
    return ctx.ev(() => {
      const item = document.querySelector('.pal-item');
      return !!item && (item.getAttribute('title') || '').indexOf('اسحب') >= 0;
    });
  },
  async 'no-selection-hint'(ctx) {
    await ctx.ev(() => { Ebni.state.selection = []; Ebni.renderRight(); });
    return ctx.ev(() => {
      const hint = document.querySelector('#right-body .empty-hint');
      return !!hint && hint.textContent.trim().length > 10;
    });
  },
  async 'theme-quick'(ctx) {
    await ctx.ev(() => { Ebni.state.selection = []; Ebni.setRightTab('style'); });
    return ctx.ev(() => !!document.querySelector('#right-body [data-key="theme-primary"]'));
  },
  async 'templates-start'(ctx) {
    return ctx.ev(() => document.querySelectorAll('.tpl-card[data-template]').length >= 9);
  },
  async 'title-tag'(ctx) {
    return ctx.ev(() => document.title.indexOf('ابني') >= 0 && document.title.indexOf('Ebni') >= 0);
  }
};

/* ------------------------------ check runner ------------------------------ */
const SETUPS = {
  'img-no-alt': async (ctx) => { await ctx.insert('image'); },
  'no-h1': async (ctx) => { await ctx.insert('paragraph'); },
  'low-contrast': async (ctx) => {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.selectNode(id);
    await ctx.setControl('color', '#fefefe');
  },
  'bad-link': async (ctx) => { await ctx.insert('button'); },
  'no-meta': async () => {},
  'empty-page': async () => {},
  'form-no-submit': async (ctx) => { await ctx.insert('form'); },
  'hidden-node': async (ctx) => {
    await ctx.ev(() => { Ebni.insert('paragraph'); const n = Ebni.page().nodes[0]; n.hidden = true; Ebni.refresh(); });
  }
};

export async function checkTest(ctx, spec) {
  const setup = SETUPS[spec.setup];
  if (!setup) throw new Error('no check setup: ' + spec.setup);
  await setup(ctx);
  const results = await ctx.ev(() => Ebni.checks());
  const hit = results.find((r) => r.id === spec.id);
  if (!hit) throw new Error('check missing: ' + spec.id);
  return hit.level !== 'ok';
}

export default C;
