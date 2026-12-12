// Every command the editor exposes, with its labels and keyboard binding.
// The editor UI, the context menu and the shortcut handler all read from this table.

export const COMMANDS = [
  { id: 'new-project', ar: 'مشروع جديد', en: 'New project', keys: [] },
  { id: 'open-project', ar: 'فتح مشروع', en: 'Open project', keys: ['ctrl+o'] },
  { id: 'save', ar: 'حفظ المشروع', en: 'Save project', keys: ['ctrl+s'] },
  { id: 'save-as', ar: 'حفظ باسم', en: 'Save as', keys: ['ctrl+shift+s'] },
  { id: 'export-html', ar: 'تصدير الصفحة', en: 'Export page', keys: ['ctrl+e'] },
  { id: 'export-all', ar: 'تصدير كل الصفحات', en: 'Export all pages', keys: [] },
  { id: 'export-json', ar: 'تنزيل ملف المشروع', en: 'Download project file', keys: [] },
  { id: 'import-json', ar: 'استيراد ملف مشروع', en: 'Import project file', keys: [] },
  { id: 'publish', ar: 'معاينة الصفحة في نافذة', en: 'Preview page in a tab', keys: [] },
  { id: 'preview', ar: 'معاينة داخل المحرر', en: 'Preview inside the editor', keys: ['ctrl+p'] },
  { id: 'show-code', ar: 'عرض الكود', en: 'Show code', keys: [] },
  { id: 'help', ar: 'مساعدة', en: 'Help', keys: ['f1'] },
  { id: 'shortcuts', ar: 'الاختصارات', en: 'Shortcuts', keys: ['ctrl+/'] },
  { id: 'toggle-lang', ar: 'تبديل لغة الواجهة', en: 'Toggle interface language', keys: ['ctrl+shift+l'] },
  { id: 'toggle-editor-theme', ar: 'وضع المحرر الفاتح', en: 'Light editor theme', keys: [] },
  { id: 'toggle-left', ar: 'إظهار/إخفاء المكتبة', en: 'Toggle library', keys: ['ctrl+l'] },
  { id: 'toggle-right', ar: 'إظهار/إخفاء اللوحة', en: 'Toggle panel', keys: ['ctrl+r'] },
  { id: 'toggle-grid', ar: 'شبكة الخلفية', en: 'Background grid', keys: ['ctrl+g'] },
  { id: 'toggle-snap', ar: 'المحاذاة', en: 'Snapping', keys: [] },
  { id: 'toggle-outline', ar: 'إطار العناصر', en: 'Element outlines', keys: ['ctrl+u'] },
  { id: 'undo', ar: 'تراجع', en: 'Undo', keys: ['ctrl+z'] },
  { id: 'redo', ar: 'إعادة', en: 'Redo', keys: ['ctrl+y', 'ctrl+shift+z'] },
  { id: 'duplicate', ar: 'تكرار', en: 'Duplicate', keys: ['ctrl+d'] },
  { id: 'delete', ar: 'حذف', en: 'Delete', keys: ['delete', 'backspace'] },
  { id: 'copy', ar: 'نسخ', en: 'Copy', keys: ['ctrl+c'] },
  { id: 'cut', ar: 'قص', en: 'Cut', keys: ['ctrl+x'] },
  { id: 'paste', ar: 'لصق', en: 'Paste', keys: ['ctrl+v'] },
  { id: 'select-all', ar: 'تحديد الكل', en: 'Select all', keys: ['ctrl+a'] },
  { id: 'deselect', ar: 'إلغاء التحديد', en: 'Deselect', keys: ['escape'] },
  { id: 'edit-text', ar: 'تعديل النص', en: 'Edit text', keys: ['enter'] },
  { id: 'move-up', ar: 'تحريك لأعلى', en: 'Move up', keys: ['alt+arrowup'] },
  { id: 'move-down', ar: 'تحريك لأسفل', en: 'Move down', keys: ['alt+arrowdown'] },
  { id: 'indent', ar: 'إدخال داخل الأب', en: 'Nest inside parent', keys: ['ctrl+]'] },
  { id: 'outdent', ar: 'إخراج من الأب', en: 'Lift out of parent', keys: ['ctrl+['] },
  { id: 'move-first', ar: 'إلى البداية', en: 'Move to start', keys: ['ctrl+home'] },
  { id: 'move-last', ar: 'إلى النهاية', en: 'Move to end', keys: ['ctrl+end'] },
  { id: 'align-start', ar: 'محاذاة للبداية', en: 'Align start', keys: [] },
  { id: 'align-center', ar: 'توسيط', en: 'Align centre', keys: [] },
  { id: 'align-end', ar: 'محاذاة للنهاية', en: 'Align end', keys: [] },
  { id: 'zoom-in', ar: 'تكبير', en: 'Zoom in', keys: ['ctrl+=', 'ctrl++'] },
  { id: 'zoom-out', ar: 'تصغير', en: 'Zoom out', keys: ['ctrl+-'] },
  { id: 'zoom-fit', ar: 'ملاءمة الشاشة', en: 'Fit to screen', keys: ['ctrl+0'] },
  { id: 'zoom-reset', ar: 'تكبير 100%', en: 'Zoom 100%', keys: [] },
  { id: 'bp-desktop', ar: 'سطح المكتب', en: 'Desktop breakpoint', keys: ['ctrl+1'] },
  { id: 'bp-tablet', ar: 'تابلت', en: 'Tablet breakpoint', keys: ['ctrl+2'] },
  { id: 'bp-phone', ar: 'موبايل', en: 'Phone breakpoint', keys: ['ctrl+3'] },
  { id: 'add-page', ar: 'صفحة جديدة', en: 'New page', keys: [] },
  { id: 'rename-page', ar: 'تسمية الصفحة', en: 'Rename page', keys: [] },
  { id: 'delete-page', ar: 'حذف الصفحة', en: 'Delete page', keys: [] },
  { id: 'clear-page', ar: 'تفريغ الصفحة', en: 'Clear page', keys: [] },
  { id: 'snapshot', ar: 'لقطة من المشروع', en: 'Take snapshot', keys: [] },
  { id: 'toggle-lock', ar: 'قفل/فتح', en: 'Lock / unlock', keys: ['ctrl+shift+l'] },
  { id: 'toggle-hidden', ar: 'إخفاء/إظهار', en: 'Hide / show', keys: [] },
  { id: 'reset-styles', ar: 'تصفير التنسيق', en: 'Reset styles', keys: [] },
  { id: 'run-checks', ar: 'فحص الصفحة', en: 'Run checks', keys: ['ctrl+shift+c'] },
  { id: 'toggle-node-name', ar: 'تسمية الطبقة', en: 'Rename layer', keys: ['f2'] },
  { id: 'close-modal', ar: 'إغلاق', en: 'Close', keys: ['escape'] },
  { id: 'fullscreen', ar: 'ملء الشاشة', en: 'Fullscreen', keys: ['f11'] },
  { id: 'focus-canvas', ar: 'الانتقال للصفحة', en: 'Focus canvas', keys: ['ctrl+shift+f'] },
  { id: 'open-assets', ar: 'مكتبة الوسائط', en: 'Media library', keys: [] },
  { id: 'add-asset', ar: 'رفع وسيط', en: 'Upload media', keys: [] },
  { id: 'toggle-palette', ar: 'بحث العناصر', en: 'Element search', keys: ['ctrl+k'] }
];

export const COMMAND_MAP = {};
for (const cmd of COMMANDS) COMMAND_MAP[cmd.id] = cmd;

export function commandLabel(id, lang) {
  const cmd = COMMAND_MAP[id];
  if (!cmd) return id;
  return lang === 'en' ? cmd.en : cmd.ar;
}

export function keysFor(id) {
  const cmd = COMMAND_MAP[id];
  return cmd ? cmd.keys : [];
}

export function shortcutOf(id) {
  const keys = keysFor(id);
  if (!keys.length) return '';
  const k = keys[0];
  return k
    .replace('ctrl+', 'Ctrl+')
    .replace('shift+', 'Shift+')
    .replace('alt+', 'Alt+')
    .replace('arrowup', '↑')
    .replace('arrowdown', '↓')
    .replace('arrowleft', '←')
    .replace('arrowright', '→');
}

export function normalizeKeyEvent(e) {
  const parts = [];
  if (e.ctrlKey || e.metaKey) parts.push('ctrl');
  if (e.altKey) parts.push('alt');
  if (e.shiftKey) parts.push('shift');
  let key = (e.key || '').toLowerCase();
  if (key === ' ') key = 'space';
  if (key === 'arrowup' || key === 'arrowdown' || key === 'arrowleft' || key === 'arrowright') {
    // keep as is
  }
  parts.push(key);
  return parts.join('+');
}

export function commandForEvent(e) {
  const combo = normalizeKeyEvent(e);
  for (const cmd of COMMANDS) {
    for (const key of cmd.keys) {
      if (key === combo) return cmd;
    }
  }
  return null;
}

export const SHORTCUT_GROUPS = [
  { ar: 'الملف', en: 'File', ids: ['new-project', 'open-project', 'save', 'export-html', 'export-json', 'import-json', 'preview'] },
  { ar: 'التحرير', en: 'Editing', ids: ['undo', 'redo', 'duplicate', 'delete', 'copy', 'cut', 'paste', 'select-all', 'deselect', 'edit-text'] },
  { ar: 'الترتيب', en: 'Arranging', ids: ['move-up', 'move-down', 'indent', 'outdent', 'move-first', 'move-last'] },
  { ar: 'العرض', en: 'View', ids: ['zoom-in', 'zoom-out', 'zoom-fit', 'bp-desktop', 'bp-tablet', 'bp-phone', 'toggle-grid', 'toggle-outline', 'toggle-left', 'toggle-right'] },
  { ar: 'أوامر', en: 'Commands', ids: ['help', 'shortcuts', 'run-checks', 'snapshot', 'toggle-lang'] }
];
