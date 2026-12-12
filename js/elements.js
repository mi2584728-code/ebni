// Element registry. One entry per element the palette offers.
// Each entry renders the real markup used both on the canvas and in the exported page,
// so what you see in the editor is exactly what the visitor gets.

export function h(tag, cls, attrs) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (attrs) {
    for (const k of Object.keys(attrs)) {
      if (attrs[k] === undefined || attrs[k] === null) continue;
      node.setAttribute(k, attrs[k]);
    }
  }
  return node;
}

export function txt(value) {
  return document.createTextNode(value === undefined || value === null ? '' : String(value));
}

export function sanitizeHtml(html) {
  const allowed = ['B', 'I', 'U', 'STRONG', 'EM', 'BR', 'SPAN', 'A', 'P', 'UL', 'OL', 'LI', 'MARK', 'SMALL', 'SUP', 'SUB'];
  const doc = new DOMParser().parseFromString('<div>' + (html || '') + '</div>', 'text/html');
  const root = doc.body.firstChild;
  const out = document.createElement('div');
  function copy(src, dest) {
    for (const child of Array.from(src.childNodes)) {
      if (child.nodeType === 3) {
        dest.appendChild(document.createTextNode(child.nodeValue));
      } else if (child.nodeType === 1) {
        if (allowed.includes(child.tagName)) {
          const clone = document.createElement(child.tagName.toLowerCase());
          if (child.tagName === 'A' && child.getAttribute('href')) {
            clone.setAttribute('href', child.getAttribute('href'));
          }
          copy(child, clone);
          dest.appendChild(clone);
        } else {
          copy(child, dest);
        }
      }
    }
  }
  copy(root, out);
  return out.innerHTML;
}

export function lines(value) {
  return String(value || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
}

export const ICONS = {
  star: 'M12 3l2.6 5.6 6.1.7-4.5 4.1 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.3l6.1-.7z',
  check: 'M4 12l5 5L20 6',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  heart: 'M12 20s-7-4.4-7-9a4 4 0 017-2.6A4 4 0 0119 11c0 4.6-7 9-7 9z',
  phone: 'M6 3h3l2 5-2 1a11 11 0 006 6l1-2 5 2v3a2 2 0 01-2 2A16 16 0 014 5a2 2 0 012-2z',
  mail: 'M3 6h18v12H3zM3 6l9 7 9-7',
  pin: 'M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z',
  play: 'M8 5l12 7-12 7z',
  cart: 'M3 4h2l3 11h11l2-8H6M9 20a1 1 0 100-2 1 1 0 000 2zM18 20a1 1 0 100-2 1 1 0 000 2z',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
  whatsapp: 'M20 12a8 8 0 01-12 7L4 20l1-4a8 8 0 1115-4zM9 9c0 4 3 6 6 6 1 0 1-1 1-2l-2-1-1 1c-1 0-2-1-2-2l1-1-1-2c-1 0-2 0-2 1z'
};

function iconSvg(name, size) {
  const path = ICONS[name] || ICONS.star;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', size || 24);
  svg.setAttribute('height', size || 24);
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', path);
  svg.appendChild(p);
  return svg;
}

function contentEl(node, tag, cls) {
  const wrap = h(tag || 'div', cls || 'eb-content');
  const rich = node.props.html;
  if (rich) wrap.innerHTML = sanitizeHtml(rich);
  else wrap.appendChild(txt(node.props.text || ''));
  return wrap;
}

function pad(node, ctx, el) {
  return el;
}

const layoutContainer = function (tag, cls) {
  return function (node, ctx) {
    const box = h(tag, 'eb-' + cls + ' eb-box');
    for (const child of node.children || []) box.appendChild(ctx.build(child));
    if (!node.children || !node.children.length) {
      const ph = h('div', 'eb-placeholder');
      ph.appendChild(txt(ctx.lang === 'en' ? 'Drop elements here' : 'أفلت العناصر هنا'));
      box.appendChild(ph);
    }
    return box;
  };
};

function mediaSrc(node, ctx) {
  const src = node.props.src || '';
  if (src.indexOf('asset:') === 0) {
    const asset = ctx.asset(src.slice(6));
    return asset ? asset.data : '';
  }
  return src;
}

export const ELEMENTS = [
  /* ------------------------------ layout ------------------------------ */
  {
    type: 'section', ar: 'قسم', en: 'Section', cat: 'layout', icon: '▤', container: true, tag: 'section',
    props: {},
    render: layoutContainer('section', 'section')
  },
  {
    type: 'container', ar: 'حاوية', en: 'Container', cat: 'layout', icon: '▭', container: true, tag: 'div',
    props: {},
    render: layoutContainer('div', 'container')
  },
  {
    type: 'row', ar: 'صف أعمدة', en: 'Row', cat: 'layout', icon: '▥', container: true, tag: 'div',
    props: {},
    render: layoutContainer('div', 'row')
  },
  {
    type: 'column', ar: 'عمود', en: 'Column', cat: 'layout', icon: '▯', container: true, tag: 'div',
    props: {},
    render: layoutContainer('div', 'col')
  },
  {
    type: 'grid', ar: 'شبكة', en: 'Grid', cat: 'layout', icon: '▦', container: true, tag: 'div',
    props: { cols: 3 },
    fields: [{ key: 'cols', ar: 'عدد الأعمدة', en: 'Columns', type: 'number', min: 1, max: 6 }],
    render: function (node, ctx) {
      const box = h('div', 'eb-grid eb-box');
      box.style.gridTemplateColumns = 'repeat(' + (node.props.cols || 3) + ', minmax(0, 1fr))';
      for (const child of node.children || []) box.appendChild(ctx.build(child));
      if (!node.children || !node.children.length) {
        const ph = h('div', 'eb-placeholder');
        ph.appendChild(txt(ctx.lang === 'en' ? 'Drop elements here' : 'أفلت العناصر هنا'));
        box.appendChild(ph);
      }
      return box;
    }
  },
  {
    type: 'stack', ar: 'عمود مرن', en: 'Stack', cat: 'layout', icon: '☰', container: true, tag: 'div',
    props: {},
    render: function (node, ctx) {
      const box = h('div', 'eb-stack eb-box');
      for (const child of node.children || []) box.appendChild(ctx.build(child));
      if (!node.children || !node.children.length) {
        const ph = h('div', 'eb-placeholder');
        ph.appendChild(txt(ctx.lang === 'en' ? 'Drop elements here' : 'أفلت العناصر هنا'));
        box.appendChild(ph);
      }
      return box;
    }
  },
  {
    type: 'card', ar: 'كارت', en: 'Card', cat: 'layout', icon: '▢', container: true, tag: 'div',
    props: {},
    render: layoutContainer('div', 'card')
  },
  {
    type: 'hero', ar: 'واجهة رئيسية', en: 'Hero', cat: 'layout', icon: '◧', container: true, tag: 'section',
    props: {},
    render: layoutContainer('section', 'hero')
  },
  {
    type: 'header', ar: 'رأس صفحة', en: 'Header', cat: 'layout', icon: '⌂', container: true, tag: 'header',
    props: {},
    render: layoutContainer('header', 'header')
  },
  {
    type: 'footer', ar: 'تذييل', en: 'Footer', cat: 'layout', icon: '⌄', container: true, tag: 'footer',
    props: {},
    render: layoutContainer('footer', 'footer')
  },
  {
    type: 'aside', ar: 'شريط جانبي', en: 'Sidebar', cat: 'layout', icon: '▮', container: true, tag: 'aside',
    props: {},
    render: layoutContainer('aside', 'aside')
  },
  {
    type: 'spacer', ar: 'مسافة', en: 'Spacer', cat: 'layout', icon: '⇕', container: false, tag: 'div',
    props: { height: 40 },
    fields: [{ key: 'height', ar: 'الارتفاع', en: 'Height', type: 'number', min: 0, max: 400, unit: 'px' }],
    render: function (node) {
      const box = h('div', 'eb-spacer');
      box.style.height = (node.props.height || 40) + 'px';
      box.setAttribute('aria-hidden', 'true');
      return box;
    }
  },
  {
    type: 'divider', ar: 'فاصل', en: 'Divider', cat: 'layout', icon: '—', container: false, tag: 'hr',
    props: {},
    render: function () {
      return h('hr', 'eb-divider');
    }
  },
  {
    type: 'blockquote', ar: 'اقتباس', en: 'Quote', cat: 'text', icon: '❝', container: false, tag: 'blockquote',
    props: { text: 'الجملة التي تريد أن يتذكرها الزائر.', cite: '' },
    fields: [
      { key: 'text', ar: 'النص', en: 'Text', type: 'textarea' },
      { key: 'cite', ar: 'المصدر', en: 'Citation', type: 'text' }
    ],
    render: function (node) {
      const q = h('blockquote', 'eb-quote');
      const p = h('p');
      p.appendChild(txt(node.props.text || ''));
      q.appendChild(p);
      if (node.props.cite) {
        const c = h('cite');
        c.appendChild(txt(node.props.cite));
        q.appendChild(c);
      }
      return q;
    }
  },
  {
    type: 'list', ar: 'قائمة', en: 'List', cat: 'text', icon: '≡', container: false, tag: 'ul',
    props: { items: 'عنصر أول\nعنصر ثاني\nعنصر ثالث', ordered: false },
    fields: [
      { key: 'items', ar: 'العناصر (كل سطر عنصر)', en: 'Items (one per line)', type: 'textarea' },
      { key: 'ordered', ar: 'ترقيم', en: 'Numbered', type: 'toggle' }
    ],
    render: function (node) {
      const list = h(node.props.ordered ? 'ol' : 'ul', 'eb-list');
      for (const item of lines(node.props.items)) {
        const li = h('li');
        li.appendChild(txt(item));
        list.appendChild(li);
      }
      return list;
    }
  },
  {
    type: 'table', ar: 'جدول', en: 'Table', cat: 'text', icon: '▦', container: false, tag: 'table',
    props: { data: 'المنتج,السعر\nتصميم صفحة,1500\nهوية بصرية,3000', header: true },
    fields: [
      { key: 'data', ar: 'الصفوف (فاصلة بين الخلايا)', en: 'Rows (comma separated)', type: 'textarea' },
      { key: 'header', ar: 'الصف الأول عنوان', en: 'First row is header', type: 'toggle' }
    ],
    render: function (node) {
      const table = h('table', 'eb-table');
      const rows = lines(node.props.data).map(function (row) { return row.split(','); });
      if (!rows.length) return table;
      if (node.props.header) {
        const thead = h('thead');
        const tr = h('tr');
        for (const cell of rows[0]) {
          const th = h('th');
          th.appendChild(txt(cell.trim()));
          tr.appendChild(th);
        }
        thead.appendChild(tr);
        table.appendChild(thead);
        rows.shift();
      }
      const tbody = h('tbody');
      for (const row of rows) {
        const tr = h('tr');
        for (const cell of row) {
          const td = h('td');
          td.appendChild(txt(cell.trim()));
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
      }
      table.appendChild(tbody);
      return table;
    }
  },

  /* ------------------------------ text ------------------------------ */
  {
    type: 'heading', ar: 'عنوان', en: 'Heading', cat: 'text', icon: 'H', container: false, tag: 'h2',
    props: { text: 'عنوان واضح يشرح الفكرة', level: 2 },
    fields: [
      { key: 'text', ar: 'النص', en: 'Text', type: 'text' },
      { key: 'level', ar: 'المستوى', en: 'Level', type: 'select', options: [1, 2, 3, 4, 5, 6] }
    ],
    render: function (node) {
      const level = Math.min(6, Math.max(1, node.props.level || 2));
      const head = h('h' + level, 'eb-heading');
      head.appendChild(txt(node.props.text || ''));
      return head;
    }
  },
  {
    type: 'paragraph', ar: 'فقرة', en: 'Paragraph', cat: 'text', icon: '¶', container: false, tag: 'p',
    props: { text: 'اكتب هنا فقرة قصيرة توضح ما تقدمه، بلغة بسيطة ومباشرة.' },
    fields: [{ key: 'text', ar: 'النص', en: 'Text', type: 'textarea' }],
    render: function (node) {
      const p = h('p', 'eb-text');
      p.appendChild(txt(node.props.text || ''));
      return p;
    }
  },
  {
    type: 'richtext', ar: 'نص منسّق', en: 'Rich text', cat: 'text', icon: 'B', container: false, tag: 'div',
    props: { html: '<p>نص يمكن أن يحتوي على <strong>عريض</strong> و<em>مائل</em> و<a href="#">رابط</a>.</p>' },
    fields: [{ key: 'html', ar: 'HTML مبسّط', en: 'Simple HTML', type: 'textarea' }],
    render: function (node) {
      const box = h('div', 'eb-richtext');
      box.innerHTML = sanitizeHtml(node.props.html);
      return box;
    }
  },
  {
    type: 'badge', ar: 'شارة', en: 'Badge', cat: 'text', icon: '●', container: false, tag: 'span',
    props: { text: 'جديد' },
    fields: [{ key: 'text', ar: 'النص', en: 'Text', type: 'text' }],
    render: function (node) {
      const span = h('span', 'eb-badge-el');
      span.appendChild(txt(node.props.text || ''));
      return span;
    }
  },
  {
    type: 'code', ar: 'كود', en: 'Code', cat: 'text', icon: '{ }', container: false, tag: 'pre',
    props: { text: 'npm install ebni' },
    fields: [{ key: 'text', ar: 'الكود', en: 'Code', type: 'textarea' }],
    render: function (node) {
      const pre = h('pre', 'eb-code');
      const code = h('code');
      code.appendChild(txt(node.props.text || ''));
      pre.appendChild(code);
      return pre;
    }
  },
  {
    type: 'button', ar: 'زر', en: 'Button', cat: 'text', icon: '⏺', container: false, tag: 'a',
    props: { label: 'ابدأ الآن', href: '#', target: false, variant: 'solid' },
    fields: [
      { key: 'label', ar: 'نص الزر', en: 'Label', type: 'text' },
      { key: 'href', ar: 'الرابط', en: 'Link', type: 'link' },
      { key: 'target', ar: 'فتح في نافذة جديدة', en: 'Open in new tab', type: 'toggle' },
      { key: 'variant', ar: 'الشكل', en: 'Variant', type: 'select', options: ['solid', 'outline', 'ghost'] }
    ],
    render: function (node) {
      const a = h('a', 'eb-btn eb-btn-' + (node.props.variant || 'solid'));
      a.setAttribute('href', node.props.href || '#');
      if (node.props.target) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener');
      }
      a.appendChild(txt(node.props.label || ''));
      return a;
    }
  },
  {
    type: 'link', ar: 'رابط نصي', en: 'Text link', cat: 'text', icon: '↗', container: false, tag: 'a',
    props: { text: 'اقرأ المزيد', href: '#', target: false },
    fields: [
      { key: 'text', ar: 'النص', en: 'Text', type: 'text' },
      { key: 'href', ar: 'الرابط', en: 'Link', type: 'link' },
      { key: 'target', ar: 'فتح في نافذة جديدة', en: 'Open in new tab', type: 'toggle' }
    ],
    render: function (node) {
      const a = h('a', 'eb-link');
      a.setAttribute('href', node.props.href || '#');
      if (node.props.target) a.setAttribute('target', '_blank');
      a.appendChild(txt(node.props.text || ''));
      return a;
    }
  },

  /* ------------------------------ media ------------------------------ */
  {
    type: 'image', ar: 'صورة', en: 'Image', cat: 'media', icon: '▣', container: false, tag: 'img',
    props: { src: '', alt: '', radius: 12, fit: 'cover' },
    fields: [
      { key: 'src', ar: 'المصدر', en: 'Source', type: 'image' },
      { key: 'alt', ar: 'النص البديل', en: 'Alt text', type: 'text' },
      { key: 'fit', ar: 'الملاءمة', en: 'Fit', type: 'select', options: ['cover', 'contain'] }
    ],
    render: function (node, ctx) {
      const src = mediaSrc(node, ctx);
      const img = h('img', 'eb-img');
      if (src) img.setAttribute('src', src);
      else img.setAttribute('data-empty', '1');
      img.setAttribute('alt', node.props.alt || '');
      img.setAttribute('loading', 'lazy');
      img.style.objectFit = node.props.fit || 'cover';
      return img;
    }
  },
  {
    type: 'figure', ar: 'صورة مع تعليق', en: 'Figure', cat: 'media', icon: '▤', container: false, tag: 'figure',
    props: { src: '', alt: '', caption: 'تعليق على الصورة' },
    fields: [
      { key: 'src', ar: 'المصدر', en: 'Source', type: 'image' },
      { key: 'alt', ar: 'النص البديل', en: 'Alt text', type: 'text' },
      { key: 'caption', ar: 'التعليق', en: 'Caption', type: 'text' }
    ],
    render: function (node, ctx) {
      const fig = h('figure', 'eb-figure');
      const img = h('img', 'eb-img');
      const src = mediaSrc(node, ctx);
      if (src) img.setAttribute('src', src);
      img.setAttribute('alt', node.props.alt || '');
      fig.appendChild(img);
      if (node.props.caption) {
        const cap = h('figcaption');
        cap.appendChild(txt(node.props.caption));
        fig.appendChild(cap);
      }
      return fig;
    }
  },
  {
    type: 'avatar', ar: 'صورة شخصية', en: 'Avatar', cat: 'media', icon: '◉', container: false, tag: 'img',
    props: { src: '', alt: '' },
    fields: [
      { key: 'src', ar: 'المصدر', en: 'Source', type: 'image' },
      { key: 'alt', ar: 'النص البديل', en: 'Alt text', type: 'text' }
    ],
    render: function (node, ctx) {
      const img = h('img', 'eb-avatar');
      const src = mediaSrc(node, ctx);
      if (src) img.setAttribute('src', src);
      img.setAttribute('alt', node.props.alt || '');
      return img;
    }
  },
  {
    type: 'video', ar: 'فيديو', en: 'Video', cat: 'media', icon: '▶', container: false, tag: 'video',
    props: { src: '', controls: true, poster: '' },
    fields: [
      { key: 'src', ar: 'المصدر (mp4)', en: 'Source (mp4)', type: 'text' },
      { key: 'poster', ar: 'صورة الغلاف', en: 'Poster', type: 'image' },
      { key: 'controls', ar: 'أدوات التحكم', en: 'Controls', type: 'toggle' }
    ],
    render: function (node, ctx) {
      const video = h('video', 'eb-video');
      if (node.props.src) video.setAttribute('src', node.props.src);
      if (node.props.poster) video.setAttribute('poster', node.props.poster);
      if (node.props.controls !== false) video.setAttribute('controls', 'controls');
      video.setAttribute('playsinline', 'playsinline');
      return video;
    }
  },
  {
    type: 'embed', ar: 'تضمين (يوتيوب/خريطة)', en: 'Embed (YouTube/Map)', cat: 'media', icon: '◫', container: false, tag: 'div',
    props: { src: '', title: '', ratio: '16 / 9' },
    fields: [
      { key: 'src', ar: 'رابط التضمين', en: 'Embed URL', type: 'text' },
      { key: 'title', ar: 'وصف الإطار', en: 'Frame title', type: 'text' },
      { key: 'ratio', ar: 'النسبة', en: 'Ratio', type: 'select', options: ['16 / 9', '4 / 3', '1 / 1', '21 / 9'] }
    ],
    render: function (node) {
      const wrap = h('div', 'eb-embed');
      wrap.style.aspectRatio = node.props.ratio || '16 / 9';
      const frame = h('iframe', 'eb-iframe');
      if (node.props.src) frame.setAttribute('src', node.props.src);
      frame.setAttribute('title', node.props.title || 'embed');
      frame.setAttribute('loading', 'lazy');
      frame.setAttribute('allowfullscreen', 'allowfullscreen');
      wrap.appendChild(frame);
      return wrap;
    }
  },
  {
    type: 'audio', ar: 'صوت', en: 'Audio', cat: 'media', icon: '♪', container: false, tag: 'audio',
    props: { src: '' },
    fields: [{ key: 'src', ar: 'المصدر', en: 'Source', type: 'text' }],
    render: function (node) {
      const audio = h('audio', 'eb-audio');
      if (node.props.src) audio.setAttribute('src', node.props.src);
      audio.setAttribute('controls', 'controls');
      return audio;
    }
  },
  {
    type: 'icon', ar: 'أيقونة', en: 'Icon', cat: 'media', icon: '★', container: false, tag: 'span',
    props: { name: 'star', size: 28 },
    fields: [
      { key: 'name', ar: 'الأيقونة', en: 'Icon', type: 'select', options: Object.keys(ICONS) },
      { key: 'size', ar: 'الحجم', en: 'Size', type: 'number', min: 12, max: 96, unit: 'px' }
    ],
    render: function (node) {
      const wrap = h('span', 'eb-icon');
      wrap.appendChild(iconSvg(node.props.name, node.props.size || 28));
      return wrap;
    }
  },

  /* ------------------------------ interactive ------------------------------ */
  {
    type: 'navbar', ar: 'شريط تنقّل', en: 'Navbar', cat: 'interactive', icon: '☰', container: false, tag: 'nav',
    props: { brand: 'ابني', links: 'الرئيسية | #\nالخدمات | #services\nتواصل | #contact', sticky: true },
    fields: [
      { key: 'brand', ar: 'الاسم', en: 'Brand', type: 'text' },
      { key: 'links', ar: 'الروابط (اسم | رابط)', en: 'Links (label | url)', type: 'textarea' },
      { key: 'sticky', ar: 'ثابت أعلى الصفحة', en: 'Sticky', type: 'toggle' }
    ],
    render: function (node, ctx) {
      const nav = h('nav', 'eb-nav');
      if (node.props.sticky) nav.classList.add('eb-nav-sticky');
      const brand = h('span', 'eb-nav-brand');
      brand.appendChild(txt(node.props.brand || ''));
      nav.appendChild(brand);
      const toggle = h('button', 'eb-nav-toggle');
      toggle.setAttribute('type', 'button');
      toggle.setAttribute('aria-label', ctx.lang === 'en' ? 'Menu' : 'القائمة');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.appendChild(txt('☰'));
      nav.appendChild(toggle);
      const list = h('ul', 'eb-nav-links');
      for (const row of lines(node.props.links)) {
        const parts = row.split('|');
        const li = h('li');
        const a = h('a');
        a.setAttribute('href', (parts[1] || '#').trim());
        a.appendChild(txt((parts[0] || '').trim()));
        li.appendChild(a);
        list.appendChild(li);
      }
      nav.appendChild(list);
      return nav;
    }
  },
  {
    type: 'accordion', ar: 'أكورديون', en: 'Accordion', cat: 'interactive', icon: '⌷', container: false, tag: 'div',
    props: { items: 'ما هو ابني؟ | باني مواقع يعمل في المتصفح.\nهل أحتاج كود؟ | لا، كل شيء بالسحب والإفلات.\nهل يعمل بالعربية؟ | نعم، والعربية أولًا.' },
    fields: [{ key: 'items', ar: 'العناصر (سؤال | جواب)', en: 'Items (question | answer)', type: 'textarea' }],
    render: function (node) {
      const box = h('div', 'eb-accordion');
      box.setAttribute('data-eb-accordion', '1');
      for (const row of lines(node.props.items)) {
        const parts = row.split('|');
        const item = h('div', 'eb-acc-item');
        const btn = h('button', 'eb-acc-head');
        btn.setAttribute('type', 'button');
        btn.setAttribute('aria-expanded', 'false');
        btn.appendChild(txt((parts[0] || '').trim()));
        const body = h('div', 'eb-acc-body');
        body.hidden = true;
        body.appendChild(txt((parts[1] || '').trim()));
        item.appendChild(btn);
        item.appendChild(body);
        box.appendChild(item);
      }
      return box;
    }
  },
  {
    type: 'tabs', ar: 'تبويبات', en: 'Tabs', cat: 'interactive', icon: '▭', container: false, tag: 'div',
    props: { items: 'المميزات | سحب وإفلات كامل\nالقوالب | ابدأ من قالب جاهز\nالتصدير | صفحة واحدة تعمل في أي مكان' },
    fields: [{ key: 'items', ar: 'التبويبات (اسم | محتوى)', en: 'Tabs (label | content)', type: 'textarea' }],
    render: function (node) {
      const box = h('div', 'eb-tabs');
      box.setAttribute('data-eb-tabs', '1');
      const heads = h('div', 'eb-tab-heads');
      heads.setAttribute('role', 'tablist');
      const panels = h('div', 'eb-tab-panels');
      lines(node.props.items).forEach(function (row, i) {
        const parts = row.split('|');
        const btn = h('button', 'eb-tab');
        btn.setAttribute('type', 'button');
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        btn.appendChild(txt((parts[0] || '').trim()));
        heads.appendChild(btn);
        const panel = h('div', 'eb-tab-panel');
        panel.setAttribute('role', 'tabpanel');
        panel.hidden = i !== 0;
        panel.appendChild(txt((parts[1] || '').trim()));
        panels.appendChild(panel);
      });
      box.appendChild(heads);
      box.appendChild(panels);
      return box;
    }
  },
  {
    type: 'modal', ar: 'زر نافذة منبثقة', en: 'Modal trigger', cat: 'interactive', icon: '❐', container: false, tag: 'div',
    props: { label: 'افتح التفاصيل', title: 'تفاصيل', body: 'اكتب هنا ما يظهر داخل النافذة.' },
    fields: [
      { key: 'label', ar: 'نص الزر', en: 'Button label', type: 'text' },
      { key: 'title', ar: 'عنوان النافذة', en: 'Modal title', type: 'text' },
      { key: 'body', ar: 'محتوى النافذة', en: 'Modal body', type: 'textarea' }
    ],
    render: function (node) {
      const wrap = h('div', 'eb-modal-trigger');
      wrap.setAttribute('data-eb-modal', '1');
      const btn = h('button', 'eb-btn eb-btn-solid');
      btn.setAttribute('type', 'button');
      btn.appendChild(txt(node.props.label || ''));
      const dlg = h('div', 'eb-modal-box');
      dlg.setAttribute('role', 'dialog');
      dlg.setAttribute('aria-modal', 'true');
      dlg.hidden = true;
      const head = h('div', 'eb-modal-head');
      const title = h('h3');
      title.appendChild(txt(node.props.title || ''));
      const close = h('button', 'eb-modal-close');
      close.setAttribute('type', 'button');
      close.setAttribute('aria-label', 'close');
      close.appendChild(txt('✕'));
      head.appendChild(title);
      head.appendChild(close);
      const body = h('div', 'eb-modal-body');
      body.appendChild(txt(node.props.body || ''));
      dlg.appendChild(head);
      dlg.appendChild(body);
      wrap.appendChild(btn);
      wrap.appendChild(dlg);
      return wrap;
    }
  },
  {
    type: 'progress', ar: 'شريط تقدّم', en: 'Progress', cat: 'interactive', icon: '▰', container: false, tag: 'div',
    props: { value: 65, label: 'اكتمل 65%' },
    fields: [
      { key: 'value', ar: 'النسبة', en: 'Value', type: 'number', min: 0, max: 100 },
      { key: 'label', ar: 'الوصف', en: 'Label', type: 'text' }
    ],
    render: function (node) {
      const wrap = h('div', 'eb-progress');
      const bar = h('div', 'eb-progress-bar');
      bar.setAttribute('role', 'progressbar');
      bar.setAttribute('aria-valuenow', String(node.props.value || 0));
      bar.setAttribute('aria-valuemin', '0');
      bar.setAttribute('aria-valuemax', '100');
      const fill = h('span', 'eb-progress-fill');
      fill.style.width = (node.props.value || 0) + '%';
      bar.appendChild(fill);
      wrap.appendChild(bar);
      if (node.props.label) {
        const cap = h('small');
        cap.appendChild(txt(node.props.label));
        wrap.appendChild(cap);
      }
      return wrap;
    }
  },
  {
    type: 'alert', ar: 'تنبيه', en: 'Alert', cat: 'interactive', icon: '!', container: false, tag: 'div',
    props: { text: 'هذا تنبيه يلفت النظر إلى معلومة مهمة.', kind: 'info' },
    fields: [
      { key: 'text', ar: 'النص', en: 'Text', type: 'textarea' },
      { key: 'kind', ar: 'النوع', en: 'Kind', type: 'select', options: ['info', 'success', 'warn', 'error'] }
    ],
    render: function (node) {
      const box = h('div', 'eb-alert eb-alert-' + (node.props.kind || 'info'));
      box.setAttribute('role', 'note');
      box.appendChild(txt(node.props.text || ''));
      return box;
    }
  },
  {
    type: 'social', ar: 'روابط تواصل', en: 'Social links', cat: 'interactive', icon: '@', container: false, tag: 'div',
    props: { links: 'واتساب | https://wa.me/201223291624\nلينكدإن | https://linkedin.com\nجيت هب | https://github.com' },
    fields: [{ key: 'links', ar: 'الروابط (اسم | رابط)', en: 'Links (label | url)', type: 'textarea' }],
    render: function (node) {
      const box = h('div', 'eb-social');
      for (const row of lines(node.props.links)) {
        const parts = row.split('|');
        const a = h('a');
        a.setAttribute('href', (parts[1] || '#').trim());
        a.setAttribute('rel', 'noopener');
        a.appendChild(txt((parts[0] || '').trim()));
        box.appendChild(a);
      }
      return box;
    }
  },
  {
    type: 'backtotop', ar: 'زر للأعلى', en: 'Back to top', cat: 'interactive', icon: '↑', container: false, tag: 'button',
    props: { label: 'للأعلى' },
    fields: [{ key: 'label', ar: 'النص', en: 'Label', type: 'text' }],
    render: function (node) {
      const btn = h('button', 'eb-top-btn');
      btn.setAttribute('type', 'button');
      btn.setAttribute('data-eb-top', '1');
      btn.appendChild(txt('↑ ' + (node.props.label || '')));
      return btn;
    }
  },
  {
    type: 'countdown', ar: 'عدّاد تنازلي', en: 'Countdown', cat: 'interactive', icon: '⏳', container: false, tag: 'div',
    props: { date: '', label: 'يبدأ العرض بعد' },
    fields: [
      { key: 'date', ar: 'تاريخ الوصول (YYYY-MM-DD)', en: 'Target date (YYYY-MM-DD)', type: 'text' },
      { key: 'label', ar: 'الوصف', en: 'Label', type: 'text' }
    ],
    render: function (node) {
      const box = h('div', 'eb-countdown');
      box.setAttribute('data-eb-countdown', node.props.date || '');
      if (node.props.label) {
        const cap = h('small');
        cap.appendChild(txt(node.props.label));
        box.appendChild(cap);
      }
      const out = h('div', 'eb-countdown-out');
      out.appendChild(txt('00 : 00 : 00'));
      box.appendChild(out);
      return box;
    }
  },
  {
    type: 'searchbox', ar: 'مربع بحث', en: 'Search box', cat: 'interactive', icon: '⌕', container: false, tag: 'form',
    props: { placeholder: 'ابحث…', action: '#' },
    fields: [
      { key: 'placeholder', ar: 'النص التوضيحي', en: 'Placeholder', type: 'text' },
      { key: 'action', ar: 'الرابط', en: 'Action', type: 'link' }
    ],
    render: function (node) {
      const form = h('form', 'eb-search');
      form.setAttribute('action', node.props.action || '#');
      form.setAttribute('role', 'search');
      const input = h('input');
      input.setAttribute('type', 'search');
      input.setAttribute('name', 'q');
      input.setAttribute('placeholder', node.props.placeholder || '');
      input.setAttribute('aria-label', node.props.placeholder || 'search');
      const btn = h('button', 'eb-btn eb-btn-solid');
      btn.setAttribute('type', 'submit');
      btn.appendChild(txt('⌕'));
      form.appendChild(input);
      form.appendChild(btn);
      return form;
    }
  },
  {
    type: 'whatsapp', ar: 'زر واتساب', en: 'WhatsApp button', cat: 'interactive', icon: '✆', container: false, tag: 'a',
    props: { phone: '201223291624', label: 'تواصل واتساب', message: '' },
    fields: [
      { key: 'phone', ar: 'رقم الهاتف', en: 'Phone', type: 'text' },
      { key: 'label', ar: 'النص', en: 'Label', type: 'text' },
      { key: 'message', ar: 'رسالة جاهزة', en: 'Prefilled message', type: 'text' }
    ],
    render: function (node) {
      const phone = String(node.props.phone || '').replace(/[^0-9]/g, '');
      const a = h('a', 'eb-btn eb-btn-whatsapp');
      a.setAttribute('href', 'https://wa.me/' + phone + (node.props.message ? '?text=' + encodeURIComponent(node.props.message) : ''));
      a.setAttribute('rel', 'noopener');
      a.setAttribute('target', '_blank');
      a.appendChild(txt(node.props.label || 'WhatsApp'));
      return a;
    }
  },

  /* ------------------------------ forms ------------------------------ */
  {
    type: 'form', ar: 'نموذج', en: 'Form', cat: 'form', icon: '⌸', container: true, tag: 'form',
    props: { action: '', method: 'post' },
    fields: [
      { key: 'action', ar: 'رابط الإرسال', en: 'Action URL', type: 'link' },
      { key: 'method', ar: 'الطريقة', en: 'Method', type: 'select', options: ['post', 'get'] }
    ],
    render: function (node, ctx) {
      const form = h('form', 'eb-form eb-box');
      form.setAttribute('method', node.props.method || 'post');
      if (node.props.action) form.setAttribute('action', node.props.action);
      for (const child of node.children || []) form.appendChild(ctx.build(child));
      if (!node.children || !node.children.length) {
        const ph = h('div', 'eb-placeholder');
        ph.appendChild(txt(ctx.lang === 'en' ? 'Drop fields here' : 'أفلت حقول النموذج هنا'));
        form.appendChild(ph);
      }
      return form;
    }
  },
  {
    type: 'input', ar: 'حقل إدخال', en: 'Input', cat: 'form', icon: '▭', container: false, tag: 'label',
    props: { label: 'الاسم', name: 'name', placeholder: 'اكتب اسمك', type: 'text', required: false },
    fields: [
      { key: 'label', ar: 'العنوان', en: 'Label', type: 'text' },
      { key: 'name', ar: 'اسم الحقل', en: 'Field name', type: 'text' },
      { key: 'placeholder', ar: 'نص توضيحي', en: 'Placeholder', type: 'text' },
      { key: 'type', ar: 'النوع', en: 'Type', type: 'select', options: ['text', 'email', 'tel', 'number', 'url', 'date'] },
      { key: 'required', ar: 'مطلوب', en: 'Required', type: 'toggle' }
    ],
    render: function (node) {
      const wrap = h('label', 'eb-field');
      const cap = h('span', 'eb-label');
      cap.appendChild(txt(node.props.label || ''));
      const input = h('input', 'eb-input');
      input.setAttribute('type', node.props.type || 'text');
      input.setAttribute('name', node.props.name || 'field');
      input.setAttribute('placeholder', node.props.placeholder || '');
      if (node.props.required) input.setAttribute('required', 'required');
      wrap.appendChild(cap);
      wrap.appendChild(input);
      return wrap;
    }
  },
  {
    type: 'textarea', ar: 'منطقة نص', en: 'Textarea', cat: 'form', icon: '▤', container: false, tag: 'label',
    props: { label: 'رسالتك', name: 'message', placeholder: 'اكتب رسالتك…', rows: 4, required: false },
    fields: [
      { key: 'label', ar: 'العنوان', en: 'Label', type: 'text' },
      { key: 'name', ar: 'اسم الحقل', en: 'Field name', type: 'text' },
      { key: 'placeholder', ar: 'نص توضيحي', en: 'Placeholder', type: 'text' },
      { key: 'rows', ar: 'عدد الأسطر', en: 'Rows', type: 'number', min: 2, max: 12 },
      { key: 'required', ar: 'مطلوب', en: 'Required', type: 'toggle' }
    ],
    render: function (node) {
      const wrap = h('label', 'eb-field');
      const cap = h('span', 'eb-label');
      cap.appendChild(txt(node.props.label || ''));
      const area = h('textarea', 'eb-input');
      area.setAttribute('name', node.props.name || 'message');
      area.setAttribute('rows', String(node.props.rows || 4));
      area.setAttribute('placeholder', node.props.placeholder || '');
      if (node.props.required) area.setAttribute('required', 'required');
      wrap.appendChild(cap);
      wrap.appendChild(area);
      return wrap;
    }
  },
  {
    type: 'select', ar: 'قائمة اختيار', en: 'Select', cat: 'form', icon: '▾', container: false, tag: 'label',
    props: { label: 'الخدمة', name: 'service', options: 'تصميم صفحة\nمتجر\nهوية بصرية' },
    fields: [
      { key: 'label', ar: 'العنوان', en: 'Label', type: 'text' },
      { key: 'name', ar: 'اسم الحقل', en: 'Field name', type: 'text' },
      { key: 'options', ar: 'الخيارات (كل سطر)', en: 'Options (one per line)', type: 'textarea' }
    ],
    render: function (node) {
      const wrap = h('label', 'eb-field');
      const cap = h('span', 'eb-label');
      cap.appendChild(txt(node.props.label || ''));
      const sel = h('select', 'eb-input');
      sel.setAttribute('name', node.props.name || 'select');
      for (const opt of lines(node.props.options)) {
        const o = h('option');
        o.appendChild(txt(opt));
        sel.appendChild(o);
      }
      wrap.appendChild(cap);
      wrap.appendChild(sel);
      return wrap;
    }
  },
  {
    type: 'checkbox', ar: 'مربع اختيار', en: 'Checkbox', cat: 'form', icon: '☑', container: false, tag: 'label',
    props: { label: 'أوافق على الشروط', name: 'agree', checked: false },
    fields: [
      { key: 'label', ar: 'النص', en: 'Label', type: 'text' },
      { key: 'name', ar: 'اسم الحقل', en: 'Field name', type: 'text' },
      { key: 'checked', ar: 'محدد افتراضيًا', en: 'Checked', type: 'toggle' }
    ],
    render: function (node) {
      const wrap = h('label', 'eb-check');
      const input = h('input');
      input.setAttribute('type', 'checkbox');
      input.setAttribute('name', node.props.name || 'agree');
      if (node.props.checked) input.setAttribute('checked', 'checked');
      const span = h('span');
      span.appendChild(txt(node.props.label || ''));
      wrap.appendChild(input);
      wrap.appendChild(span);
      return wrap;
    }
  },
  {
    type: 'radiogroup', ar: 'مجموعة اختيار', en: 'Radio group', cat: 'form', icon: '◉', container: false, tag: 'div',
    props: { label: 'الطريقة المناسبة', name: 'contact', options: 'واتساب\nمكالمة\nبريد' },
    fields: [
      { key: 'label', ar: 'العنوان', en: 'Label', type: 'text' },
      { key: 'name', ar: 'اسم الحقل', en: 'Field name', type: 'text' },
      { key: 'options', ar: 'الخيارات (كل سطر)', en: 'Options (one per line)', type: 'textarea' }
    ],
    render: function (node) {
      const box = h('fieldset', 'eb-radio-group');
      const legend = h('legend');
      legend.appendChild(txt(node.props.label || ''));
      box.appendChild(legend);
      lines(node.props.options).forEach(function (opt, i) {
        const wrap = h('label', 'eb-check');
        const input = h('input');
        input.setAttribute('type', 'radio');
        input.setAttribute('name', node.props.name || 'radio');
        if (i === 0) input.setAttribute('checked', 'checked');
        const span = h('span');
        span.appendChild(txt(opt));
        wrap.appendChild(input);
        wrap.appendChild(span);
        box.appendChild(wrap);
      });
      return box;
    }
  },
  {
    type: 'submit', ar: 'زر إرسال', en: 'Submit', cat: 'form', icon: '⏎', container: false, tag: 'button',
    props: { label: 'إرسال' },
    fields: [{ key: 'label', ar: 'النص', en: 'Label', type: 'text' }],
    render: function (node) {
      const btn = h('button', 'eb-btn eb-btn-solid');
      btn.setAttribute('type', 'submit');
      btn.appendChild(txt(node.props.label || ''));
      return btn;
    }
  },
  {
    type: 'honeypot', ar: 'حقل ضد السبام', en: 'Spam trap', cat: 'form', icon: '⊘', container: false, tag: 'div',
    props: {},
    render: function () {
      const wrap = h('div', 'eb-honeypot');
      wrap.setAttribute('aria-hidden', 'true');
      const input = h('input');
      input.setAttribute('type', 'text');
      input.setAttribute('name', 'ebni_hp');
      input.setAttribute('tabindex', '-1');
      input.setAttribute('autocomplete', 'off');
      wrap.appendChild(input);
      return wrap;
    }
  }
];

export const ELEMENT_MAP = {};
for (const el of ELEMENTS) ELEMENT_MAP[el.type] = el;

export function elementDef(type) {
  return ELEMENT_MAP[type] || null;
}

export function elementLabel(type, lang) {
  const def = ELEMENT_MAP[type];
  if (!def) return type;
  return lang === 'en' ? def.en : def.ar;
}

export function isContainer(type) {
  const def = ELEMENT_MAP[type];
  return !!(def && def.container);
}

export function defaultProps(type) {
  const def = ELEMENT_MAP[type];
  return def && def.props ? JSON.parse(JSON.stringify(def.props)) : {};
}
