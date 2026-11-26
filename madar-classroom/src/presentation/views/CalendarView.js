import { THEMES } from '../../domain/constants/themes.js';
import { getTypeMeta, isAssignedToStudent } from '../../domain/services/AssignmentFilterService.js';
import { esc } from '../../infrastructure/utils/dom.js';

export function renderCalendarView(container, app) {
  const { store, openAssignmentDrawer } = app;
  const { state } = store;
  const t = (k) => store.t(k);
  const loc = (v) => store.loc(v);

  const events = [];
  state.courses
    .filter((c) => !c.archived)
    .forEach((course) => {
      course.courseWork.forEach((cw) => {
        if (cw.status && cw.status !== 'PUBLISHED') return;
        if (state.role === 'student' && !isAssignedToStudent(cw, state.currentUser.student.id)) {
          return;
        }
        if (cw.dueDate) events.push({ date: cw.dueDate, course, cw });
      });
    });

  events.sort((a, b) => a.date.localeCompare(b.date));
  const chevIcon = store.isRtl() ? 'chevron-left' : 'chevron-right';

  container.innerHTML = `
    <div class="space-y-6 fade-in">
      <div>
        <h1 class="text-2xl font-extrabold">${t('calendarTitle')}</h1>
        <p class="text-sm text-slate-500 dark:text-slate-400">${t('calendarSubtitle')}</p>
      </div>
      <div class="space-y-3">
        ${
          events.length === 0
            ? `<p class="text-sm text-slate-500">${t('noCalendarEvents')}</p>`
            : events
                .map((ev) => {
                  const th = THEMES[ev.course.theme] || THEMES.emerald;
                  return `
              <button type="button" data-cal-open="${ev.course.id}|${ev.cw.id}" class="w-full text-start p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-500 flex items-center justify-between gap-4 transition">
                <div class="flex items-center gap-4">
                  <div class="w-16 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-center shrink-0">
                    <div class="text-xs font-bold text-slate-500 font-latin">${ev.date.slice(5, 7)}/${ev.date.slice(0, 4)}</div>
                    <div class="text-xl font-extrabold font-latin text-brand-700 dark:text-brand-400">${ev.date.slice(8, 10)}</div>
                  </div>
                  <div>
                    <span class="inline-block text-[11px] font-bold px-2 py-0.5 rounded-md mb-1 ${th.badge}">${esc(loc(ev.course.name))}</span>
                    <div class="text-sm sm:text-base font-bold text-slate-900 dark:text-white">${esc(loc(ev.cw.title))}</div>
                    <div class="text-xs text-slate-500">${getTypeMeta(ev.cw.type, t).label} • ${ev.cw.maxPoints} ${t('pointsUnit')}</div>
                  </div>
                </div>
                <i data-lucide="${chevIcon}" class="w-5 h-5 text-slate-400 shrink-0"></i>
              </button>
            `;
                })
                .join('')
        }
      </div>
    </div>
  `;

  container.querySelectorAll('[data-cal-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [cid, cwid] = btn.dataset.calOpen.split('|');
      openAssignmentDrawer(cid, cwid);
    });
  });
}
