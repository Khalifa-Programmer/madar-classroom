# مَدار (Madar Classroom LMS) — Clean Architecture + Supabase

منصة فصول دراسية عصرية ثنائية اللغة (عربي RTL / إنجليزي LTR) مُعاد هيكلتها وفق مبادئ **Clean Architecture** و**Clean Code** مع جاهزية كاملة للربط بـ **Supabase** والنشر على **Vercel** أو **Netlify**.

## الهيكلية المعمارية (Clean Architecture)

```text
madar-classroom/
├── index.html                        # نقطة الدخول HTML
├── package.json                      # حزم Vite و @supabase/supabase-js
├── vite.config.js                    # إعدادات البناء
├── vercel.json                       # إعدادات النشر على Vercel
├── netlify.toml                      # إعدادات النشر البديلة على Netlify
├── .env.example                      # قالب متغيرات بيئة Supabase
├── supabase/
│   ├── schema.sql                    # هيكل الجداول + RLS + الفهارس + Storage
│   └── seed.sql                      # بيانات تجريبية اختيارية
└── src/
    ├── main.js                       # Composition Root (حقن التبعيات وتشغيل التطبيق)
    ├── styles/main.css               # الأنماط المخصصة وحركات RTL/LTR
    ├── domain/                       # الطبقة 1: منطق الأعمال الأساسي (بدون تبعيات خارجية)
    │   ├── constants/                # الألوان، الأدوار، حالات التسليم
    │   ├── entities/                 # مصانع الكيانات (Course, CourseWork, Submission)
    │   ├── services/                 # حساب الدرجات، التصحيح التلقائي للاختبارات، التصفية
    │   └── repositories/             # عقد المستودع ICourseRepository
    ├── application/                  # الطبقة 2: حالات الاستخدام وإدارة الحالة
    │   ├── state/                    # AppStore + seedData
    │   └── useCases/                 # Auth, Course, Stream, Classwork, Submission, People, Drive
    ├── infrastructure/               # الطبقة 3: Supabase والتخزين المحلي والترجمة
    │   ├── config/env.js             # قراءة متغيرات البيئة بأمان
    │   ├── supabase/supabaseClient.js# عميل Supabase الموحد
    │   ├── repositories/             # SupabaseRepository + LocalStorageRepository + Factory
    │   └── utils/                    # i18n, dom, svgBanner
    └── presentation/                 # الطبقة 4: واجهة المستخدم والعروض والنوافذ
        ├── components/               # Header, Sidebar, Modal, Toast
        ├── views/                    # Auth, Home, Todo, Calendar, Archived + تبويبات الفصل
        └── modals/                   # AssignmentDrawer, Class, Classwork, Builders, Meet
```

## التشغيل المحلي

```bash
npm install
cp .env.example .env
npm run dev
```

## إعداد قاعدة بيانات Supabase

1. أنشئ مشروعاً جديداً في [Supabase](https://supabase.com/dashboard).
2. افتح **SQL Editor** وشغّل محتوى الملف `supabase/schema.sql` (ثم `supabase/seed.sql` اختيارياً).
3. من **Project Settings → API** انسخ `Project URL` و`anon public key` وأضفهما في `.env` (أو في إعدادات Environment Variables على Vercel):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. عند عدم توفر مفاتيح Supabase يعمل التطبيق تلقائياً في الوضع التجريبي المحلي (`LocalStorage`)، وبمجرد إضافة المفاتيح يتحول تلقائياً للمزامنة مع Supabase وStorage.

## النشر على Vercel

1. ارفع المستودع إلى GitHub.
2. في [Vercel](https://vercel.com/new) اختر **Import Git Repository**.
3. أضف متغيرات البيئة `VITE_SUPABASE_URL` و`VITE_SUPABASE_ANON_KEY` ثم اضغط **Deploy**.
