/* ابني — لوحة الأدوات
   عشرة أدوات على المحرر: لوحة ألوان من لون واحد، نسخة احتياطية واستعادة،
   تقرير جاهزية النشر، طباعة/PDF، بحث سريع، اختصارات، وضع ليلي للمحرر،
   حزم تحسين التصميم، مكتبة نصوص عربية، وإحصاءات المشروع. */

import { state, saveProject, useProject, projectJSON, stats, walkNodes } from './store.js';

const L = {
  tools: 'أدوات', palette: 'لوحة ألوان', backup: 'نسخة احتياطية', report: 'جاهزية النشر',
  print: 'طباعة / PDF', search: 'بحث سريع', keys: 'الاختصارات', dark: 'وضع ليلي',
  polish: 'تحسين التصميم', copy: 'نصوص جاهزة', stats: 'إحصاءات'
};

let Ebni = null;

function waitForEditor() {
  if (window.Ebni && window.Ebni.ready !== false) { Ebni = window.Ebni; build(); return; }
  Ebni = window.Ebni || null;
  if (Ebni) { build(); return; }
  setTimeout(waitForEditor, 120);
}

/* ---------------------------------------------------------------- styles */
function injectCss() {
  const css = document.createElement('style');
  css.textContent = `
#ebtools { position: fixed; left: 12px; bottom: 12px; z-index: 60; display: flex; flex-direction: column; gap: 6px; font-family: "Cairo", Tahoma, sans-serif; }
#ebtools .tbtn { font: 600 12px/1 inherit; padding: 9px 12px; border-radius: 10px; cursor: pointer; color: #0b2b4a; background: #e8f1fb; border: 1px solid #bcd4ee; text-align: right; }
#ebtools .tbtn:hover { background: #d7e8fa; }
#ebtools .tbtn.on { background: #2563eb; color: #fff; border-color: #2563eb; }
#ebpanel { position: fixed; left: 132px; bottom: 12px; width: min(420px, 92vw); max-height: 78vh; overflow: auto; z-index: 61; background: #fff; color: #10233b; border: 1px solid #cfe0f2; border-radius: 16px; box-shadow: 0 24px 60px rgba(10, 30, 60, .22); padding: 14px; display: none; font-family: "Cairo", Tahoma, sans-serif; }
#ebpanel.on { display: block; }
#ebpanel h3 { margin: 0 0 6px; font-size: 15px; color: #0b2b4a; }
#ebpanel p.h { margin: 0 0 10px; font-size: 12px; color: #5c748d; line-height: 1.7; }
#ebpanel .row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 10px; }
#ebpanel button { font: 600 12px/1 inherit; padding: 8px 12px; border-radius: 9px; cursor: pointer; border: 1px solid #2563eb; background: #2563eb; color: #fff; }
#ebpanel button.ghost { background: #fff; color: #2563eb; }
#ebpanel input[type=text], #ebpanel input[type=color], #ebpanel input[type=file] { font: 500 12px/1 inherit; padding: 7px 9px; border-radius: 8px; border: 1px solid #cfe0f2; }
#ebpanel table { width: 100%; border-collapse: collapse; font-size: 12px; }
#ebpanel td, #ebpanel th { text-align: right; padding: 5px 4px; border-bottom: 1px solid #eef4fa; }
#ebpanel .sw { width: 28px; height: 28px; border-radius: 8px; border: 1px solid #dbe7f3; display: inline-block; }
#ebpanel .ok { color: #0f7a4a; font-weight: 700; }
#ebpanel .bad { color: #b42318; font-weight: 700; }
#ebsearch { position: fixed; inset: 0; background: rgba(8, 24, 44, .42); z-index: 70; display: none; align-items: flex-start; justify-content: center; padding-top: 12vh; }
#ebsearch.on { display: flex; }
#ebsearch .box { background: #fff; width: min(520px, 92vw); border-radius: 14px; padding: 12px; box-shadow: 0 24px 60px rgba(0,0,0,.25); }
#ebsearch input { width: 100%; font: 500 14px/1 "Cairo", Tahoma, sans-serif; padding: 11px 12px; border: 1px solid #cfe0f2; border-radius: 10px; }
#ebsearch .res { margin-top: 8px; max-height: 44vh; overflow: auto; }
#ebsearch .res button { display: block; width: 100%; text-align: right; font: 500 13px/1.4 "Cairo", Tahoma, sans-serif; padding: 9px 10px; border: 0; background: transparent; cursor: pointer; border-radius: 8px; color: #10233b; }
#ebsearch .res button:hover { background: #eef5fc; }
body.eb-dark .eb-shell, body.eb-dark { background: #0e1a2a; }
body.eb-dark #left-panel, body.eb-dark #right-panel, body.eb-dark #topbar, body.eb-dark #statusbar { filter: invert(1) hue-rotate(180deg); }
`;
  document.head.appendChild(css);
}

/* --------------------------------------------------------------- panel */
const panel = document.createElement('div');
panel.id = 'ebpanel';

function openPanel(html) {
  panel.innerHTML = html;
  panel.classList.add('on');
}
function closePanel() { panel.classList.remove('on'); }

/* ------------------------------------------------------------- helpers */
function project() { return (Ebni && Ebni.state && Ebni.state.project) || state.project; }
function refresh() { if (Ebni && Ebni.refresh) Ebni.refresh(); }

function hsl(h, s, l) {
  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)));
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return '#' + f(0) + f(8) + f(4);
}

function hexToHsl(hex) {
  const clean = String(hex || '#2563eb').replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0;
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h: h, s: s, l: l };
}

function luminance(hex) {
  const clean = String(hex).replace('#', '');
  const parts = [0, 2, 4].map((i) => {
    const v = parseInt(clean.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * parts[0] + 0.7152 * parts[1] + 0.0722 * parts[2];
}

function contrast(a, b) {
  const la = luminance(a), lb = luminance(b);
  const light = Math.max(la, lb), dark = Math.min(la, lb);
  return (light + 0.05) / (dark + 0.05);
}

/* ------------------------------------------------------- 1. palette */
function paletteTool() {
  const theme = project().theme;
  openPanel(
    '<h3>لوحة ألوان من لون واحد</h3>' +
    '<p class="h">اختار اللون الأساسي، والأداة تبني باقي الألوان (خلفية، سطع، نص، حدود) بنسب متوازنة، وتتأكد إن التباين كفاية قبل ما تطبق.</p>' +
    '<div class="row"><input type="color" id="eb-pick" value="' + theme.primary + '">' +
    '<input type="text" id="eb-pick-hex" value="' + theme.primary + '" style="width:110px">' +
    '<button id="eb-pal-gen">اعمل اللوحة</button>' +
    '<button class="ghost" id="eb-pal-apply">طبّق</button></div>' +
    '<div id="eb-pal-out"></div>'
  );
  let made = null;
  const paint = (hex) => {
    const base = hexToHsl(hex);
    made = {
      primary: hex,
      primaryText: base.l > 0.62 ? '#10233b' : '#ffffff',
      background: hsl(base.h, Math.min(base.s, 0.18), 0.985),
      surface: hsl(base.h, Math.min(base.s, 0.2), 0.955),
      text: hsl(base.h, Math.min(base.s, 0.3), 0.14),
      muted: hsl(base.h, Math.min(base.s, 0.18), 0.42),
      border: hsl(base.h, Math.min(base.s, 0.22), 0.86)
    };
    const ratio = contrast(made.primary, made.primaryText);
    const bodyRatio = contrast(made.text, made.background);
    document.getElementById('eb-pal-out').innerHTML =
      '<table><tbody>' +
      Object.keys(made).map((key) => '<tr><td>' + key + '</td><td><span class="sw" style="background:' + made[key] + '"></span></td><td dir="ltr">' + made[key] + '</td></tr>').join('') +
      '</tbody></table>' +
      '<p class="h" style="margin-top:8px">تباين النص على اللون الأساسي: <b class="' + (ratio >= 4.5 ? 'ok' : 'bad') + '">' + ratio.toFixed(1) + ':1</b>' +
      ' · تباين النص على الخلفية: <b class="' + (bodyRatio >= 7 ? 'ok' : 'bad') + '">' + bodyRatio.toFixed(1) + ':1</b></p>';
  };
  document.getElementById('eb-pick').addEventListener('input', (event) => {
    document.getElementById('eb-pick-hex').value = event.target.value;
    paint(event.target.value);
  });
  document.getElementById('eb-pick-hex').addEventListener('change', (event) => paint(event.target.value));
  document.getElementById('eb-pal-gen').addEventListener('click', () => paint(document.getElementById('eb-pick-hex').value));
  document.getElementById('eb-pal-apply').addEventListener('click', () => {
    if (!made) paint(document.getElementById('eb-pick-hex').value);
    Object.assign(project().theme, made);
    saveProject(project());
    refresh();
    Ebni.toast('اتطبقت لوحة الألوان');
  });
  paint(theme.primary);
}

/* -------------------------------------------------------- 2. backup */
function backupTool() {
  openPanel(
    '<h3>نسخة احتياطية واستعادة</h3>' +
    '<p class="h">نزّل المشروع كله في ملف JSON واحد، وارجعه في أي وقت أو على أي جهاز — الصفحات والأنماط والأصول والثيم كله جوه الملف.</p>' +
    '<div class="row"><button id="eb-bk-save">نزّل نسخة</button>' +
    '<input type="file" id="eb-bk-file" accept="application/json"></div>' +
    '<div id="eb-bk-out"></div>'
  );
  document.getElementById('eb-bk-save').addEventListener('click', () => {
    const text = JSON.stringify(projectJSON(), null, 2);
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ebni-' + (project().name || 'project') + '.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    document.getElementById('eb-bk-out').innerHTML = '<p class="h">اتنزّلت نسخة بحجم ' + Math.round(text.length / 1024) + ' كيلوبايت.</p>';
  });
  document.getElementById('eb-bk-file').addEventListener('change', (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (!data || !data.pages) throw new Error('bad');
        saveProject(data);
        useProject(data);
        Ebni.refresh();
        Ebni.toast('اترجّع المشروع');
        document.getElementById('eb-bk-out').innerHTML = '<p class="h ok">اترجّع المشروع: ' + (data.name || '') + ' — ' + data.pages.length + ' صفحة.</p>';
      } catch (error) {
        document.getElementById('eb-bk-out').innerHTML = '<p class="h bad">الملف مش نسخة ابني صحيحة.</p>';
      }
    };
    reader.readAsText(file);
  });
}

/* -------------------------------------------------------- 3. report */
function reportTool() {
  const checks = (Ebni.checks && Ebni.checks()) || [];
  const info = stats ? stats() : {};
  const html = (Ebni.exportHtml && Ebni.exportHtml()) || '';
  const pages = project().pages || [];
  const nodes = pages.reduce((sum, p) => sum + ((p.nodes || []).length), 0);
  const problems = checks.filter((c) => c && (c.level === 'error' || c.level === 'warn' || c.ok === false));
  const seo = {
    title: Boolean(project().title || project().name),
    description: Boolean(project().description),
    lang: Boolean(project().lang)
  };
  const ratio = contrast(project().theme.text, project().theme.background);

  openPanel(
    '<h3>جاهزية النشر</h3>' +
    '<p class="h">آخر فحص قبل ما تنشر: أخطاء التصميم، حجم الصفحة، السيو الأساسي، وتباين الألوان.</p>' +
    '<table><tbody>' +
    '<tr><td>الصفحات</td><td>' + pages.length + '</td></tr>' +
    '<tr><td>عدد العناصر</td><td>' + nodes + '</td></tr>' +
    '<tr><td>حجم التصدير</td><td>' + Math.round(html.length / 1024) + ' كيلوبايت</td></tr>' +
    '<tr><td>تباين النص والخلفية</td><td class="' + (ratio >= 4.5 ? 'ok' : 'bad') + '">' + ratio.toFixed(1) + ':1</td></tr>' +
    '<tr><td>لغة الصفحة</td><td class="' + (seo.lang ? 'ok' : 'bad') + '">' + (seo.lang ? 'محددة' : 'ناقصة') + '</td></tr>' +
    '<tr><td>عنوان الصفحة</td><td class="' + (seo.title ? 'ok' : 'bad') + '">' + (seo.title ? 'موجود' : 'ناقص') + '</td></tr>' +
    '<tr><td>وصف الصفحة</td><td class="' + (seo.description ? 'ok' : 'bad') + '">' + (seo.description ? 'موجود' : 'ناقص') + '</td></tr>' +
    '<tr><td>ملاحظات الفحص</td><td class="' + (problems.length ? 'bad' : 'ok') + '">' + (problems.length ? problems.length + ' ملاحظة' : 'نضيف') + '</td></tr>' +
    '</tbody></table>' +
    (problems.length ? '<ul style="font-size:12px;color:#5c748d;margin:10px 0 0;padding-inline-start:18px">' +
      problems.slice(0, 8).map((c) => '<li>' + (c.text || c.message || c.id || '') + '</li>').join('') + '</ul>' : '')
  );
}

/* --------------------------------------------------------- 4. print */
function printTool() {
  const html = Ebni.exportHtml && Ebni.exportHtml();
  if (!html) { Ebni.toast('مفيش صفحة للطباعة'); return; }
  const win = window.open('', '_blank');
  if (!win) { Ebni.toast('المتصفح منع فتح نافذة الطباعة'); return; }
  win.document.open();
  win.document.write(html + '<style>@media print{body{margin:0}}</style><script>window.onload=function(){setTimeout(function(){window.print();},300);};<\/script>');
  win.document.close();
}

/* -------------------------------------------------------- 5. search */
function searchTool() {
  const box = document.createElement('div');
  box.id = 'ebsearch';
  box.innerHTML = '<div class="box"><input type="text" id="ebsearch-input" placeholder="اكتب اسم عنصر أو نص… (Ctrl+K)"><div class="res" id="ebsearch-res"></div></div>';
  document.body.appendChild(box);
  const input = box.querySelector('#ebsearch-input');
  const res = box.querySelector('#ebsearch-res');

  const all = () => {
    const rows = [];
    (project().pages || []).forEach((p) => {
      (p.nodes || []).forEach((n) => {
        rows.push({ id: n.id, type: n.type, page: p.name, text: (n.props && (n.props.text || n.props.title || n.props.label)) || '' });
      });
    });
    return rows;
  };

  const paint = () => {
    const term = input.value.trim().toLowerCase();
    const rows = all().filter((r) => !term || (r.type + ' ' + r.text + ' ' + r.page).toLowerCase().includes(term)).slice(0, 20);
    res.innerHTML = rows.map((r) => '<button data-id="' + r.id + '"><b>' + r.type + '</b> — ' + (r.text || '(بدون نص)') + ' <span style="color:#5c748d">· ' + r.page + '</span></button>').join('') || '<p class="h">مفيش نتائج</p>';
    res.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      Ebni.select(b.getAttribute('data-id'));
      box.classList.remove('on');
    }));
  };

  input.addEventListener('input', paint);
  box.addEventListener('click', (event) => { if (event.target === box) box.classList.remove('on'); });
  paint();

  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      box.classList.add('on');
      input.value = '';
      paint();
      input.focus();
    }
    if (event.key === 'Escape') box.classList.remove('on');
  });
}

/* -------------------------------------------------------- 6. keys */
function keysTool() {
  openPanel(
    '<h3>اختصارات المحرر</h3>' +
    '<table><tbody>' +
    [['Ctrl + K', 'بحث سريع في العناصر'], ['Ctrl + Z', 'تراجع'], ['Ctrl + Shift + Z', 'إعادة'],
     ['Ctrl + S', 'حفظ المشروع'], ['Ctrl + D', 'تكرار العنصر'], ['Delete', 'حذف العنصر'],
     ['Esc', 'إلغاء التحديد / قفل النافذة'], ['1 / 2 / 3', 'سطح المكتب / تابلت / موبايل']]
      .map((row) => '<tr><td dir="ltr"><b>' + row[0] + '</b></td><td>' + row[1] + '</td></tr>').join('') +
    '</tbody></table>'
  );
}

/* -------------------------------------------------------- 7. dark */
let darkOn = false;
function darkTool(button) {
  darkOn = !darkOn;
  document.body.classList.toggle('eb-dark', darkOn);
  if (button) button.classList.toggle('on', darkOn);
}

/* ------------------------------------------------------ 8. polish */
const POLISH = [
  { id: 'soft', ar: 'ناعم', radius: 16, space: 10, shadow: 'soft' },
  { id: 'sharp', ar: 'حاد', radius: 4, space: 8, shadow: 'none' },
  { id: 'bold', ar: 'عريض', radius: 22, space: 14, shadow: 'strong' }
];

function polishTool() {
  openPanel(
    '<h3>تحسين التصميم بضغطة</h3>' +
    '<p class="h">ثلاث حزم جاهزة بتغيّر الانحناء والمسافات والظل في الثيم كله مرة واحدة، من غير ما تلمس العناصر.</p>' +
    '<div class="row">' +
    POLISH.map((p) => '<button data-polish="' + p.id + '">' + p.ar + '</button>').join('') +
    '</div><div id="eb-polish-out"></div>'
  );
  panel.querySelectorAll('[data-polish]').forEach((b) => b.addEventListener('click', () => {
    const preset = POLISH.find((p) => p.id === b.getAttribute('data-polish'));
    Object.assign(project().theme, { radius: preset.radius, space: preset.space, shadow: preset.shadow });
    saveProject(project());
    refresh();
    document.getElementById('eb-polish-out').innerHTML = '<p class="h">اتطبقت حزمة <b>' + preset.ar + '</b>: انحناء ' + preset.radius + 'px، مسافات ' + preset.space + 'px، ظل ' + preset.shadow + '.</p>';
  }));
}

/* -------------------------------------------------------- 9. copy */
const COPY = [
  { ar: 'عنوان رئيسي', type: 'heading', text: 'خدمة تبدأ من حيث تحتاجها' },
  { ar: 'وصف قصير', type: 'paragraph', text: 'نقدّم الخدمة بخطوات واضحة، وسعر معروف قبل ما تبدأ، وفريق يرد عليك في نفس اليوم.' },
  { ar: 'زر الحجز', type: 'button', text: 'احجز الآن' },
  { ar: 'عن النشاط', type: 'paragraph', text: 'بدأنا سنة ٢٠٢٠ بفكرة بسيطة: خدمة محترمة وسعر واضح. النهاردة بنخدم عملاء في كل المحافظات.' },
  { ar: 'ثلاث مميزات', type: 'paragraph', text: 'سعر واضح قبل الطلب · فريق متابعة كل يوم · إلغاء مجاني قبل ٢٤ ساعة' },
  { ar: 'سؤال شائع', type: 'paragraph', text: 'إزاي أتابع طلبي؟ — بعد الحجز بيوصلك كود متابعة على الموبايل، وتقدر تشوف حالة الطلب في أي وقت.' },
  { ar: 'دعوة للتواصل', type: 'paragraph', text: 'عندك سؤال؟ ابعتلنا على واتساب وهنرد عليك في دقايق.' },
  { ar: 'سطر الثقة', type: 'paragraph', text: 'دفع عند الاستلام · بياناتك محفوظة · فريق موثّق' }
];

function copyTool() {
  openPanel(
    '<h3>مكتبة نصوص عربية جاهزة</h3>' +
    '<p class="h">نصوص مكتوبة بلغة بسيطة تناسب المواقع المصرية. دوس على النص وهو يتضاف في الصفحة الحالية كعنصر جديد.</p>' +
    '<div class="row" style="flex-direction:column;align-items:stretch">' +
    COPY.map((item, index) => '<button class="ghost" data-copy="' + index + '" style="text-align:right">' + item.ar + '</button>').join('') +
    '</div>'
  );
  panel.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => {
    const item = COPY[Number(b.getAttribute('data-copy'))];
    Ebni.insert(item.type);
    if (Ebni.state.selection && Ebni.state.selection.length) Ebni.applyProp('text', item.text);
    Ebni.toast('اتضاف: ' + item.ar);
  }));
}

/* ------------------------------------------------------- 10. stats */
function statsTool() {
  const info = stats ? stats() : {};
  const pages = project().pages || [];
  const nodes = pages.reduce((sum, p) => sum + ((p.nodes || []).length), 0);
  const html = (Ebni.exportHtml && Ebni.exportHtml()) || '';
  const theme = project().theme;
  openPanel(
    '<h3>إحصاءات المشروع</h3>' +
    '<table><tbody>' +
    '<tr><td>المشروع</td><td>' + (project().name || '') + '</td></tr>' +
    '<tr><td>الصفحات</td><td>' + pages.length + '</td></tr>' +
    '<tr><td>العناصر</td><td>' + nodes + '</td></tr>' +
    '<tr><td>حجم التصدير</td><td>' + Math.round(html.length / 1024) + ' كيلوبايت</td></tr>' +
    '<tr><td>الخط</td><td>' + theme.font + '</td></tr>' +
    '<tr><td>الانحناء</td><td>' + theme.radius + 'px</td></tr>' +
    '<tr><td>المسافات</td><td>' + theme.space + 'px</td></tr>' +
    '<tr><td>عرض الحاوية</td><td>' + theme.container + 'px</td></tr>' +
    '<tr><td>اللون الأساسي</td><td><span class="sw" style="background:' + theme.primary + '"></span> ' + theme.primary + '</td></tr>' +
    (info && info.assets ? '<tr><td>الأصول</td><td>' + info.assets + '</td></tr>' : '') +
    '</tbody></table>'
  );
}

/* ---------------------------------------------------------- toolbar */
function build() {
  injectCss();
  document.body.appendChild(panel);
  searchTool();

  const bar = document.createElement('div');
  bar.id = 'ebtools';
  document.body.appendChild(bar);

  const items = [
    ['palette', () => paletteTool()],
    ['backup', () => backupTool()],
    ['report', () => reportTool()],
    ['print', () => printTool()],
    ['search', () => { document.getElementById('ebsearch').classList.add('on'); document.getElementById('ebsearch-input').focus(); }],
    ['keys', () => keysTool()],
    ['dark', null],
    ['polish', () => polishTool()],
    ['copy', () => copyTool()],
    ['stats', () => statsTool()]
  ];

  /* ?tool=palette يفتح أداة معينة على طول — مفيد للاختبار وللروابط المباشرة. */
  const wanted = new URLSearchParams(location.search).get('tool');

  items.forEach(([key, run]) => {
    const b = document.createElement('button');
    b.className = 'tbtn';
    b.type = 'button';
    b.textContent = L[key];
    b.addEventListener('click', () => {
      if (key === 'dark') { darkTool(b); return; }
      run();
    });
    bar.appendChild(b);
    if (wanted === key && run) setTimeout(run, 400);
  });
}

waitForEditor();
