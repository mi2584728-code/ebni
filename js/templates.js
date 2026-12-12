// Templates and ready-made blocks. A template fills the current page; a block drops into it.

import { createNode } from './store.js';
import { defaultProps } from './elements.js';

function mk(type, props, children, style, bpStyle) {
  const node = createNode(type, { props: Object.assign(defaultProps(type), props || {}) });
  if (style) node.style.desktop = style;
  if (bpStyle) {
    for (const bp of Object.keys(bpStyle)) node.style[bp] = bpStyle[bp];
  }
  if (children && children.length) node.children = children;
  return node;
}

const S = {
  pad: { paddingTop: '56px', paddingBottom: '56px', paddingLeft: '24px', paddingRight: '24px' },
  center: { textAlign: 'center' },
  muted: { color: '#6b7280' }
};

export const TEMPLATES = [
  {
    id: 'landing-ar',
    ar: 'صفحة هبوط',
    en: 'Landing page',
    descAr: 'هيرو + مميزات + دعوة للتواصل + تذييل',
    descEn: 'Hero + features + call to action + footer',
    lang: 'ar',
    build: function () {
      return [
        mk('navbar', { brand: 'ابني', links: 'الرئيسية | #\nالمميزات | #features\nتواصل | #contact' }),
        mk('hero', {}, [
          mk('container', {}, [
            mk('badge', { text: 'نسخة تجريبية' }),
            mk('heading', { text: 'ابنِ صفحتك كاملة بدون سطر كود', level: 1 }, null, { fontSize: '44px', marginTop: '14px', lineHeight: '1.2' }),
            mk('paragraph', { text: 'اسحب العنصر، أفلته في مكانه، عدّل النص من مكانه، وصدّر صفحة تعمل على أي متصفح — بالعربية والإنجليزية.' }, null, { fontSize: '19px', maxWidth: '640px' }),
            mk('row', {}, [
              mk('button', { label: 'ابدأ التصميم', href: '#features' }),
              mk('button', { label: 'شاهد القوالب', href: '#templates', variant: 'outline' })
            ], { marginTop: '22px', gap: '12px' })
          ], { textAlign: 'center' })
        ]),
        mk('section', { id: 'features' }, [
          mk('container', {}, [
            mk('heading', { text: 'كل ما تحتاجه في مكان واحد', level: 2 }, null, S.center),
            mk('grid', { cols: 3 }, [
              mk('card', {}, [
                mk('icon', { name: 'check', size: 28 }),
                mk('heading', { text: 'سحب وإفلات', level: 3 }, null, { fontSize: '19px' }),
                mk('paragraph', { text: 'عناصر جاهزة تُسحب إلى الصفحة وتُرتّب كما تحب.' }, null, S.muted)
              ]),
              mk('card', {}, [
                mk('icon', { name: 'star', size: 28 }),
                mk('heading', { text: 'تنسيق كامل', level: 3 }, null, { fontSize: '19px' }),
                mk('paragraph', { text: 'ألوان، مسافات، حدود، ظلال، وخطوط بضغطة.' }, null, S.muted)
              ]),
              mk('card', {}, [
                mk('icon', { name: 'arrow', size: 28 }),
                mk('heading', { text: 'تصدير فوري', level: 3 }, null, { fontSize: '19px' }),
                mk('paragraph', { text: 'ملف HTML واحد يعمل في أي مكان بدون خادم.' }, null, S.muted)
              ])
            ], { marginTop: '26px' })
          ])
        ], S.pad),
        mk('section', { id: 'contact' }, [
          mk('container', {}, [
            mk('heading', { text: 'جاهز تبدأ؟', level: 2 }, null, S.center),
            mk('paragraph', { text: 'اضغط الزر وابدأ من قالب جاهز، أو من صفحة بيضاء.' }, null, { textAlign: 'center', color: '#6b7280' }),
            mk('row', {}, [mk('button', { label: 'تواصل معي', href: 'https://wa.me/201223291624' })], { justifyContent: 'center', marginTop: '14px' })
          ])
        ], { paddingTop: '48px', paddingBottom: '48px', backgroundColor: '#f8fafc' }),
        mk('footer', {}, [
          mk('container', {}, [
            mk('paragraph', { text: '© 2026 ابني — صُنع بالسحب والإفلات.' }, null, { textAlign: 'center', color: '#6b7280', fontSize: '14px' }),
            mk('social', { links: 'واتساب | https://wa.me/201223291624\nجيت هب | https://github.com/mi2584728-code' }, null, { justifyContent: 'center' })
          ])
        ])
      ];
    }
  },
  {
    id: 'portfolio-ar',
    ar: 'بورتفوليو',
    en: 'Portfolio',
    descAr: 'تعريف + أعمال + مهارات + تواصل',
    descEn: 'Intro + work + skills + contact',
    lang: 'ar',
    build: function () {
      return [
        mk('header', {}, [
          mk('container', {}, [
            mk('row', { between: true }, [
              mk('heading', { text: 'محمد إبراهيم', level: 2 }, null, { fontSize: '20px', marginBottom: '0px' }),
              mk('link', { text: 'تواصل', href: '#contact' })
            ], { alignItems: 'center' })
          ])
        ]),
        mk('section', {}, [
          mk('container', {}, [
            mk('row', {}, [
              mk('column', {}, [
                mk('heading', { text: 'أبني واجهات واضحة وسريعة', level: 1 }, null, { fontSize: '38px' }),
                mk('paragraph', { text: 'طالب هندسة حاسبات، أعمل على مشاريع ويب وموبايل، وأهتم بالتفاصيل الصغيرة التي تُشعر المستخدم بالراحة.' }),
                mk('row', {}, [
                  mk('button', { label: 'شاهد أعمالي', href: '#work' }),
                  mk('button', { label: 'السيرة الذاتية', href: '#', variant: 'outline' })
                ], { gap: '10px' })
              ]),
              mk('column', {}, [
                mk('image', { src: '', alt: 'صورة شخصية' }, null, { borderRadius: '20px', minHeight: '260px' })
              ])
            ], { alignItems: 'center', gap: '32px' })
          ])
        ]),
        mk('section', { id: 'work' }, [
          mk('container', {}, [
            mk('heading', { text: 'أعمال مختارة', level: 2 }),
            mk('grid', { cols: 2 }, [
              mk('card', {}, [
                mk('heading', { text: 'متجر سيارات', level: 3 }, null, { fontSize: '18px' }),
                mk('paragraph', { text: 'موقع إدارة معرض سيارات بثلاث لوحات تحكم.' }, null, S.muted),
                mk('link', { text: 'زيارة المشروع', href: '#' })
              ]),
              mk('card', {}, [
                mk('heading', { text: 'تطبيق اختبارات', level: 3 }, null, { fontSize: '18px' }),
                mk('paragraph', { text: 'تطبيق جافا سطح مكتب مع قاعدة بيانات.' }, null, S.muted),
                mk('link', { text: 'زيارة المشروع', href: '#' })
              ])
            ], { marginTop: '18px' })
          ])
        ], { backgroundColor: '#f8fafc', paddingTop: '48px', paddingBottom: '48px' }),
        mk('section', { id: 'contact' }, [
          mk('container', {}, [
            mk('heading', { text: 'تواصل', level: 2 }),
            mk('form', {}, [
              mk('input', { label: 'الاسم', name: 'name', placeholder: 'اسمك' }),
              mk('input', { label: 'البريد', name: 'email', type: 'email', placeholder: 'you@example.com' }),
              mk('textarea', { label: 'رسالتك', name: 'message' }),
              mk('submit', { label: 'إرسال' })
            ])
          ])
        ], { paddingTop: '48px', paddingBottom: '48px' })
      ];
    }
  },
  {
    id: 'restaurant-ar',
    ar: 'مطعم أو كافيه',
    en: 'Restaurant or cafe',
    descAr: 'قائمة + أوقات العمل + حجز',
    descEn: 'Menu + hours + booking',
    lang: 'ar',
    build: function () {
      return [
        mk('navbar', { brand: 'كافيه النخلة', links: 'القائمة | #menu\nعننا | #about\nحجز | #book' }),
        mk('hero', {}, [
          mk('container', {}, [
            mk('heading', { text: 'قهوة تُحضّر على مهل', level: 1 }, null, { fontSize: '40px', textAlign: 'center' }),
            mk('paragraph', { text: 'حبوب مختارة، تحميص خفيف، ومكان هادئ للعمل أو اللقاء.' }, null, { textAlign: 'center', color: '#6b7280' })
          ])
        ]),
        mk('section', { id: 'menu' }, [
          mk('container', {}, [
            mk('heading', { text: 'القائمة', level: 2 }),
            mk('table', { data: 'الصنف,السعر\nإسبريسو,35\nكابتشينو,45\nتشيز كيك,60\nساندويتش دجاج,75' }),
            mk('paragraph', { text: 'الأسعار بالجنيه المصري وتشمل الضريبة.' }, null, { fontSize: '13px', color: '#6b7280' })
          ])
        ], S.pad),
        mk('section', { id: 'book' }, [
          mk('container', {}, [
            mk('heading', { text: 'احجز طاولة', level: 2 }),
            mk('form', {}, [
              mk('input', { label: 'الاسم', name: 'name' }),
              mk('input', { label: 'التاريخ', name: 'date', type: 'date' }),
              mk('select', { label: 'عدد الأفراد', name: 'guests', options: '2\n3\n4\n5\n6' }),
              mk('submit', { label: 'تأكيد الحجز' })
            ])
          ])
        ], { backgroundColor: '#f8fafc', paddingTop: '48px', paddingBottom: '48px' }),
        mk('footer', {}, [mk('paragraph', { text: 'شارع ٤٥، الإسكندرية · مفتوح ٨ص — ١٢م' }, null, { textAlign: 'center', color: '#6b7280' })])
      ];
    }
  },
  {
    id: 'store-ar',
    ar: 'متجر بسيط',
    en: 'Simple store',
    descAr: 'منتجات + أسعار + طلب',
    descEn: 'Products + prices + order',
    lang: 'ar',
    build: function () {
      return [
        mk('navbar', { brand: 'متجري', links: 'المنتجات | #products\nالأسئلة | #faq' }),
        mk('hero', {}, [
          mk('container', {}, [
            mk('heading', { text: 'منتجات مختارة بعناية', level: 1 }, null, { fontSize: '38px', textAlign: 'center' }),
            mk('paragraph', { text: 'توصيل لكل المحافظات، والدفع عند الاستلام.' }, null, { textAlign: 'center', color: '#6b7280' })
          ])
        ]),
        mk('section', { id: 'products' }, [
          mk('container', {}, [
            mk('grid', { cols: 3 }, [
              mk('card', {}, [
                mk('image', { src: '', alt: 'منتج أول' }, null, { minHeight: '160px' }),
                mk('heading', { text: 'اسم المنتج', level: 3 }, null, { fontSize: '17px' }),
                mk('paragraph', { text: '250 ج.م' }, null, { color: '#2563eb', fontWeight: '700' }),
                mk('button', { label: 'اطلب الآن', href: '#order' })
              ]),
              mk('card', {}, [
                mk('image', { src: '', alt: 'منتج ثانٍ' }, null, { minHeight: '160px' }),
                mk('heading', { text: 'اسم المنتج', level: 3 }, null, { fontSize: '17px' }),
                mk('paragraph', { text: '320 ج.م' }, null, { color: '#2563eb', fontWeight: '700' }),
                mk('button', { label: 'اطلب الآن', href: '#order' })
              ]),
              mk('card', {}, [
                mk('image', { src: '', alt: 'منتج ثالث' }, null, { minHeight: '160px' }),
                mk('heading', { text: 'اسم المنتج', level: 3 }, null, { fontSize: '17px' }),
                mk('paragraph', { text: '180 ج.م' }, null, { color: '#2563eb', fontWeight: '700' }),
                mk('button', { label: 'اطلب الآن', href: '#order' })
              ])
            ])
          ])
        ], S.pad),
        mk('section', { id: 'faq' }, [
          mk('container', {}, [
            mk('heading', { text: 'أسئلة متكررة', level: 2 }),
            mk('accordion', { items: 'الشحن كام يوم؟ | من يومين إلى أربعة أيام عمل.\nأقدر أرجّع المنتج؟ | خلال ١٤ يوم بشرط عدم الاستخدام.\nالدفع إزاي؟ | كاش عند الاستلام أو تحويل.' })
          ])
        ], { backgroundColor: '#f8fafc', paddingTop: '48px', paddingBottom: '48px' }),
        mk('section', { id: 'order' }, [
          mk('container', {}, [
            mk('heading', { text: 'اطلب دلوقتي', level: 2 }),
            mk('whatsapp', { phone: '201223291624', label: 'اطلب على واتساب', message: 'عايز أطلب منتج' })
          ])
        ], S.pad)
      ];
    }
  },
  {
    id: 'article-ar',
    ar: 'مقال أو تدوينة',
    en: 'Article',
    descAr: 'عنوان + مقدمة + أقسام + خاتمة',
    descEn: 'Title + intro + sections + ending',
    lang: 'ar',
    build: function () {
      return [
        mk('header', {}, [mk('container', {}, [mk('link', { text: '← كل المقالات', href: '#' })])]),
        mk('section', {}, [
          mk('container', {}, [
            mk('heading', { text: 'كيف تبني صفحة كاملة في نصف ساعة', level: 1 }, null, { fontSize: '36px', maxWidth: '760px' }),
            mk('paragraph', { text: 'كتبه محمد إبراهيم · ١٢ ديسمبر ٢٠٢٦' }, null, { color: '#6b7280', fontSize: '14px' }),
            mk('divider'),
            mk('paragraph', { text: 'أول خطوة أن تحدد ما تريد أن يفعله الزائر: يقرأ، يشتري، أم يتواصل؟ كل قرار بعد ذلك يتبع هذا السؤال.' }),
            mk('heading', { text: 'ابدأ بالهيكل', level: 2 }, null, { fontSize: '24px', marginTop: '24px' }),
            mk('paragraph', { text: 'قسم واحد لكل فكرة. العنوان يقول الفكرة، والفقرة تشرحها، والزر ينقل الزائر للخطوة التالية.' }),
            mk('blockquote', { text: 'الصفحة الجيدة تُقرأ في دقيقة، ويُفهم منها كل شيء.', cite: 'قاعدة عملية' }),
            mk('heading', { text: 'الخطوة الأخيرة', level: 2 }, null, { fontSize: '24px', marginTop: '24px' }),
            mk('paragraph', { text: 'راجع الروابط، وتأكد أن كل صورة لها نص بديل، ثم صدّر الصفحة وارفعها.' })
          ], { maxWidth: '720px' })
        ], { paddingTop: '32px', paddingBottom: '56px' })
      ];
    }
  },
  {
    id: 'cv-ar',
    ar: 'صفحة سيرة ذاتية',
    en: 'CV page',
    descAr: 'بيانات + خبرة + تعليم + مهارات',
    descEn: 'Profile + experience + education + skills',
    lang: 'ar',
    build: function () {
      return [
        mk('section', {}, [
          mk('container', {}, [
            mk('row', {}, [
              mk('column', {}, [
                mk('heading', { text: 'محمد إبراهيم', level: 1 }, null, { fontSize: '34px', marginBottom: '4px' }),
                mk('paragraph', { text: 'مهندس برمجيات · الإسكندرية، مصر' }, null, { color: '#6b7280' }),
                mk('social', { links: 'جيت هب | https://github.com/mi2584728-code\nلينكدإن | https://linkedin.com/in/mohammed-ibrahem-dev' })
              ]),
              mk('column', {}, [
                mk('card', {}, [
                  mk('heading', { text: 'ملخص', level: 2 }, null, { fontSize: '16px' }),
                  mk('paragraph', { text: 'طالب هندسة حاسبات، خبرة عملية في بناء تطبيقات ويب وتطبيقات سطح مكتب، أهتم بجودة الكود وتجربة المستخدم.' }, null, { fontSize: '14px' })
                ])
              ])
            ])
          ])
        ]),
        mk('section', {}, [
          mk('container', {}, [
            mk('heading', { text: 'الخبرة', level: 2 }, null, { fontSize: '22px' }),
            mk('stack', {}, [
              mk('card', {}, [
                mk('heading', { text: 'مشروع تخرج — موقع إدارة معرض سيارات', level: 3 }, null, { fontSize: '16px' }),
                mk('paragraph', { text: '٢٠٢٦ · فريق من سبعة أفراد · Node.js وقاعدة بيانات SQL.' }, null, { fontSize: '13px', color: '#6b7280' })
              ]),
              mk('card', {}, [
                mk('heading', { text: 'تطبيق اختبارات جافا', level: 3 }, null, { fontSize: '16px' }),
                mk('paragraph', { text: '٢٠٢٦ · تطبيق سطح مكتب مع قاعدة بيانات محلية.' }, null, { fontSize: '13px', color: '#6b7280' })
              ])
            ])
          ])
        ], { backgroundColor: '#f8fafc', paddingTop: '40px', paddingBottom: '40px' }),
        mk('section', {}, [
          mk('container', {}, [
            mk('heading', { text: 'المهارات', level: 2 }, null, { fontSize: '22px' }),
            mk('list', { items: 'Java\nJavaScript\nHTML و CSS\nSQL\nGit' })
          ])
        ], { paddingTop: '40px', paddingBottom: '56px' })
      ];
    }
  },
  {
    id: 'landing-en',
    ar: 'هبوط إنجليزي',
    en: 'English landing',
    descAr: 'صفحة هبوط LTR بالإنجليزية',
    descEn: 'An LTR English landing page',
    lang: 'en',
    build: function () {
      return [
        mk('navbar', { brand: 'Ebni', links: 'Product | #product\nPricing | #pricing\nContact | #contact' }),
        mk('hero', {}, [
          mk('container', {}, [
            mk('heading', { text: 'Build a full page without writing code', level: 1 }, null, { fontSize: '42px', textAlign: 'center' }),
            mk('paragraph', { text: 'Drag, drop, style and export a page that opens in any browser — Arabic and English out of the box.' }, null, { textAlign: 'center', color: '#6b7280' }),
            mk('row', {}, [mk('button', { label: 'Start building', href: '#product' })], { justifyContent: 'center', marginTop: '18px' })
          ])
        ]),
        mk('section', { id: 'product' }, [
          mk('container', {}, [
            mk('heading', { text: 'Everything in one place', level: 2 }, null, S.center),
            mk('grid', { cols: 3 }, [
              mk('card', {}, [mk('heading', { text: 'Drag and drop', level: 3 }, null, { fontSize: '18px' }), mk('paragraph', { text: 'Move any element anywhere.', style: '' }, null, S.muted)]),
              mk('card', {}, [mk('heading', { text: 'Full styling', level: 3 }, null, { fontSize: '18px' }), mk('paragraph', { text: 'Colour, spacing, borders, shadows.' }, null, S.muted)]),
              mk('card', {}, [mk('heading', { text: 'One-file export', level: 3 }, null, { fontSize: '18px' }), mk('paragraph', { text: 'Works offline, no server needed.' }, null, S.muted)])
            ], { marginTop: '24px' })
          ])
        ], S.pad),
        mk('footer', {}, [mk('paragraph', { text: '© 2026 Ebni' }, null, { textAlign: 'center', color: '#6b7280' })])
      ];
    }
  },
  {
    id: 'event-ar',
    ar: 'دعوة فعالية',
    en: 'Event invite',
    descAr: 'موعد + مكان + برنامج + تسجيل',
    descEn: 'Date + place + agenda + signup',
    lang: 'ar',
    build: function () {
      return [
        mk('section', {}, [
          mk('container', {}, [
            mk('badge', { text: 'مجاني · مقاعد محدودة' }),
            mk('heading', { text: 'ملتقى المطورين الشباب', level: 1 }, null, { fontSize: '40px', marginTop: '10px' }),
            mk('paragraph', { text: 'السبت ٢٠ ديسمبر ٢٠٢٦ · ٦ مساءً · مركز الإسكندرية للإبداع' }),
            mk('countdown', { date: '2026-12-20T18:00:00', label: 'يبدأ بعد' }),
            mk('row', {}, [mk('button', { label: 'سجّل مقعدك', href: '#signup' })], { marginTop: '16px' })
          ])
        ], { paddingTop: '64px', paddingBottom: '48px' }),
        mk('section', {}, [
          mk('container', {}, [
            mk('heading', { text: 'البرنامج', level: 2 }),
            mk('table', { data: 'الوقت,الفقرة\n٦:٠٠,تسجيل وقهوة\n٦:٣٠,كيف تبني أول مشروع\n٧:٣٠,أسئلة مفتوحة' })
          ])
        ], { backgroundColor: '#f8fafc', paddingTop: '40px', paddingBottom: '40px' }),
        mk('section', { id: 'signup' }, [
          mk('container', {}, [
            mk('heading', { text: 'التسجيل', level: 2 }),
            mk('form', {}, [
              mk('input', { label: 'الاسم', name: 'name' }),
              mk('input', { label: 'البريد', name: 'email', type: 'email' }),
              mk('checkbox', { label: 'أوافق على استلام تفاصيل الفعالية', name: 'agree' }),
              mk('submit', { label: 'تأكيد التسجيل' })
            ])
          ])
        ], S.pad)
      ];
    }
  },
  {
    id: 'product-ar',
    ar: 'صفحة منتج',
    en: 'Product page',
    descAr: 'صورة + وصف + مميزات + شراء',
    descEn: 'Image + description + features + buy',
    lang: 'ar',
    build: function () {
      return [
        mk('navbar', { brand: 'منتجي', links: 'المنتج | #top\nالمميزات | #features' }),
        mk('section', { id: 'top' }, [
          mk('container', {}, [
            mk('row', {}, [
              mk('column', {}, [mk('image', { src: '', alt: 'صورة المنتج' }, null, { borderRadius: '18px', minHeight: '320px' })]),
              mk('column', {}, [
                mk('heading', { text: 'اسم المنتج', level: 1 }, null, { fontSize: '32px' }),
                mk('paragraph', { text: 'سطر واحد يشرح لماذا هذا المنتج مفيد لك.' }, null, { color: '#6b7280' }),
                mk('heading', { text: '٤٩٩ ج.م', level: 2 }, null, { fontSize: '26px', color: '#2563eb' }),
                mk('list', { items: 'ضمان سنة\nشحن مجاني\nإرجاع خلال ١٤ يوم' }),
                mk('row', {}, [mk('button', { label: 'أضف إلى السلة', href: '#' }), mk('button', { label: 'اسأل عن المنتج', href: 'https://wa.me/201223291624', variant: 'outline' })], { gap: '10px', marginTop: '12px' })
              ])
            ], { gap: '30px', alignItems: 'center' })
          ])
        ], { paddingTop: '40px', paddingBottom: '40px' }),
        mk('section', { id: 'features' }, [
          mk('container', {}, [
            mk('heading', { text: 'المميزات', level: 2 }),
            mk('accordion', { items: 'الخامة | مواد مقاومة للاستخدام اليومي.\nالمقاسات | ثلاثة مقاسات متاحة.\nالتوصيل | من ٢ إلى ٤ أيام عمل.' })
          ])
        ], { backgroundColor: '#f8fafc', paddingTop: '40px', paddingBottom: '48px' })
      ];
    }
  },
  {
    id: 'blank-ar',
    ar: 'صفحة بيضاء',
    en: 'Blank page',
    descAr: 'ابدأ من الصفر',
    descEn: 'Start from nothing',
    lang: 'ar',
    build: function () {
      return [mk('section', {}, [mk('container', {}, [])])];
    }
  }
];

export const BLOCKS = [
  {
    id: 'hero-center', ar: 'هيرو في الوسط', en: 'Centered hero',
    build: function () {
      return mk('hero', {}, [
        mk('container', {}, [
          mk('heading', { text: 'عنوان رئيسي قوي', level: 1 }, null, { fontSize: '40px', textAlign: 'center' }),
          mk('paragraph', { text: 'جملة توضح القيمة في سطرين.' }, null, { textAlign: 'center', color: '#6b7280' }),
          mk('row', {}, [mk('button', { label: 'ابدأ' })], { justifyContent: 'center' })
        ])
      ]);
    }
  },
  {
    id: 'hero-split', ar: 'هيرو مقسوم', en: 'Split hero',
    build: function () {
      return mk('section', {}, [
        mk('container', {}, [
          mk('row', {}, [
            mk('column', {}, [
              mk('heading', { text: 'نص على اليمين', level: 1 }, null, { fontSize: '34px' }),
              mk('paragraph', { text: 'وصف قصير للمنتج أو الخدمة.' }),
              mk('button', { label: 'اعرف أكثر' })
            ]),
            mk('column', {}, [mk('image', { src: '', alt: '' }, null, { minHeight: '240px', borderRadius: '16px' })])
          ], { alignItems: 'center', gap: '28px' })
        ])
      ]);
    }
  },
  {
    id: 'features-3', ar: 'ثلاث مميزات', en: 'Three features',
    build: function () {
      return mk('section', {}, [
        mk('container', {}, [
          mk('heading', { text: 'لماذا نحن؟', level: 2 }, null, { textAlign: 'center' }),
          mk('grid', { cols: 3 }, [1, 2, 3].map(function (i) {
            return mk('card', {}, [
              mk('icon', { name: 'star' }),
              mk('heading', { text: 'ميزة ' + i, level: 3 }, null, { fontSize: '18px' }),
              mk('paragraph', { text: 'شرح مختصر للميزة.' }, null, { color: '#6b7280', fontSize: '15px' })
            ]);
          }))
        ])
      ]);
    }
  },
  {
    id: 'features-2', ar: 'ميزتان بالصور', en: 'Two features with images',
    build: function () {
      return mk('section', {}, [
        mk('container', {}, [
          mk('row', {}, [
            mk('column', {}, [mk('image', { src: '', alt: '' }, null, { minHeight: '200px' })]),
            mk('column', {}, [mk('heading', { text: 'عنوان', level: 3 }, null, { fontSize: '22px' }), mk('paragraph', { text: 'نص الشرح.' })])
          ])
        ])
      ]);
    }
  },
  {
    id: 'cta', ar: 'دعوة للتواصل', en: 'Call to action',
    build: function () {
      return mk('section', {}, [
        mk('container', {}, [
          mk('card', {}, [
            mk('heading', { text: 'جاهز تبدأ؟', level: 2 }, null, { textAlign: 'center' }),
            mk('row', {}, [mk('button', { label: 'تواصل الآن', href: 'https://wa.me/201223291624' })], { justifyContent: 'center' })
          ], { padding: '36px', backgroundColor: '#eff6ff' })
        ])
      ]);
    }
  },
  {
    id: 'pricing', ar: 'بطاقات أسعار', en: 'Pricing cards',
    build: function () {
      return mk('section', {}, [
        mk('container', {}, [
          mk('heading', { text: 'الأسعار', level: 2 }, null, { textAlign: 'center' }),
          mk('grid', { cols: 3 }, [
            mk('card', {}, [mk('heading', { text: 'أساسي', level: 3 }, null, { fontSize: '18px' }), mk('heading', { text: '٠ ج.م', level: 4 }, null, { fontSize: '26px', color: '#2563eb' }), mk('list', { items: 'صفحة واحدة\nتصدير HTML' }), mk('button', { label: 'اختر', variant: 'outline' })]),
            mk('card', {}, [mk('heading', { text: 'احترافي', level: 3 }, null, { fontSize: '18px' }), mk('heading', { text: '٩٩ ج.م', level: 4 }, null, { fontSize: '26px', color: '#2563eb' }), mk('list', { items: 'صفحات غير محدودة\nقوالب\nدعم' }), mk('button', { label: 'اختر' })]),
            mk('card', {}, [mk('heading', { text: 'فريق', level: 3 }, null, { fontSize: '18px' }), mk('heading', { text: '٢٤٩ ج.م', level: 4 }, null, { fontSize: '26px', color: '#2563eb' }), mk('list', { items: 'كل الميزات\nحسابات متعددة' }), mk('button', { label: 'اختر', variant: 'outline' })])
          ])
        ])
      ]);
    }
  },
  {
    id: 'testimonial', ar: 'آراء عملاء', en: 'Testimonials',
    build: function () {
      return mk('section', {}, [
        mk('container', {}, [
          mk('heading', { text: 'ماذا قالوا؟', level: 2 }, null, { textAlign: 'center' }),
          mk('grid', { cols: 2 }, [
            mk('card', {}, [mk('blockquote', { text: 'شغل مرتب وسريع.', cite: 'عميل أول' })]),
            mk('card', {}, [mk('blockquote', { text: 'تعامل محترم ونتيجة أفضل من المتوقع.', cite: 'عميل ثانٍ' })])
          ])
        ])
      ]);
    }
  },
  {
    id: 'stats', ar: 'أرقام', en: 'Stats row',
    build: function () {
      return mk('section', {}, [
        mk('container', {}, [
          mk('row', {}, [
            mk('column', {}, [mk('heading', { text: '+١٢٠', level: 3 }, null, { fontSize: '30px', textAlign: 'center', color: '#2563eb' }), mk('paragraph', { text: 'مشروع منجز' }, null, { textAlign: 'center', color: '#6b7280', fontSize: '14px' })]),
            mk('column', {}, [mk('heading', { text: '٩٨٪', level: 3 }, null, { fontSize: '30px', textAlign: 'center', color: '#2563eb' }), mk('paragraph', { text: 'رضا العملاء' }, null, { textAlign: 'center', color: '#6b7280', fontSize: '14px' })]),
            mk('column', {}, [mk('heading', { text: '٤ سنوات', level: 3 }, null, { fontSize: '30px', textAlign: 'center', color: '#2563eb' }), mk('paragraph', { text: 'خبرة' }, null, { textAlign: 'center', color: '#6b7280', fontSize: '14px' })])
          ])
        ])
      ]);
    }
  },
  {
    id: 'team', ar: 'فريق العمل', en: 'Team',
    build: function () {
      return mk('section', {}, [
        mk('container', {}, [
          mk('heading', { text: 'الفريق', level: 2 }, null, { textAlign: 'center' }),
          mk('grid', { cols: 3 }, [1, 2, 3].map(function (i) {
            return mk('card', {}, [
              mk('avatar', { src: '', alt: 'عضو ' + i }, null, { marginLeft: 'auto', marginRight: 'auto' }),
              mk('heading', { text: 'الاسم', level: 3 }, null, { fontSize: '17px', textAlign: 'center' }),
              mk('paragraph', { text: 'الدور' }, null, { textAlign: 'center', color: '#6b7280', fontSize: '13px' })
            ]);
          }))
        ])
      ]);
    }
  },
  {
    id: 'faq-block', ar: 'أسئلة متكررة', en: 'FAQ',
    build: function () {
      return mk('section', {}, [
        mk('container', {}, [
          mk('heading', { text: 'أسئلة متكررة', level: 2 }),
          mk('accordion', { items: 'سؤال أول؟ | الجواب الأول.\nسؤال ثانٍ؟ | الجواب الثاني.' })
        ])
      ]);
    }
  },
  {
    id: 'contact-form', ar: 'نموذج تواصل', en: 'Contact form',
    build: function () {
      return mk('section', {}, [
        mk('container', {}, [
          mk('heading', { text: 'تواصل معنا', level: 2 }),
          mk('form', {}, [
            mk('input', { label: 'الاسم', name: 'name' }),
            mk('input', { label: 'البريد', name: 'email', type: 'email' }),
            mk('textarea', { label: 'الرسالة', name: 'message' }),
            mk('honeypot'),
            mk('submit', { label: 'إرسال' })
          ])
        ])
      ]);
    }
  },
  {
    id: 'gallery', ar: 'معرض صور', en: 'Gallery',
    build: function () {
      return mk('section', {}, [
        mk('container', {}, [
          mk('heading', { text: 'أعمالنا', level: 2 }, null, { textAlign: 'center' }),
          mk('grid', { cols: 3 }, [1, 2, 3, 4, 5, 6].map(function (i) {
            return mk('figure', { src: '', alt: 'صورة ' + i, caption: '' }, null, { minHeight: '160px' });
          }))
        ])
      ]);
    }
  },
  {
    id: 'footer-block', ar: 'تذييل كامل', en: 'Full footer',
    build: function () {
      return mk('footer', {}, [
        mk('container', {}, [
          mk('row', {}, [
            mk('column', {}, [mk('heading', { text: 'اسم الموقع', level: 3 }, null, { fontSize: '17px' }), mk('paragraph', { text: 'وصف قصير في سطر.' }, null, { fontSize: '13px', color: '#6b7280' })]),
            mk('column', {}, [mk('heading', { text: 'روابط', level: 3 }, null, { fontSize: '15px' }), mk('list', { items: 'الرئيسية\nالخدمات\nتواصل' })]),
            mk('column', {}, [mk('heading', { text: 'تواصل', level: 3 }, null, { fontSize: '15px' }), mk('social', { links: 'واتساب | https://wa.me/201223291624\nبريد | mailto:mi2584728@gmail.com' })])
          ])
        ])
      ]);
    }
  },
  {
    id: 'article-block', ar: 'مقدمة مقال', en: 'Article intro',
    build: function () {
      return mk('section', {}, [
        mk('container', {}, [
          mk('heading', { text: 'عنوان المقال', level: 1 }, null, { fontSize: '32px', maxWidth: '720px' }),
          mk('paragraph', { text: 'مقدمة قصيرة.' }, null, { maxWidth: '720px' }),
          mk('divider')
        ])
      ]);
    }
  }
];

export function templateById(id) {
  return TEMPLATES.find(function (tpl) { return tpl.id === id; }) || null;
}

export function blockById(id) {
  return BLOCKS.find(function (b) { return b.id === id; }) || null;
}

export function applyTemplate(tplId) {
  const tpl = templateById(tplId);
  if (!tpl) return null;
  return tpl.build();
}

export function buildBlock(blockId) {
  const block = blockById(blockId);
  if (!block) return null;
  return block.build();
}
