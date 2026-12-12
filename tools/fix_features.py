import io, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))

p = 'features_part2.py'
s = io.open(p, encoding='utf-8').read()
drops = [
 '    ("الأكورديون يفتح ويغلق في الصفحة المصدّرة", "Accordion opens and closes in the exported page", X("export-accordion")),\n',
 '    ("التبويبات تتبدّل في الصفحة المصدّرة", "Tabs switch in the exported page", X("export-tabs")),\n',
 '    ("النافذة المنبثقة تفتح وتغلق", "Modal opens and closes", X("export-modal")),\n',
 '    ("قائمة الموبايل في شريط التنقّل", "Mobile menu in the navbar", X("export-nav-toggle")),\n',
 '    ("استخدام وسيط في العنصر المحدد", "Use an asset on the selected element", X("asset-use")),\n',
 '    ("حذف وسيط من المكتبة", "Delete an asset", X("asset-delete")),\n',
 '    ("استعادة لقطة", "Restore a snapshot", X("restore-snapshot")),\n',
 '    ("رفض ملف غير صالح", "Reject an invalid file", X("import-invalid")),\n',
 '    ("رسالة واضحة عند امتلاء مساحة المتصفح", "Clear message when browser storage is full", X("storage-full")),\n',
 '    ("عرض كود HTML", "Show the HTML", C("show-code", "code")),\n',
 '    ("تبويب CSS في نافذة الكود", "CSS tab in the code dialog", X("code-css")),\n',
 '    ("نسخ الكود", "Copy the code", X("code-copy")),\n',
 '    ("تنزيل الملف من نافذة الكود", "Download from the code dialog", X("code-download")),\n',
 '    ("اتجاه الصفحة في الملف المصدّر", "Page direction in the exported file", X("export-dir")),\n',
 '    ("القالب الإنجليزي يضبط LTR", "The English template switches to LTR", X("tpl-lang")),\n',
]
missing = [d for d in drops if d not in s]
for d in drops:
    s = s.replace(d, '')
print('missing drops:', len(missing))
for m in missing:
    print('  MISS:', m.strip()[:60])

i = s.index('g = group("G24"')
g24 = u'''g = group("G24", "إمكانية الوصول", "Accessibility")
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
'''
s = s[:i] + g24
io.open(p, 'w', encoding='utf-8').write(s)

p = 'features_part3.py'
s = io.open(p, encoding='utf-8').read()
old = s.index('g = group("G33"')
end = s.index('# --- G34')
g33 = u'''g = group("G33", "الفحص والتشخيص", "Checks and diagnostics")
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

'''
s = s[:old] + g33 + s[end:]
s = s.replace(u'    ("تلميح الصفحة الفارغة", "Empty page hint", X("empty-hint")),\n',
              u'    ("شرح لحدود البناء في المتصفح", "An explanation of browser-only limits", X("help-limits")),\n')
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
