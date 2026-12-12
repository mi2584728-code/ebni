#!/usr/bin/env python3
"""Builds features.json: the full development-idea list with a test spec per item.
Each spec is executed by tools/verify.mjs against the deployed site."""

import json

GROUPS = []


def group(gid, ar, en):
    g = {"id": gid, "ar": ar, "en": en, "items": []}
    GROUPS.append(g)
    return g


# --- test spec helpers -------------------------------------------------------
def E(type_, sel):
    """Insert an element from the palette and assert the rendered tag/class."""
    return {"k": "palette", "type": type_, "sel": sel}


def B(block_id):
    return {"k": "block", "id": block_id}


def S(key, val, exp):
    """Drive a style control and assert the CSS written for canvas and export."""
    return {"k": "style", "key": key, "val": val, "exp": exp}


def P(type_, key, val, sel, text):
    """Insert an element, set one content field, assert props and rendered text."""
    return {"k": "prop", "type": type_, "key": key, "val": val, "sel": sel, "text": text}


def C(cmd, exp):
    return {"k": "cmd", "id": cmd, "exp": exp}


def K(combo, exp):
    return {"k": "key", "combo": combo, "exp": exp}


def X(name):
    return {"k": "custom", "name": name}


def CK(check_id, setup):
    return {"k": "check", "id": check_id, "setup": setup}


# --- G01 workspace & projects ------------------------------------------------
g = group("G01", "مساحة العمل والمشاريع", "Workspace and projects")
g["items"] += [
    ("مشروع جديد من نافذة منبثقة", "New project from a dialog", C("new-project", "modal")),
    ("فتح مشروع محفوظ", "Open a saved project", C("open-project", "modal")),
    ("حفظ المشروع في متصفحك", "Save the project in the browser", C("save", "saved")),
    ("حفظ تلقائي بعد كل تعديل", "Autosave after every edit", X("autosave")),
    ("تنزيل ملف المشروع بصيغة JSON", "Download the project as JSON", C("export-json", "download")),
    ("استيراد ملف مشروع", "Import a project file", C("import-json", "fileinput")),
    ("تغيير اسم المشروع", "Rename the project", {"k": "field", "sel": "[data-key=project-name]", "val": "مشروع اختبار", "assert": "project.name"}),
    ("إحصاءات المشروع (صفحات، عناصر، صور، كلمات، حجم)", "Project stats (pages, elements, images, words, size)", X("stats")),
    ("لقطة كاملة من المشروع", "Take a full project snapshot", C("snapshot", "snapshot")),
    ("استعادة لقطة سابقة", "Restore an earlier snapshot", X("restore-snapshot")),
    ("إضافة صفحة جديدة", "Add a new page", C("add-page", "page+")),
    ("التبديل بين الصفحات", "Switch between pages", X("switch-page")),
    ("تسمية الصفحة ورابطها", "Rename a page and its slug", C("rename-page", "page-renamed")),
    ("حذف صفحة مع حماية الأخيرة", "Delete a page, guarding the last one", C("delete-page", "page-")),
    ("لغة المشروع عربي أو إنجليزي", "Project language: Arabic or English", X("page-lang")),
    ("قائمة المشاريع المحفوظة", "List of saved projects", X("projects-list")),
]

# --- G02 layout elements ----------------------------------------------------
g = group("G02", "عناصر التخطيط", "Layout elements")
g["items"] += [
    ("قسم (section)", "Section", E("section", ".eb-section")),
    ("حاوية (container)", "Container", E("container", ".eb-container")),
    ("صف أعمدة (row)", "Row", E("row", ".eb-row")),
    ("عمود (column)", "Column", E("column", ".eb-col")),
    ("شبكة (grid)", "Grid", E("grid", ".eb-grid")),
    ("عمود مرن (stack)", "Stack", E("stack", ".eb-stack")),
    ("كارت", "Card", E("card", ".eb-card")),
    ("واجهة رئيسية (hero)", "Hero", E("hero", ".eb-hero")),
    ("رأس صفحة (header)", "Header", E("header", ".eb-header")),
    ("تذييل (footer)", "Footer", E("footer", ".eb-footer")),
    ("شريط جانبي (aside)", "Sidebar", E("aside", ".eb-aside")),
    ("مسافة قابلة للضبط", "Adjustable spacer", E("spacer", ".eb-spacer")),
    ("فاصل أفقي", "Horizontal divider", E("divider", ".eb-divider")),
    ("نص الحاوية الفارغة يوجّه المستخدم", "Empty container shows a drop hint", X("container-hint")),
    ("ضبط عدد أعمدة الشبكة", "Set the grid column count", P("grid", "cols", 2, ".eb-grid", "")),
    ("ضبط ارتفاع المسافة", "Set the spacer height", P("spacer", "height", 88, ".eb-spacer", "")),
    ("سحب عنصر داخل قسم", "Drop an element inside a section", X("drop-inside-section")),
    ("سحب عنصر داخل عمود", "Drop an element inside a column", X("drop-inside-column")),
    ("سحب عنصر داخل كارت", "Drop an element inside a card", X("drop-inside-card")),
    ("سحب عنصر داخل شبكة", "Drop an element inside a grid", X("drop-inside-grid")),
]

# --- G03 text and media elements --------------------------------------------
g = group("G03", "عناصر النصوص والوسائط", "Text and media elements")
g["items"] += [
    ("عنوان (h1..h6)", "Heading (h1..h6)", E("heading", ".eb-heading")),
    ("فقرة نصية", "Paragraph", E("paragraph", ".eb-text")),
    ("نص منسّق بوسوم مبسطة", "Rich text with simple markup", E("richtext", ".eb-richtext")),
    ("شارة صغيرة", "Small badge", E("badge", ".eb-badge-el")),
    ("بلوك كود", "Code block", E("code", ".eb-code")),
    ("زر برابط", "Button with a link", E("button", ".eb-btn")),
    ("رابط نصي", "Text link", E("link", ".eb-link")),
    ("صورة", "Image", E("image", ".eb-img")),
    ("صورة مع تعليق", "Figure with a caption", E("figure", ".eb-figure")),
    ("صورة شخصية دائرية", "Round avatar", E("avatar", ".eb-avatar")),
    ("فيديو mp4", "mp4 video", E("video", ".eb-video")),
    ("تضمين خارجي (يوتيوب/خريطة)", "External embed (YouTube/map)", E("embed", ".eb-embed")),
    ("مشغّل صوت", "Audio player", E("audio", ".eb-audio")),
    ("أيقونة من مجموعة جاهزة", "Icon from a built-in set", E("icon", ".eb-icon")),
    ("قائمة نقطية أو مرقّمة", "Bulleted or numbered list", E("list", ".eb-list")),
    ("جدول بيانات", "Data table", E("table", ".eb-table")),
]

# --- G04 interactive elements ------------------------------------------------
g = group("G04", "العناصر التفاعلية", "Interactive elements")
g["items"] += [
    ("شريط تنقّل", "Navigation bar", E("navbar", ".eb-nav")),
    ("أكورديون أسئلة", "Accordion", E("accordion", ".eb-accordion")),
    ("تبويبات", "Tabs", E("tabs", ".eb-tabs")),
    ("زر يفتح نافذة منبثقة", "Button that opens a modal", E("modal", ".eb-modal-trigger")),
    ("شريط تقدّم", "Progress bar", E("progress", ".eb-progress")),
    ("تنبيه ملوّن", "Coloured alert", E("alert", ".eb-alert")),
    ("روابط تواصل اجتماعي", "Social links", E("social", ".eb-social")),
    ("زر العودة للأعلى", "Back-to-top button", E("backtotop", ".eb-top-btn")),
    ("عدّاد تنازلي لموعد", "Countdown to a date", E("countdown", ".eb-countdown")),
    ("مربع بحث", "Search box", E("searchbox", ".eb-search")),
    ("زر واتساب برسالة جاهزة", "WhatsApp button with a prefilled message", E("whatsapp", ".eb-btn-whatsapp")),
]

# --- G05 canvas and drag and drop ------------------------------------------
g = group("G05", "اللوحة والسحب والإفلات", "Canvas and drag and drop")
g["items"] += [
    ("سحب عنصر من المكتبة وإفلاته", "Drag an element from the library and drop it", X("dnd-palette")),
    ("خط الإفلات يوضح مكان الإدراج", "Drop line shows the insertion point", X("dnd-line")),
    ("الإفلات في صفحة فارغة", "Drop into an empty page", X("dnd-root")),
    ("إعادة ترتيب العناصر بالسحب", "Reorder elements by dragging", X("dnd-reorder")),
    ("تكبير وتصغير اللوحة", "Zoom the canvas in and out", C("zoom-in", "zoom+")),
    ("ملاءمة اللوحة للشاشة", "Fit the canvas to the screen", C("zoom-fit", "zoom-fit")),
    ("إعادة التكبير إلى 100%", "Reset zoom to 100%", C("zoom-reset", "zoom-reset")),
    ("شبكة خلفية للتصميم", "Background design grid", C("toggle-grid", "grid")),
    ("إطار حول كل العناصر", "Outline every element", C("toggle-outline", "outline")),
    ("تأكيد المحاذاة للشبكة", "Snap to grid toggle", C("toggle-snap", "snap")),
    ("عرض مقاس الصفحة الحالي", "Show the current page size", X("stage-size")),
    ("عرض عدد عناصر الصفحة", "Show the element count", X("status-count")),
    ("شريط الحالة يعرض العنصر المحدد", "Status bar shows the selected element", X("status-selection")),
    ("النقر على مساحة فارغة يلغي التحديد", "Clicking empty space deselects", X("deselect-empty")),
    ("تحديد عدة عناصر بالضغط على Shift", "Shift-click multi-select", X("multi-select")),
    ("الانتقال إلى العنصر المحدد", "Scroll to the selected element", X("scroll-to-node")),
    ("مقبض سحب لكل عنصر", "Every element is draggable", X("node-draggable")),
    ("التنقّل بين نقاط التوقف يغيّر عرض اللوحة", "Switching breakpoints changes canvas width", X("bp-width")),
    ("التمرير الأفقي للوحة الأوسع من الشاشة", "Horizontal scroll for a wide canvas", X("canvas-scroll")),
    ("تلميح الصفحة الفارغة", "Empty page hint", X("empty-hint")),
]

# --- G06 selection and transform -------------------------------------------
g = group("G06", "التحديد والتحويل", "Selection and transform")
g["items"] += [
    ("النقر يحدد العنصر", "Click selects an element", X("click-select")),
    ("إطار تحديد واضح", "Clear selection outline", X("selection-outline")),
    ("شارة باسم نوع العنصر المحدد", "Badge with the selected element type", X("selection-badge")),
    ("ثمانية مقابض لتغيير الحجم", "Eight resize handles", X("resize-handles")),
    ("تغيير العرض بالسحب", "Change width by dragging", X("resize-width")),
    ("تغيير الارتفاع بالسحب", "Change height by dragging", X("resize-height")),
    ("قراءة المقاس أثناء السحب", "Live size readout while dragging", X("resize-readout")),
    ("تحريك العنصر بالأسهم", "Nudge the element with arrow keys", K("arrowdown", "nudge")),
    ("تحريك أسرع بـ Shift", "Faster nudge with Shift", K("shift+arrowdown", "nudge10")),
    ("حذف العنصر المحدد", "Delete the selected element", K("delete", "delete")),
    ("تكرار العنصر", "Duplicate the element", C("duplicate", "duplicate")),
    ("نسخ العنصر ولصقه", "Copy and paste an element", X("copy-paste")),
    ("قفل العنصر يمنع تعديله", "Locking an element blocks edits", X("lock-guard")),
    ("إخفاء العنصر مع بقائه في الشجرة", "Hide an element but keep it in the tree", C("toggle-hidden", "hidden")),
    ("تحديد الكل", "Select all", C("select-all", "select-all")),
    ("إلغاء التحديد بمفتاح Escape", "Deselect with Escape", K("escape", "deselect")),
]

# --- G07 structure and nesting ---------------------------------------------
g = group("G07", "البنية والتداخل", "Structure and nesting")
g["items"] += [
    ("إدخال عنصر داخل العنصر الذي قبله", "Nest an element into its previous sibling", C("indent", "indent")),
    ("إخراج عنصر من الأب", "Lift an element out of its parent", C("outdent", "outdent")),
    ("تحريك لأعلى", "Move up", C("move-up", "move-up")),
    ("تحريك لأسفل", "Move down", C("move-down", "move-down")),
    ("إرسال إلى البداية", "Move to the start", C("move-first", "move-first")),
    ("إرسال إلى النهاية", "Move to the end", C("move-last", "move-last")),
    ("منع نقل العنصر داخل نفسه", "Prevent moving an element into itself", X("no-self-nest")),
    ("العناصر النصية لا تقبل أبناء", "Text elements reject children", X("leaf-no-children")),
    ("الحاويات تُكتشف تلقائيًا", "Containers are detected automatically", X("container-detect")),
    ("شجرة متعددة المستويات", "Multi-level tree", X("deep-tree")),
    ("الحفاظ على ترتيب الأبناء بعد السحب", "Child order survives a drag", X("order-after-drag")),
    ("إدراج عنصر بعد العنصر المحدد", "Insert right after the selected element", X("insert-after")),
]

# --- G08 layers panel -------------------------------------------------------
g = group("G08", "لوحة الطبقات", "Layers panel")
g["items"] += [
    ("شجرة الطبقات تعرض كل العناصر", "Layers tree lists every element", X("layers-list")),
    ("الاختيار من الطبقات يحدد على اللوحة", "Selecting in layers selects on canvas", X("layers-select")),
    ("طي وفتح أبناء الطبقة", "Collapse and expand layer children", X("layers-collapse")),
    ("أيقونة لكل نوع عنصر", "Icon per element type", X("layers-icon")),
    ("إخفاء من الطبقات", "Hide from the layers panel", X("layers-hide")),
    ("قفل من الطبقات", "Lock from the layers panel", X("layers-lock")),
    ("حذف من الطبقات", "Delete from the layers panel", X("layers-delete")),
    ("إعادة الترتيب بالسحب في الطبقات", "Reorder by dragging in layers", X("layers-drag")),
    ("تمييز الطبقة المحددة", "Highlight the selected layer", X("layers-highlight")),
    ("العناصر المخفية تظهر مشطوبة", "Hidden elements are struck through", X("layers-strikethrough")),
    ("العناصر المقفلة بلون تحذيري", "Locked elements show a warning colour", X("layers-locked-color")),
    ("تسمية الطبقة من لوحة الخصائص", "Name a layer from the properties panel", X("layer-name")),
]

# --- G09 inline text editing ----------------------------------------------
g = group("G09", "التحرير المباشر للنص", "Inline text editing")
g["items"] += [
    ("النقر المزدوج يبدأ التحرير", "Double-click starts editing", X("edit-start")),
    ("Enter يحفظ النص", "Enter commits the text", X("edit-enter")),
    ("Escape ينهي التحرير", "Escape ends editing", X("edit-escape")),
    ("النص يُحفظ في العنصر", "The text is saved on the element", X("edit-save")),
    ("تحرير عنوان", "Edit a heading", X("edit-heading")),
    ("تحرير فقرة", "Edit a paragraph", X("edit-paragraph")),
    ("تحرير نص زر", "Edit a button label", X("edit-button")),
    ("تحرير رابط نصي", "Edit a link label", X("edit-link")),
    ("تحرير شارة", "Edit a badge", X("edit-badge")),
    ("تحرير نص منسّق مع الحفاظ على الوسوم", "Edit rich text keeping its markup", X("edit-richtext")),
    ("إزالة contenteditable بعد الحفظ", "contenteditable is removed after commit", X("edit-cleanup")),
    ("التحرير يدخل في سجل التراجع", "Editing enters the undo history", X("edit-history")),
]

# --- G10 typography ---------------------------------------------------------
g = group("G10", "الخطوط", "Typography")
g["items"] += [
    ("نوع الخط (خطوط عربية وإنجليزية)", "Font family (Arabic and Latin stacks)", S("fontFamily", "tajawal", 'font-family:"Tajawal"')),
    ("حجم الخط", "Font size", S("fontSize", "31", "font-size:31px")),
    ("سُمك الخط", "Font weight", S("fontWeight", "800", "font-weight:800")),
    ("نمط مائل", "Italic style", S("fontStyle", "italic", "font-style:italic")),
    ("ارتفاع السطر", "Line height", S("lineHeight", "1.9", "line-height:1.9")),
    ("تباعد الحروف", "Letter spacing", S("letterSpacing", "1.5", "letter-spacing:1.5px")),
    ("تباعد الكلمات", "Word spacing", S("wordSpacing", "3", "word-spacing:3px")),
    ("محاذاة النص", "Text alignment", S("textAlign", "center", "text-align:center")),
    ("تحويل حالة الحروف", "Text transform", S("textTransform", "uppercase", "text-transform:uppercase")),
    ("زخرفة النص", "Text decoration", S("textDecoration", "underline", "text-decoration:underline")),
    ("لون النص", "Text colour", S("color", "#b91c1c", "color:#b91c1c")),
    ("ظل النص", "Text shadow", S("textShadow", "0 2px 8px rgba(0,0,0,.35)", "text-shadow:0 2px 8px rgba(0,0,0,.35)")),
    ("إزاحة السطر الأول", "Text indent", S("textIndent", "24", "text-indent:24px")),
    ("التفاف المسافات", "White space handling", S("whiteSpace", "nowrap", "white-space:nowrap")),
    ("فيضان النص بالنقاط", "Text overflow with ellipsis", S("textOverflow", "ellipsis", "text-overflow:ellipsis")),
    ("اتجاه النص لكل عنصر", "Per-element text direction", S("direction", "ltr", "direction:ltr")),
    ("أرقام جدولية", "Tabular numerals", S("fontVariantNumeric", "tabular-nums", "font-variant-numeric:tabular-nums")),
    ("توازن النص", "Balanced text wrapping", S("textWrap", "balance", "text-wrap:balance")),
    ("حدّ عدد الأسطر", "Clamp the number of lines", S("lineClamp", "2", "-webkit-line-clamp:2")),
    ("محاذاة رأسية للنص", "Vertical alignment", S("verticalAlign", "middle", "vertical-align:middle")),
]

# --- G11 colour and background ---------------------------------------------
g = group("G11", "اللون والخلفية", "Colour and background")
g["items"] += [
    ("لون الخلفية", "Background colour", S("backgroundColor", "#fef3c7", "background-color:#fef3c7")),
    ("تدرّج جاهز", "Ready-made gradient", S("backgroundGradient", "ocean", "background-image:linear-gradient(135deg, #0ea5e9, #6366f1)")),
    ("صورة خلفية", "Background image", S("backgroundImage", "https://example.com/a.png", 'background-image:url("https://example.com/a.png")')),
    ("حجم الخلفية", "Background size", S("backgroundSize", "cover", "background-size:cover")),
    ("موضع الخلفية", "Background position", S("backgroundPosition", "top left", "background-position:top left")),
    ("تكرار الخلفية", "Background repeat", S("backgroundRepeat", "no-repeat", "background-repeat:no-repeat")),
    ("دمج الخلفية", "Background blend mode", S("backgroundBlendMode", "multiply", "background-blend-mode:multiply")),
    ("شفافية العنصر", "Element opacity", S("opacity", "0.6", "opacity:0.6")),
    ("دمج العنصر مع ما تحته", "Element blend mode", S("mixBlendMode", "screen", "mix-blend-mode:screen")),
    ("لون التمييز للحقول", "Accent colour for form fields", S("accentColor", "#16a34a", "accent-color:#16a34a")),
    ("لون مؤشر الكتابة", "Caret colour", S("caretColor", "#7c3aed", "caret-color:#7c3aed")),
    ("لوحة ألوان جاهزة من ٣٠ لونًا", "Built-in palette of 30 colours", X("palette-strip")),
    ("إدخال كود اللون يدويًا", "Type a colour code by hand", X("color-hex")),
    ("مسح اللون لإرجاع الافتراضي", "Clear a colour to fall back to the default", X("color-clear")),
]

# --- G12 spacing and sizing -------------------------------------------------
g = group("G12", "المسافات والأحجام", "Spacing and sizing")
g["items"] += [
    ("حشو من كل الجهات", "Padding on all sides", S("padding", "24", "padding:24px")),
    ("حشو أعلى", "Padding top", S("paddingTop", "12", "padding-top:12px")),
    ("حشو يمين", "Padding right", S("paddingRight", "14", "padding-right:14px")),
    ("حشو أسفل", "Padding bottom", S("paddingBottom", "18", "padding-bottom:18px")),
    ("حشو يسار", "Padding left", S("paddingLeft", "16", "padding-left:16px")),
    ("هامش من كل الجهات", "Margin on all sides", S("margin", "10", "margin:10px")),
    ("هامش أعلى", "Margin top", S("marginTop", "22", "margin-top:22px")),
    ("هامش أسفل", "Margin bottom", S("marginBottom", "8", "margin-bottom:8px")),
    ("مسافة بين العناصر", "Gap between children", S("gap", "18", "gap:18px")),
    ("مسافة الصفوف", "Row gap", S("rowGap", "12", "row-gap:12px")),
    ("مسافة الأعمدة", "Column gap", S("columnGap", "20", "column-gap:20px")),
    ("عرض العنصر", "Element width", S("width", "320", "width:320px")),
    ("ارتفاع العنصر", "Element height", S("height", "180", "height:180px")),
    ("أقصى عرض", "Maximum width", S("maxWidth", "640", "max-width:640px")),
    ("أقل ارتفاع", "Minimum height", S("minHeight", "120", "min-height:120px")),
    ("نسبة العرض للارتفاع", "Aspect ratio", S("aspectRatio", "1 / 1", "aspect-ratio:1 / 1")),
    ("حساب الصندوق", "Box sizing", S("boxSizing", "content-box", "box-sizing:content-box")),
    ("ملاءمة الصورة داخل إطارها", "Image fit inside its box", S("objectFit", "contain", "object-fit:contain")),
]
