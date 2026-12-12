// Page checks. Each rule reads the current page and reports a problem with a fix hint.

import { state, page, effectiveStyle, findNode, stats } from './store.js';
import { elementDef } from './elements.js';

function walk(list, fn, parent) {
  for (const node of list) {
    fn(node, parent);
    walk(node.children || [], fn, node);
  }
}

function nodesOfPage() {
  const p = page();
  const out = [];
  if (!p) return out;
  walk(p.nodes, function (n, parent) { out.push({ node: n, parent: parent }); });
  return out;
}

function parseColor(value) {
  if (!value) return null;
  const v = String(value).trim();
  let m = /^#([0-9a-f]{3})$/i.exec(v);
  if (m) {
    return [parseInt(m[1][0] + m[1][0], 16), parseInt(m[1][1] + m[1][1], 16), parseInt(m[1][2] + m[1][2], 16)];
  }
  m = /^#([0-9a-f]{6})$/i.exec(v);
  if (m) {
    return [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16)];
  }
  m = /^rgba?\(([^)]+)\)$/i.exec(v);
  if (m) {
    const parts = m[1].split(',').map(function (s) { return parseFloat(s); });
    return [parts[0], parts[1], parts[2]];
  }
  return null;
}

function luminance(rgb) {
  const a = rgb.map(function (c) {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
}

export function contrastRatio(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  const light = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (light + 0.05) / (dark + 0.05);
}

export function runChecks() {
  const results = [];
  const all = nodesOfPage();
  const p = page();
  const theme = state.project.theme;

  function add(id, level, ar, en, extra) {
    results.push(Object.assign({ id: id, level: level, ar: ar, en: en }, extra || {}));
  }

  // 1. images need alt text
  const noAlt = all.filter(function (item) {
    return ['image', 'figure', 'avatar'].includes(item.node.type) && !String(item.node.props.alt || '').trim();
  });
  if (noAlt.length) add('alt-missing', 'error', 'صور بدون نص بديل (' + noAlt.length + ')', 'Images without alt text (' + noAlt.length + ')', { targetId: noAlt[0].node.id, fix: 'set-alt' });
  else add('alt-missing', 'ok', 'كل الصور لها نص بديل', 'Every image has alt text');

  // 2. empty text
  const emptyText = all.filter(function (item) {
    return ['heading', 'paragraph', 'button', 'link', 'badge'].includes(item.node.type)
      && !String(item.node.props.text || item.node.props.label || '').trim();
  });
  if (emptyText.length) add('empty-text', 'warn', 'نصوص فارغة (' + emptyText.length + ')', 'Empty text elements (' + emptyText.length + ')', { targetId: emptyText[0].node.id, fix: 'focus' });
  else add('empty-text', 'ok', 'لا نصوص فارغة', 'No empty text');

  // 3. links
  const badLinks = all.filter(function (item) {
    const href = item.node.props.href;
    return (item.node.type === 'link' || item.node.type === 'button') && (!href || href === '#');
  });
  if (badLinks.length) add('link-invalid', 'warn', 'روابط بدون وجهة (' + badLinks.length + ')', 'Links without a destination (' + badLinks.length + ')', { targetId: badLinks[0].node.id, fix: 'focus' });
  else add('link-invalid', 'ok', 'كل الروابط لها وجهة', 'Every link has a destination');

  // 4. heading order
  const headings = all.filter(function (item) { return item.node.type === 'heading'; }).map(function (item) { return Number(item.node.props.level || 2); });
  let orderOk = true;
  if (headings.length) {
    if (headings[0] !== 1) orderOk = false;
    for (let i = 1; i < headings.length; i += 1) {
      if (headings[i] - headings[i - 1] > 1) orderOk = false;
    }
  }
  if (!headings.length) add('heading-order', 'warn', 'لا يوجد عنوان h1 في الصفحة', 'The page has no h1 heading');
  else if (!orderOk) add('heading-order', 'warn', 'ترتيب العناوين غير منطقي (يبدأ بـ h' + headings[0] + ')', 'Heading order skips levels (starts at h' + headings[0] + ')', { targetId: all.filter(function (i) { return i.node.type === 'heading'; })[0].node.id, fix: 'heading-fix' });
  else add('heading-order', 'ok', 'ترتيب العناوين سليم', 'Heading order is fine');

  // 5. contrast
  let contrastBad = null;
  for (const item of all) {
    const eff = effectiveStyle(item.node, 'desktop');
    const color = parseColor(eff.color || theme.text);
    const bg = parseColor(eff.backgroundColor || theme.background);
    if (color && bg) {
      const ratio = contrastRatio(color, bg);
      if (ratio < 3) { contrastBad = { id: item.node.id, ratio: Math.round(ratio * 100) / 100 }; break; }
    }
  }
  if (contrastBad) add('contrast-low', 'warn', 'تباين منخفض (' + contrastBad.ratio + ':1)', 'Low contrast (' + contrastBad.ratio + ':1)', { targetId: contrastBad.id, fix: 'focus' });
  else add('contrast-low', 'ok', 'التباين مقبول', 'Contrast is acceptable');

  // 6. meta title / description
  if (!String(state.project.meta.title || '').trim()) add('meta-title', 'warn', 'عنوان الصفحة (SEO) فارغ', 'SEO title is empty');
  else add('meta-title', 'ok', 'عنوان الصفحة موجود', 'SEO title set');
  if (!String(state.project.meta.description || '').trim()) add('meta-desc', 'warn', 'وصف الصفحة فارغ', 'Meta description is empty');
  else add('meta-desc', 'ok', 'وصف الصفحة موجود', 'Meta description set');

  // 7. direction vs language
  if (state.project.lang === 'ar' && state.project.dir !== 'rtl') add('lang-mismatch', 'error', 'صفحة عربية باتجاه غير RTL', 'Arabic page not set to RTL');
  else add('lang-mismatch', 'ok', 'اتجاه الصفحة مطابق للغة', 'Direction matches language');

  // 8. duplicate ids
  const ids = all.map(function (i) { return i.node.id; });
  const dup = ids.filter(function (id, i) { return ids.indexOf(id) !== i; });
  if (dup.length) add('duplicate-ids', 'error', 'معرّفات عناصر مكررة', 'Duplicate element ids');
  else add('duplicate-ids', 'ok', 'لا معرّفات مكررة', 'No duplicate ids');

  // 9. empty page
  if (!p || !p.nodes.length) add('empty-page', 'warn', 'الصفحة فارغة', 'The page is empty');
  else add('empty-page', 'ok', 'الصفحة فيها محتوى', 'The page has content');

  // 10. form without submit
  const forms = all.filter(function (i) { return i.node.type === 'form'; });
  const submits = all.filter(function (i) { return i.node.type === 'submit'; });
  if (forms.length && !submits.length) add('form-submit', 'warn', 'نموذج بدون زر إرسال', 'A form has no submit button', { targetId: forms[0].node.id, fix: 'focus' });
  else add('form-submit', 'ok', 'النماذج فيها زر إرسال', 'Forms have a submit button');

  // 11. fixed width wider than the page
  const tooWide = all.filter(function (i) {
    const eff = effectiveStyle(i.node, 'desktop');
    const w = parseFloat(eff.width || 0);
    return w > 1200;
  });
  if (tooWide.length) add('overflow', 'warn', 'عناصر أوسع من الصفحة', 'Elements wider than the page', { targetId: tooWide[0].node.id, fix: 'focus' });
  else add('overflow', 'ok', 'لا عناصر خارج الحدود', 'Nothing overflows the page');

  // 12. page weight
  const st = stats();
  if (st.bytes > 2 * 1024 * 1024) add('slow-page', 'warn', 'حجم المشروع كبير (' + Math.round(st.bytes / 1024) + 'KB)', 'Project is heavy (' + Math.round(st.bytes / 1024) + 'KB)');
  else add('slow-page', 'ok', 'حجم المشروع مناسب', 'Project size is fine');

  // 13. external links need rel
  const unsafe = all.filter(function (i) {
    return i.node.props && i.node.props.target === true && ['link', 'button'].includes(i.node.type);
  });
  if (unsafe.length) add('link-rel', 'warn', 'روابط تفتح في نافذة جديدة بدون rel', 'New-tab links without rel', { targetId: unsafe[0].node.id, fix: 'focus' });
  else add('link-rel', 'ok', 'الروابط الخارجية آمنة', 'External links are safe');

  // 14. hidden nodes count
  const hidden = all.filter(function (i) { return i.node.hidden; });
  if (hidden.length) add('hidden-nodes', 'warn', 'عناصر مخفية (' + hidden.length + ')', 'Hidden elements (' + hidden.length + ')');
  else add('hidden-nodes', 'ok', 'لا عناصر مخفية', 'No hidden elements');

  return results;
}

export function summarizeChecks() {
  const results = runChecks();
  return {
    total: results.length,
    errors: results.filter(function (r) { return r.level === 'error'; }).length,
    warnings: results.filter(function (r) { return r.level === 'warn'; }).length,
    ok: results.filter(function (r) { return r.level === 'ok'; }).length,
    results: results
  };
}
