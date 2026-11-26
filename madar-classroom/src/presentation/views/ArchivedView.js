import { esc } from '../../infrastructure/utils/dom.js';
import { courseSvgBanner } from '../../infrastructure/utils/svgBanner.js';
import { showToast } from '../components/Toast.js';

export function renderArchivedView(container, app) {
  const { store, courseUseCases } = app;
  const { state } = store;
  const t = (k) => store.t(k);
  const loc = (v) => store.loc(v);

  const archived = state.courses.filter((c) => c.archived);

  container.innerHTML = `
    <div class="space-y-6 fade-in">
      <div>
        <h1 class="text-2xl font-extrabold">${t('archivedTitle')}</h1>
        <p class="text-sm text-slate-500 dark:text-slate-400">${t('archivedSubtitle')}</p>
      </div>
      ${
        archived.length === 0
          ? `<div class="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center text-sm text-slate-500">${t('emptyArchived')}</div>`
          : `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              ${archived
                .map(
                  (c) => `
                <div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden opacity-90">
                  <div class="h-24 relative grayscale-[40%]">
                    ${courseSvgBanner(c.theme)}
                    <div class="absolute inset-0 p-4 flex flex-col justify-end text-white">
                      <h3 class="font-extrabold">${esc(loc(c.name))}</h3>
                      <p class="text-xs text-white/80">${esc(loc(c.section))}</p>
                    </div>
                  </div>
                  <div class="p-4 flex items-center justify-between">
                    <span class="text-xs font-latin text-slate-500">${esc(c.code)}</span>
                    ${
                      state.role === 'teacher'
                        ? `
                      <div class="flex gap-1.5">
                        <button type="button" data-copy-archived="${c.id}" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition">${t('copyClassBtn')}</button>
                        <button type="button" data-restore="${c.id}" class="px-2.5 py-1.5 rounded-lg bg-brand-100 text-brand-800 dark:bg-brand-900/50 dark:text-brand-300 text-xs font-bold hover:bg-brand-200 transition">${t('restoreBtn')}</button>
                        <button type="button" data-delete-course="${c.id}" class="px-2.5 py-1.5 rounded-lg bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 text-xs font-bold hover:bg-rose-200 transition">${t('deleteBtn')}</button>
                      </div>
                    `
                        : `<span class="text-xs text-slate-400">${t('readOnlyTag')}</span>`
                    }
                  </div>
                </div>
              `
                )
                .join('')}
            </div>`
      }
    </div>
  `;

  container.querySelectorAll('[data-copy-archived]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const c = store.findCourse(btn.dataset.copyArchived);
      if (c) {
        const copied = courseUseCases.copyCourse(c);
        showToast(`${t('toastClassCopied')} ${loc(copied.name)}`);
      }
    });
  });

  container.querySelectorAll('[data-restore]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const c = courseUseCases.restoreCourse(btn.dataset.restore);
      if (c) showToast(`${t('toastRestored')} ${loc(c.name)}`);
    });
  });

  container.querySelectorAll('[data-delete-course]').forEach((btn) => {
    btn.addEventListener('click', () => {
      courseUseCases.deleteCourse(btn.dataset.deleteCourse);
      showToast(t('toastDeleted'), 'info');
    });
  });
}
