import { getInitialState } from './seedData.js';
import { localize, translate } from '../../infrastructure/utils/i18n.js';

/**
 * Central Application Store.
 * Coordinates state hydration, schema migration, persistence via IWorkspaceRepository,
 * and reactive notifications to Presentation listeners.
 */
export class AppStore {
  constructor(repository) {
    this.repository = repository;
    this.state = getInitialState();
    this.listeners = new Set();
  }

  get dbMode() {
    return this.repository.mode;
  }

  async init() {
    const saved = await this.repository.loadWorkspace();
    if (saved) {
      this.state = this._hydrateAndMigrate(saved);
    } else {
      this.state = getInitialState();
    }
    this.notify();
  }

  _hydrateAndMigrate(parsed) {
    if (!parsed.lang) parsed.lang = 'ar';
    const fresh = getInitialState();
    (parsed.courses || []).forEach((course) => {
      const fc = fresh.courses.find((x) => x.id === course.id);
      if (!fc) return;
      if (fc.studentGroups && !course.studentGroups) course.studentGroups = fc.studentGroups;
      if (fc.gradingPeriods && !course.gradingPeriods) course.gradingPeriods = fc.gradingPeriods;
      if (fc.gradingScale && !course.gradingScale) course.gradingScale = fc.gradingScale;
      if (!course.meetLink) {
        course.meetLink = fc.meetLink || `https://meet.madar.edu/${course.code.toLowerCase()}-live`;
        course.meetVisible = true;
      }
      if (!course.driveFiles) {
        course.driveFiles = fc.driveFiles ? JSON.parse(JSON.stringify(fc.driveFiles)) : [];
      }
      (course.courseWork || []).forEach((cw) => {
        const fcw = fc.courseWork.find((y) => y.id === cw.id);
        if (fcw && fcw.rubric && !cw.rubric) cw.rubric = fcw.rubric;
        if (fcw && fcw.periodId && !cw.periodId) cw.periodId = fcw.periodId;
        if (fcw && fcw.quizQuestions && (!cw.quizQuestions || !cw.quizQuestions[0]?.qType)) {
          cw.quizQuestions = fcw.quizQuestions;
        }
      });
    });
    return parsed;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach((fn) => fn(this.state));
  }

  persist() {
    this.repository.saveWorkspace(this.state);
  }

  commit() {
    this.persist();
    this.notify();
  }

  async resetDemo() {
    const currentLang = this.state.lang;
    this.state = getInitialState();
    this.state.lang = currentLang;
    await this.repository.resetWorkspace(this.state);
    this.notify();
  }

  t(key) {
    return translate(this.state.lang, key);
  }

  loc(val) {
    return localize(this.state.lang, val);
  }

  isRtl() {
    return this.state.lang === 'ar';
  }

  getActiveUser() {
    return this.state.role === 'teacher'
      ? this.state.currentUser.teacher
      : this.state.currentUser.student;
  }

  findCourse(courseId) {
    return this.state.courses.find((c) => c.id === courseId) || null;
  }
}
