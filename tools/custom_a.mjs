// Custom verification tests, part A: workspace, layout, canvas, selection, layers, editing, styling.
import { clickNode, dblclickNode, dropOn, moveNodeOnto, uploadFile, wait, nodeBox, typeInto } from './custom_helpers.mjs';

const A = {
  /* ------------------------------- G01 ------------------------------- */
  async autosave(ctx) {
    await ctx.insert('paragraph');
    await wait(1900);
    return ctx.ev(() => {
      const raw = localStorage.getItem('ebni.project.' + Ebni.state.project.id);
      if (!raw) return false;
      return JSON.parse(raw).pages[0].nodes.length === 1;
    });
  },
  async stats(ctx) {
    await ctx.insert('paragraph');
    await ctx.insert('heading');
    await ctx.ev(() => Ebni.setRightTab('page'));
    return ctx.ev(() => document.querySelectorAll('#right-body .kv').length >= 5);
  },
  async 'restore-snapshot'(ctx) {
    await ctx.ev(() => Ebni.setRightTab('page'));
    await ctx.ev(() => document.querySelector('[data-action="snapshot"]').click());
    await ctx.insert('heading');
    const before = await ctx.count();
    await ctx.ev(() => {
      Ebni.setRightTab('page');
      document.querySelector('[data-action="restore-snapshot"]').click();
    });
    const after = await ctx.count();
    return before === 1 && after === 0;
  },
  async 'switch-page'(ctx) {
    const ids = await ctx.ev(() => {
      Ebni.run('add-page');
      return Ebni.state.project.pages.map((p) => p.id);
    });
    await ctx.ev((id) => {
      const sel = document.getElementById('page-select');
      sel.value = id;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }, ids[0]);
    return ctx.ev((id) => Ebni.state.pageId === id, ids[0]);
  },
  async 'page-lang'(ctx) {
    await ctx.ev(() => Ebni.setRightTab('page'));
    await ctx.ev(() => document.querySelector('[data-page-lang="en"]').click());
    return ctx.ev(() => Ebni.state.project.lang === 'en'
      && Ebni.state.project.dir === 'ltr'
      && document.getElementById('canvas').getAttribute('dir') === 'ltr');
  },
  async 'projects-list'(ctx) {
    await ctx.insert('paragraph');
    await ctx.ev(() => Ebni.save());
    await ctx.ev(() => Ebni.run('open-project'));
    return ctx.ev(() => document.querySelectorAll('[data-open-project]').length >= 1);
  },

  /* ------------------------------- G02 ------------------------------- */
  async 'container-hint'(ctx) {
    await ctx.insert('section');
    return ctx.ev(() => {
      const ph = document.querySelector('#canvas .eb-placeholder');
      return !!ph && ph.textContent.trim().length > 3;
    });
  },
  async 'drop-inside-section'(ctx) {
    await ctx.insert('section');
    const id = await ctx.nodeOfType('section');
    await dropOn(ctx, 'paragraph', id, 'center');
    return ctx.ev((sid) => Ebni.node(sid).children.length === 1, id);
  },
  async 'drop-inside-column'(ctx) {
    await ctx.insert('column');
    const id = await ctx.nodeOfType('column');
    await dropOn(ctx, 'paragraph', id, 'center');
    return ctx.ev((sid) => Ebni.node(sid).children.length === 1, id);
  },
  async 'drop-inside-card'(ctx) {
    await ctx.insert('card');
    const id = await ctx.nodeOfType('card');
    await dropOn(ctx, 'heading', id, 'center');
    return ctx.ev((sid) => Ebni.node(sid).children.length === 1, id);
  },
  async 'drop-inside-grid'(ctx) {
    await ctx.insert('grid');
    const id = await ctx.nodeOfType('grid');
    await dropOn(ctx, 'badge', id, 'center');
    return ctx.ev((sid) => Ebni.node(sid).children.length === 1, id);
  },

  /* ------------------------------- G05 ------------------------------- */
  async 'dnd-palette'(ctx) {
    await dropOn(ctx, 'heading', null);
    return ctx.ev(() => Ebni.page().nodes.length === 1 && Ebni.page().nodes[0].type === 'heading');
  },
  async 'dnd-line'(ctx) {
    await ctx.insert('section');
    const id = await ctx.nodeOfType('section');
    return dropOn(ctx, 'paragraph', id, 'center');
  },
  async 'dnd-root'(ctx) {
    await dropOn(ctx, 'paragraph', null);
    return ctx.ev(() => Ebni.page().nodes.length === 1);
  },
  async 'dnd-reorder'(ctx) {
    const ids = await ctx.ev(() => {
      Ebni.insert('paragraph');
      Ebni.insert('heading');
      Ebni.insert('badge');
      return Ebni.page().nodes.map((n) => n.id);
    });
    await moveNodeOnto(ctx, ids[0], ids[2], 'top');
    return ctx.ev(([a, b, c]) => {
      const order = Ebni.page().nodes.map((n) => n.id);
      return order[0] === b && order[1] === a && order[2] === c;
    }, ids);
  },
  async 'stage-size'(ctx) {
    return ctx.ev(() => (document.getElementById('stage-size').textContent || '').indexOf('1200') >= 0);
  },
  async 'status-count'(ctx) {
    await ctx.insert('paragraph');
    await ctx.insert('heading');
    return ctx.ev(() => (document.getElementById('status-nodes').textContent || '').indexOf('2') >= 0);
  },
  async 'status-selection'(ctx) {
    await ctx.insert('heading');
    const id = await ctx.nodeOfType('heading');
    await clickNode(ctx, id);
    return ctx.ev(() => (document.getElementById('status-selection').textContent || '').indexOf('عنوان') >= 0);
  },
  async 'deselect-empty'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await clickNode(ctx, id);
    const box = await ctx.ev(() => {
      const c = document.getElementById('canvas');
      const r = c.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.bottom - 8 };
    });
    await ctx.page.mouse.click(box.x, box.y);
    return ctx.ev(() => Ebni.state.selection.length === 0);
  },
  async 'multi-select'(ctx) {
    const ids = await ctx.ev(() => {
      Ebni.insert('paragraph');
      Ebni.insert('heading');
      return Ebni.page().nodes.map((n) => n.id);
    });
    await clickNode(ctx, ids[0]);
    await clickNode(ctx, ids[1], { shift: true });
    return ctx.ev(() => Ebni.state.selection.length === 2);
  },
  async 'scroll-to-node'(ctx) {
    const last = await ctx.ev(() => {
      for (let i = 0; i < 8; i += 1) Ebni.insert('paragraph');
      Ebni.renderLayers();
      const nodes = Ebni.page().nodes;
      return nodes[nodes.length - 1].id;
    });
    await ctx.ev(() => { document.getElementById('canvas-scroll').scrollTop = 0; });
    await ctx.ev((id) => {
      const row = document.querySelector('[data-layer="' + id + '"]');
      row.click();
    }, last);
    await wait(400);
    return ctx.ev(() => document.getElementById('canvas-scroll').scrollTop > 10);
  },
  async 'node-draggable'(ctx) {
    await ctx.insert('paragraph');
    return ctx.ev(() => Array.from(document.querySelectorAll('#canvas .eb-node')).every((el) => el.getAttribute('draggable') === 'true'));
  },
  async 'bp-width'(ctx) {
    await ctx.ev(() => Ebni.setBp('phone'));
    return ctx.ev(() => document.getElementById('canvas').style.width === '420px');
  },
  async 'canvas-scroll'(ctx) {
    return ctx.ev(() => {
      const sc = document.getElementById('canvas-scroll');
      return sc.scrollWidth > sc.clientWidth;
    });
  },
  async 'empty-hint'(ctx) {
    return ctx.ev(() => document.getElementById('canvas').classList.contains('empty'));
  },

  /* ------------------------------- G06 ------------------------------- */
  async 'click-select'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await clickNode(ctx, id);
    return ctx.ev((nid) => Ebni.state.selection[0] === nid, id);
  },
  async 'selection-outline'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await clickNode(ctx, id);
    return ctx.ev((nid) => {
      const el = document.querySelector('#canvas .eb-node[data-id="' + nid + '"]');
      return el.classList.contains('eb-selected') && getComputedStyle(el).outlineStyle === 'solid';
    }, id);
  },
  async 'selection-badge'(ctx) {
    await ctx.insert('card');
    const id = await ctx.nodeOfType('card');
    await clickNode(ctx, id);
    return ctx.ev(() => {
      const badge = document.querySelector('#canvas .eb-badge');
      return !!badge && badge.textContent.trim().length > 0;
    });
  },
  async 'resize-handles'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await clickNode(ctx, id);
    return ctx.ev(() => document.querySelectorAll('#canvas .eb-handle').length === 8);
  },
  async 'resize-width'(ctx) {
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
    await ctx.page.mouse.move(h.x + 80, h.y, { steps: 4 });
    await ctx.page.mouse.up();
    return ctx.ev((nid) => {
      const w = (Ebni.node(nid).style.desktop || {}).width;
      return !!w && parseInt(w, 10) > 100;
    }, id);
  },
  async 'resize-height'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await clickNode(ctx, id);
    const h = await ctx.ev((nid) => {
      const el = document.querySelector('.eb-handle.s[data-for="' + nid + '"]');
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }, id);
    await ctx.page.mouse.move(h.x, h.y);
    await ctx.page.mouse.down();
    await ctx.page.mouse.move(h.x, h.y + 60, { steps: 4 });
    await ctx.page.mouse.up();
    return ctx.ev((nid) => {
      const hgt = (Ebni.node(nid).style.desktop || {}).height;
      return !!hgt && parseInt(hgt, 10) > 40;
    }, id);
  },
  async 'resize-readout'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await clickNode(ctx, id);
    const h = await ctx.ev((nid) => {
      const el = document.querySelector('.eb-handle.se[data-for="' + nid + '"]');
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }, id);
    await ctx.page.mouse.move(h.x, h.y);
    await ctx.page.mouse.down();
    await ctx.page.mouse.move(h.x + 40, h.y + 30, { steps: 3 });
    const tip = await ctx.ev(() => {
      const el = document.querySelector('#canvas .eb-size-tip');
      return el ? el.textContent : '';
    });
    await ctx.page.mouse.up();
    return /\d+\s*×\s*\d+/.test(tip);
  },
  async 'copy-paste'(ctx) {
    await ctx.insert('paragraph');
    await ctx.ev(() => Ebni.run('copy'));
    await ctx.ev(() => Ebni.run('paste'));
    return ctx.ev(() => Ebni.page().nodes.length === 2);
  },
  async 'lock-guard'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.ev((nid) => { Ebni.select(nid); Ebni.run('toggle-lock'); }, id);
    const edited = await ctx.ev((nid) => Ebni.editText(nid), id);
    return ctx.ev((nid) => Ebni.node(nid).locked === true) && edited === false;
  },
  async 'no-self-nest'(ctx) {
    const ids = await ctx.ev(() => {
      Ebni.insert('section');
      const section = Ebni.page().nodes[0];
      Ebni.select(section.id);
      Ebni.insert('paragraph');
      return { section: section.id, para: section.children[0].id };
    });
    await moveNodeOnto(ctx, ids.section, ids.para, 'center');
    return ctx.ev(({ section, para }) => {
      const node = Ebni.node(para);
      return node.children.length === 0 && Ebni.node(section) !== null;
    }, ids);
  },
  async 'leaf-no-children'(ctx) {
    await ctx.insert('paragraph');
    await ctx.insert('heading');
    const id = await ctx.nodeOfType('paragraph');
    await dropOn(ctx, 'badge', id, 'center');
    return ctx.ev((nid) => Ebni.node(nid).children.length === 0, id);
  },
  async 'container-detect'(ctx) {
    return ctx.ev(() => Ebni.isContainer('card') && Ebni.isContainer('section') && !Ebni.isContainer('paragraph'));
  },
  async 'deep-tree'(ctx) {
    await ctx.ev(() => {
      Ebni.insert('section');
      Ebni.select(Ebni.page().nodes[0].id);
      Ebni.insert('container');
      const cont = Ebni.page().nodes[0].children[0];
      Ebni.select(cont.id);
      Ebni.insert('row');
      const row = cont.children[0];
      Ebni.select(row.id);
      Ebni.insert('column');
      const col = row.children[0];
      Ebni.select(col.id);
      Ebni.insert('paragraph');
    });
    return ctx.ev(() => {
      const s = Ebni.page().nodes[0];
      return s.type === 'section'
        && s.children[0].type === 'container'
        && s.children[0].children[0].type === 'row'
        && s.children[0].children[0].children[0].type === 'column'
        && s.children[0].children[0].children[0].children[0].type === 'paragraph';
    });
  },
  async 'order-after-drag'(ctx) {
    const ids = await ctx.ev(() => {
      Ebni.insert('paragraph');
      Ebni.insert('heading');
      Ebni.insert('badge');
      return Ebni.page().nodes.map((n) => n.id);
    });
    await moveNodeOnto(ctx, ids[2], ids[0], 'top');
    return ctx.ev(([a, b, c]) => {
      const order = Ebni.page().nodes.map((n) => n.id);
      return order[0] === c && order[1] === a && order[2] === b;
    }, ids);
  },
  async 'insert-after'(ctx) {
    const id = await ctx.ev(() => {
      Ebni.insert('paragraph');
      const first = Ebni.page().nodes[0];
      Ebni.select(first.id);
      Ebni.insert('heading');
      return first.id;
    });
    return ctx.ev(() => Ebni.page().nodes.length === 2 && Ebni.page().nodes[1].type === 'heading');
  },

  /* ------------------------------- G08 ------------------------------- */
  async 'layers-list'(ctx) {
    await ctx.ev(() => { Ebni.insert('section'); Ebni.select(Ebni.page().nodes[0].id); Ebni.insert('paragraph'); });
    await ctx.ev(() => Ebni.renderLayers());
    return ctx.ev(() => {
      const rows = document.querySelectorAll('#pane-layers .layer-row').length;
      let n = 0;
      (function walk(list) { for (const x of list) { n += 1; walk(x.children || []); } })(Ebni.page().nodes);
      return rows === n && rows === 2;
    });
  },
  async 'layers-select'(ctx) {
    const id = await ctx.ev(() => {
      Ebni.insert('paragraph');
      return Ebni.page().nodes[0].id;
    });
    await ctx.ev((nid) => document.querySelector('[data-layer="' + nid + '"]').click(), id);
    return ctx.ev((nid) => Ebni.state.selection[0] === nid, id);
  },
  async 'layers-collapse'(ctx) {
    await ctx.ev(() => { Ebni.insert('section'); Ebni.select(Ebni.page().nodes[0].id); Ebni.insert('paragraph'); });
    await ctx.ev(() => {
      const twisty = document.querySelector('#pane-layers .twisty');
      twisty.click();
    });
    return ctx.ev(() => !!document.querySelector('#pane-layers .layer-children.collapsed'));
  },
  async 'layers-icon'(ctx) {
    await ctx.insert('paragraph');
    return ctx.ev(() => {
      const ico = document.querySelector('#pane-layers .l-ico');
      return !!ico && ico.textContent.trim().length > 0;
    });
  },
  async 'layers-hide'(ctx) {
    const id = await ctx.ev(() => { Ebni.insert('paragraph'); return Ebni.page().nodes[0].id; });
    await ctx.ev((nid) => document.querySelector('[data-layer-hide="' + nid + '"]').click(), id);
    return ctx.ev((nid) => Ebni.node(nid).hidden === true, id);
  },
  async 'layers-lock'(ctx) {
    const id = await ctx.ev(() => { Ebni.insert('paragraph'); return Ebni.page().nodes[0].id; });
    await ctx.ev((nid) => document.querySelector('[data-layer-lock="' + nid + '"]').click(), id);
    return ctx.ev((nid) => Ebni.node(nid).locked === true, id);
  },
  async 'layers-delete'(ctx) {
    const id = await ctx.ev(() => { Ebni.insert('paragraph'); return Ebni.page().nodes[0].id; });
    await ctx.ev((nid) => document.querySelector('[data-layer-delete="' + nid + '"]').click(), id);
    return ctx.ev(() => Ebni.page().nodes.length === 0);
  },
  async 'layers-drag'(ctx) {
    const ids = await ctx.ev(() => {
      Ebni.insert('section');
      Ebni.insert('paragraph');
      return Ebni.page().nodes.map((n) => n.id);
    });
    await ctx.ev(([section, para]) => {
      const dt = new DataTransfer();
      const src = document.querySelector('[data-layer="' + para + '"]');
      const dst = document.querySelector('[data-layer="' + section + '"]');
      src.dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: dt }));
      dst.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt }));
      dst.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
    }, ids);
    return ctx.ev(([section]) => Ebni.node(section).children.length === 1 && Ebni.page().nodes.length === 1, ids);
  },
  async 'layers-highlight'(ctx) {
    const id = await ctx.ev(() => { Ebni.insert('paragraph'); const n = Ebni.page().nodes[0]; Ebni.select(n.id); return n.id; });
    await ctx.ev(() => Ebni.renderLayers());
    return ctx.ev((nid) => document.querySelector('[data-layer="' + nid + '"]').classList.contains('selected'), id);
  },
  async 'layers-strikethrough'(ctx) {
    const id = await ctx.ev(() => {
      Ebni.insert('paragraph');
      const n = Ebni.page().nodes[0];
      n.hidden = true;
      Ebni.renderLayers();
      return n.id;
    });
    return ctx.ev((nid) => document.querySelector('[data-layer="' + nid + '"]').classList.contains('hidden-node'), id);
  },
  async 'layers-locked-color'(ctx) {
    const id = await ctx.ev(() => {
      Ebni.insert('paragraph');
      const n = Ebni.page().nodes[0];
      n.locked = true;
      Ebni.renderLayers();
      return n.id;
    });
    return ctx.ev((nid) => document.querySelector('[data-layer="' + nid + '"]').classList.contains('locked-node'), id);
  },
  async 'layer-name'(ctx) {
    const id = await ctx.ev(() => { Ebni.insert('paragraph'); Ebni.select(Ebni.page().nodes[0].id); return Ebni.page().nodes[0].id; });
    await ctx.ev(() => { window.__promptAnswer = 'طبقة مسمّاة'; Ebni.run('toggle-node-name'); });
    return ctx.ev((nid) => Ebni.node(nid).name === 'طبقة مسمّاة', id);
  },

  /* ------------------------------- G09 ------------------------------- */
  async 'edit-start'(ctx) {
    const id = await ctx.ev(() => { Ebni.insert('heading'); return Ebni.page().nodes[0].id; });
    await dblclickNode(ctx, id);
    return ctx.ev((nid) => !!document.querySelector('#canvas .eb-node[data-id="' + nid + '"] [contenteditable="true"]'), id);
  },
  async 'edit-enter'(ctx) {
    const id = await ctx.ev(() => { Ebni.insert('heading'); return Ebni.page().nodes[0].id; });
    await dblclickNode(ctx, id);
    await ctx.ev((nid) => {
      const el = document.querySelector('#canvas .eb-node[data-id="' + nid + '"] [contenteditable="true"]');
      el.textContent = 'عنوان بعد التحرير';
    }, id);
    await ctx.page.keyboard.press('Enter');
    return ctx.ev((nid) => Ebni.node(nid).props.text === 'عنوان بعد التحرير', id);
  },
  async 'edit-escape'(ctx) {
    const id = await ctx.ev(() => { Ebni.insert('heading'); return Ebni.page().nodes[0].id; });
    await dblclickNode(ctx, id);
    await ctx.page.keyboard.press('Escape');
    return ctx.ev(() => !document.querySelector('#canvas [contenteditable="true"]'));
  },
  async 'edit-save'(ctx) {
    const id = await ctx.ev(() => { Ebni.insert('paragraph'); return Ebni.page().nodes[0].id; });
    await dblclickNode(ctx, id);
    await ctx.ev((nid) => {
      const el = document.querySelector('#canvas .eb-node[data-id="' + nid + '"] [contenteditable="true"]');
      el.textContent = 'نص جديد تمامًا';
      el.blur();
    }, id);
    await wait(120);
    return ctx.ev((nid) => Ebni.node(nid).props.text === 'نص جديد تمامًا', id);
  },
  async 'edit-heading'(ctx) {
    const id = await ctx.ev(() => { Ebni.insert('heading'); return Ebni.page().nodes[0].id; });
    await dblclickNode(ctx, id);
    await ctx.ev((nid) => {
      const el = document.querySelector('#canvas .eb-node[data-id="' + nid + '"] [contenteditable="true"]');
      el.textContent = 'عنوان محرّر';
    }, id);
    await ctx.page.keyboard.press('Enter');
    return ctx.ev((nid) => Ebni.node(nid).props.text === 'عنوان محرّر', id);
  },
  async 'edit-paragraph'(ctx) {
    const id = await ctx.ev(() => { Ebni.insert('paragraph'); return Ebni.page().nodes[0].id; });
    await dblclickNode(ctx, id);
    await ctx.ev((nid) => {
      const el = document.querySelector('#canvas .eb-node[data-id="' + nid + '"] [contenteditable="true"]');
      el.textContent = 'فقرة محرّرة';
      el.blur();
    }, id);
    await wait(120);
    return ctx.ev((nid) => Ebni.node(nid).props.text === 'فقرة محرّرة', id);
  },
  async 'edit-button'(ctx) {
    const id = await ctx.ev(() => { Ebni.insert('button'); return Ebni.page().nodes[0].id; });
    await dblclickNode(ctx, id);
    await ctx.ev((nid) => {
      const el = document.querySelector('#canvas .eb-node[data-id="' + nid + '"] [contenteditable="true"]');
      el.textContent = 'اضغط هنا';
    }, id);
    await ctx.page.keyboard.press('Enter');
    return ctx.ev((nid) => Ebni.node(nid).props.label === 'اضغط هنا', id);
  },
  async 'edit-link'(ctx) {
    const id = await ctx.ev(() => { Ebni.insert('link'); return Ebni.page().nodes[0].id; });
    await dblclickNode(ctx, id);
    await ctx.ev((nid) => {
      const el = document.querySelector('#canvas .eb-node[data-id="' + nid + '"] [contenteditable="true"]');
      el.textContent = 'رابط محرّر';
    }, id);
    await ctx.page.keyboard.press('Enter');
    return ctx.ev((nid) => Ebni.node(nid).props.label === 'رابط محرّر', id);
  },
  async 'edit-badge'(ctx) {
    const id = await ctx.ev(() => { Ebni.insert('badge'); return Ebni.page().nodes[0].id; });
    await dblclickNode(ctx, id);
    await ctx.ev((nid) => {
      const el = document.querySelector('#canvas .eb-node[data-id="' + nid + '"] [contenteditable="true"]');
      el.textContent = 'شارة جديدة';
    }, id);
    await ctx.page.keyboard.press('Enter');
    return ctx.ev((nid) => Ebni.node(nid).props.text === 'شارة جديدة', id);
  },
  async 'edit-richtext'(ctx) {
    const id = await ctx.ev(() => { Ebni.insert('richtext'); return Ebni.page().nodes[0].id; });
    await dblclickNode(ctx, id);
    await ctx.ev((nid) => {
      const el = document.querySelector('#canvas .eb-node[data-id="' + nid + '"] [contenteditable="true"]');
      el.innerHTML = '<p>نص <strong>عريض</strong></p>';
    }, id);
    await ctx.page.keyboard.press('Escape');
    return ctx.ev((nid) => (Ebni.node(nid).props.html || '').indexOf('<strong>') >= 0, id);
  },
  async 'edit-cleanup'(ctx) {
    const id = await ctx.ev(() => { Ebni.insert('heading'); return Ebni.page().nodes[0].id; });
    await dblclickNode(ctx, id);
    await ctx.page.keyboard.press('Enter');
    return ctx.ev(() => !document.querySelector('#canvas [contenteditable="true"]'));
  },
  async 'edit-history'(ctx) {
    const id = await ctx.ev(() => { Ebni.insert('heading'); return Ebni.page().nodes[0].id; });
    const original = await ctx.ev((nid) => Ebni.node(nid).props.text, id);
    await dblclickNode(ctx, id);
    await ctx.ev((nid) => {
      const el = document.querySelector('#canvas .eb-node[data-id="' + nid + '"] [contenteditable="true"]');
      el.textContent = 'نص مختلف';
    }, id);
    await ctx.page.keyboard.press('Enter');
    await ctx.ev(() => Ebni.run('undo'));
    return ctx.ev((nid) => Ebni.node(nid).props.text === original, id);
  },

  /* ------------------------------- G11/G14 helpers ------------------------------- */
  async 'palette-strip'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.selectNode(id);
    return ctx.ev(() => document.querySelectorAll('#right-body [data-control="color"] .swatches button').length >= 30);
  },
  async 'color-hex'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.selectNode(id);
    await ctx.setControl('color', '#123456');
    const css = await ctx.canvasCss();
    return css.indexOf('color:#123456') >= 0;
  },
  async 'color-clear'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.selectNode(id);
    await ctx.setControl('color', '#123456');
    await ctx.ev(() => document.querySelector('#right-body [data-control="color"] .mini-btn').click());
    const css = await ctx.canvasCss();
    const node = await ctx.ev((nid) => Ebni.node(nid).style.desktop.color, id);
    return css.indexOf('color:#123456') < 0 && !node;
  },
  async 'layout-quick'(ctx) {
    await ctx.insert('paragraph');
    const id = await ctx.nodeOfType('paragraph');
    await ctx.selectNode(id);
    await ctx.ev(() => Ebni.setRightTab('layout'));
    await ctx.ev(() => document.querySelector('[data-justify="center"]').click());
    return ctx.ev((nid) => (Ebni.node(nid).style.desktop || {}).justifyContent === 'center', id);
  }
};

export default A;
