import { QUIZ_QUESTION_TYPES } from '../constants/roles.js';

export function isQuizAnswerCorrect(question, answer) {
  if (answer === undefined || answer === null) return false;
  const qType = question.qType || QUIZ_QUESTION_TYPES.MCQ;

  if (qType === QUIZ_QUESTION_TYPES.TRUE_FALSE) {
    return Boolean(answer) === Boolean(question.correctBool);
  }

  if (qType === QUIZ_QUESTION_TYPES.MULTI_SELECT) {
    const picked = Array.isArray(answer) ? [...answer].map(Number).sort().join(',') : '';
    const expected = Array.isArray(question.correctIndices)
      ? [...question.correctIndices].map(Number).sort().join(',')
      : '';
    return picked !== '' && picked === expected;
  }

  if (qType === QUIZ_QUESTION_TYPES.SHORT_ANSWER) {
    return (
      String(answer).trim().toLowerCase() ===
      String(question.acceptedAnswer || '').trim().toLowerCase()
    );
  }

  return Number(answer) === Number(question.correctIndex);
}

export function scoreQuizSubmission(questions, answers, maxPoints) {
  let earned = 0;
  for (const question of questions || []) {
    if (isQuizAnswerCorrect(question, answers[question.id])) {
      earned += Number(question.points) || 0;
    }
  }
  return Math.min(maxPoints, earned);
}
