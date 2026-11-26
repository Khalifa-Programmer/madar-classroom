export const ROLES = Object.freeze({
  TEACHER: 'teacher',
  STUDENT: 'student'
});

export const WORK_TYPES = Object.freeze({
  ASSIGNMENT: 'assignment',
  QUIZ: 'quiz',
  QUESTION: 'question',
  MATERIAL: 'material'
});

export const PUBLICATION_STATUS = Object.freeze({
  PUBLISHED: 'PUBLISHED',
  DRAFT: 'DRAFT',
  SCHEDULED: 'SCHEDULED'
});

export const SUBMISSION_STATES = Object.freeze({
  ASSIGNED: 'ASSIGNED',
  TURNED_IN: 'TURNED_IN',
  RETURNED: 'RETURNED',
  MISSING: 'MISSING',
  EXCUSED: 'EXCUSED'
});

export const QUIZ_QUESTION_TYPES = Object.freeze({
  MCQ: 'mcq',
  TRUE_FALSE: 'tf',
  MULTI_SELECT: 'multi',
  SHORT_ANSWER: 'short'
});

export const GRADING_MODES = Object.freeze({
  TOTAL: 'total',
  WEIGHTED: 'weighted'
});

export const GRADING_SCALES = Object.freeze({
  NUMERIC: 'numeric',
  LETTER: 'letter',
  PROFICIENCY: 'proficiency'
});
