#!/usr/bin/env python3
"""features_part3.py — groups G25 to G35. Imported by tools/build_features.py."""

from features_part1 import E, B, S, P, C, K, X, CK, group


# --- G25 keyboard shortcuts -------------------------------------------------
g = group("G25", "اختصارات لوحة المفاتيح", "Keyboard shortcuts")
g["items"] += [
    ("Ctrl+Z للتراجع", "Ctrl+Z to undo", K("ctrl+z", "undo")),
    ("Ctrl+Y للإعادة", "Ctrl+Y to redo", K("ctrl+y", "redo")),
    ("Ctrl+S للحفظ", "Ctrl+S to save", K("ctrl+s", "saved")),
    ("Ctrl+D للتكرار", "Ctrl+D to duplicate", K("ctrl+d", "duplicate")),
    ("Delete للحذف", "Delete to remove", K("delete", "delete")),
    ("Ctrl+C للنسخ", "Ctrl+C to copy", K("ctrl+c", "copy")),
    ("Ctrl+V للصق", "Ctrl+V to paste", K("ctrl+v", "paste")),
    ("Ctrl+A لتحديد الكل", "Ctrl+A to select all", K("ctrl+a", "select-all")),
    ("Escape لإلغاء التحديد", "Escape to deselect", K("escape", "deselect")),
    ("Ctrl+P للمعاينة", "Ctrl+P to preview", K("ctrl+p", "preview")),
    ("Ctrl+E للتصدير", "Ctrl+E to export", K("ctrl+e", "export")),
    ("Ctrl+G لشبكة الخلفية", "Ctrl+G for the grid", K("ctrl+g", "grid")),
    ("Ctrl+1/2/3 لنقاط التوقف", "Ctrl+1/2/3 for breakpoints", K("ctrl+2", "bp-tablet")),
    ("Ctrl+0 لملاءمة الشاشة", "Ctrl+0 to fit the screen", K("ctrl+0", "zoom-fit")),
    ("Alt+السهم لتحريك العنصر", "Alt+Arrow to move an element", K("alt+arrowup", "move-up")),
    ("F1 لفتح المساعدة", "F1 for help", K("f1", "help")),
]

# --- G26 editor UX ----------------------------------------------------------
g = group("G26", "تجربة المحرر", "Editor experience")
g["items"] += [
    ("تبويبات المكتبة (عناصر/طبقات/قوالب/وسائط)", "Library tabs (elements/layers/templates/media)", X("left-tabs")),
    ("تبويبات اللوحة (تنسيق/تخطيط/صفحة/فحص)", "Panel tabs (style/layout/page/checks)", X("right-tabs")),
    ("بحث في العناصر", "Search the element library", X("palette-search")),
    ("رسالة عند عدم وجود نتيجة", "Message when the search finds nothing", X("palette-noresult")),
    ("طي لوحة المكتبة", "Collapse the library panel", C("toggle-left", "left")),
    ("طي لوحة الخصائص", "Collapse the properties panel", C("toggle-right", "right")),
    ("قائمة سياق بالزر الأيمن", "Right-click context menu", X("context-menu")),
    ("أوامر من قائمة السياق", "Commands from the context menu", X("context-action")),
    ("رسائل تأكيد قصيرة (Toast)", "Short confirmation toasts", X("toast")),
    ("إغلاق النوافذ بمفتاح Escape", "Close dialogs with Escape", X("modal-escape")),
    ("إغلاق النافذة بالنقر خارجها", "Close a dialog by clicking outside", X("modal-outside")),
    ("وضع محرر فاتح وداكن", "Light and dark editor themes", C("toggle-editor-theme", "theme")),
    ("طي أقسام لوحة الخصائص", "Collapse property sections", X("panel-sections")),
    ("شريط الحالة يوضح التحديد والعدد والنقطة", "Status bar shows selection, count and breakpoint", X("status-bar")),
]

# --- G27 media library ------------------------------------------------------
g = group("G27", "مكتبة الوسائط", "Media library")
g["items"] += [
    ("لوحة وسائط فارغة مع تلميح", "Empty media pane with a hint", X("assets-empty")),
    ("زر رفع صورة", "Upload button", X("assets-upload-btn")),
    ("إضافة صورة برابط من اللوحة", "Add an image by URL from the pane", X("assets-url-btn")),
    ("مصغّرة لكل وسيط", "Thumbnail per asset", X("assets-thumb")),
    ("اسم الوسيط يظهر تحت المصغّرة", "Asset name under the thumbnail", X("assets-name")),
    ("زر استخدام يضع الوسيط في العنصر المحدد", "Use button puts the asset on the selected element", X("asset-use")),
    ("حذف وسيط", "Delete an asset", X("asset-delete")),
    ("الوسيط يُخزّن كمرجع asset داخل المشروع", "Assets are stored as asset references", X("asset-ref")),
    ("الصورة تُضمّن في الملف المصدّر", "The image is embedded in the exported file", X("asset-export-embed")),
    ("عدّاد أحجام الوسائط", "Media size accounting", X("asset-size")),
]

# --- G28 SEO and metadata ---------------------------------------------------
g = group("G28", "بيانات الصفحة وSEO", "SEO and metadata")
g["items"] += [
    ("عنوان الصفحة", "Page title", X("meta-title-field")),
    ("وصف الصفحة", "Meta description", X("meta-desc-field")),
    ("عدّاد أحرف للعنوان والوصف", "Character counter for title and description", X("meta-counter")),
    ("الرابط الأساسي (canonical)", "Canonical URL", X("meta-canonical")),
    ("توجيه الأرشفة (robots)", "Robots directive", X("meta-robots")),
    ("صورة المشاركة الاجتماعية", "Social share image", X("meta-og")),
    ("أيقونة الموقع", "Site favicon", X("meta-favicon")),
    ("عنوان الصفحة يظهر في التصدير", "Title appears in the export", X("export-title")),
    ("الوصف يظهر في التصدير", "Description appears in the export", X("export-description")),
    ("وسوم Open Graph في التصدير", "Open Graph tags in the export", X("export-og")),
]

# --- G29 ready-made blocks --------------------------------------------------
g = group("G29", "بلوكات جاهزة", "Ready-made blocks")
g["items"] += [
    ("هيرو في الوسط", "Centred hero", B("hero-center")),
    ("هيرو مقسوم بصورة", "Split hero with an image", B("hero-split")),
    ("ثلاث مميزات", "Three features", B("features-3")),
    ("ميزتان بالصور", "Two features with images", B("features-2")),
    ("دعوة للتواصل", "Call to action", B("cta")),
    ("بطاقات أسعار", "Pricing cards", B("pricing")),
    ("آراء عملاء", "Testimonials", B("testimonial")),
    ("صف أرقام", "Stats row", B("stats")),
    ("فريق العمل", "Team", B("team")),
    ("أسئلة متكررة", "FAQ", B("faq-block")),
    ("نموذج تواصل", "Contact form", B("contact-form")),
    ("معرض صور", "Gallery", B("gallery")),
    ("تذييل كامل", "Full footer", B("footer-block")),
    ("مقدمة مقال", "Article intro", B("article-block")),
]

# --- G30 forms --------------------------------------------------------------
g = group("G30", "النماذج والحقول", "Forms and fields")
g["items"] += [
    ("نموذج", "Form container", E("form", ".eb-form")),
    ("حقل إدخال", "Input field", E("input", ".eb-field")),
    ("منطقة نص", "Textarea", E("textarea", ".eb-field")),
    ("قائمة اختيار", "Select field", E("select", ".eb-field")),
    ("مربع اختيار", "Checkbox", E("checkbox", ".eb-check")),
    ("مجموعة أزرار اختيار", "Radio group", E("radiogroup", ".eb-radio-group")),
    ("زر إرسال", "Submit button", E("submit", ".eb-btn")),
    ("حقل مصيدة السبام", "Spam honeypot field", E("honeypot", ".eb-honeypot")),
    ("أنواع الحقول (بريد/هاتف/تاريخ/رقم)", "Field types (email/phone/date/number)", P("input", "type", "email", ".eb-input", "")),
    ("حقل مطلوب", "Required field", P("input", "required", True, ".eb-input", "")),
    ("رابط إرسال النموذج", "Form action URL", P("form", "action", "https://formspree.io/f/x", ".eb-form", "")),
    ("اسم الحقل يظهر في الإرسال", "Field name is sent with the form", P("input", "name", "fullname", ".eb-input", "")),
    ("نص توضيحي داخل الحقل", "Placeholder text inside a field", P("input", "placeholder", "اكتب هنا", ".eb-input", "")),
]

# --- G31 exported page interactions ----------------------------------------
g = group("G31", "تفاعل الصفحة المصدّرة", "Exported page interactions")
g["items"] += [
    ("الأكورديون يفتح ويغلق", "Accordion opens and closes", X("export-accordion")),
    ("التبويبات تتبدّل", "Tabs switch", X("export-tabs")),
    ("النافذة المنبثقة تفتح وتغلق", "Modal opens and closes", X("export-modal")),
    ("قائمة الموبايل تفتح", "Mobile menu opens", X("export-nav-toggle")),
    ("زر العودة للأعلى", "Back-to-top button", X("export-backtotop")),
    ("العدّاد التنازلي يعمل", "Countdown runs", X("export-countdown")),
    ("شريط التنقّل الثابت", "Sticky navbar", X("export-sticky")),
    ("النموذج يمنع الإرسال الفارغ", "The form blocks an empty submit", X("export-required")),
    ("روابط واتساب تفتح المحادثة", "WhatsApp links open the chat", X("export-whatsapp")),
    ("الصفحة تعمل بدون أي مكتبة خارجية", "The page runs with no external library", X("export-standalone")),
]

# --- G32 code view and advanced --------------------------------------------
g = group("G32", "الكود والخيارات المتقدمة", "Code view and advanced")
g["items"] += [
    ("نافذة كود الصفحة", "Page code dialog", C("show-code", "code")),
    ("تبويب HTML", "HTML tab", X("code-html")),
    ("تبويب CSS", "CSS tab", X("code-css")),
    ("نسخ الكود للحافظة", "Copy the code to the clipboard", X("code-copy")),
    ("تنزيل الملف من النافذة", "Download the file from the dialog", X("code-download")),
    ("خيار الكود المنسّق", "Formatted-code option", X("export-pretty")),
    ("خيار سكربت التفاعل", "Interaction-script option", X("export-no-runtime")),
    ("خيار روابط الخطوط", "Font-links option", X("export-fonts")),
    ("معرّف العنصر ونوعه في لوحة الخصائص", "Element id and type in the properties panel", X("node-id")),
    ("تسمية الطبقة (F2)", "Rename a layer (F2)", X("layer-name")),
]

# --- G33 validation and diagnostics ---------------------------------------
g = group("G33", "الفحص والتشخيص", "Checks and diagnostics")
g["items"] += [
    ("تبويب الفحص يعرض المشاكل", "Checks tab lists issues", C("run-checks", "checks-tab")),
    ("ملخص عدد المشاكل", "Issue count summary", X("checks-summary")),
    ("فحص الروابط بدون وجهة", "Links without a destination", CK("link-invalid", "bad-link")),
    ("فحص عنوان الصفحة", "Page title check", CK("meta-title", "no-meta")),
    ("فحص وصف الصفحة", "Meta description check", CK("meta-desc", "no-meta")),
    ("فحص الصفحة الفارغة", "Empty page check", CK("empty-page", "empty-page")),
    ("فحص النماذج بدون زر إرسال", "Form without a submit button", CK("form-submit", "form-no-submit")),
    ("فحص العناصر المخفية", "Hidden elements check", CK("hidden-nodes", "hidden-node")),
    ("فحص حجم المشروع", "Project weight check", X("checks-weight")),
    ("إعادة تشغيل الفحص", "Re-run the checks", X("checks-rerun")),
]

# --- G34 robustness --------------------------------------------------------
g = group("G34", "المتانة والحماية", "Robustness and guards")
g["items"] += [
    ("رفض ملف مشروع غير صالح", "Reject an invalid project file", X("import-invalid")),
    ("رسالة واضحة عند امتلاء التخزين", "Clear message when storage is full", X("storage-full")),
    ("العنصر المقفل لا يُعدّل", "A locked element cannot be edited", X("lock-guard")),
    ("منع نقل العنصر داخل نفسه", "Prevent moving an element into itself", X("no-self-nest")),
    ("حماية آخر صفحة من الحذف", "Protect the last page from deletion", X("last-page-guard")),
    ("التراجع على سجل فارغ لا يفعل شيئًا", "Undo on an empty stack does nothing", X("undo-empty")),
    ("اللصق بدون نسخ لا يفعل شيئًا", "Paste with nothing copied does nothing", X("paste-empty")),
    ("التحرير على عنصر غير نصي مرفوض", "Editing a non-text element is refused", X("edit-non-text")),
    ("حد أدنى لحجم العنصر عند السحب", "Minimum element size while resizing", X("resize-min")),
    ("تقريب القيم الرقمية داخل الحدود", "Numeric values are clamped to their range", X("clamp-number")),
]

# --- G35 onboarding and help ----------------------------------------------
g = group("G35", "البداية والمساعدة", "Onboarding and help")
g["items"] += [
    ("نافذة مساعدة بخطوات الاستخدام", "Help dialog with the steps", X("help-content")),
    ("نافذة الاختصارات", "Shortcuts dialog", X("shortcuts-dialog")),
    ("شرح لحدود البناء في المتصفح", "An explanation of browser-only limits", X("help-limits")),
    ("تلميح السحب على كل عنصر في المكتبة", "Drag hint on every library item", X("palette-hint")),
    ("تلميح عند عدم تحديد عنصر", "Hint when nothing is selected", X("no-selection-hint")),
    ("قسم الهوية متاح بدون تحديد", "Theme section available with nothing selected", X("theme-quick")),
    ("لوحة القوالب كبداية سريعة", "Template pane as a quick start", X("templates-start")),
    ("عنوان تبويب المتصفح يحمل اسم المنتج", "Browser tab title carries the product name", X("title-tag")),
]


def all_groups():
    return GROUPS
