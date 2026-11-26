import { calcStudentCourseGrade } from '../../domain/services/GradingService.js';
import { scoreQuizSubmission } from '../../domain/services/QuizScoringService.js';
import { downloadBlob } from '../../infrastructure/utils/dom.js';

export function createSubmissionUseCases(store) {
  return {
    turnInWork(cw, content) {
      const sid = store.state.currentUser.student.id;
      const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
      cw.submissions[sid] = {
        ...(cw.submissions[sid] || {}),
        state: 'TURNED_IN',
        content,
        submittedAt: now
      };
      store.commit();
    },

    unsubmitWork(cw) {
      const sid = store.state.currentUser.student.id;
      if (cw.submissions[sid]) {
        cw.submissions[sid].state = 'ASSIGNED';
        store.commit();
      }
    },

    submitAutoGradedQuiz(cw, answers) {
      const sid = store.state.currentUser.student.id;
      const earned = scoreQuizSubmission(cw.quizQuestions, answers, cw.maxPoints);
      const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
      cw.submissions[sid] = {
        ...(cw.submissions[sid] || {}),
        state: 'RETURNED',
        content: 'Auto-graded quiz submission',
        quizAnswers: answers,
        grade: earned,
        feedback: `${earned} / ${cw.maxPoints}`,
        submittedAt: now
      };
      store.commit();
      return earned;
    },

    pickRubricLevel(cw, studentId, criterionId, points) {
      if (!cw.submissions[studentId]) {
        cw.submissions[studentId] = {
          state: 'ASSIGNED',
          content: '',
          grade: null,
          feedback: '',
          rubricScores: {},
          submittedAt: null
        };
      }
      if (!cw.submissions[studentId].rubricScores) {
        cw.submissions[studentId].rubricScores = {};
      }
      cw.submissions[studentId].rubricScores[criterionId] = points;
      const total = Object.values(cw.submissions[studentId].rubricScores).reduce(
        (acc, val) => acc + (Number(val) || 0),
        0
      );
      cw.submissions[studentId].grade = Math.min(cw.maxPoints, total);
      store.persist();
    },

    toggleExcuse(cw, studentId) {
      const cur = cw.submissions[studentId] || {
        state: 'ASSIGNED',
        content: '',
        grade: null,
        feedback: '',
        submittedAt: null
      };
      let excused = false;
      if (cur.state === 'EXCUSED') {
        cur.state = cur.content ? 'TURNED_IN' : 'ASSIGNED';
      } else {
        cur.state = 'EXCUSED';
        cur.grade = null;
        excused = true;
      }
      cw.submissions[studentId] = cur;
      store.commit();
      return excused;
    },

    returnGrade(cw, studentId, rawScore, feedback) {
      const num = Math.max(0, Math.min(cw.maxPoints, Number(rawScore)));
      cw.submissions[studentId] = {
        ...(cw.submissions[studentId] || { content: '', submittedAt: null }),
        state: 'RETURNED',
        grade: num,
        feedback
      };
      store.commit();
    },

    updateMatrixGrade(cw, studentId, rawVal) {
      if (rawVal === '') {
        if (cw.submissions[studentId]) cw.submissions[studentId].grade = null;
      } else {
        const val = Math.max(0, Math.min(cw.maxPoints, Number(rawVal)));
        cw.submissions[studentId] = {
          ...(cw.submissions[studentId] || { content: '', feedback: '' }),
          state: 'RETURNED',
          grade: val
        };
      }
      store.persist();
    },

    exportGradesCsv(course) {
      const gradable = course.courseWork.filter(
        (cw) => cw.type !== 'material' && cw.maxPoints > 0
      );
      const headers = [
        ...store.t('csvHeaders'),
        ...gradable.map((cw) => `${store.loc(cw.title)} (${cw.maxPoints})`)
      ];
      const rows = course.students.map((st) => {
        const avg = calcStudentCourseGrade(course, st.id);
        return [
          store.loc(st.name),
          st.email,
          avg !== null ? `${avg}%` : '-',
          ...gradable.map((cw) => {
            const sub = cw.submissions[st.id];
            return sub && typeof sub.grade === 'number' ? sub.grade : '-';
          })
        ];
      });
      const csv =
        '\uFEFF' +
        [headers, ...rows]
          .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
          .join('\n');
      downloadBlob(csv, `grades-${course.code}.csv`, 'text/csv;charset=utf-8;');
    }
  };
}
