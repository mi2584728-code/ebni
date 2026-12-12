import io, os
os.chdir('/home/sandbox/ebni')

# --- store.js: refuse to insert into a non-container -------------------------
p = 'js/store.js'
s = io.open(p, encoding='utf-8').read()
s = s.replace("""  const parent = findNode(parentId);
  if (!parent) return null;
  if (!parent.children) parent.children = [];""",
"""  const parent = findNode(parentId);
  if (!parent) return null;
  if (!CONTAINER_TYPES.has(parent.type)) return null;
  if (!parent.children) parent.children = [];""")
s = s.replace("""export const BPS = ['desktop', 'tablet', 'phone'];""",
"""export const BPS = ['desktop', 'tablet', 'phone'];
export const CONTAINER_TYPES = new Set(['section', 'container', 'row', 'column', 'grid', 'stack', 'card', 'hero', 'header', 'footer', 'aside', 'form']);""")
s = s.replace("""export function moveNode(id, parentId, index) {
  const hit = findParent(id);
  if (!hit) return false;
  const node = hit.list[hit.index];
  if (parentId && isDescendant(node, parentId)) return false;""",
"""export function moveNode(id, parentId, index) {
  const hit = findParent(id);
  if (!hit) return false;
  const node = hit.list[hit.index];
  if (parentId && isDescendant(node, parentId)) return false;
  if (parentId) {
    const target = findNode(parentId);
    if (!target || !CONTAINER_TYPES.has(target.type)) return false;
  }""")
io.open(p, 'w', encoding='utf-8').write(s)

# --- app.js: asset data URL for background style, extra test surface ---------
p = 'js/app.js'
s = io.open(p, encoding='utf-8').read()
s = s.replace("""      setStyle(state.selection, detail.key, 'asset:' + asset.id, state.bp);""",
"""      setStyle(state.selection, detail.key, asset.data, state.bp);""")
s = s.replace("""  save: function () { return saveProject(); },""",
"""  save: function () { return saveProject(); },
  projectJSON: function () { return projectJSON(); },
  stats: function () { return stats(); },
  themeCss: function () { return (document.getElementById('canvas-theme-css') || {}).textContent || ''; },
  isContainer: isContainer,""")
io.open(p, 'w', encoding='utf-8').write(s)

# --- panel.js: restore buttons get a data-action ----------------------------
p = 'js/panel.js'
s = io.open(p, encoding='utf-8').read()
s = s.replace("""    const btn = h('button', 'mini-btn');
    btn.textContent = pick('استعادة', 'Restore');""",
"""    const btn = h('button', 'mini-btn');
    btn.setAttribute('data-action', 'restore-snapshot');
    btn.textContent = pick('استعادة', 'Restore');""")
io.open(p, 'w', encoding='utf-8').write(s)
print('patched app')
