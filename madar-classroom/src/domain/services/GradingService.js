import { GRADING_MODES, GRADING_SCALES, SUBMISSION_STATES, WORK_TYPES } from '../constants/roles.js';
import { isAssignedToStudent } from './AssignmentFilterService.js';

export function getRubricMaxPoints(rubric) {
  if (!Array.isArray(rubric) || !rubric.length) return 0;
  return rubric.reduce((sum, criterion) => {
    const best = Math.max(0, ...(criterion.levels || []).map((level) => Number(level.points) || 0));
    return sum + best;
  }, 0);
}

export function formatScaleGrade(pct, scale, translate) {
  if (pct === null || pct === undefined) return '—';
  if (scale === GRADING_SCALES.LETTER) {
    const letter =
      pct >= 95 ? 'A+' :
      pct >= 90 ? 'A' :
      pct >= 85 ? 'B+' :
      pct >= 80 ? 'B' :
      pct >= 70 ? 'C' :
      pct >= 60 ? 'D' : 'F';
    return `${pct}% (${letter})`;
  }
  if (scale === GRADING_SCALES.PROFICIENCY) {
    const level =
      pct >= 90 ? translate('profMastery') :
      pct >= 75 ? translate('profProficient') :
      pct >= 60 ? translate('profDeveloping') : translate('profBeginning');
    return `${pct}% • ${level}`;
  }
  return `${pct}%`;
}

export function calcStudentCourseGrade(course, studentId, periodId = 'all') {
  const gradable = (course.courseWork || []).filter(
    (cw) =>
      cw.type !== WORK_TYPES.MATERIAL &&
      cw.maxPoints > 0 &&
      isAssignedToStudent(cw, studentId) &&
      (periodId === 'all' || cw.periodId === periodId)
  );
  if (!gradable.length) return null;

  if (course.gradingMode === GRADING_MODES.WEIGHTED && course.categories && course.categories.length) {
    let weightedSum = 0;
    let activeWeight = 0;
    course.categories.forEach((cat) => {
      const catItems = gradable.filter((cw) => cw.categoryId === cat.id);
      let earned = 0;
      let possible = 0;
      catItems.forEach((cw) => {
        const sub = cw.submissions?.[studentId];
        if (sub && sub.state === SUBMISSION_STATES.RETURNED && typeof sub.grade === 'number') {
          earned += sub.grade;
          possible += cw.maxPoints;
        }
      });
      if (possible > 0) {
        weightedSum += (earned / possible) * cat.weight;
        activeWeight += cat.weight;
      }
    });
    if (activeWeight === 0) return null;
    return Math.round((weightedSum / activeWeight) * 100);
  }

  let earned = 0;
  let possible = 0;
  gradable.forEach((cw) => {
    const sub = cw.submissions?.[studentId];
    if (sub && sub.state === SUBMISSION_STATES.RETURNED && typeof sub.grade === 'number') {
      earned += sub.grade;
      possible += cw.maxPoints;
    }
  });
  if (possible === 0) return null;
  return Math.round((earned / possible) * 100);
}
