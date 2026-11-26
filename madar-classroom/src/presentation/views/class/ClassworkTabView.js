import {
  getSubmissionBadge,
  getTypeMeta,
  isAssignedToStudent
} from '../../../domain/services/AssignmentFilterService.js';
import { esc } from '../../../infrastructure/utils/dom.js';
import { showToast } from '../../components/Toast.js';
import {
  openAddTopicModal,
  openCreateWorkModal,
  openReusePostModal
} from '../../modals/ClassworkModals.js';

export function renderClassworkTab(el, course, app) {
  const { store, classworkUseCases, openAssignmentDrawer } = app;
  const { state } = store;
  const t = (k) => store.t(k);
  const loc = (v) => store.loc(v);

  const sid = state.currentUser.student.id;
  const topicsToShow =
    state.selectedTopicFilter === 'all'
      ? [...course.topics, { id: null, name: { ar: t('generalItems'), en: t('generalItems') } }]
      : course.topics.filter((tp) => tp.id === state.selectedTopicFilter);

  el.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap gap-2">
          <button type="button" data-topic-filter="all" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${state.selectedTopicFilter === 'all' ? 'bg-brand-800 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}">${t('allTopics')}</button>
          ${course.topics
            .map(
              (tp) => `
            <button type="button" data-topic-filter="${tp.id}" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${state.selectedTopicFilter === tp.id ? 'bg-brand-800 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}">${esc(loc(tp.name))}</button>
          `
            )
            .join('')}
        </div>
        ${
          state.role === 'teacher'
            ? `
          <div class="flex flex-wrap gap-2">
            <button id="btnReusePost" type="button" class="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition flex items-center gap-1.5">
              <i data-lucide="repeat" class="w-3.5 h-3.5 text-brand-600"></i>${t('reusePostBtn')}
            </button>
            <button id="btnAddTopic" type="button" class="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition">${t('addTopicBtn')}</button>
            <button id="btnCreateWork" type="button" class="px-4 py-2 rounded-xl bg-brand-800 hover:bg-brand-700 text-white text-xs font-bold transition flex items-center gap-1.5">
              <i data-lucide="plus" class="w-4 h-4"></i>${t('createWorkBtn')}
            </button>
          </div>
        `
            : ''
        }
      </div>

      <div class="space-y-6">
        ${topicsToShow
          .map((tp) => {
            const items = course.courseWork.filter(
              (cw) =>
                (cw.topicId || null) === tp.id &&
                (state.role === 'teacher' ||
                  ((!cw.status || cw.status === 'PUBLISHED') && isAssignedToStudent(cw, sid)))
            );
            if (!items.length && tp.id === null) return '';
            return `
            <section class="space-y-2.5">
              <h3 class="text-base font-extrabold text-brand-800 dark:text-brand-400 pb-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span>${esc(loc(tp.name))}</span>
                <span class="text-xs font-latin text-slate-400">${items.length}</span>
              </h3>
              ${
                items.length === 0
                  ? `<p class="text-xs text-slate-400 py-2">${t('noTopicItems')}</p>`
                  : items
                      .map((cw) => {
                        const meta = getTypeMeta(cw.type, t);
                        const sub = cw.submissions[sid];
                        const pendingReview = course.students.filter(
                          (st) => cw.submissions[st.id]?.state === 'TURNED_IN'
                        ).length;
                        return `
                  <button type="button" data-open-cw="${cw.id}" class="w-full text-start p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-500 shadow-sm transition flex items-center justify-between gap-4">
                    <div class="flex items-center gap-3.5 min-w-0">
                      <span class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${meta.cls}"><i data-lucide="${meta.icon}" class="w-5 h-5"></i></span>
                      <div class="min-w-0">
                        <div class="text-sm font-bold text-slate-900 dark:text-white truncate">${esc(loc(cw.title))}</div>
                        <div class="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-1.5"><span>${meta.label} ${cw.dueDate ? `• ${t('dueShort')} ${cw.dueDate}` : ''} ${cw.maxPoints ? `• ${cw.maxPoints} ${t('pointsUnit')}` : ''}</span>${cw.rubric && cw.rubric.length ? `<span class="px-1.5 py-0.5 rounded bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-300 text-[10px] font-bold">${t('rubricBadge')}</span>` : ''}${Array.isArray(cw.assigneeIds) && cw.assigneeIds.length ? `<span class="px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold">${t('targetedBadge')} ${cw.assigneeIds.length}</span>` : ''}</div>
                      </div>
                    </div>
                    <div class="shrink-0 flex items-center gap-2">
                      ${
                        cw.status && cw.status !== 'PUBLISHED'
                          ? `
                        <span class="px-2 py-1 rounded-lg text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">${cw.status === 'DRAFT' ? t('statusDraft') : `${t('statusScheduled')} ${cw.scheduledFor || ''}`}</span>
                        <span data-publish-cw="${cw.id}" class="px-2.5 py-1 rounded-lg bg-brand-800 hover:bg-brand-700 text-white text-[11px] font-bold transition">${t('publishNowBtn')}</span>
                      `
                          : cw.type === 'material'
                            ? `<span class="text-xs text-slate-400">${t('viewLabel')}</span>`
                            : state.role === 'teacher'
                              ? `<span class="px-2.5 py-1 rounded-lg text-xs font-bold ${pendingReview ? 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}">${pendingReview} ${t('toReviewShort')}</span>`
                              : `<span class="px-2.5 py-1 rounded-lg text-xs font-bold ${getSubmissionBadge(sub?.state || 'ASSIGNED', t).cls}">${getSubmissionBadge(sub?.state || 'ASSIGNED', t).label}</span>`
                      }
                    </div>
                  </button>
                `;
                      })
                      .join('')
              }
            </section>
          `;
          })
          .join('')}
      </div>
    </div>
  `;

  el.querySelectorAll('[data-topic-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedTopicFilter = btn.dataset.topicFilter;
      renderClassworkTab(el, course, app);
      if (window.lucide) window.lucide.createIcons({ nodes: [el] });
    });
  });

  el.querySelector('#btnReusePost')?.addEventListener('click', () => openReusePostModal(course, app));
  el.querySelector('#btnCreateWork')?.addEventListener('click', () => openCreateWorkModal(course, app));
  el.querySelector('#btnAddTopic')?.addEventListener('click', () => openAddTopicModal(course, app));

  el.querySelectorAll('[data-publish-cw]').forEach((sp) => {
    sp.addEventListener('click', (e) => {
      e.stopPropagation();
      classworkUseCases.publishWorkNow(course, sp.dataset.publishCw);
      showToast(t('toastPublishedNow'));
    });
  });

  el.querySelectorAll('[data-open-cw]').forEach((btn) => {
    btn.addEventListener('click', () => openAssignmentDrawer(course.id, btn.dataset.openCw));
  });
}
