export function getInitialState() {
  return {
    authenticated: false,
    lang: 'ar', // 'ar' (RTL) | 'en' (LTR)
    role: 'teacher',
    driveFolderFilter: 'all',
    darkMode: false,
    view: 'home',
    selectedClassId: null,
    classTab: 'stream',
    searchQuery: '',
    todoFilter: 'pending',
    selectedTopicFilter: 'all',
    selectedPeriodFilter: 'all',
    currentUser: {
      teacher: { id: 't1', name: { ar: 'د. طارق المنصور', en: 'Dr. Tariq Al-Mansour' }, initials: { ar: 'طم', en: 'TM' }, email: 'tariq.mansour@madar.edu' },
      student: { id: 's1', name: { ar: 'سارة العتيبي', en: 'Sara Al-Otaibi' }, initials: { ar: 'سع', en: 'SO' }, email: 'sara.otaibi@madar.edu' }
    },
    courses: [
      {
        id: 'c1',
        name: { ar: 'هندسة البرمجيات الحديثة', en: 'Modern Software Engineering' },
        section: { ar: 'الشعبة أ — فصل الخريف 2026', en: 'Section A — Fall 2026' },
        subject: { ar: 'علوم الحاسب', en: 'Computer Science' },
        room: { ar: 'قاعة الابتكار 204', en: 'Innovation Hall 204' },
        code: 'MDR-409',
        theme: 'emerald',
        meetLink: 'https://meet.madar.edu/mdr-409-live',
        meetVisible: true,
        driveFiles: [
          { id: 'df1', name: 'Clean_Architecture_Guide.pdf', folder: 'lectures', sizeKb: 1420, uploadedBy: { ar: 'د. طارق المنصور', en: 'Dr. Tariq Al-Mansour' }, date: '2026-11-24', copyForEach: false, dataUrl: null },
          { id: 'df2', name: 'Architecture_Template.docx', folder: 'templates', sizeKb: 380, uploadedBy: { ar: 'د. طارق المنصور', en: 'Dr. Tariq Al-Mansour' }, date: '2026-11-23', copyForEach: true, dataUrl: null },
          { id: 'df3', name: 'Sara_Decomposition_Report.pdf', folder: 'submissions', sizeKb: 890, uploadedBy: { ar: 'سارة العتيبي', en: 'Sara Al-Otaibi' }, date: '2026-11-25', copyForEach: false, dataUrl: null }
        ],
        archived: false,
        gradingMode: 'weighted',
        gradingScale: 'letter',
        gradingPeriods: [
          { id: 'gp1', name: { ar: 'الفترة الأولى (منتصف الفصل)', en: 'Term 1 (Midterm)' } },
          { id: 'gp2', name: { ar: 'الفترة الثانية (نهاية الفصل)', en: 'Term 2 (Final)' } }
        ],
        categories: [
          { id: 'cat1', name: { ar: 'المشاريع والتطبيقات', en: 'Projects & Labs' }, weight: 50 },
          { id: 'cat2', name: { ar: 'الاختبارات القصيرة', en: 'Quizzes' }, weight: 30 },
          { id: 'cat3', name: { ar: 'الواجبات الأسبوعية', en: 'Weekly Homework' }, weight: 20 }
        ],
        teachers: [
          { id: 't1', name: { ar: 'د. طارق المنصور', en: 'Dr. Tariq Al-Mansour' }, email: 'tariq.mansour@madar.edu', primary: true },
          { id: 't2', name: { ar: 'م. ريم الحربي', en: 'Eng. Reem Al-Harbi' }, email: 'reem.harbi@madar.edu', primary: false }
        ],
        students: [
          { id: 's1', name: { ar: 'سارة العتيبي', en: 'Sara Al-Otaibi' }, email: 'sara.otaibi@madar.edu' },
          { id: 's2', name: { ar: 'عمر الزهراني', en: 'Omar Al-Zahrani' }, email: 'omar.zahrani@madar.edu' },
          { id: 's3', name: { ar: 'ليان القحطاني', en: 'Layan Al-Qahtani' }, email: 'layan.qahtani@madar.edu' },
          { id: 's4', name: { ar: 'يوسف الشمري', en: 'Yousef Al-Shammari' }, email: 'yousef.shammari@madar.edu' }
        ],
        studentGroups: [
          { id: 'grp1', name: { ar: 'مجموعة المشروع المتقدم', en: 'Advanced Project Group' }, memberIds: ['s1', 's2'] },
          { id: 'grp2', name: { ar: 'مجموعة الدعم الإضافي', en: 'Extra Support Group' }, memberIds: ['s3', 's4'] }
        ],
        topics: [
          { id: 'tp1', name: { ar: 'الوحدة 1: المعمارية النظيفة والتفكيك', en: 'Unit 1: Clean Architecture & Decomposition' } },
          { id: 'tp2', name: { ar: 'الوحدة 2: تصميم واجهات البرمجة REST', en: 'Unit 2: RESTful API Design' } }
        ],
        announcements: [
          {
            id: 'a_sched1',
            status: 'SCHEDULED',
            scheduledFor: '2026-11-30 08:00',
            author: { ar: 'د. طارق المنصور', en: 'Dr. Tariq Al-Mansour' },
            date: '2026-11-25 20:00',
            text: {
              ar: 'تذكير مجدول: ستفتح بوابة تسليم المشروع النهائي صباح الإثنين الساعة 8:00 صباحاً.',
              en: 'Scheduled reminder: The final project submission window opens Monday at 8:00 AM.'
            },
            attachment: null,
            comments: []
          },
          {
            id: 'a1',
            status: 'PUBLISHED',
            author: { ar: 'د. طارق المنصور', en: 'Dr. Tariq Al-Mansour' },
            date: '2026-11-24 10:30',
            text: {
              ar: 'أهلاً بالجميع! تم رفع شرائح محاضرة الهندسة العكسية وتصميم النماذج الأولية. يرجى مراجعة معايير التقييم قبل تسليم المشروع المصغّر يوم الأحد.',
              en: 'Hello everyone! Slides from our Reverse Engineering & Prototyping lecture are now uploaded. Please review the rubric before Sunday\'s mini-project deadline.'
            },
            attachment: 'Clean_Architecture_Guide.pdf',
            comments: [
              {
                id: 'cm1',
                author: { ar: 'سارة العتيبي', en: 'Sara Al-Otaibi' },
                date: '2026-11-24 11:15',
                text: { ar: 'شكراً دكتور، هل نعتمد مخطط العلاقات بصيغة SVG داخل التقرير؟', en: 'Thanks Doctor! Should we embed the page relationship graph as SVG in the report?' }
              },
              {
                id: 'cm2',
                author: { ar: 'د. طارق المنصور', en: 'Dr. Tariq Al-Mansour' },
                date: '2026-11-24 11:40',
                text: { ar: 'نعم يا سارة، SVG أو Mermaid مقبولان تماماً.', en: 'Yes Sara, either inline SVG or Mermaid works great.' }
              }
            ]
          }
        ],
        courseWork: [
          {
            id: 'cw1',
            type: 'assignment',
            periodId: 'gp2',
            title: { ar: 'تحليل معماري لتطبيق ويب تعليمي', en: 'Architectural Breakdown of an EdTech Web App' },
            instructions: {
              ar: 'اختر منصة تعليمية وحلّل بنية الصفحات، نماذج البيانات، وآلة حالة التسليمات، ثم أرفق رابط التقرير أو ملخصاً تنفيذياً.',
              en: 'Select an LMS platform, map its page hierarchy, data models, and submission state machine, then attach your report link or summary.'
            },
            topicId: 'tp1',
            categoryId: 'cat1',
            maxPoints: 100,
            dueDate: '2026-11-29',
            attachment: 'Architecture_Template.docx',
            rubric: [
              {
                id: 'r1',
                title: { ar: 'دقة التفكيك المعماري والأدلة', en: 'Architectural Decomposition & Evidence' },
                levels: [
                  { label: { ar: 'ممتاز', en: 'Excellent' }, points: 40, desc: { ar: 'فصل واضح بين الأدلة المرصودة والمنطق المستنتج', en: 'Clear separation of observed evidence & inferred logic' } },
                  { label: { ar: 'جيد', en: 'Good' }, points: 32, desc: { ar: 'تغطية معظم الكيانات مع نقص طفيف في التوثيق', en: 'Covers core entities with minor documentation gaps' } },
                  { label: { ar: 'يحتاج تحسين', en: 'Needs Work' }, points: 20, desc: { ar: 'تحليل سطحي دون عقود API واضحة', en: 'Surface-level breakdown lacking API contracts' } }
                ]
              },
              {
                id: 'r2',
                title: { ar: 'مخطط علاقات الصفحات وتدفق الحالة', en: 'Page Graph & State Flow' },
                levels: [
                  { label: { ar: 'ممتاز', en: 'Excellent' }, points: 35, desc: { ar: 'مخطط متكامل يربط كل الشاشات بحالات التسليم', en: 'Complete graph linking all views & submission states' } },
                  { label: { ar: 'جيد', en: 'Good' }, points: 28, desc: { ar: 'مخطط واضح مع إغفال بعض الحالات الحدية', en: 'Clear diagram missing a few edge states' } },
                  { label: { ar: 'يحتاج تحسين', en: 'Needs Work' }, points: 15, desc: { ar: 'مخطط غير مكتمل أو غامض', en: 'Incomplete or unclear navigation flow' } }
                ]
              },
              {
                id: 'r3',
                title: { ar: 'جودة العرض وتجربة المستخدم المقترحة', en: 'UX Critique & Presentation Clarity' },
                levels: [
                  { label: { ar: 'ممتاز', en: 'Excellent' }, points: 25, desc: { ar: 'مقترحات تحسين عملية ومبررة بوضوح', en: 'Actionable UX improvements backed by rationale' } },
                  { label: { ar: 'جيد', en: 'Good' }, points: 20, desc: { ar: 'عرض منظم مع مقترحات عامة', en: 'Well-organized with general suggestions' } },
                  { label: { ar: 'يحتاج تحسين', en: 'Needs Work' }, points: 10, desc: { ar: 'تنظيم ضعيف أو غياب المراجعة البصرية', en: 'Weak structure or missing UX review' } }
                ]
              }
            ],
            submissions: {
              s1: { state: 'TURNED_IN', content: 'https://docs.madar.edu/sara-arch', grade: null, feedback: '', rubricScores: {}, submittedAt: '2026-11-25 14:20' },
              s2: { state: 'RETURNED', content: 'Full decomposition report attached.', grade: 92, feedback: 'Clear separation of observed evidence and inferred logic.', rubricScores: { r1: 40, r2: 32, r3: 20 }, submittedAt: '2026-11-24 19:00' },
              s3: { state: 'ASSIGNED', content: '', grade: null, feedback: '', submittedAt: null },
              s4: { state: 'TURNED_IN', content: 'Repository and interactive diagram ready for review.', grade: null, feedback: '', submittedAt: '2026-11-25 18:10' }
            }
          },
          {
            id: 'cw2',
            type: 'quiz',
            periodId: 'gp1',
            title: { ar: 'اختبار قصير: عقود REST وحالات HTTP', en: 'Quiz: REST Contracts & HTTP Status Codes' },
            instructions: {
              ar: 'أجب عن الأسئلة الخمسة المتعلقة بتصميم نقاط النهاية وإدارة الصلاحيات (RBAC).',
              en: 'Answer the 5 short questions covering endpoint design and role-based access control (RBAC).'
            },
            topicId: 'tp2',
            categoryId: 'cat2',
            maxPoints: 20,
            dueDate: '2026-11-27',
            attachment: 'Short_Quiz_Form',
            quizQuestions: [
              {
                id: 'q1',
                qType: 'mcq',
                prompt: { ar: 'أي رمز حالة HTTP يدل على إنشاء مورد جديد بنجاح؟', en: 'Which HTTP status code indicates a resource was successfully created?' },
                options: [
                  { ar: '200 OK', en: '200 OK' },
                  { ar: '201 Created', en: '201 Created' },
                  { ar: '204 No Content', en: '204 No Content' }
                ],
                correctIndex: 1,
                points: 5
              },
              {
                id: 'q2',
                qType: 'tf',
                prompt: { ar: 'صح أم خطأ: طريقة GET في HTTP تُعد آمنة (Safe) ولا تغيّر حالة البيانات على الخادم.', en: 'True or False: HTTP GET is considered a Safe method and does not mutate server state.' },
                correctBool: true,
                points: 5
              },
              {
                id: 'q3',
                qType: 'multi',
                prompt: { ar: 'اختر جميع طرق HTTP التي تُستخدم لتعديل مورد قائم في REST:', en: 'Select ALL HTTP methods used to update an existing resource in REST:' },
                options: [
                  { ar: 'PUT', en: 'PUT' },
                  { ar: 'PATCH', en: 'PATCH' },
                  { ar: 'GET', en: 'GET' }
                ],
                correctIndices: [0, 1],
                points: 5
              },
              {
                id: 'q4',
                qType: 'short',
                prompt: { ar: 'ما رمز الحالة الرقمي (3 أرقام) الذي يعيده الخادم عند منع الوصول لعدم توفر الصلاحية؟', en: 'What 3-digit HTTP status code is returned when access is forbidden due to missing permissions?' },
                acceptedAnswer: '403',
                points: 5
              }
            ],
            submissions: {
              s1: { state: 'RETURNED', content: 'Auto-graded quiz submission', grade: 15, quizAnswers: { q1: 1, q2: true, q3: [0, 1], q4: '401' }, feedback: 'Great job! Review 401 vs 403.', submittedAt: '2026-11-22 16:00' },
              s2: { state: 'RETURNED', content: 'Auto-graded quiz submission', grade: 15, quizAnswers: { q1: 1, q2: true, q3: [0], q4: '403' }, feedback: 'Both PUT and PATCH update resources.', submittedAt: '2026-11-22 16:10' },
              s3: { state: 'RETURNED', content: 'Auto-graded quiz submission', grade: 20, quizAnswers: { q1: 1, q2: true, q3: [0, 1], q4: '403' }, feedback: 'Perfect score!', submittedAt: '2026-11-22 15:45' },
              s4: { state: 'MISSING', content: '', grade: null, quizAnswers: {}, feedback: '', submittedAt: null }
            }
          },
          {
            id: 'cw3',
            type: 'material',
            title: { ar: 'مرجع شامل: أنماط التصميم الحديثة للويب', en: 'Reference Guide: Modern Web UI Patterns' },
            instructions: {
              ar: 'قراءة إثرائية اختيارية تغطي فصل الاهتمامات وإدارة الحالة على الواجهة الأمامية.',
              en: 'Optional reference reading on separation of concerns and client-side state management.'
            },
            topicId: 'tp1',
            categoryId: null,
            maxPoints: 0,
            dueDate: null,
            attachment: 'Web_Patterns_2026.pdf',
            submissions: {}
          }
        ]
      },
      {
        id: 'c2',
        name: { ar: 'تصميم تجربة المستخدم UI/UX', en: 'UI/UX Product Design' },
        section: { ar: 'المسار الإبداعي — المجموعة 2', en: 'Creative Track — Cohort 2' },
        subject: { ar: 'التصميم التفاعلي', en: 'Interaction Design' },
        room: { ar: 'معمل التصميم B12', en: 'Design Studio B12' },
        code: 'UX-882',
        theme: 'indigo',
        archived: false,
        gradingMode: 'total',
        categories: [
          { id: 'cat_u1', name: { ar: 'النماذج التفاعلية', en: 'Interactive Prototypes' }, weight: 60 },
          { id: 'cat_u2', name: { ar: 'بحوث المستخدمين', en: 'User Research' }, weight: 40 }
        ],
        teachers: [
          { id: 't1', name: { ar: 'د. طارق المنصور', en: 'Dr. Tariq Al-Mansour' }, email: 'tariq.mansour@madar.edu', primary: true }
        ],
        students: [
          { id: 's1', name: { ar: 'سارة العتيبي', en: 'Sara Al-Otaibi' }, email: 'sara.otaibi@madar.edu' },
          { id: 's2', name: { ar: 'عمر الزهراني', en: 'Omar Al-Zahrani' }, email: 'omar.zahrani@madar.edu' },
          { id: 's3', name: { ar: 'ليان القحطاني', en: 'Layan Al-Qahtani' }, email: 'layan.qahtani@madar.edu' }
        ],
        topics: [
          { id: 'tp_u1', name: { ar: 'نظم التصميم والتباين اللوني', en: 'Design Systems & RTL/LTR Layouts' } }
        ],
        announcements: [
          {
            id: 'a_u1',
            author: { ar: 'د. طارق المنصور', en: 'Dr. Tariq Al-Mansour' },
            date: '2026-11-23 09:00',
            text: {
              ar: 'تذكير: جلسة نقد التصاميم الأسبوعية ستكون غداً الساعة 11 صباحاً، جهزوا روابط النماذج الأولية.',
              en: 'Reminder: Our weekly design critique is tomorrow at 11:00 AM. Have your interactive prototype links ready.'
            },
            attachment: null,
            comments: []
          }
        ],
        courseWork: [
          {
            id: 'cw_u1',
            type: 'assignment',
            title: { ar: 'إعادة تصميم لوحة تحكم تعليمية بدعم RTL/LTR', en: 'Redesign an LMS Dashboard with RTL/LTR Support' },
            instructions: {
              ar: 'قدّم نظام ألوان متباين (AAA) وهيكلاً متجاوباً لصفحة الفصول والدرجات مع شرح قرارات التصميم.',
              en: 'Deliver a high-contrast color palette and bidirectional RTL/LTR layout for the dashboard and gradebook.'
            },
            topicId: 'tp_u1',
            categoryId: 'cat_u1',
            maxPoints: 50,
            dueDate: '2026-12-02',
            attachment: 'WCAG_Contrast_Checklist.pdf',
            rubric: [
              {
                id: 'ru1',
                title: { ar: 'التباين اللوني وسهولة القراءة (WCAG)', en: 'Color Contrast & Readability (WCAG)' },
                levels: [
                  { label: { ar: 'ممتاز', en: 'Excellent' }, points: 25, desc: { ar: 'تباين AAA متسق في الوضعين النهاري والليلي', en: 'Consistent AAA contrast in light & dark themes' } },
                  { label: { ar: 'جيد', en: 'Good' }, points: 20, desc: { ar: 'تباين جيد مع ملاحظات طفيفة', en: 'Good readability with minor tweaks needed' } },
                  { label: { ar: 'يحتاج تحسين', en: 'Needs Work' }, points: 12, desc: { ar: 'ألوان متداخلة أو صعبة القراءة', en: 'Low contrast or clashing colors' } }
                ]
              },
              {
                id: 'ru2',
                title: { ar: 'تجاوب التصميم ودعم RTL/LTR', en: 'Responsiveness & RTL/LTR Mirroring' },
                levels: [
                  { label: { ar: 'ممتاز', en: 'Excellent' }, points: 25, desc: { ar: 'انسيابية كاملة على الجوال وسطح المكتب بالاتجاهين', en: 'Seamless mobile/desktop mirroring in both directions' } },
                  { label: { ar: 'جيد', en: 'Good' }, points: 18, desc: { ar: 'تجاوب جيد مع اختلالات بسيطة في الأيقونات', en: 'Solid layout with minor icon alignment issues' } },
                  { label: { ar: 'يحتاج تحسين', en: 'Needs Work' }, points: 10, desc: { ar: 'تداخل عناصر عند تبديل الاتجاه', en: 'Layout breaks when toggling direction' } }
                ]
              }
            ],
            submissions: {
              s1: { state: 'ASSIGNED', content: '', grade: null, feedback: '', submittedAt: null },
              s2: { state: 'TURNED_IN', content: 'https://figma.example/omar-rtl', grade: null, feedback: '', submittedAt: '2026-11-25 12:00' },
              s3: { state: 'RETURNED', content: 'Uploaded color tokens and responsive screens.', grade: 48, feedback: 'Great visual harmony and crisp readability.', submittedAt: '2026-11-24 21:00' }
            }
          }
        ]
      },
      {
        id: 'c3',
        name: { ar: 'الذكاء الاصطناعي وتعلم الآلة', en: 'Artificial Intelligence & ML' },
        section: { ar: 'المستوى المتقدم — شعبة 1', en: 'Advanced Track — Section 1' },
        subject: { ar: 'علوم البيانات', en: 'Data Science' },
        room: { ar: 'مختبر البيانات 301', en: 'Data Lab 301' },
        code: 'AI-315',
        theme: 'amber',
        archived: false,
        gradingMode: 'total',
        categories: [],
        teachers: [
          { id: 't1', name: { ar: 'د. طارق المنصور', en: 'Dr. Tariq Al-Mansour' }, email: 'tariq.mansour@madar.edu', primary: true }
        ],
        students: [
          { id: 's1', name: { ar: 'سارة العتيبي', en: 'Sara Al-Otaibi' }, email: 'sara.otaibi@madar.edu' },
          { id: 's4', name: { ar: 'يوسف الشمري', en: 'Yousef Al-Shammari' }, email: 'yousef.shammari@madar.edu' }
        ],
        topics: [
          { id: 'tp_a1', name: { ar: 'نماذج التصنيف والتقييم', en: 'Classification & Model Evaluation' } }
        ],
        announcements: [],
        courseWork: [
          {
            id: 'cw_a1',
            type: 'question',
            title: { ar: 'سؤال نقاشي: كيف نوازن بين الدقة وقابلية التفسير؟', en: 'Discussion: Balancing Accuracy vs. Interpretability' },
            instructions: {
              ar: 'اكتب فقرة مركزة (100–150 كلمة) توضح فيها متى تفضل شجرة قرارات على شبكة عصبية عميقة.',
              en: 'Write a concise paragraph (100–150 words) explaining when you would choose a decision tree over a deep neural network.'
            },
            topicId: 'tp_a1',
            categoryId: null,
            maxPoints: 10,
            dueDate: '2026-11-28',
            attachment: null,
            submissions: {
              s1: { state: 'RETURNED', content: 'In healthcare and credit scoring, auditability and legal explainability outweigh marginal accuracy gains.', grade: 10, feedback: 'Concise and persuasive argument.', submittedAt: '2026-11-24 13:15' },
              s4: { state: 'ASSIGNED', content: '', grade: null, feedback: '', submittedAt: null }
            }
          }
        ]
      },
      {
        id: 'c4',
        name: { ar: 'أساسيات قواعد البيانات SQL', en: 'Database Fundamentals (SQL)' },
        section: { ar: 'فصل الربيع 2026 (مؤرشف)', en: 'Spring 2026 (Archived)' },
        subject: { ar: 'نظم المعلومات', en: 'Information Systems' },
        room: { ar: 'قاعة 108', en: 'Room 108' },
        code: 'DB-101',
        theme: 'slate',
        archived: true,
        gradingMode: 'total',
        categories: [],
        teachers: [
          { id: 't1', name: { ar: 'د. طارق المنصور', en: 'Dr. Tariq Al-Mansour' }, email: 'tariq.mansour@madar.edu', primary: true }
        ],
        students: [
          { id: 's1', name: { ar: 'سارة العتيبي', en: 'Sara Al-Otaibi' }, email: 'sara.otaibi@madar.edu' }
        ],
        topics: [],
        announcements: [],
        courseWork: []
      }
    ]
  };
}
