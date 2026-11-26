import { PUBLICATION_STATUS, ROLES, SUBMISSION_STATES, WORK_TYPES } from '../constants/roles.js';

export function isAssignedToStudent(item, studentId) {
  if (!item || !Array.isArray(item.assigneeIds) || item.assigneeIds.length === 0) return true;
  return item.assigneeIds.includes(studentId);
}

export function getTargetStudentsForWork(course, cw) {
  if (!Array.isArray(cw.assigneeIds) || cw.assigneeIds.length === 0) return course.students || [];
  return (course.students || []).filter((st) => cw.assigneeIds.includes(st.id));
}

export function getTodoBadgeCount(state) {
  const active = (state.courses || []).filter((c) => !c.archived);
  let count = 0;

  if (state.role === ROLES.TEACHER) {
    active.forEach((course) => {
      (course.courseWork || []).forEach((cw) => {
        if (cw.type === WORK_TYPES.MATERIAL) return;
        Object.values(cw.submissions || {}).forEach((sub) => {
          if (sub.state === SUBMISSION_STATES.TURNED_IN) count++;
        });
      });
    });
  } else {
    const sid = state.currentUser.student.id;
    active.forEach((course) => {
      (course.courseWork || []).forEach((cw) => {
        if (cw.type === WORK_TYPES.MATERIAL) return;
        if (cw.status && cw.status !== PUBLICATION_STATUS.PUBLISHED) return;
        if (!isAssignedToStudent(cw, sid)) return;
        const sub = cw.submissions?.[sid];
        if (!sub || sub.state === SUBMISSION_STATES.ASSIGNED || sub.state === SUBMISSION_STATES.MISSING) {
          count++;
        }
      });
    });
  }

  return count;
}

export function getTypeMeta(type, translate) {
  if (type === WORK_TYPES.ASSIGNMENT) {
    return {
      label: translate('typeAssignment'),
      icon: 'file-text',
      cls: 'bg-brand-100 text-brand-800 dark:bg-brand-900/40 dark:text-brand-300'
    };
  }
  if (type === WORK_TYPES.QUIZ) {
    return {
      label: translate('typeQuiz'),
      icon: 'clipboard-check',
      cls: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300'
    };
  }
  if (type === WORK_TYPES.QUESTION) {
    return {
      label: translate('typeQuestion'),
      icon: 'help-circle',
      cls: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
    };
  }
  return {
    label: translate('typeMaterial'),
    icon: 'book-open',
    cls: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
  };
}

export function getSubmissionBadge(subState, translate) {
  if (subState === SUBMISSION_STATES.TURNED_IN) {
    return { label: translate('stTurnedIn'), cls: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300' };
  }
  if (subState === SUBMISSION_STATES.RETURNED) {
    return { label: translate('stReturned'), cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' };
  }
  if (subState === SUBMISSION_STATES.EXCUSED) {
    return { label: translate('stExcused'), cls: 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300' };
  }
  if (subState === SUBMISSION_STATES.MISSING) {
    return { label: translate('stMissing'), cls: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300' };
  }
  return { label: translate('stAssigned'), cls: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' };
}
