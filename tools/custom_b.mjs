// Custom verification tests, part B: responsive, media, links, history, storage,
// templates, export, theme, RTL and accessibility.
import { clickNode, dblclickNode, dropOn, uploadFile, wait, withExportedPage, typeInto } from './custom_helpers.mjs';
import path from 'path';
import fs from 'node:fs';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIX = path.join(HERE, 'fixtures');
const PNG = path.join(FIX, 'tiny.png');
const BIG = path.join(FIX, 'big.png');
function ensureBig() {
  // A 5 MB placeholder is generated at run time so the repository stays small.
  if (!fs.existsSync(BIG) || fs.statSync(BIG).size < 4 * 1024 * 1024) {
    fs.writeFileSync(BIG, Buffer.alloc(5 * 1024 * 1024, 7));
  }
  return BIG;
}
const TXT = path.join(FIX, 'note.txt');
const PROJECT = path.join(FIX, 'project.json');
const BAD = path.join(FIX, 'bad.json');

async function styleOn(ctx, type, key, val, bp) {
  await ctx.insert(type);
  const id = await ctx.nodeOfType(type);
  await ctx.selectNode(id);
  if (bp) await ctx.ev((b) => Ebni.setBp(b), bp);
  const res = await ctx.setControl(key, val);
  return { id, res };
}

const B = {
  /* ------------------------------- G15 ------------------------------- */
  async 'bp-tablet-width'(ctx) {
    await ctx.ev(() => Ebni.setBp('tablet'));
    return ctx.ev(() => document.getElementById('canvas').style.width === '820px');
  },
  async 'bp-phone-width'(ctx) {
    await ctx.ev(() => Ebni.setBp('phone'));
    return ctx.ev(() => document.getElementById('canvas').style.width === '420px');
  },
  async 'bp-override-only'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.selectNode(id);
    await ctx.setControl('fontSize', '30');
    await ctx.ev(() => Ebni.setBp('phone'));
    await ctx.selectNode(id);
    await ctx.setControl('fontSize', '18');
    return ctx.ev((nid) => {
      const s = Ebni.node(nid).style;
      return s.desktop.fontSize === '30' && s.phone.fontSize === '18' && !(s.tablet || {}).fontSize;
    }, id);
  },
  async 'bp-inherited-badge'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.ev(() => Ebni.setBp('phone'));
    await ctx.selectNode(id);
    return ctx.ev(() => {
      const note = document.querySelector('#right-body [data-control="fontSize"] [data-bp-state]');
      return !!note && note.getAttribute('data-bp-state') === 'inherited';
    });
  },
  async 'bp-reset-one'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.ev(() => Ebni.setBp('phone'));
    await ctx.selectNode(id);
    await ctx.setControl('fontSize', '18');
    await ctx.selectNode(id);
    await ctx.ev(() => {
      const note = document.querySelector('#right-body [data-control="fontSize"] [data-bp-state]');
      note.click();
    });
    return ctx.ev((nid) => !(Ebni.node(nid).style.phone || {}).fontSize, id);
  },
  async 'bp-clear-all'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.ev(() => Ebni.setBp('phone'));
    await ctx.selectNode(id);
    await ctx.setControl('fontSize', '18');
    await ctx.setControl('padding', '4');
    await ctx.ev(() => Ebni.setRightTab('layout'));
    await ctx.ev(() => document.querySelector('[data-action="clear-bp"]').click());
    return ctx.ev((nid) => Object.keys(Ebni.node(nid).style.phone || {}).length === 0, id);
  },
  async 'bp-counts'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.selectNode(id);
    await ctx.setControl('fontSize', '22');
    await ctx.ev(() => Ebni.setRightTab('layout'));
    return ctx.ev(() => {
      const el = document.querySelector('[data-bp-count="desktop"]');
      return !!el && parseInt(el.textContent, 10) >= 1;
    });
  },
  async 'export-media-tablet'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.ev(() => Ebni.setBp('tablet'));
    await ctx.selectNode(id);
    await ctx.setControl('fontSize', '24');
    const html = await ctx.exportHtml();
    return /@media \(max-width:1024px\)\{[\s\S]*font-size:24px/.test(html);
  },
  async 'export-media-phone'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.ev(() => Ebni.setBp('phone'));
    await ctx.selectNode(id);
    await ctx.setControl('fontSize', '15');
    const html = await ctx.exportHtml();
    return /@media \(max-width:640px\)\{[\s\S]*font-size:15px/.test(html);
  },
  async 'bp-fontsize'(ctx) {
    await ctx.insert('heading');
    const id = await ctx.nodeOfType('heading');
    await ctx.selectNode(id);
    await ctx.setControl('fontSize', '44');
    await ctx.ev(() => Ebni.setBp('phone'));
    await ctx.selectNode(id);
    await ctx.setControl('fontSize', '22');
    const html = await ctx.exportHtml();
    return html.indexOf('font-size:44px') >= 0 && html.indexOf('font-size:22px') >= 0;
  },
  async 'bp-hide-phone'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.ev(() => Ebni.setBp('phone'));
    await ctx.selectNode(id);
    await ctx.setControl('display', 'none');
    const html = await ctx.exportHtml();
    return /@media \(max-width:640px\)\{[\s\S]*display:none/.test(html);
  },

  /* ------------------------------- G16 ------------------------------- */
  async 'upload-image'(ctx) {
    await ctx.insert('image');
    const id = await ctx.nodeOfType('image');
    await ctx.selectNode(id);
    await uploadFile(ctx, PNG);
    const src = await ctx.ev((nid) => Ebni.node(nid).props.src, id);
    return String(src).indexOf('asset:') === 0;
  },
  async 'image-url'(ctx) {
    await ctx.ev(() => { window.__promptAnswer = 'https://example.com/pic.png'; });
    await ctx.ev(() => Ebni.switchLeftPane('assets'));
    await ctx.ev(() => document.querySelector('[data-action="asset-by-url"]').click());
    return ctx.ev(() => Ebni.state.project.assets.length === 1);
  },
  async 'assets-list'(ctx) {
    await ctx.ev(() => Ebni.switchLeftPane('assets'));
    await uploadFile(ctx, PNG);
    return ctx.ev(() => document.querySelectorAll('#pane-assets [data-asset]').length === 1);
  },
  async 'image-preview'(ctx) {
    await ctx.insert('image');
    const id = await ctx.nodeOfType('image');
    await ctx.selectNode(id);
    await uploadFile(ctx, PNG);
    await ctx.selectNode(id);
    return ctx.ev(() => !!document.querySelector('#right-body [data-field="src"] img'));
  },
  async 'bg-image-asset'(ctx) {
    await ctx.insert('card');
    const id = await ctx.nodeOfType('card');
    await ctx.selectNode(id);
    await ctx.ev(() => {
      window.dispatchEvent(new CustomEvent('ebni:request-upload', { detail: { key: 'backgroundImage' } }));
    });
    await uploadFile(ctx, PNG);
    const val = await ctx.ev((nid) => (Ebni.node(nid).style.desktop || {}).backgroundImage, id);
    return String(val).indexOf('data:image') === 0;
  },
  async 'upload-limit'(ctx) {
    await ctx.ev(() => Ebni.switchLeftPane('assets'));
    await uploadFile(ctx, ensureBig());
    const toast = await ctx.ev(() => document.getElementById('toast').textContent);
    return ctx.ev(() => Ebni.state.project.assets.length === 0) && toast.indexOf('ميجابايت') >= 0;
  },
  async 'upload-type'(ctx) {
    await ctx.ev(() => Ebni.switchLeftPane('assets'));
    await uploadFile(ctx, TXT);
    const toast = await ctx.ev(() => document.getElementById('toast').textContent);
    return ctx.ev(() => Ebni.state.project.assets.length === 0) && toast.indexOf('صورة') >= 0;
  },

  /* ------------------------------- G17 ------------------------------- */
  async 'navbar-sticky'(ctx) {
    await ctx.insert('navbar');
    return ctx.ev(() => !!document.querySelector('#canvas .eb-nav-sticky'));
  },
  async 'anchor-link'(ctx) {
    await ctx.insert('link');
    const id = await ctx.nodeOfType('link');
    await ctx.selectNode(id);
    await ctx.setField('prop-href', '#contact');
    return ctx.ev(() => {
      const a = document.querySelector('#canvas .eb-link');
      return a && a.getAttribute('href') === '#contact';
    });
  },
  async 'whatsapp-link'(ctx) {
    await ctx.insert('whatsapp');
    const id = await ctx.nodeOfType('whatsapp');
    await ctx.selectNode(id);
    await ctx.setField('prop-message', 'عايز أطلب');
    return ctx.ev(() => {
      const a = document.querySelector('#canvas .eb-btn-whatsapp');
      return a && a.getAttribute('href').indexOf('https://wa.me/201223291624?text=') === 0;
    });
  },
  async 'footer-social'(ctx) {
    await ctx.ev(() => {
      Ebni.insert('footer');
      Ebni.select(Ebni.page().nodes[0].id);
      Ebni.insert('social');
    });
    return ctx.ev(() => {
      const links = document.querySelectorAll('#canvas .eb-social a');
      return links.length >= 3;
    });
  },

  /* ------------------------------- G18 ------------------------------- */
  async 'history-limit'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.selectNode(id);
    await ctx.ev(() => {
      const input = document.querySelector('#right-body [data-key="fontSize"]');
      for (let i = 0; i < 90; i += 1) {
        input.dispatchEvent(new FocusEvent('focus'));
        input.value = String(12 + (i % 40));
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    return ctx.ev(() => Ebni.state.undoStack.length > 0 && Ebni.state.undoStack.length <= 80);
  },
  async 'redo-cleared'(ctx) {
    await ctx.ev(() => { Ebni.insert('paragraph'); Ebni.run('undo'); });
    await ctx.ev(() => { Ebni.insert('heading'); });
    return ctx.ev(() => Ebni.state.redoStack.length === 0);
  },
  async 'history-style'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.selectNode(id);
    await ctx.setControl('fontSize', '33');
    await ctx.ev(() => Ebni.run('undo'));
    return ctx.ev((nid) => {
      const node = Ebni.node(nid);
      return !node || !(node.style.desktop || {}).fontSize;
    }, id);
  },
  async 'history-move'(ctx) {
    const ids = await ctx.ev(() => {
      Ebni.insert('paragraph');
      Ebni.insert('heading');
      return Ebni.page().nodes.map((n) => n.id);
    });
    await ctx.ev((id) => { Ebni.select(id); Ebni.run('move-down'); }, ids[0]);
    await ctx.ev(() => Ebni.run('undo'));
    return ctx.ev((first) => Ebni.page().nodes[0].id === first, ids[0]);
  },
  async 'history-delete'(ctx) {
    const id = await ctx.ev(() => {
      Ebni.insert('paragraph');
      const n = Ebni.page().nodes[0];
      Ebni.select(n.id);
      Ebni.run('delete');
      return n.id;
    });
    await ctx.ev(() => Ebni.run('undo'));
    return ctx.ev((nid) => !!Ebni.node(nid), id);
  },
  async 'history-text'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.selectNode(id);
    await ctx.setField('prop-text', 'نص عبر اللوحة');
    await ctx.ev(() => Ebni.run('undo'));
    return ctx.ev((nid) => {
      const node = Ebni.node(nid);
      return !node || node.props.text !== 'نص عبر اللوحة';
    }, id);
  },
  async 'history-page'(ctx) {
    await ctx.ev(() => { Ebni.run('add-page'); Ebni.run('undo'); });
    return ctx.ev(() => Ebni.state.project.pages.length === 1);
  },
  async 'undo-empty'(ctx) {
    return ctx.ev(() => Ebni.run('undo') === false);
  },

  /* ------------------------------- G19 ------------------------------- */
  async 'save-indicator'(ctx) {
    await ctx.insert('paragraph');
    const dirty = await ctx.ev(() => document.getElementById('save-state').classList.contains('dirty'));
    await ctx.ev(() => Ebni.run('save'));
    const saved = await ctx.ev(() => !document.getElementById('save-state').classList.contains('dirty'));
    return dirty && saved;
  },
  async 'reload-last'(ctx) {
    await ctx.insert('paragraph');
    await ctx.ev(() => Ebni.run('save'));
    try {
      await ctx.page.reload({ waitUntil: 'domcontentloaded' });
    } catch (e) { /* navigation raced with teardown */ }
    await ctx.page.waitForFunction('window.Ebni && window.Ebni.ready === true', { timeout: 20000 });
    return ctx.ev(() => Ebni.countNodes() === 1);
  },
  async 'open-project-row'(ctx) {
    await ctx.insert('paragraph');
    await ctx.ev(() => Ebni.save());
    await ctx.ev(() => Ebni.run('open-project'));
    return ctx.ev(() => document.querySelectorAll('[data-open-project]').length >= 1);
  },
  async 'delete-project'(ctx) {
    await ctx.insert('paragraph');
    await ctx.ev(() => Ebni.save());
    await ctx.ev(() => Ebni.run('open-project'));
    await ctx.ev(() => document.querySelector('#modal-body .btn.danger').click());
    return ctx.ev(() => Ebni.projects().length === 0);
  },
  async 'import-json'(ctx) {
    await ctx.ev(() => Ebni.run('import-json'));
    await uploadFile(ctx, PROJECT, 'import');
    await wait(300);
    return ctx.ev(() => Ebni.countNodes() >= 1);
  },
  async 'project-name-in-file'(ctx) {
    await ctx.ev(() => { Ebni.state.project.name = 'مشروع الاختبار'; });
    return ctx.ev(() => Ebni.projectJSON().indexOf('مشروع الاختبار') >= 0);
  },
  async 'page-slug'(ctx) {
    const ok = await ctx.ev(() => {
      const p = Ebni.page();
      Ebni.renamePage(p.id, 'about');
      return Ebni.page().slug === 'about';
    });
    await ctx.ev(() => Ebni.exportPage());
    const name = await ctx.ev(() => window.__downloads[0] || '');
    return ok && name === 'about.html';
  },
  async 'save-on-hide'(ctx) {
    await ctx.insert('paragraph');
    await ctx.ev(() => {
      Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    return ctx.ev(() => !!localStorage.getItem('ebni.project.' + Ebni.state.project.id));
  },

  /* ------------------------------- G20 ------------------------------- */
  async 'tpl-landing'(ctx) {
    await ctx.ev(() => document.querySelector('[data-template="landing-ar"]').click());
    return ctx.ev(() => Ebni.countNodes() > 10 && !!document.querySelector('#canvas .eb-hero'));
  },
  async 'tpl-portfolio'(ctx) {
    await ctx.ev(() => document.querySelector('[data-template="portfolio-ar"]').click());
    return ctx.ev(() => Ebni.countNodes() > 8 && !!document.querySelector('#canvas .eb-form'));
  },
  async 'tpl-restaurant'(ctx) {
    await ctx.ev(() => document.querySelector('[data-template="restaurant-ar"]').click());
    return ctx.ev(() => !!document.querySelector('#canvas .eb-table') && Ebni.countNodes() > 6);
  },
  async 'tpl-article'(ctx) {
    await ctx.ev(() => document.querySelector('[data-template="article-ar"]').click());
    return ctx.ev(() => !!document.querySelector('#canvas .eb-quote'));
  },
  async 'tpl-cv'(ctx) {
    await ctx.ev(() => document.querySelector('[data-template="cv-ar"]').click());
    return ctx.ev(() => Ebni.countNodes() > 8 && document.querySelectorAll('#canvas .eb-card').length >= 2);
  },
  async 'tpl-en'(ctx) {
    await ctx.ev(() => document.querySelector('[data-template="landing-en"]').click());
    return ctx.ev(() => Ebni.state.project.lang === 'en' && document.getElementById('canvas').getAttribute('dir') === 'ltr');
  },
  async 'tpl-event'(ctx) {
    await ctx.ev(() => document.querySelector('[data-template="event-ar"]').click());
    return ctx.ev(() => !!document.querySelector('#canvas .eb-countdown'));
  },
  async 'tpl-product'(ctx) {
    await ctx.ev(() => document.querySelector('[data-template="product-ar"]').click());
    return ctx.ev(() => document.querySelectorAll('#canvas .eb-col').length >= 2);
  },
  async 'tpl-lang'(ctx) {
    await ctx.ev(() => document.querySelector('[data-template="landing-en"]').click());
    const en = await ctx.ev(() => Ebni.state.project.lang === 'en' && Ebni.state.project.dir === 'ltr');
    await ctx.ev(() => document.querySelector('[data-template="landing-ar"]').click());
    const ar = await ctx.ev(() => Ebni.state.project.lang === 'ar' && Ebni.state.project.dir === 'rtl');
    return en && ar;
  },

  /* ------------------------------- G21 ------------------------------- */
  async 'export-download'(ctx) {
    await ctx.insert('paragraph');
    await ctx.ev(() => Ebni.run('export-html'));
    await ctx.ev(() => document.querySelector('[data-modal-action="export"]').click());
    return ctx.ev(() => window.__downloads.length === 1);
  },
  async 'export-pretty'(ctx) {
    await ctx.insert('paragraph');
    const pretty = await ctx.ev(() => Ebni.exportHtml({ pretty: true, runtime: false }));
    const compact = await ctx.ev(() => Ebni.exportHtml({ pretty: false, runtime: false }));
    const prettyLines = pretty.split('\n');
    const compactLines = compact.split('\n');
    return prettyLines.some((l) => /^ {2,}</.test(l)) && !compactLines.some((l) => /^ {2,}</.test(l));
  },
  async 'export-no-runtime'(ctx) {
    await ctx.insert('accordion');
    const withRuntime = await ctx.ev(() => Ebni.exportHtml({ pretty: false }));
    const without = await ctx.ev(() => Ebni.exportHtml({ pretty: false, runtime: false }));
    return withRuntime.indexOf('<script>') >= 0 && without.indexOf('<script>') < 0;
  },
  async 'export-all'(ctx) {
    await ctx.ev(() => { Ebni.run('add-page'); Ebni.run('export-html'); });
    await ctx.ev(() => document.querySelector('[data-modal-action="all"]').click());
    await wait(600);
    return ctx.ev(() => window.__downloads.length >= 2);
  },
  async 'export-filename'(ctx) {
    await ctx.ev(() => { Ebni.renamePage(Ebni.page().id, 'my-page'); Ebni.exportPage(); });
    return ctx.ev(() => window.__downloads[0] === 'my-page.html');
  },
  async 'preview-devices'(ctx) {
    await ctx.insert('paragraph');
    await ctx.ev(() => Ebni.run('preview'));
    await ctx.ev(() => document.querySelector('[data-preview-device="phone"]').click());
    return ctx.ev(() => {
      const f = document.querySelector('#modal-body iframe');
      return f && f.style.width === '420px';
    });
  },
  async 'export-meta'(ctx) {
    await ctx.ev(() => {
      Ebni.state.project.meta.title = 'عنوان تجريبي';
      Ebni.state.project.meta.description = 'وصف تجريبي للصفحة';
    });
    const html = await ctx.exportHtml();
    return html.indexOf('<title>عنوان تجريبي</title>') >= 0
      && html.indexOf('content="وصف تجريبي للصفحة"') >= 0;
  },
  async 'export-fonts'(ctx) {
    const html = await ctx.exportHtml();
    return html.indexOf('fonts.googleapis.com') >= 0 && html.indexOf('Cairo') >= 0;
  },
  async 'export-standalone'(ctx) {
    await ctx.insert('paragraph');
    const html = await ctx.exportHtml();
    const noScriptSrc = !/<script[^>]+src=/.test(html);
    const noExternalCss = !/<link[^>]+rel="stylesheet"[^>]+href="(?!https:\/\/fonts)/.test(html);
    return noScriptSrc && noExternalCss && html.indexOf('<style>') >= 0;
  },

  /* ------------------------------- G22 ------------------------------- */
  async 'theme-primary'(ctx) {
    await ctx.ev(() => Ebni.setRightTab('page'));
    await ctx.setField('theme-primary', '#ff0055');
    const theme = await ctx.ev(() => Ebni.themeCss());
    const html = await ctx.exportHtml();
    return theme.indexOf('#ff0055') >= 0 && html.indexOf('#ff0055') >= 0;
  },
  async 'theme-primary-text'(ctx) {
    await ctx.ev(() => Ebni.setRightTab('page'));
    await ctx.setField('theme-primaryText', '#fefefe');
    return (await ctx.ev(() => Ebni.themeCss())).indexOf('#fefefe') >= 0;
  },
  async 'theme-muted'(ctx) {
    await ctx.ev(() => Ebni.setRightTab('page'));
    await ctx.setField('theme-muted', '#334455');
    return (await ctx.ev(() => Ebni.themeCss())).indexOf('#334455') >= 0;
  },
  async 'theme-surface'(ctx) {
    await ctx.ev(() => Ebni.setRightTab('page'));
    await ctx.setField('theme-surface', '#f0f0f0');
    return (await ctx.ev(() => Ebni.themeCss())).indexOf('#f0f0f0') >= 0;
  },
  async 'theme-font'(ctx) {
    await ctx.ev(() => Ebni.setRightTab('page'));
    await ctx.setField('theme-font', 'inter');
    const theme = await ctx.ev(() => Ebni.themeCss());
    return theme.indexOf('"Inter"') >= 0;
  },
  async 'theme-radius'(ctx) {
    await ctx.ev(() => Ebni.setRightTab('page'));
    await ctx.setField('theme-radius', '4');
    return (await ctx.ev(() => Ebni.themeCss())).indexOf('--eb-radius:4px') >= 0;
  },
  async 'theme-container'(ctx) {
    await ctx.ev(() => Ebni.setRightTab('page'));
    await ctx.setField('theme-container', '960');
    return (await ctx.ev(() => Ebni.themeCss())).indexOf('--eb-container:960px') >= 0;
  },

  /* ------------------------------- G23 ------------------------------- */
  async 'rtl-default'(ctx) {
    return ctx.ev(() => document.documentElement.getAttribute('dir') === 'rtl'
      && document.getElementById('canvas').getAttribute('dir') === 'rtl');
  },
  async 'palette-lang'(ctx) {
    const before = await ctx.ev(() => document.querySelector('.pal-item .pal-label').textContent);
    await ctx.ev(() => Ebni.run('toggle-lang'));
    const after = await ctx.ev(() => document.querySelector('.pal-item .pal-label').textContent);
    return before !== after && /[A-Za-z]/.test(after);
  },
  async 'canvas-dir'(ctx) {
    await ctx.ev(() => Ebni.setRightTab('page'));
    await ctx.ev(() => document.querySelector('[data-page-lang="en"]').click());
    return ctx.ev(() => document.getElementById('canvas').getAttribute('dir') === 'ltr');
  },
  async 'export-dir'(ctx) {
    const html = await ctx.exportHtml();
    return /<html lang="ar" dir="rtl">/.test(html);
  },
  async 'logical-radius'(ctx) {
    await ctx.insert('card');
    const id = await ctx.nodeOfType('card');
    await ctx.selectNode(id);
    await ctx.setControl('borderTopLeftRadius', '14');
    const css = await ctx.canvasCss();
    return css.indexOf('border-start-start-radius:14px') >= 0;
  },
  async 'align-start-end'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.selectNode(id);
    await ctx.setControl('textAlign', 'start');
    const css = await ctx.canvasCss();
    return css.indexOf('text-align:start') >= 0;
  },
  async 'arabic-fonts'(ctx) {
    const theme = await ctx.ev(() => Ebni.themeCss());
    return theme.indexOf('"Cairo"') >= 0 && theme.indexOf('Tahoma') >= 0;
  },
  async 'bidi-mixed'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.selectNode(id);
    await ctx.setField('prop-text', 'السعر 1500 EGP للصفحة');
    return ctx.ev(() => {
      const el = document.querySelector('#canvas .eb-text');
      return el.textContent.indexOf('1500 EGP') >= 0;
    });
  },
  async 'html-lang'(ctx) {
    return ctx.ev(() => document.documentElement.getAttribute('lang') === 'ar');
  },
  async 'default-ar-copy'(ctx) {
    await ctx.insert('heading');
    return ctx.ev(() => /[\u0600-\u06FF]/.test(document.querySelector('#canvas .eb-heading').textContent));
  },
  async 'panel-bilingual'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.selectNode(id);
    const before = await ctx.ev(() => document.querySelector('#right-body .sec-head').textContent);
    await ctx.ev(() => Ebni.run('toggle-lang'));
    await ctx.selectNode(id);
    const after = await ctx.ev(() => document.querySelector('#right-body .sec-head').textContent);
    return before !== after;
  },

  /* ------------------------------- G24 ------------------------------- */
  async 'aria-roles'(ctx) {
    await ctx.ev(() => {
      Ebni.insert('tabs');
      Ebni.insert('accordion');
      Ebni.insert('navbar');
    });
    return ctx.ev(() => {
      const tabs = document.querySelector('#canvas .eb-tabs');
      const heads = tabs.querySelector('.eb-tab-heads');
      const btn = tabs.querySelector('.eb-tab');
      const nav = document.querySelector('#canvas .eb-nav');
      return heads.getAttribute('role') === 'tablist'
        && btn.getAttribute('role') === 'tab'
        && !!nav.querySelector('button')
        && !!tabs.querySelector('[role="tabpanel"]');
    });
  },
  async 'aria-expanded'(ctx) {
    await ctx.insert('accordion');
    return ctx.ev(() => {
      const head = document.querySelector('#canvas .eb-acc-head');
      return head && head.getAttribute('aria-expanded') === 'false';
    });
  },
  async 'sr-only'(ctx) {
    return ctx.ev(() => {
      const el = document.querySelector('.sr-only');
      const cs = el ? getComputedStyle(el) : null;
      return !!el && cs.position === 'absolute' && parseInt(cs.width, 10) <= 2;
    });
  },
  async 'dialog-modal'(ctx) {
    await ctx.ev(() => Ebni.run('help'));
    return ctx.ev(() => {
      const m = document.getElementById('modal');
      return m.getAttribute('role') === 'dialog' && m.getAttribute('aria-modal') === 'true';
    });
  },
  async 'focus-ring'(ctx) {
    return ctx.ev(() => {
      let found = false;
      for (const sheet of Array.from(document.styleSheets)) {
        let rules = [];
        try { rules = Array.from(sheet.cssRules); } catch (e) { continue; }
        for (const r of rules) {
          if (r.selectorText && r.selectorText.indexOf(':focus-visible') >= 0) found = true;
        }
      }
      return found;
    });
  },
  async 'keyboard-tabs'(ctx) {
    return ctx.ev(() => {
      const items = Array.from(document.querySelectorAll('.pal-item'));
      if (!items.length) return false;
      items[0].focus();
      return document.activeElement === items[0] && items.every((b) => b.tagName === 'BUTTON' && b.tabIndex >= 0);
    });
  },
  async 'check-fix'(ctx) {
    await ctx.insert('image');
    await ctx.ev(() => Ebni.setRightTab('checks'));
    return ctx.ev(() => {
      const item = document.querySelector('[data-check="alt-missing"]');
      return !!item && !!item.querySelector('.fix');
    });
  },
  async 'fix-alt'(ctx) {
    await ctx.insert('image');
    await ctx.ev(() => Ebni.setRightTab('checks'));
    await ctx.ev(() => document.querySelector('[data-check="alt-missing"] .fix').click());
    return ctx.ev(() => {
      const img = document.querySelector('#canvas .eb-img');
      return !!img && img.getAttribute('alt').length > 3;
    });
  }
};

export default B;
