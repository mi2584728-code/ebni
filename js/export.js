// Export: turn a page into one self-contained HTML document that runs anywhere.

import { state, page, pageById, findAsset } from './store.js';
import { buildCtx, nodeHtml, nodeCss, PAGE_CSS, themeCss, fontsUsed, RUNTIME_JS, indentHtml } from './render.js';
import { FONTS } from './styles.js';

function esc(value) {
  return String(value === undefined || value === null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildHead(project, p, opts) {
  const meta = project.meta || {};
  const fonts = fontsUsed(project, p.nodes);
  const title = meta.title || (p.name + ' · ' + project.name);
  const lines = [];
  lines.push('<meta charset="utf-8">');
  lines.push('<meta name="viewport" content="width=device-width, initial-scale=1">');
  lines.push('<title>' + esc(title) + '</title>');
  if (meta.description) lines.push('<meta name="description" content="' + esc(meta.description) + '">');
  if (meta.robots) lines.push('<meta name="robots" content="' + esc(meta.robots) + '">');
  if (meta.canonical) lines.push('<link rel="canonical" href="' + esc(meta.canonical) + '">');
  lines.push('<meta property="og:title" content="' + esc(title) + '">');
  if (meta.description) lines.push('<meta property="og:description" content="' + esc(meta.description) + '">');
  lines.push('<meta property="og:type" content="website">');
  if (meta.ogImage) lines.push('<meta property="og:image" content="' + esc(meta.ogImage) + '">');
  lines.push('<meta name="twitter:card" content="summary_large_image">');
  if (meta.favicon) lines.push('<link rel="icon" href="' + esc(meta.favicon) + '">');
  if (opts.fonts !== false && fonts.length) {
    lines.push('<link rel="preconnect" href="https://fonts.googleapis.com">');
    lines.push('<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>');
    lines.push('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?' + fonts.map(function (f) { return 'family=' + f; }).join('&') + '&display=swap">');
  }
  return lines.join('\n');
}

export function buildDocument(project, p, opts) {
  const options = Object.assign({ pretty: true, runtime: true, fonts: true, comments: true }, opts || {});
  const ctx = buildCtx({ mode: 'export' });
  const bodyParts = [];
  for (const node of p.nodes) bodyParts.push(nodeHtml(node, ctx));
  const body = bodyParts.join('\n');
  const css = nodeCss(p.nodes, { mode: 'export' });
  const font = FONTS[project.theme.font] || FONTS.cairo;

  const doc = [];
  doc.push('<!doctype html>');
  doc.push('<html lang="' + esc(project.lang || 'ar') + '" dir="' + esc(project.dir || 'rtl') + '">');
  doc.push('<head>');
  doc.push(buildHead(project, p, options));
  if (options.comments) doc.push('<!-- Built with Ebni (ابني) — one page, no dependencies -->');
  doc.push('<style>');
  doc.push(themeCss(project, ':root'));
  doc.push('*,*::before,*::after{box-sizing:border-box}');
  doc.push('html,body{margin:0;padding:0}');
  doc.push('body{background:' + (project.theme.background || '#fff') + ';color:' + (project.theme.text || '#111827') + ';font-family:' + font.stack + ';line-height:1.6;-webkit-font-smoothing:antialiased}');
  doc.push('img{max-width:100%;height:auto}');
  doc.push(PAGE_CSS);
  doc.push(css);
  doc.push('</style>');
  doc.push('</head>');
  doc.push('<body>');
  doc.push(body || '<!-- empty page -->');
  if (options.runtime) {
    doc.push('<script>');
    doc.push(RUNTIME_JS);
    doc.push('</script>');
  }
  doc.push('</body>');
  doc.push('</html>');
  const html = doc.join('\n');
  if (!options.pretty) return html;
  const headEnd = html.indexOf('<body>');
  const bodyStart = headEnd + '<body>'.length;
  const bodyEnd = html.lastIndexOf('</body>');
  const before = html.slice(0, bodyStart);
  const middle = html.slice(bodyStart, bodyEnd);
  const after = html.slice(bodyEnd);
  return before + '\n' + indentHtml(middle, 1) + '\n' + after;
}

export function pageFileName(project, p) {
  const slug = (p.slug || p.name || 'page').replace(/[^a-zA-Z0-9\-_\u0600-\u06FF]/g, '-').replace(/-+/g, '-');
  return (slug || 'page') + '.html';
}

export function downloadFile(name, content, mime) {
  const blob = new Blob([content], { type: mime || 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  return url;
}

export function previewUrl(p) {
  const html = buildDocument(state.project, p || page(), { pretty: false });
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  return URL.createObjectURL(blob);
}

export function exportPage(p, opts) {
  const html = buildDocument(state.project, p || page(), opts);
  downloadFile(pageFileName(state.project, p || page()), html, 'text/html;charset=utf-8');
  return html;
}

export function exportAllPages(opts) {
  const files = [];
  state.project.pages.forEach(function (p, i) {
    const html = buildDocument(state.project, p, opts);
    files.push({ name: pageFileName(state.project, p), html: html });
  });
  files.forEach(function (f, i) {
    setTimeout(function () { downloadFile(f.name, f.html); }, i * 250);
  });
  return files;
}

export function pageHtmlString(p) {
  return buildDocument(state.project, p || page(), { pretty: true });
}

export function assetsReport() {
  const used = [];
  const ctx = buildCtx({ mode: 'export' });
  for (const p of state.project.pages) {
    for (const node of p.nodes) collect(node);
  }
  function collect(node) {
    if (node.props && node.props.src && String(node.props.src).indexOf('asset:') === 0) {
      const asset = findAsset(String(node.props.src).slice(6));
      if (asset) used.push(asset);
    }
    for (const child of node.children || []) collect(child);
  }
  return used;
}
