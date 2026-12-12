#!/usr/bin/env python3
"""features_part2.py — groups G13 to G24. Imported by tools/build_features.py."""

from features_part1 import E, B, S, P, C, K, X, CK, group


# --- G13 borders and effects ------------------------------------------------
g = group("G13", "الحدود والتأثيرات", "Borders and effects")
g["items"] += [
    ("سُمك الحد", "Border width", S("borderWidth", "3", "border-width:3px")),
    ("نمط الحد", "Border style", S("borderStyle", "dashed", "border-style:dashed")),
    ("لون الحد", "Border colour", S("borderColor", "#0f766e", "border-color:#0f766e")),
    ("استدارة الزوايا", "Corner radius", S("borderRadius", "18", "border-radius:18px")),
    ("زاوية أعلى البداية", "Top-start corner radius", S("borderTopLeftRadius", "4", "border-start-start-radius:4px")),
    ("زاوية أعلى النهاية", "Top-end corner radius", S("borderTopRightRadius", "6", "border-start-end-radius:6px")),
    ("زاوية أسفل البداية", "Bottom-start corner radius", S("borderBottomLeftRadius", "8", "border-end-start-radius:8px")),
    ("زاوية أسفل النهاية", "Bottom-end corner radius", S("borderBottomRightRadius", "10", "border-end-end-radius:10px")),
    ("إطار خارجي", "Outline", S("outline", "2px dashed currentColor", "outline:2px dashed currentColor")),
    ("مسافة الإطار", "Outline offset", S("outlineOffset", "4", "outline-offset:4px")),
    ("ظل من قائمة جاهزة", "Shadow from a preset list", S("boxShadow", "lg", "box-shadow:0 18px 48px")),
    ("ظل داخلي", "Inset shadow", S("boxShadow", "inset", "box-shadow:inset 0 1px 2px")),
    ("فلتر على العنصر", "Filter on the element", S("filter", "grayscale(1)", "filter:grayscale(1)")),
    ("ضباب خلفي", "Backdrop blur", S("backdropFilter", "blur(10px)", "backdrop-filter:blur(10px)")),
    ("تحويل العنصر", "Transform the element", S("transform", "rotate(-2deg)", "transform:rotate(-2deg)")),
    ("انتقال ناعم للتغييرات", "Smooth transition on changes", S("transition", "all .3s ease", "transition:all .3s ease")),
    ("شكل المؤشر", "Cursor shape", S("cursor", "pointer", "cursor:pointer")),
    ("عزل الطبقة", "Layer isolation", S("isolation", "isolate", "isolation:isolate")),
]

# --- G14 layout modes -------------------------------------------------------
g = group("G14", "أنماط التخطيط", "Layout modes")
g["items"] += [
    ("نوع العرض", "Display mode", S("display", "flex", "display:flex")),
    ("اتجاه العناصر", "Flex direction", S("flexDirection", "column", "flex-direction:column")),
    ("التفاف العناصر", "Flex wrap", S("flexWrap", "wrap", "flex-wrap:wrap")),
    ("توزيع أفقي", "Justify content", S("justifyContent", "space-between", "justify-content:space-between")),
    ("محاذاة رأسية", "Align items", S("alignItems", "center", "align-items:center")),
    ("محاذاة المحتوى", "Align content", S("alignContent", "space-between", "align-content:space-between")),
    ("محاذاة العنصر داخل الأب", "Align self", S("alignSelf", "flex-end", "align-self:flex-end")),
    ("تمدد العنصر", "Flex grow", S("flexGrow", "2", "flex-grow:2")),
    ("انكماش العنصر", "Flex shrink", S("flexShrink", "0", "flex-shrink:0")),
    ("أساس العنصر", "Flex basis", S("flexBasis", "240px", "flex-basis:240px")),
    ("ترتيب العنصر", "Element order", S("order", "3", "order:3")),
    ("أعمدة الشبكة", "Grid template columns", S("gridTemplateColumns", "repeat(2, 1fr)", "grid-template-columns:repeat(2, 1fr)")),
    ("تدفق الشبكة", "Grid auto flow", S("gridAutoFlow", "column", "grid-auto-flow:column")),
    ("التموضع المطلق", "Absolute positioning", S("position", "absolute", "position:absolute")),
    ("الإزاحة من أعلى", "Offset from the top", S("top", "12", "top:12px")),
    ("طبقة العنصر", "Z-index", S("zIndex", "5", "z-index:5")),
    ("الفيضان", "Overflow", S("overflow", "hidden", "overflow:hidden")),
    ("لوحة التخطيط السريع (محاذاة واتجاه وحجم)", "Quick layout panel (align, direction, size)", X("layout-quick")),
]

# --- G15 responsive breakpoints --------------------------------------------
g = group("G15", "نقاط التوقف والتصميم المتجاوب", "Breakpoints and responsive design")
g["items"] += [
    ("التبديل إلى سطح المكتب", "Switch to desktop", C("bp-desktop", "bp-desktop")),
    ("التبديل إلى التابلت", "Switch to tablet", C("bp-tablet", "bp-tablet")),
    ("التبديل إلى الموبايل", "Switch to phone", C("bp-phone", "bp-phone")),
    ("عرض لوحة التابلت 820px", "Tablet canvas is 820px wide", X("bp-tablet-width")),
    ("عرض لوحة الموبايل 420px", "Phone canvas is 420px wide", X("bp-phone-width")),
    ("قيمة مخصّصة لنقطة توقف", "A value overrides one breakpoint only", X("bp-override-only")),
    ("شارة «موروثة» للقيم غير المخصّصة", "Inherited badge for values without an override", X("bp-inherited-badge")),
    ("تصفير قيمة نقطة واحدة", "Reset a single breakpoint value", X("bp-reset-one")),
    ("تصفير كل تخصيصات نقطة التوقف", "Clear every override for a breakpoint", X("bp-clear-all")),
    ("عدّاد الخصائص لكل نقطة", "Property count per breakpoint", X("bp-counts")),
    ("media query للتابلت في التصدير", "Tablet media query in the export", X("export-media-tablet")),
    ("media query للموبايل في التصدير", "Phone media query in the export", X("export-media-phone")),
    ("حجم خط مختلف لكل نقطة", "Different font size per breakpoint", X("bp-fontsize")),
    ("إخفاء عنصر على الموبايل فقط", "Hide an element on phone only", X("bp-hide-phone")),
]

# --- G16 images and media ---------------------------------------------------
g = group("G16", "الصور والوسائط", "Images and media")
g["items"] += [
    ("رفع صورة من جهازك", "Upload an image from your device", X("upload-image")),
    ("إضافة صورة برابط", "Add an image by URL", X("image-url")),
    ("مكتبة الوسائط المرفوعة", "Library of uploaded media", X("assets-list")),
    ("حقل النص البديل للصورة", "Alt text field for images", P("image", "alt", "صورة تجريبية", ".eb-img", "")),
    ("ملاءمة الصورة", "Image fit mode", P("image", "fit", "contain", ".eb-img", "")),
    ("تعليق تحت الصورة", "Caption under the image", P("figure", "caption", "تعليق جديد", "figcaption", "تعليق جديد")),
    ("معاينة الصورة داخل لوحة الخصائص", "Image preview inside the properties panel", X("image-preview")),
    ("صورة الخلفية من المكتبة", "Background image from the library", X("bg-image-asset")),
    ("حجم الصورة الأقصى ٤ ميجابايت", "Image size limit of 4 MB", X("upload-limit")),
    ("رفض الملفات غير المصوّرة", "Reject non-image files", X("upload-type")),
]

# --- G17 links and navigation ----------------------------------------------
g = group("G17", "الروابط والتنقّل", "Links and navigation")
g["items"] += [
    ("حقل رابط للزر", "Link field on a button", P("button", "href", "https://example.com/x", ".eb-btn", "")),
    ("فتح الرابط في نافذة جديدة", "Open a link in a new tab", P("button", "target", True, ".eb-btn", "")),
    ("شكل الزر (ممتلئ/محدد/شفاف)", "Button variant (solid/outline/ghost)", P("button", "variant", "outline", ".eb-btn", "")),
    ("حقل رابط للنص", "Link field on text", P("link", "href", "#contact", ".eb-link", "")),
    ("روابط شريط التنقّل", "Navbar link list", P("navbar", "links", "أ | #a\nب | #b", ".eb-nav-links", "أ")),
    ("شريط تنقّل ثابت أعلى الصفحة", "Sticky navbar", X("navbar-sticky")),
    ("روابط المراسي داخل الصفحة", "In-page anchor links", X("anchor-link")),
    ("رقم واتساب ورسالة جاهزة", "WhatsApp number and prefilled message", X("whatsapp-link")),
    ("رابط البحث في مربع البحث", "Search box action URL", P("searchbox", "action", "/search", ".eb-search", "")),
    ("روابط التواصل في التذييل", "Social links in the footer", X("footer-social")),
]

# --- G18 undo and history ---------------------------------------------------
g = group("G18", "التراجع والسجل", "Undo and history")
g["items"] += [
    ("تراجع عن آخر خطوة", "Undo the last change", C("undo", "undo")),
    ("إعادة ما تم التراجع عنه", "Redo an undone change", C("redo", "redo")),
    ("سجل يحفظ حتى ٨٠ خطوة", "History keeps up to 80 steps", X("history-limit")),
    ("أمر جديد يمسح سجل الإعادة", "A new change clears the redo stack", X("redo-cleared")),
    ("تغيير التنسيق يدخل السجل", "Style changes enter the history", X("history-style")),
    ("النقل يدخل السجل", "Moves enter the history", X("history-move")),
    ("الحذف يدخل السجل", "Deletes enter the history", X("history-delete")),
    ("التراجع يعيد النص القديم", "Undo restores the previous text", X("history-text")),
    ("التراجع يعيد الصفحة المحذوفة", "Undo restores a deleted page", X("history-page")),
    ("لا تراجع عندما لا يوجد ما يُتراجع عنه", "Undo does nothing when the stack is empty", X("undo-empty")),
]

# --- G19 save, load, import, export project ---------------------------------
g = group("G19", "الحفظ والفتح والنسخ الاحتياطي", "Save, load and backups")
g["items"] += [
    ("حفظ يدوي بزر", "Manual save button", C("save", "saved")),
    ("مؤشر حالة الحفظ", "Save-state indicator", X("save-indicator")),
    ("استعادة آخر مشروع عند إعادة الفتح", "Reopen the last project on reload", X("reload-last")),
    ("فتح مشروع من القائمة", "Open a project from the list", X("open-project-row")),
    ("حذف مشروع محفوظ", "Delete a saved project", X("delete-project")),
    ("تنزيل نسخة JSON", "Download a JSON backup", C("export-json", "download")),
    ("استيراد نسخة JSON", "Import a JSON backup", X("import-json")),
    ("اسم المشروع داخل الملف", "Project name inside the file", X("project-name-in-file")),
    ("رابط الصفحة (slug) يُستخدم في اسم الملف", "Page slug is used for the file name", X("page-slug")),
    ("لقطة مشروع باسم وتاريخ", "Named snapshot with a date", C("snapshot", "snapshot")),
    ("حفظ تلقائي عند إخفاء التبويب", "Save when the tab is hidden", X("save-on-hide")),
]

# --- G20 templates ----------------------------------------------------------
g = group("G20", "القوالب", "Templates")
g["items"] += [
    ("قالب صفحة هبوط عربية", "Arabic landing template", X("tpl-landing")),
    ("قالب بورتفوليو", "Portfolio template", X("tpl-portfolio")),
    ("قالب مطعم أو كافيه", "Restaurant template", X("tpl-restaurant")),
    ("قالب مقال", "Article template", X("tpl-article")),
    ("قالب سيرة ذاتية", "CV template", X("tpl-cv")),
    ("قالب هبوط إنجليزي", "English landing template", X("tpl-en")),
    ("قالب دعوة فعالية", "Event template", X("tpl-event")),
    ("قالب صفحة منتج", "Product template", X("tpl-product")),
    ("القالب يضبط لغة الصفحة واتجاهها", "A template sets the page language and direction", X("tpl-lang")),
]

# --- G21 export and publish -------------------------------------------------
g = group("G21", "التصدير والنشر", "Export and publish")
g["items"] += [
    ("نافذة تصدير بخيارات", "Export dialog with options", C("export-html", "modal")),
    ("تنزيل صفحة HTML واحدة", "Download a single HTML page", X("export-download")),
    ("كود منسّق قابل للقراءة", "Readable formatted code", X("export-pretty")),
    ("تصدير بدون سكربت التفاعل", "Export without the interaction script", X("export-no-runtime")),
    ("تصدير كل الصفحات", "Export every page", X("export-all")),
    ("اسم ملف من رابط الصفحة", "File name from the page slug", X("export-filename")),
    ("فتح الصفحة في تبويب جديد", "Open the page in a new tab", C("publish", "publish")),
    ("معاينة داخل المحرر", "Preview inside the editor", C("preview", "preview")),
    ("معاينة بمقاسات الأجهزة", "Preview at device widths", X("preview-devices")),
    ("وسوم meta في الملف المصدّر", "Meta tags in the exported file", X("export-meta")),
    ("روابط الخطوط في الملف المصدّر", "Font links in the exported file", X("export-fonts")),
    ("ملف يعمل بدون خادم أو مكتبات", "A file that works with no server or libraries", X("export-standalone")),
]

# --- G22 theme tokens -------------------------------------------------------
g = group("G22", "هوية الصفحة", "Page identity")
g["items"] += [
    ("اللون الأساسي", "Primary colour", X("theme-primary")),
    ("لون النص على الأساسي", "Text colour on the primary", X("theme-primary-text")),
    ("لون النص", "Text colour", X("theme-text")),
    ("لون النص الثانوي", "Muted text colour", X("theme-muted")),
    ("لون الخلفية", "Background colour", X("theme-bg")),
    ("لون السطوح", "Surface colour", X("theme-surface")),
    ("لون الحدود", "Border colour", X("theme-border")),
    ("خط الصفحة", "Page font", X("theme-font")),
    ("استدارة عامة", "Global radius", X("theme-radius")),
    ("عرض الحاوية", "Container width", X("theme-container")),
]

# --- G23 RTL and i18n ------------------------------------------------------
g = group("G23", "العربية والاتجاه", "Arabic and text direction")
g["items"] += [
    ("الواجهة عربية RTL افتراضيًا", "Arabic RTL interface by default", X("rtl-default")),
    ("تبديل لغة الواجهة عربي/إنجليزي", "Switch interface language ar/en", C("toggle-lang", "lang")),
    ("أسماء العناصر تتبع لغة الواجهة", "Element names follow the interface language", X("palette-lang")),
    ("لغة الصفحة عربي أو إنجليزي", "Page language ar or en", X("page-lang")),
    ("اتجاه اللوحة يتبع لغة الصفحة", "Canvas direction follows the page language", X("canvas-dir")),
    ("اتجاه الصفحة في الملف المصدّر", "Direction in the exported file", X("export-dir")),
    ("زوايا منطقية (بداية/نهاية) بدل يمين/يسار", "Logical corners (start/end) instead of left/right", X("logical-radius")),
    ("محاذاة تبدأ وتنتهي حسب الاتجاه", "Start and end alignment follow direction", X("align-start-end")),
    ("خطوط عربية آمنة", "Arabic-safe font stacks", X("arabic-fonts")),
    ("الأرقام واللاتينية داخل نص عربي", "Numbers and Latin text inside Arabic", X("bidi-mixed")),
    ("سمة lang على عنصر html", "lang attribute on the html element", X("html-lang")),
    ("النصوص الافتراضية للعناصر بالعربية", "Default element copy in Arabic", X("default-ar-copy")),
    ("تسمية الأزرار بلغتين في لوحة الخصائص", "Panel labels in both languages", X("panel-bilingual")),
]

# --- G24 accessibility ------------------------------------------------------
g = group("G24", "إمكانية الوصول", "Accessibility")
g["items"] += [
    ("أدوار ARIA في التنقّل والتبويبات والأكورديون", "ARIA roles on nav, tabs and accordion", X("aria-roles")),
    ("aria-expanded على الأكورديون", "aria-expanded on the accordion", X("aria-expanded")),
    ("نص مخفي لقارئ الشاشة في الواجهة", "Screen-reader-only text in the interface", X("sr-only")),
    ("نافذة الحوار معلّمة كـ modal", "Dialog marked as modal", X("dialog-modal")),
    ("تركيز واضح على كل زر", "Visible focus ring on every button", X("focus-ring")),
    ("تنقّل بلوحة المفاتيح بين عناصر المكتبة", "Keyboard navigation through the library", X("keyboard-tabs")),
    ("زر إصلاح مباشر لكل مشكلة", "A direct fix button for each issue", X("check-fix")),
    ("إصلاح النص البديل بضغطة", "Fix missing alt text in one click", X("fix-alt")),
    ("فحص النص البديل للصور", "Alt-text check", CK("alt-missing", "img-no-alt")),
    ("فحص ترتيب العناوين", "Heading order check", CK("heading-order", "no-h1")),
    ("فحص تباين الألوان", "Colour contrast check", CK("contrast-low", "low-contrast")),
]
