import { getRubricMaxPoints } from '../../domain/services/GradingService.js';
import { I18N } from '../../infrastructure/utils/i18n.js';

export function createClassworkUseCases(store) {
  return {
    addTopic(course, name) {
      course.topics.push({ id: 'tp_' + Date.now(), name });
      store.commit();
    },

    createWork(course, payload) {
      const {
        type,
        title,
        instructions,
        topicId,
        periodId,
        maxPoints,
        dueDate,
        includeRubric,
        assigneeIds,
        status,
        scheduledFor
      } = payload;

      const subs = {};
      if (type !== 'material') {
        const targetList = assigneeIds
          ? course.students.filter((st) => assigneeIds.includes(st.id))
          : course.students;
        targetList.forEach((st) => {
          subs[st.id] = {
            state: 'ASSIGNED',
            content: '',
            grade: null,
            feedback: '',
            rubricScores: {},
            submittedAt: null
          };
        });
      }

      const pts = type === 'material' ? 0 : Number(maxPoints) || 100;
      const item = {
        id: 'cw_' + Date.now(),
        type,
        status: status || 'PUBLISHED',
        scheduledFor: scheduledFor || null,
        assigneeIds: assigneeIds || null,
        title,
        instructions:
          instructions ||
          (store.isRtl()
            ? 'يرجى اتباع الإرشادات المذكورة في المحاضرة.'
            : 'Please follow the lecture guidelines.'),
        topicId: topicId || null,
        periodId: periodId || null,
        categoryId: course.categories?.[0]?.id || null,
        maxPoints: pts,
        dueDate: type === 'material' ? null : dueDate || null,
        attachment: null,
        quizQuestions:
          type === 'quiz'
            ? [
                {
                  id: 'qq_init_' + Date.now(),
                  qType: 'mcq',
                  prompt: {
                    ar: 'سؤال تجريبي 1: اختر الإجابة الصحيحة',
                    en: 'Sample Question 1: Choose the correct answer'
                  },
                  options: [
                    { ar: 'الخيار الأول (صحيح)', en: 'Option A (Correct)' },
                    { ar: 'الخيار الثاني', en: 'Option B' },
                    { ar: 'الخيار الثالث', en: 'Option C' }
                  ],
                  correctIndex: 0,
                  points: Math.round(pts / 2)
                },
                {
                  id: 'qq_init2_' + Date.now(),
                  qType: 'mcq',
                  prompt: {
                    ar: 'سؤال تجريبي 2: اختر الإجابة الأدق',
                    en: 'Sample Question 2: Pick the best answer'
                  },
                  options: [
                    { ar: 'الخيار أ', en: 'Option A' },
                    { ar: 'الخيار ب (صحيح)', en: 'Option B (Correct)' },
                    { ar: 'الخيار ج', en: 'Option C' }
                  ],
                  correctIndex: 1,
                  points: pts - Math.round(pts / 2)
                }
              ]
            : [],
        rubric:
          type !== 'material' && includeRubric
            ? [
                {
                  id: 'rc_init_' + Date.now(),
                  title: { ar: 'اكتمال المتطلبات والدقة', en: 'Completeness & Accuracy' },
                  levels: [
                    {
                      label: { ar: 'ممتاز', en: 'Excellent' },
                      points: pts,
                      desc: { ar: 'عمل متكامل ودقيق', en: 'Thorough and accurate work' }
                    },
                    {
                      label: { ar: 'جيد', en: 'Good' },
                      points: Math.round(pts * 0.8),
                      desc: { ar: 'جيد مع بعض الملاحظات', en: 'Solid with minor gaps' }
                    },
                    {
                      label: { ar: 'يحتاج تحسين', en: 'Needs Work' },
                      points: Math.round(pts * 0.5),
                      desc: { ar: 'يحتاج تحسيناً إضافياً', en: 'Needs further improvement' }
                    }
                  ]
                }
              ]
            : [],
        submissions: subs
      };

      course.courseWork.unshift(item);

      if (item.status === 'PUBLISHED') {
        const key = 'type' + type[0].toUpperCase() + type.slice(1);
        course.announcements.unshift({
          id: 'an_' + Date.now(),
          status: 'PUBLISHED',
          author: store.state.currentUser.teacher.name,
          date: new Date().toISOString().slice(0, 16).replace('T', ' '),
          text: {
            ar: `تم نشر ${I18N.ar[key]} جديد: «${title}»`,
            en: `Published new ${I18N.en[key]}: "${title}"`
          },
          attachment: null,
          comments: []
        });
      }

      store.commit();
      return item;
    },

    publishWorkNow(course, cwId) {
      const cw = course.courseWork.find((x) => x.id === cwId);
      if (!cw) return;
      cw.status = 'PUBLISHED';
      cw.scheduledFor = null;
      store.commit();
    },

    reusePost(targetCourse, sourceCw) {
      const cloned = JSON.parse(JSON.stringify(sourceCw));
      cloned.id = 'cw_' + Date.now();
      cloned.topicId = targetCourse.topics[0]?.id || null;
      cloned.status = 'DRAFT';
      cloned.scheduledFor = null;
      cloned.submissions = {};
      if (cloned.type !== 'material') {
        targetCourse.students.forEach((st) => {
          cloned.submissions[st.id] = {
            state: 'ASSIGNED',
            content: '',
            grade: null,
            feedback: '',
            rubricScores: {},
            submittedAt: null
          };
        });
      }
      targetCourse.courseWork.unshift(cloned);
      store.commit();
    },

    saveRubric(cw, draftRubric) {
      cw.rubric = draftRubric;
      const syncedMax = getRubricMaxPoints(draftRubric);
      if (syncedMax > 0) cw.maxPoints = syncedMax;
      store.commit();
    },

    saveQuizQuestions(cw, draftQuestions) {
      cw.quizQuestions = draftQuestions;
      const total = draftQuestions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);
      if (total > 0) cw.maxPoints = total;
      store.commit();
    }
  };
}
