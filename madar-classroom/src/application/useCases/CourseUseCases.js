import { I18N } from '../../infrastructure/utils/i18n.js';

export function createCourseUseCases(store) {
  return {
    createCourse({ name, section, room, theme }) {
      const isRtl = store.isRtl();
      const code = 'MDR-' + Math.floor(100 + Math.random() * 900);
      const newCourse = {
        id: 'c_' + Date.now(),
        name,
        section: section || (isRtl ? 'الفصل الحالي 2026' : 'Fall Term 2026'),
        subject: isRtl ? 'مقرر دراسي' : 'Course',
        room: room || (isRtl ? 'عن بُعد' : 'Online'),
        code,
        theme: theme || 'emerald',
        meetLink: `https://meet.madar.edu/${code.toLowerCase()}-live`,
        meetVisible: true,
        driveFiles: [],
        archived: false,
        gradingMode: 'total',
        gradingScale: 'numeric',
        categories: [],
        teachers: [{ ...store.state.currentUser.teacher, primary: true }],
        students: [
          {
            id: 's1',
            name: { ar: 'سارة العتيبي', en: 'Sara Al-Otaibi' },
            email: 'sara.otaibi@madar.edu'
          }
        ],
        studentGroups: [],
        topics: [{ id: 'tp_' + Date.now(), name: { ar: 'الوحدة الأولى', en: 'Unit 1' } }],
        announcements: [],
        courseWork: []
      };

      store.state.courses.unshift(newCourse);
      store.state.view = 'class';
      store.state.selectedClassId = newCourse.id;
      store.state.classTab = 'stream';
      store.commit();
      return newCourse;
    },

    joinCourseByCode(rawCode) {
      const code = rawCode.trim().toUpperCase();
      const existing = store.state.courses.find(
        (c) => c.code.toUpperCase() === code && !c.archived
      );
      if (existing) {
        store.state.view = 'class';
        store.state.selectedClassId = existing.id;
        store.state.classTab = 'stream';
        store.notify();
        return { course: existing, created: false };
      }

      const created = {
        id: 'c_' + Date.now(),
        name: { ar: `فصل مشترك (${code})`, en: `Joined Class (${code})` },
        section: { ar: 'انضمام بالكود', en: 'Joined via Code' },
        subject: { ar: 'مساق مفتوح', en: 'Open Course' },
        room: { ar: 'قاعة افتراضية', en: 'Virtual Room' },
        code,
        theme: 'rose',
        meetLink: `https://meet.madar.edu/${code.toLowerCase()}-live`,
        meetVisible: true,
        driveFiles: [],
        archived: false,
        gradingMode: 'total',
        gradingScale: 'numeric',
        categories: [],
        teachers: [
          {
            id: 't9',
            name: { ar: 'د. نورة السالم', en: 'Dr. Noura Al-Salem' },
            email: 'noura@madar.edu',
            primary: true
          }
        ],
        students: [{ ...store.state.currentUser.student }],
        studentGroups: [],
        topics: [{ id: 'tp_j1', name: { ar: 'المقدمة والمصادر', en: 'Introduction & Resources' } }],
        announcements: [
          {
            id: 'aj1',
            status: 'PUBLISHED',
            author: { ar: 'د. نورة السالم', en: 'Dr. Noura Al-Salem' },
            date: '2026-11-25 12:00',
            text: { ar: 'مرحباً بك في الفصل الجديد!', en: 'Welcome to the new class!' },
            attachment: null,
            comments: []
          }
        ],
        courseWork: []
      };

      store.state.courses.unshift(created);
      store.state.view = 'class';
      store.state.selectedClassId = created.id;
      store.state.classTab = 'stream';
      store.commit();
      return { course: created, created: true };
    },

    copyCourse(sourceCourse) {
      const newCode = 'MDR-' + Math.floor(100 + Math.random() * 900);
      const cloneName =
        typeof sourceCourse.name === 'object'
          ? {
              ar: `${sourceCourse.name.ar} ${I18N.ar.copySuffix}`,
              en: `${sourceCourse.name.en} ${I18N.en.copySuffix}`
            }
          : `${sourceCourse.name} ${store.t('copySuffix')}`;

      const topicMap = {};
      const clonedTopics = (sourceCourse.topics || []).map((tp) => {
        const nid = 'tp_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
        topicMap[tp.id] = nid;
        return { id: nid, name: JSON.parse(JSON.stringify(tp.name)) };
      });

      const clonedWork = (sourceCourse.courseWork || []).map((cw) => ({
        ...JSON.parse(JSON.stringify(cw)),
        id: 'cw_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        topicId: cw.topicId ? topicMap[cw.topicId] || null : null,
        status: 'DRAFT',
        scheduledFor: null,
        submissions: {}
      }));

      const copied = {
        id: 'c_' + Date.now(),
        name: cloneName,
        section: JSON.parse(JSON.stringify(sourceCourse.section)),
        subject: JSON.parse(JSON.stringify(sourceCourse.subject)),
        room: JSON.parse(JSON.stringify(sourceCourse.room)),
        code: newCode,
        theme: sourceCourse.theme,
        meetLink: `https://meet.madar.edu/${newCode.toLowerCase()}-live`,
        meetVisible: true,
        driveFiles: [],
        archived: false,
        gradingMode: sourceCourse.gradingMode || 'total',
        gradingScale: sourceCourse.gradingScale || 'numeric',
        categories: JSON.parse(JSON.stringify(sourceCourse.categories || [])),
        teachers: [{ ...store.state.currentUser.teacher, primary: true }],
        students: [],
        studentGroups: [],
        topics: clonedTopics,
        announcements: [],
        courseWork: clonedWork
      };

      store.state.courses.unshift(copied);
      store.state.view = 'class';
      store.state.selectedClassId = copied.id;
      store.state.classTab = 'classwork';
      store.commit();
      return copied;
    },

    updateCourseSettings(course, { name, gradingMode, gradingScale }) {
      if (name) {
        if (typeof course.name === 'object') course.name[store.state.lang] = name;
        else course.name = name;
      }
      course.gradingMode = gradingMode;
      course.gradingScale = gradingScale || 'numeric';
      store.commit();
    },

    archiveCourse(course) {
      course.archived = true;
      store.state.view = 'archived';
      store.state.selectedClassId = null;
      store.commit();
    },

    restoreCourse(courseId) {
      const course = store.findCourse(courseId);
      if (!course) return null;
      course.archived = false;
      store.commit();
      return course;
    },

    deleteCourse(courseId) {
      store.state.courses = store.state.courses.filter((c) => c.id !== courseId);
      store.commit();
    }
  };
}
