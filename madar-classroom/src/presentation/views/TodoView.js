import { THEMES } from '../../domain/constants/themes.js';
import {
  getSubmissionBadge,
  getTypeMeta,
  isAssignedToStudent
} from '../../domain/services/AssignmentFilterService.js';
import { esc } from '../../infrastructure/utils/dom.js';

export function renderTodoView(container, app) {
  const { store, openAssignmentDrawer } = app;
  const { state } = store;
  const t = (k) => store.t(k);
  const loc = (v) => store.loc(v);

  const active = state.courses.filter((c) => !c.archived);
  const items = [];
  const sid = state.currentUser.student.id;

  active.forEach((course) => {
    course.courseWork.forEach((cw) => {
      if (cw.type === 'material') return;
      if (cw.status && cw.status !== 'PUBLISHED') return;
      if (state.role === 'teacher') {
        const pending = course.students.filter(
          (st) => cw.submissions[st.id]?.state === 'TURNED_IN'
        ).length;
        const graded = course.students.filter(
          (st) => cw.submissions[st.id]?.state === 'RETURNED'
        ).length;
        items.push({
          course,
          cw,
          pending,
          graded,
          total: course.students.length,
          bucket: pending > 0 ? 'pending' : 'done'
        });
      } else {
        if (!isAssignedToStudent(cw, sid)) return;
        const sub = cw.submissions[sid] || { state: 'ASSIGNED', grade: null };
        const bucket =
          sub.state === 'MISSING'
            ? 'missing'
            : sub.state === 'TURNED_IN' || sub.state === 'RETURNED' || sub.state === 'EXCUSED'
              ? 'done'
              : 'pending';
        items.push({ course, cw, sub, bucket });
      }
    });
  });

  const filtered = items.filter((it) => state.todoFilter === 'all' || it.bucket === state.todoFilter);

  container.innerHTML = `
    <div class="space-y-6 fade-in">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-extrabold">${state.role === 'teacher' ? t('todoTitleTeacher') : t('todoTitleStudent')}</h1>
          <p class="text-sm text-slate-500 dark:text-slate-400">${t('todoSubtitle')}</p>
        </div>
        <div class="flex flex-wrap gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
          ${[
            {
              id: 'pending',
              label: state.role === 'teacher' ? t('filterPendingTeacher') : t('filterPendingStudent')
            },
            {
              id: 'done',
              label: state.role === 'teacher' ? t('filterDoneTeacher') : t('filterDoneStudent')
            },
            ...(state.role === 'student' ? [{ id: 'missing', label: t('filterMissing') }] : []),
            { id: 'all', label: t('filterAll') }
          ]
            .map(
              (f) => `
            <button type="button" data-todo-filter="${f.id}" class="px-3 py-1.5 rounded-lg text-xs font-bold transition ${state.todoFilter === f.id ? 'bg-brand-800 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}">${f.label}</button>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="space-y-3">
        ${
          filtered.length === 0
            ? `<div class="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center text-sm text-slate-500">${t('emptyTodo')}</div>`
            : filtered
                .map((it) => {
                  const meta = getTypeMeta(it.cw.type, t);
                  const th = THEMES[it.course.theme] || THEMES.emerald;
                  return `
              <button type="button" data-open-drawer="${it.course.id}|${it.cw.id}" class="w-full text-start p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-500 shadow-sm transition flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div class="flex items-start gap-3.5 min-w-0">
                  <span class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${meta.cls}">
                    <i data-lucide="${meta.icon}" class="w-5 h-5"></i>
                  </span>
                  <div class="min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="text-xs font-bold px-2 py-0.5 rounded-md ${th.badge}">${esc(loc(it.course.name))}</span>
                      <span class="text-xs text-slate-400 font-latin">${it.cw.dueDate || t('flexibleDate')}</span>
                    </div>
                    <div class="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-1 truncate">${esc(loc(it.cw.title))}</div>
                  </div>
                </div>
                <div class="flex items-center gap-3 shrink-0">
                  ${
                    state.role === 'teacher'
                      ? `
                    <div class="text-center px-3 py-1 rounded-xl bg-sky-50 dark:bg-sky-950/40">
                      <div class="text-base font-extrabold text-sky-700 dark:text-sky-300 font-latin">${it.pending}</div>
                      <div class="text-[10px] font-bold text-sky-800/70 dark:text-sky-200/70">${t('toReviewShort')}</div>
                    </div>
                    <div class="text-center px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/40">
                      <div class="text-base font-extrabold text-emerald-700 dark:text-emerald-300 font-latin">${it.graded}/${it.total}</div>
                      <div class="text-[10px] font-bold text-emerald-800/70 dark:text-emerald-200/70">${t('gradedShort')}</div>
                    </div>
                  `
                      : `
                    <span class="px-3 py-1 rounded-xl text-xs font-bold ${getSubmissionBadge(it.sub.state, t).cls}">${getSubmissionBadge(it.sub.state, t).label}</span>
                    ${it.sub.state === 'RETURNED' ? `<span class="font-latin font-extrabold text-sm text-emerald-600">${it.sub.grade}/${it.cw.maxPoints}</span>` : ''}
                  `
                  }
                </div>
              </button>
            `;
                })
                .join('')
        }
      </div>
    </div>
  `;

  container.querySelectorAll('[data-todo-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.todoFilter = btn.dataset.todoFilter;
      renderTodoView(container, app);
      if (window.lucide) window.lucide.createIcons({ nodes: [container] });
    });
  });

  container.querySelectorAll('[data-open-drawer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [cid, cwid] = btn.dataset.openDrawer.split('|');
      openAssignmentDrawer(cid, cwid);
    });
  });
}
