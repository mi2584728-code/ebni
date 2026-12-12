// Style control table. Every control here is one row in the right-hand panel and one
// CSS property in the exported page. `css` is the property written to the stylesheet.

export const FONTS = {
  cairo: { ar: 'القاهرة', en: 'Cairo', stack: '"Cairo", "Segoe UI", Tahoma, sans-serif', google: 'Cairo:wght@400;600;700;900' },
  tajawal: { ar: 'تجوال', en: 'Tajawal', stack: '"Tajawal", "Segoe UI", Tahoma, sans-serif', google: 'Tajawal:wght@400;500;700;800' },
  noto: { ar: 'نوتو كوفي', en: 'Noto Kufi', stack: '"Noto Kufi Arabic", "Segoe UI", Tahoma, sans-serif', google: 'Noto+Kufi+Arabic:wght@400;600;700' },
  inter: { ar: 'إنتر', en: 'Inter', stack: '"Inter", "Segoe UI", system-ui, sans-serif', google: 'Inter:wght@400;600;700' },
  system: { ar: 'خط النظام', en: 'System', stack: 'system-ui, "Segoe UI", Tahoma, sans-serif', google: '' },
  serif: { ar: 'مزخرف', en: 'Serif', stack: 'Georgia, "Times New Roman", serif', google: '' },
  mono: { ar: 'أحادي المسافة', en: 'Monospace', stack: 'ui-monospace, Menlo, Consolas, monospace', google: '' }
};

export const PALETTE = [
  '#0f172a', '#1e293b', '#334155', '#64748b', '#94a3b8', '#cbd5e1', '#e2e8f0', '#f1f5f9', '#ffffff', '#000000',
  '#2563eb', '#3b82f6', '#60a5fa', '#0ea5e9', '#06b6d4', '#14b8a6', '#10b981', '#22c55e', '#84cc16', '#eab308',
  '#f59e0b', '#f97316', '#ef4444', '#dc2626', '#e11d48', '#ec4899', '#d946ef', '#a855f7', '#8b5cf6', '#6366f1'
];

export const SHADOWS = {
  none: 'none',
  soft: '0 2px 8px rgba(15, 23, 42, .08)',
  md: '0 8px 24px rgba(15, 23, 42, .12)',
  lg: '0 18px 48px rgba(15, 23, 42, .18)',
  inset: 'inset 0 1px 2px rgba(15, 23, 42, .12)',
  glow: '0 0 0 3px rgba(37, 99, 235, .25)',
  hard: '6px 6px 0 rgba(15, 23, 42, .9)'
};

export const GRADIENTS = {
  none: '',
  sunrise: 'linear-gradient(135deg, #f97316, #ec4899)',
  ocean: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
  mint: 'linear-gradient(135deg, #10b981, #22d3ee)',
  night: 'linear-gradient(160deg, #0f172a, #334155)',
  gold: 'linear-gradient(135deg, #fbbf24, #f97316)',
  violet: 'linear-gradient(135deg, #8b5cf6, #ec4899)'
};

export const RADIUS_PRESETS = { none: '0px', sm: '6px', md: '12px', lg: '20px', pill: '999px' };

export const SECTIONS = [
  { id: 'typography', ar: 'الخط', en: 'Typography' },
  { id: 'color', ar: 'اللون والخلفية', en: 'Colour & background' },
  { id: 'spacing', ar: 'المسافات', en: 'Spacing' },
  { id: 'size', ar: 'الحجم', en: 'Size' },
  { id: 'border', ar: 'الحدود والزوايا', en: 'Borders & radius' },
  { id: 'effects', ar: 'الظلال والتأثيرات', en: 'Shadows & effects' },
  { id: 'layout', ar: 'التخطيط', en: 'Layout' }
];

function fontOptions() {
  return Object.keys(FONTS).map(function (k) { return { value: k, label: FONTS[k].ar + ' · ' + FONTS[k].en }; });
}

export const CONTROLS = [
  /* typography */
  { key: 'fontFamily', section: 'typography', ar: 'نوع الخط', en: 'Font family', type: 'select', css: 'font-family', options: fontOptions(), token: 'font' },
  { key: 'fontSize', section: 'typography', ar: 'حجم الخط', en: 'Font size', type: 'number', css: 'font-size', unit: 'px', min: 8, max: 160 },
  { key: 'fontWeight', section: 'typography', ar: 'سُمك الخط', en: 'Font weight', type: 'select', css: 'font-weight', options: ['300', '400', '500', '600', '700', '800', '900'] },
  { key: 'fontStyle', section: 'typography', ar: 'نمط الخط', en: 'Font style', type: 'select', css: 'font-style', options: ['normal', 'italic'] },
  { key: 'lineHeight', section: 'typography', ar: 'ارتفاع السطر', en: 'Line height', type: 'number', css: 'line-height', unit: '', min: 0.8, max: 3, step: 0.05 },
  { key: 'letterSpacing', section: 'typography', ar: 'تباعد الحروف', en: 'Letter spacing', type: 'number', css: 'letter-spacing', unit: 'px', min: -4, max: 20, step: 0.1 },
  { key: 'wordSpacing', section: 'typography', ar: 'تباعد الكلمات', en: 'Word spacing', type: 'number', css: 'word-spacing', unit: 'px', min: -4, max: 30 },
  { key: 'textAlign', section: 'typography', ar: 'محاذاة النص', en: 'Text align', type: 'select', css: 'text-align', options: ['start', 'center', 'end', 'justify'] },
  { key: 'textTransform', section: 'typography', ar: 'تحويل الحالة', en: 'Text transform', type: 'select', css: 'text-transform', options: ['none', 'uppercase', 'lowercase', 'capitalize'] },
  { key: 'textDecoration', section: 'typography', ar: 'زخرفة النص', en: 'Text decoration', type: 'select', css: 'text-decoration', options: ['none', 'underline', 'line-through', 'underline overline'] },
  { key: 'color', section: 'typography', ar: 'لون النص', en: 'Text colour', type: 'color', css: 'color' },
  { key: 'textShadow', section: 'typography', ar: 'ظل النص', en: 'Text shadow', type: 'select', css: 'text-shadow', options: ['none', '0 1px 2px rgba(0,0,0,.25)', '0 2px 8px rgba(0,0,0,.35)', '1px 1px 0 rgba(255,255,255,.6)'] },
  { key: 'textIndent', section: 'typography', ar: 'إزاحة السطر الأول', en: 'Text indent', type: 'number', css: 'text-indent', unit: 'px', min: 0, max: 80 },
  { key: 'whiteSpace', section: 'typography', ar: 'التفاف المسافات', en: 'White space', type: 'select', css: 'white-space', options: ['normal', 'nowrap', 'pre-wrap'] },
  { key: 'textOverflow', section: 'typography', ar: 'فيضان النص', en: 'Text overflow', type: 'select', css: 'text-overflow', options: ['clip', 'ellipsis'] },
  { key: 'direction', section: 'typography', ar: 'اتجاه النص', en: 'Direction', type: 'select', css: 'direction', options: ['inherit', 'rtl', 'ltr'] },
  { key: 'fontVariantNumeric', section: 'typography', ar: 'أرقام', en: 'Numeric style', type: 'select', css: 'font-variant-numeric', options: ['normal', 'tabular-nums', 'lining-nums'] },
  { key: 'textWrap', section: 'typography', ar: 'توازن النص', en: 'Text wrap', type: 'select', css: 'text-wrap', options: ['wrap', 'balance', 'pretty'] },
  { key: 'lineClamp', section: 'typography', ar: 'حد الأسطر', en: 'Line clamp', type: 'number', css: '-webkit-line-clamp', unit: '', min: 1, max: 12, extra: { 'display': '-webkit-box', '-webkit-box-orient': 'vertical', 'overflow': 'hidden' } },
  { key: 'verticalAlign', section: 'typography', ar: 'محاذاة رأسية', en: 'Vertical align', type: 'select', css: 'vertical-align', options: ['baseline', 'middle', 'top', 'bottom'] },

  /* colour & background */
  { key: 'backgroundColor', section: 'color', ar: 'لون الخلفية', en: 'Background colour', type: 'color', css: 'background-color' },
  { key: 'backgroundGradient', section: 'color', ar: 'تدرّج جاهز', en: 'Gradient preset', type: 'select', css: 'background-image', options: Object.keys(GRADIENTS).map(function (k) { return { value: k, label: k }; }), map: GRADIENTS },
  { key: 'backgroundImage', section: 'color', ar: 'صورة خلفية', en: 'Background image', type: 'image', css: 'background-image', wrap: 'url' },
  { key: 'backgroundSize', section: 'color', ar: 'حجم الخلفية', en: 'Background size', type: 'select', css: 'background-size', options: ['auto', 'cover', 'contain', '100% 100%'] },
  { key: 'backgroundPosition', section: 'color', ar: 'موضع الخلفية', en: 'Background position', type: 'select', css: 'background-position', options: ['center', 'top', 'bottom', 'left', 'right', 'top left', 'top right'] },
  { key: 'backgroundRepeat', section: 'color', ar: 'تكرار الخلفية', en: 'Background repeat', type: 'select', css: 'background-repeat', options: ['no-repeat', 'repeat', 'repeat-x', 'repeat-y'] },
  { key: 'backgroundBlendMode', section: 'color', ar: 'دمج الخلفية', en: 'Blend mode', type: 'select', css: 'background-blend-mode', options: ['normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten'] },
  { key: 'opacity', section: 'color', ar: 'الشفافية', en: 'Opacity', type: 'number', css: 'opacity', unit: '', min: 0, max: 1, step: 0.05 },
  { key: 'mixBlendMode', section: 'color', ar: 'دمج العنصر', en: 'Mix blend', type: 'select', css: 'mix-blend-mode', options: ['normal', 'multiply', 'screen', 'overlay', 'difference'] },
  { key: 'accentColor', section: 'color', ar: 'لون التمييز', en: 'Accent colour', type: 'color', css: 'accent-color' },
  { key: 'caretColor', section: 'color', ar: 'لون المؤشر', en: 'Caret colour', type: 'color', css: 'caret-color' },

  /* spacing */
  { key: 'padding', section: 'spacing', ar: 'حشو من كل الجهات', en: 'Padding (all)', type: 'number', css: 'padding', unit: 'px', min: 0, max: 200 },
  { key: 'paddingTop', section: 'spacing', ar: 'حشو أعلى', en: 'Padding top', type: 'number', css: 'padding-top', unit: 'px', min: 0, max: 240 },
  { key: 'paddingRight', section: 'spacing', ar: 'حشو يمين', en: 'Padding right', type: 'number', css: 'padding-right', unit: 'px', min: 0, max: 240 },
  { key: 'paddingBottom', section: 'spacing', ar: 'حشو أسفل', en: 'Padding bottom', type: 'number', css: 'padding-bottom', unit: 'px', min: 0, max: 240 },
  { key: 'paddingLeft', section: 'spacing', ar: 'حشو يسار', en: 'Padding left', type: 'number', css: 'padding-left', unit: 'px', min: 0, max: 240 },
  { key: 'margin', section: 'spacing', ar: 'هامش من كل الجهات', en: 'Margin (all)', type: 'number', css: 'margin', unit: 'px', min: -80, max: 200 },
  { key: 'marginTop', section: 'spacing', ar: 'هامش أعلى', en: 'Margin top', type: 'number', css: 'margin-top', unit: 'px', min: -80, max: 200 },
  { key: 'marginRight', section: 'spacing', ar: 'هامش يمين', en: 'Margin right', type: 'number', css: 'margin-right', unit: 'px', min: -80, max: 200 },
  { key: 'marginBottom', section: 'spacing', ar: 'هامش أسفل', en: 'Margin bottom', type: 'number', css: 'margin-bottom', unit: 'px', min: -80, max: 200 },
  { key: 'marginLeft', section: 'spacing', ar: 'هامش يسار', en: 'Margin left', type: 'number', css: 'margin-left', unit: 'px', min: -80, max: 200 },
  { key: 'gap', section: 'spacing', ar: 'المسافة بين العناصر', en: 'Gap', type: 'number', css: 'gap', unit: 'px', min: 0, max: 120 },
  { key: 'rowGap', section: 'spacing', ar: 'مسافة الصفوف', en: 'Row gap', type: 'number', css: 'row-gap', unit: 'px', min: 0, max: 120 },
  { key: 'columnGap', section: 'spacing', ar: 'مسافة الأعمدة', en: 'Column gap', type: 'number', css: 'column-gap', unit: 'px', min: 0, max: 120 },

  /* size */
  { key: 'width', section: 'size', ar: 'العرض', en: 'Width', type: 'number', css: 'width', unit: 'px', min: 0, max: 2000, allowKeywords: true },
  { key: 'height', section: 'size', ar: 'الارتفاع', en: 'Height', type: 'number', css: 'height', unit: 'px', min: 0, max: 2000, allowKeywords: true },
  { key: 'minWidth', section: 'size', ar: 'أقل عرض', en: 'Min width', type: 'number', css: 'min-width', unit: 'px', min: 0, max: 2000 },
  { key: 'maxWidth', section: 'size', ar: 'أقصى عرض', en: 'Max width', type: 'number', css: 'max-width', unit: 'px', min: 0, max: 2000, allowKeywords: true },
  { key: 'minHeight', section: 'size', ar: 'أقل ارتفاع', en: 'Min height', type: 'number', css: 'min-height', unit: 'px', min: 0, max: 2000 },
  { key: 'maxHeight', section: 'size', ar: 'أقصى ارتفاع', en: 'Max height', type: 'number', css: 'max-height', unit: 'px', min: 0, max: 2000 },
  { key: 'aspectRatio', section: 'size', ar: 'نسبة العرض للارتفاع', en: 'Aspect ratio', type: 'select', css: 'aspect-ratio', options: ['auto', '16 / 9', '4 / 3', '1 / 1', '3 / 4', '21 / 9'] },
  { key: 'boxSizing', section: 'size', ar: 'حساب الصندوق', en: 'Box sizing', type: 'select', css: 'box-sizing', options: ['border-box', 'content-box'] },
  { key: 'objectFit', section: 'size', ar: 'ملاءمة الصورة', en: 'Object fit', type: 'select', css: 'object-fit', options: ['cover', 'contain', 'fill', 'none', 'scale-down'] },
  { key: 'objectPosition', section: 'size', ar: 'موضع الصورة', en: 'Object position', type: 'select', css: 'object-position', options: ['center', 'top', 'bottom', 'left', 'right'] },

  /* border */
  { key: 'borderWidth', section: 'border', ar: 'سُمك الحد', en: 'Border width', type: 'number', css: 'border-width', unit: 'px', min: 0, max: 24 },
  { key: 'borderStyle', section: 'border', ar: 'نمط الحد', en: 'Border style', type: 'select', css: 'border-style', options: ['none', 'solid', 'dashed', 'dotted', 'double'] },
  { key: 'borderColor', section: 'border', ar: 'لون الحد', en: 'Border colour', type: 'color', css: 'border-color' },
  { key: 'borderRadius', section: 'border', ar: 'استدارة الزوايا', en: 'Border radius', type: 'number', css: 'border-radius', unit: 'px', min: 0, max: 200 },
  { key: 'borderTopLeftRadius', section: 'border', ar: 'زاوية أعلى يمين', en: 'Top-start radius', type: 'number', css: 'border-start-start-radius', unit: 'px', min: 0, max: 200 },
  { key: 'borderTopRightRadius', section: 'border', ar: 'زاوية أعلى يسار', en: 'Top-end radius', type: 'number', css: 'border-start-end-radius', unit: 'px', min: 0, max: 200 },
  { key: 'borderBottomLeftRadius', section: 'border', ar: 'زاوية أسفل يمين', en: 'Bottom-start radius', type: 'number', css: 'border-end-start-radius', unit: 'px', min: 0, max: 200 },
  { key: 'borderBottomRightRadius', section: 'border', ar: 'زاوية أسفل يسار', en: 'Bottom-end radius', type: 'number', css: 'border-end-end-radius', unit: 'px', min: 0, max: 200 },
  { key: 'outline', section: 'border', ar: 'إطار خارجي', en: 'Outline', type: 'select', css: 'outline', options: ['none', '2px solid currentColor', '2px dashed currentColor', '3px solid rgba(37,99,235,.5)'] },
  { key: 'outlineOffset', section: 'border', ar: 'مسافة الإطار', en: 'Outline offset', type: 'number', css: 'outline-offset', unit: 'px', min: -10, max: 20 },

  /* effects */
  { key: 'boxShadow', section: 'effects', ar: 'ظل الصندوق', en: 'Box shadow', type: 'select', css: 'box-shadow', options: Object.keys(SHADOWS).map(function (k) { return { value: k, label: k }; }), map: SHADOWS },
  { key: 'filter', section: 'effects', ar: 'فلاتر', en: 'Filter', type: 'select', css: 'filter', options: ['none', 'blur(2px)', 'blur(6px)', 'grayscale(1)', 'sepia(.6)', 'brightness(1.1)', 'contrast(1.2)', 'saturate(1.6)'] },
  { key: 'backdropFilter', section: 'effects', ar: 'ضباب خلفي', en: 'Backdrop blur', type: 'select', css: 'backdrop-filter', options: ['none', 'blur(4px)', 'blur(10px)', 'blur(18px)'] },
  { key: 'transform', section: 'effects', ar: 'تحويل', en: 'Transform', type: 'select', css: 'transform', options: ['none', 'rotate(2deg)', 'rotate(-2deg)', 'scale(1.05)', 'scale(.95)', 'translateY(-6px)', 'skewX(-4deg)'] },
  { key: 'transition', section: 'effects', ar: 'انتقال', en: 'Transition', type: 'select', css: 'transition', options: ['none', 'all .15s ease', 'all .3s ease', 'transform .25s ease', 'opacity .4s ease'] },
  { key: 'cursor', section: 'effects', ar: 'شكل المؤشر', en: 'Cursor', type: 'select', css: 'cursor', options: ['auto', 'pointer', 'default', 'text', 'move', 'grab'] },
  { key: 'isolation', section: 'effects', ar: 'عزل الطبقة', en: 'Isolation', type: 'select', css: 'isolation', options: ['auto', 'isolate'] },

  /* layout */
  { key: 'display', section: 'layout', ar: 'نوع العرض', en: 'Display', type: 'select', css: 'display', options: ['block', 'flex', 'grid', 'inline-block', 'inline-flex', 'none'] },
  { key: 'flexDirection', section: 'layout', ar: 'اتجاه المرن', en: 'Flex direction', type: 'select', css: 'flex-direction', options: ['row', 'row-reverse', 'column', 'column-reverse'] },
  { key: 'flexWrap', section: 'layout', ar: 'التفاف المرن', en: 'Flex wrap', type: 'select', css: 'flex-wrap', options: ['nowrap', 'wrap', 'wrap-reverse'] },
  { key: 'justifyContent', section: 'layout', ar: 'توزيع أفقي', en: 'Justify content', type: 'select', css: 'justify-content', options: ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'] },
  { key: 'alignItems', section: 'layout', ar: 'محاذاة رأسية', en: 'Align items', type: 'select', css: 'align-items', options: ['stretch', 'flex-start', 'center', 'flex-end', 'baseline'] },
  { key: 'alignContent', section: 'layout', ar: 'محاذاة المحتوى', en: 'Align content', type: 'select', css: 'align-content', options: ['stretch', 'flex-start', 'center', 'space-between'] },
  { key: 'alignSelf', section: 'layout', ar: 'محاذاة العنصر', en: 'Align self', type: 'select', css: 'align-self', options: ['auto', 'flex-start', 'center', 'flex-end', 'stretch'] },
  { key: 'flexGrow', section: 'layout', ar: 'تمدد', en: 'Flex grow', type: 'number', css: 'flex-grow', unit: '', min: 0, max: 6 },
  { key: 'flexShrink', section: 'layout', ar: 'انكماش', en: 'Flex shrink', type: 'number', css: 'flex-shrink', unit: '', min: 0, max: 6 },
  { key: 'flexBasis', section: 'layout', ar: 'الأساس', en: 'Flex basis', type: 'text', css: 'flex-basis' },
  { key: 'order', section: 'layout', ar: 'الترتيب', en: 'Order', type: 'number', css: 'order', unit: '', min: -10, max: 20 },
  { key: 'gridTemplateColumns', section: 'layout', ar: 'أعمدة الشبكة', en: 'Grid columns', type: 'text', css: 'grid-template-columns' },
  { key: 'gridAutoFlow', section: 'layout', ar: 'تدفق الشبكة', en: 'Grid flow', type: 'select', css: 'grid-auto-flow', options: ['row', 'column', 'row dense'] },
  { key: 'position', section: 'layout', ar: 'التموضع', en: 'Position', type: 'select', css: 'position', options: ['static', 'relative', 'absolute', 'sticky', 'fixed'] },
  { key: 'top', section: 'layout', ar: 'أعلى', en: 'Top', type: 'number', css: 'top', unit: 'px', min: -400, max: 400 },
  { key: 'right', section: 'layout', ar: 'يمين', en: 'Right', type: 'number', css: 'right', unit: 'px', min: -400, max: 400 },
  { key: 'bottom', section: 'layout', ar: 'أسفل', en: 'Bottom', type: 'number', css: 'bottom', unit: 'px', min: -400, max: 400 },
  { key: 'left', section: 'layout', ar: 'يسار', en: 'Left', type: 'number', css: 'left', unit: 'px', min: -400, max: 400 },
  { key: 'zIndex', section: 'layout', ar: 'الطبقة', en: 'Z-index', type: 'number', css: 'z-index', unit: '', min: -5, max: 50 },
  { key: 'overflow', section: 'layout', ar: 'الفيضان', en: 'Overflow', type: 'select', css: 'overflow', options: ['visible', 'hidden', 'auto', 'scroll'] }
];

export const CONTROL_MAP = {};
for (const c of CONTROLS) CONTROL_MAP[c.key] = c;

export function controlsFor(section) {
  return CONTROLS.filter(function (c) { return c.section === section; });
}

export function cssValue(control, raw) {
  if (raw === undefined || raw === null || raw === '') return '';
  let value = String(raw);
  if (control.map && control.map[value] !== undefined) value = control.map[value];
  if (control.token === 'font') {
    const font = FONTS[value] || FONTS.cairo;
    return font.stack;
  }
  if (control.wrap === 'url') {
    if (value.indexOf('url(') === 0) return value;
    return 'url("' + value + '")';
  }
  if (control.type === 'number' && control.unit && /^-?\d+(\.\d+)?$/.test(value)) {
    return value + control.unit;
  }
  return value;
}

export function styleRules(styleObj) {
  const rules = {};
  for (const key of Object.keys(styleObj)) {
    const control = CONTROL_MAP[key];
    const raw = styleObj[key];
    if (raw === undefined || raw === null || raw === '') continue;
    if (!control) {
      rules[key] = String(raw);
      continue;
    }
    const value = cssValue(control, raw);
    if (!value) continue;
    rules[control.css] = value;
    if (control.extra) {
      for (const extraKey of Object.keys(control.extra)) rules[extraKey] = control.extra[extraKey];
    }
  }
  return rules;
}
