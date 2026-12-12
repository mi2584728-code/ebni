#!/usr/bin/env python3
"""Generates IDEAS.md from features.json + verification.json."""
import io, json, os, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
feat = json.load(io.open(os.path.join(ROOT, 'features.json'), encoding='utf-8'))
try:
    ver = json.load(io.open(os.path.join(ROOT, 'verification.json'), encoding='utf-8'))
except Exception:
    ver = {"results": [], "base": "", "ranAt": ""}

res = {r['id']: r for r in ver.get('results', [])}
total = feat['count']
passed = len([r for r in ver.get('results', []) if r['ok']])
failed = len([r for r in ver.get('results', []) if not r['ok']])
unverified = total - len(ver.get('results', []))

lines = []
lines.append('# قائمة الأفكار — ابني / Ebni')
lines.append('')
lines.append('**%d فكرة تطويرية، في %d مجموعة.** كل فكرة لها اختبار آلي في `features.json`، '
             'ويُنفَّذ على الموقع المنشور عبر الواجهة الحقيقية (نقر، سحب، كتابة، تصدير).' % (total, len(feat['groups'])))
lines.append('')
lines.append('| | |')
lines.append('| --- | --- |')
lines.append('| نُفِّذت الاختبارات على | %s |' % (ver.get('base') or '—'))
lines.append('| الموقع المنشور | %s |' % (ver.get('deployed') or '—'))
lines.append('| وقت آخر تشغيل | %s |' % (ver.get('ranAt') or '—'))
if ver.get('note'):
    lines.append('| ملاحظة | %s |' % ver['note'])
lines.append('| أفكار مُتحقَّق منها | **%d / %d** |' % (passed, total))
lines.append('| فشل | %d |' % failed)
lines.append('| لم يُشغَّل عليها الاختبار بعد | %d |' % unverified)
lines.append('')
lines.append('الحالة: ✅ مُتحقَّق على الموقع المنشور · ❌ فشل الاختبار · ☐ لم يُشغَّل بعد.')
lines.append('')
lines.append('---')
lines.append('')

for g in feat['groups']:
    items = [i for i in feat['items'] if i['g'] == g['id']]
    if not items:
        continue
    gpass = len([i for i in items if res.get(i['id'], {}).get('ok')])
    lines.append('## %s — %s (%s)' % (g['id'], g['ar'], g['en']))
    lines.append('')
    lines.append('*%d فكرة · %d مُتحقَّق منها*' % (len(items), gpass))
    lines.append('')
    for it in items:
        r = res.get(it['id'])
        if r is None:
            mark = '☐'
        elif r['ok']:
            mark = '✅'
        else:
            mark = '❌'
        note = ''
        if r and not r['ok']:
            note = '  \n  <sub>%s</sub>' % (r.get('note') or 'failed')
        lines.append('- %s **%s** %s — %s%s' % (mark, it['id'], it['ar'], it['en'], note))
    lines.append('')

lines.append('---')
lines.append('')
lines.append('## ما لا يستطيعه بناء يعمل في المتصفح وحده')
lines.append('')
lines.append('- **نشر على نطاق خاص أو استضافة تلقائية:** التصدير ملف HTML واحد ترفعه بنفسك (GitHub Pages، Netlify، أي مجلد).')
lines.append('- **خادم نماذج:** لا يوجد خادم يستقبل الإرسال؛ ضع رابط `action` (Formspree أو ما شابه) وإلا فالنموذج للعرض فقط.')
lines.append('- **تعاون لحظي بين عدة أشخاص ونسخ سحابية:** الحفظ محلي في المتصفح، مع تصدير/استيراد JSON للنسخ الاحتياطي.')
lines.append('- **تحسين الصور على الخادم (WebP/AVIF، تصغير تلقائي):** الصور تُحفظ كما هي داخل المشروع، والحد ٤ ميجابايت للصورة.')
lines.append('- **حسابات ومصادقة:** لا تسجيل دخول ولا صلاحيات؛ المشروع كله ملك من يفتح المتصفح.')
lines.append('- **تحليلات وA/B testing:** لا تتبّع ولا قياس داخل الصفحة المصدّرة (يمكن إضافة سكربت تحليلات يدويًا في كود الصفحة).')
lines.append('')

io.open(os.path.join(ROOT, 'IDEAS.md'), 'w', encoding='utf-8').write('\n'.join(lines))
print('IDEAS.md written:', total, 'items,', passed, 'verified,', failed, 'failed,', unverified, 'unrun')
