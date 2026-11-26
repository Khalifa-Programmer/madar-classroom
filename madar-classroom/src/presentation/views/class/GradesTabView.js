import {
  getSubmissionBadge,
  getTargetStudentsForWork,
  isAssignedToStudent
} from '../../../domain/services/AssignmentFilterService.js';
import {
  calcStudentCourseGrade,
  formatScaleGrade
} from '../../../domain/services/GradingService.js';
import { esc } from '../../../infrastructure/utils/dom.js';
import { showToast } from '../../components/Toast.js';

export function renderGradesTab(el, course, app) {
  const { store, submissionUseCases, openAssignmentDrawer } = app;
  const { state } = store;
  const t = (k) => store.t(k);
  const loc = (v) => store.loc(v);

  const periods = course.gradingPeriods || [];
  const activePeriod =
    state.selectedPeriodFilter && periods.some((p) => p.id === state.selectedPeriodFilter)
      ? state.selectedPeriodFilter
      : 'all';

  const gradable = course.courseWork.filter(
    (cw) =>
      cw.type !== 'material' &&
      cw.maxPoints > 0 &&
      (activePeriod === 'all' || cw.periodId === activePeriod)
  );
  const stickySide = store.isRtl() ? 'right-0' : 'left-0';
  const scale = course.gradingScale || 'numeric';

  const periodSelectHtml = periods.length
    ? `
    <select id="gradePeriodFilter" class="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
      <option value="all" ${activePeriod === 'all' ? 'selected' : ''}>${t('allPeriodsOpt')}</option>
      ${periods.map((gp) => `<option value="${gp.id}" ${activePeriod === gp.id ? 'selected' : ''}>${esc(loc(gp.name))}</option>`).join('')}
    </select>
  `
    : '';

  if (state.role === 'student') {
    const sid = state.currentUser.student.id;
    const overall = calcStudentCourseGrade(course, sid, activePeriod);
    el.innerHTML = `
      <div class="space-y-6">
        <div class="p-6 rounded-2xl bg-gradient-to-l from-brand-800 to-brand-700 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div class="text-xs text-white/80 font-bold">${t('studentAvgTitle')} (${course.gradingMode === 'weighted' ? t('gradingWeighted') : t('gradingTotal')})</div>
            <div class="text-3xl sm:text-4xl font-extrabold font-latin mt-1">${formatScaleGrade(overall, scale, t)}</div>
          </div>
          <div class="flex flex-col items-start sm:items-end gap-2">
            ${periodSelectHtml}
            <div class="text-xs text-white/85">${t('studentAvgHint')}</div>
          </div>
        </div>
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <table class="w-full text-start text-sm">
            <thead class="bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-500">
              <tr>
                <th class="p-4 text-start">${t('colAssignment')}</th>
                <th class="p-4 text-start">${t('colStatus')}</th>
                <th class="p-4 text-start">${t('colGrade')}</th>
                <th class="p-4 text-start">${t('colFeedback')}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              ${gradable
                .filter(
                  (cw) => (!cw.status || cw.status === 'PUBLISHED') && isAssignedToStudent(cw, sid)
                )
                .map((cw) => {
                  const sub = cw.submissions[sid] || {
                    state: 'ASSIGNED',
                    grade: null,
                    feedback: ''
                  };
                  const sb = getSubmissionBadge(sub.state, t);
                  return `
                  <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer" data-grade-row="${cw.id}">
                    <td class="p-4 font-bold">${esc(loc(cw.title))}</td>
                    <td class="p-4"><span class="px-2.5 py-1 rounded-lg text-xs font-bold ${sb.cls}">${sb.label}</span></td>
                    <td class="p-4 font-latin font-extrabold">${sub.state === 'RETURNED' && typeof sub.grade === 'number' ? `${sub.grade} / ${cw.maxPoints}` : '—'}</td>
                    <td class="p-4 text-xs text-slate-500">${esc(sub.feedback || '—')}</td>
                  </tr>
                `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    el.querySelector('#gradePeriodFilter')?.addEventListener('change', (e) => {
      state.selectedPeriodFilter = e.target.value;
      renderGradesTab(el, course, app);
      if (window.lucide) window.lucide.createIcons({ nodes: [el] });
    });

    el.querySelectorAll('[data-grade-row]').forEach((tr) => {
      tr.addEventListener('click', () => openAssignmentDrawer(course.id, tr.dataset.gradeRow));
    });
    return;
  }

  const studentAvgs = course.students
    .map((st) => calcStudentCourseGrade(course, st.id, activePeriod))
    .filter((v) => v !== null);
  const classAvg = studentAvgs.length
    ? Math.round(studentAvgs.reduce((a, b) => a + b, 0) / studentAvgs.length)
    : null;
  const needsHelpCount = studentAvgs.filter((v) => v < 75).length;

  let totalSlots = 0;
  let submittedSlots = 0;
  gradable.forEach((cw) => {
    getTargetStudentsForWork(course, cw).forEach((st) => {
      totalSlots++;
      const stSub = cw.submissions[st.id];
      if (
        stSub &&
        (stSub.state === 'TURNED_IN' || stSub.state === 'RETURNED' || stSub.state === 'EXCUSED')
      ) {
        submittedSlots++;
      }
    });
  });
  const subRate = totalSlots ? Math.round((submittedSlots / totalSlots) * 100) : 0;

  el.innerHTML = `
    <div class="space-y-5">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <div class="text-xs font-bold text-slate-500">${t('insightsClassAvg')}</div>
            <div class="text-xl font-extrabold font-latin text-brand-700 dark:text-brand-400 mt-0.5">${formatScaleGrade(classAvg, scale, t)}</div>
          </div>
          <i data-lucide="trending-up" class="w-5 h-5 text-brand-500"></i>
        </div>
        <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <div class="text-xs font-bold text-slate-500">${t('insightsSubRate')}</div>
            <div class="text-xl font-extrabold font-latin text-indigo-600 dark:text-indigo-400 mt-0.5">${subRate}%</div>
          </div>
          <i data-lucide="check-circle-2" class="w-5 h-5 text-indigo-500"></i>
        </div>
        <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <div class="text-xs font-bold text-slate-500">${t('insightsNeedsHelp')}</div>
            <div class="text-xl font-extrabold font-latin ${needsHelpCount ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'} mt-0.5">${needsHelpCount}</div>
          </div>
          <i data-lucide="alert-triangle" class="w-5 h-5 ${needsHelpCount ? 'text-amber-500' : 'text-emerald-500'}"></i>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="text-xs text-slate-500">
          ${t('currentGradingMode')} <strong class="text-brand-700 dark:text-brand-400">${course.gradingMode === 'weighted' ? t('optWeighted') : t('optTotalPoints')}</strong> — ${t('gradeEditHint')}
        </div>
        <div class="flex flex-wrap items-center gap-2">
          ${periodSelectHtml}
          <button id="btnExportCsv" type="button" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:opacity-90 transition">
            <i data-lucide="download" class="w-3.5 h-3.5"></i>${t('exportCsv')}
          </button>
        </div>
      </div>

      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto custom-scroll">
        <table class="w-full text-start text-sm min-w-[640px]">
          <thead class="bg-slate-50 dark:bg-slate-800/80 text-xs text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th class="p-4 text-start sticky ${stickySide} bg-slate-50 dark:bg-slate-800/80">${t('colStudent')}</th>
              <th class="p-4 text-center">${t('colOverall')}</th>
              ${gradable
                .map(
                  (cw) => `
                <th class="p-4 text-center">
                  <div class="font-bold text-slate-900 dark:text-white truncate max-w-[150px] mx-auto">${esc(loc(cw.title))}</div>
                  <div class="text-[11px] font-latin text-slate-400">${t('outOf')} ${cw.maxPoints}</div>
                </th>
              `
                )
                .join('')}
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            ${course.students
              .map((st) => {
                const overall = calcStudentCourseGrade(course, st.id, activePeriod);
                return `
                <tr class="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td class="p-4 font-bold sticky ${stickySide} bg-white dark:bg-slate-900">${esc(loc(st.name))}</td>
                  <td class="p-4 text-center whitespace-nowrap">
                    <span class="px-2.5 py-1 rounded-lg font-latin font-extrabold text-xs ${overall !== null && overall >= 85 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'}">${formatScaleGrade(overall, scale, t)}</span>
                  </td>
                  ${gradable
                    .map((cw) => {
                      if (!isAssignedToStudent(cw, st.id)) {
                        return `<td class="p-3 text-center text-[11px] text-slate-400">${t('notAssignedShort')}</td>`;
                      }
                      const sub = cw.submissions[st.id] || { state: 'ASSIGNED', grade: null };
                      if (sub.state === 'EXCUSED') {
                        return `<td class="p-3 text-center"><button type="button" data-open-excused="${cw.id}" class="px-2 py-1 rounded-lg bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300 text-[11px] font-bold hover:opacity-80 transition">${t('stExcused')}</button></td>`;
                      }
                      return `
                      <td class="p-3 text-center">
                        <input type="number" min="0" max="${cw.maxPoints}" data-matrix-cell="${cw.id}|${st.id}" value="${typeof sub.grade === 'number' ? sub.grade : ''}" placeholder="—" class="w-16 text-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 py-1 text-xs font-bold font-latin focus:ring-2 focus:ring-brand-500 focus:outline-none" />
                      </td>
                    `;
                    })
                    .join('')}
                </tr>
              `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  el.querySelector('#gradePeriodFilter')?.addEventListener('change', (e) => {
    state.selectedPeriodFilter = e.target.value;
    renderGradesTab(el, course, app);
    if (window.lucide) window.lucide.createIcons({ nodes: [el] });
  });

  el.querySelectorAll('[data-open-excused]').forEach((b) => {
    b.addEventListener('click', () => openAssignmentDrawer(course.id, b.dataset.openExcused));
  });

  el.querySelector('#btnExportCsv')?.addEventListener('click', () => {
    submissionUseCases.exportGradesCsv(course);
    showToast(t('toastCsvExported'));
  });

  el.querySelectorAll('[data-matrix-cell]').forEach((inp) => {
    inp.addEventListener('change', () => {
      const [cwId, stId] = inp.dataset.matrixCell.split('|');
      const cw = course.courseWork.find((x) => x.id === cwId);
      if (!cw) return;
      submissionUseCases.updateMatrixGrade(cw, stId, inp.value.trim());
      showToast(t('toastGradeUpdated'));
      renderGradesTab(el, course, app);
      if (window.lucide) window.lucide.createIcons({ nodes: [el] });
    });
  });
}
