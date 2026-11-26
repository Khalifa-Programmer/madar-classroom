import { getTodoBadgeCount } from '../../domain/services/AssignmentFilterService.js';
import { calcStudentCourseGrade } from '../../domain/services/GradingService.js';
import { esc } from '../../infrastructure/utils/dom.js';
import { courseSvgBanner } from '../../infrastructure/utils/svgBanner.js';

export function renderHomeView(container, app) {
  const { store, openAssignmentDrawer } = app;
  const { state } = store;
  const t = (k) => store.t(k);
  const loc = (v) => store.loc(v);

  const activeCourses = state.courses.filter((c) => !c.archived);
  const q = state.searchQuery.trim().toLowerCase();
  const filtered = activeCourses.filter(
    (c) =>
      !q ||
      loc(c.name).toLowerCase().includes(q) ||
      loc(c.section).toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q)
  );

  const pendingCount = getTodoBadgeCount(state);
  const totalStudents = activeCourses.reduce((acc, c) => acc + c.students.length, 0);
  const totalWork = activeCourses.reduce(
    (acc, c) => acc + c.courseWork.filter((w) => w.type !== 'material').length,
    0
  );
  const user = store.getActiveUser();
  const iconSide = store.isRtl() ? 'right-3.5' : 'left-3.5';
  const padInput = store.isRtl() ? 'pr-10 pl-4' : 'pl-10 pr-4';

  container.innerHTML = `
    <div class="space-y-7 fade-in">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-brand-100 text-brand-800 dark:bg-brand-900/50 dark:text-brand-300 mb-2">
            <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
            ${state.role === 'teacher' ? t('teacherDashboardBadge') : t('studentDashboardBadge')}
          </span>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">${t('welcomePrefix')} ${esc(loc(user.name))}</h1>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">${t('homeSubtitle')}</p>
        </div>
        <div class="relative w-full md:w-72">
          <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute ${iconSide} top-1/2 -translate-y-1/2 pointer-events-none"></i>
          <input id="homeSearchInput" type="search" value="${esc(state.searchQuery)}" placeholder="${t('searchPlaceholder')}" class="w-full ${padInput} py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div class="flex items-center justify-between text-slate-400 mb-2">
            <span class="text-xs font-bold text-slate-500 dark:text-slate-400">${t('kpiActiveClasses')}</span>
            <i data-lucide="book-marked" class="w-4 h-4 text-brand-600"></i>
          </div>
          <div class="text-2xl font-extrabold font-latin">${activeCourses.length}</div>
        </div>
        <button type="button" data-jump-todo class="text-start p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-amber-400 shadow-sm transition">
          <div class="flex items-center justify-between text-slate-400 mb-2">
            <span class="text-xs font-bold text-slate-500 dark:text-slate-400">${state.role === 'teacher' ? t('kpiPendingReview') : t('kpiPendingTodo')}</span>
            <i data-lucide="clock-alert" class="w-4 h-4 text-amber-500"></i>
          </div>
          <div class="text-2xl font-extrabold font-latin text-amber-600 dark:text-amber-400">${pendingCount}</div>
        </button>
        <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div class="flex items-center justify-between text-slate-400 mb-2">
            <span class="text-xs font-bold text-slate-500 dark:text-slate-400">${t('kpiTotalWork')}</span>
            <i data-lucide="clipboard-list" class="w-4 h-4 text-indigo-500"></i>
          </div>
          <div class="text-2xl font-extrabold font-latin">${totalWork}</div>
        </div>
        <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div class="flex items-center justify-between text-slate-400 mb-2">
            <span class="text-xs font-bold text-slate-500 dark:text-slate-400">${state.role === 'teacher' ? t('kpiTotalStudents') : t('kpiGradeAvg')}</span>
            <i data-lucide="users" class="w-4 h-4 text-emerald-500"></i>
          </div>
          <div class="text-2xl font-extrabold font-latin">${state.role === 'teacher' ? totalStudents : '94%'}</div>
        </div>
      </div>

      <div>
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-extrabold text-slate-900 dark:text-white">${t('classesHeading')}</h2>
          <span class="text-xs font-semibold text-slate-500">${filtered.length} ${t('classUnit')}</span>
        </div>

        ${
          filtered.length === 0
            ? `<div class="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-3">
                <p class="text-sm font-bold text-slate-600 dark:text-slate-300">${t('noMatchingClasses')}</p>
              </div>`
            : `<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                ${filtered
                  .map((course) => {
                    const upcoming = course.courseWork
                      .filter((w) => w.type !== 'material' && w.dueDate)
                      .slice(0, 2);
                    const avg =
                      state.role === 'student'
                        ? calcStudentCourseGrade(course, state.currentUser.student.id)
                        : null;
                    return `
                      <article class="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md hover:border-brand-500/50 transition flex flex-col">
                        <div data-open-class="${course.id}" class="relative h-32 cursor-pointer overflow-hidden">
                          ${courseSvgBanner(course.theme)}
                          <div class="absolute inset-0 p-4 flex flex-col justify-between text-white">
                            <div class="flex items-start justify-between gap-2">
                              <span class="px-2.5 py-0.5 rounded-lg bg-black/25 backdrop-blur-sm text-[11px] font-bold font-latin">${esc(course.code)}</span>
                              ${avg !== null ? `<span class="px-2.5 py-0.5 rounded-lg bg-white/20 backdrop-blur-sm text-[11px] font-bold font-latin">${t('yourAvg')} ${avg}%</span>` : ''}
                            </div>
                            <div>
                              <h3 class="text-lg font-extrabold leading-snug group-hover:underline">${esc(loc(course.name))}</h3>
                              <p class="text-xs text-white/85 truncate">${esc(loc(course.section))}</p>
                            </div>
                          </div>
                        </div>

                        <div class="p-4 flex-1 flex flex-col justify-between gap-4">
                          <div class="space-y-2">
                            <div class="text-[11px] font-bold text-slate-400">${t('dueSoon')}</div>
                            ${
                              upcoming.length
                                ? upcoming
                                    .map(
                                      (item) => `
                                  <button type="button" data-quick-work="${course.id}|${item.id}" class="w-full text-start flex items-center justify-between gap-2 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition">
                                    <span class="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">${esc(loc(item.title))}</span>
                                    <span class="text-[11px] font-latin text-amber-600 dark:text-amber-400 shrink-0">${esc(item.dueDate)}</span>
                                  </button>
                                `
                                    )
                                    .join('')
                                : `<p class="text-xs text-slate-400 py-2">${t('noUpcoming')}</p>`
                            }
                          </div>

                          <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                            <span class="flex items-center gap-1.5"><i data-lucide="users" class="w-3.5 h-3.5"></i>${course.students.length} ${t('studentsUnit')}</span>
                            <div class="flex items-center gap-1">
                              <button type="button" data-open-tab="${course.id}|classwork" title="${t('tabClasswork')}" class="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"><i data-lucide="folder-kanban" class="w-4 h-4"></i></button>
                              <button type="button" data-open-tab="${course.id}|grades" title="${t('tabGradesTeacher')}" class="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"><i data-lucide="bar-chart-3" class="w-4 h-4"></i></button>
                            </div>
                          </div>
                        </div>
                      </article>
                    `;
                  })
                  .join('')}
              </div>`
        }
      </div>
    </div>
  `;

  const searchEl = container.querySelector('#homeSearchInput');
  if (searchEl) {
    searchEl.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderHomeView(container, app);
      const ref = container.querySelector('#homeSearchInput');
      if (ref) {
        ref.focus();
        ref.setSelectionRange(ref.value.length, ref.value.length);
      }
      if (window.lucide) window.lucide.createIcons({ nodes: [container] });
    });
  }

  container.querySelector('[data-jump-todo]')?.addEventListener('click', () => {
    state.view = 'todo';
    store.notify();
  });

  container.querySelectorAll('[data-open-class]').forEach((el) => {
    el.addEventListener('click', () => {
      state.view = 'class';
      state.selectedClassId = el.dataset.openClass;
      state.classTab = 'stream';
      state.selectedTopicFilter = 'all';
      store.notify();
    });
  });

  container.querySelectorAll('[data-open-tab]').forEach((el) => {
    el.addEventListener('click', () => {
      const [cid, tab] = el.dataset.openTab.split('|');
      state.view = 'class';
      state.selectedClassId = cid;
      state.classTab = tab;
      store.notify();
    });
  });

  container.querySelectorAll('[data-quick-work]').forEach((el) => {
    el.addEventListener('click', () => {
      const [cid, cwid] = el.dataset.quickWork.split('|');
      openAssignmentDrawer(cid, cwid);
    });
  });
}
