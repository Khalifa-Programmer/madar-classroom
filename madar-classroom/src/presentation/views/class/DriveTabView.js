import { esc } from '../../../infrastructure/utils/dom.js';
import { showToast } from '../../components/Toast.js';

export function renderDriveTab(el, course, app) {
  const { store, driveUseCases } = app;
  const { state } = store;
  const t = (k) => store.t(k);
  const loc = (v) => store.loc(v);

  if (!course.driveFiles) course.driveFiles = [];
  const folder = state.driveFolderFilter || 'all';
  const files = course.driveFiles.filter((f) => folder === 'all' || f.folder === folder);
  const totalKb = course.driveFiles.reduce((acc, f) => acc + (Number(f.sizeKb) || 0), 0);
  const usedMb = (totalKb / 1024).toFixed(2);
  const pct = Math.min(100, Math.round((totalKb / (100 * 1024)) * 100));

  el.innerHTML = `
    <div class="space-y-5">
      <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-lg font-extrabold flex items-center gap-2"><i data-lucide="cloud" class="w-5 h-5 text-brand-600"></i>${t('driveHeading')}</h2>
          <p class="text-xs text-slate-500 mt-0.5">${t('driveSubtitle')}</p>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <div class="w-36">
            <div class="flex justify-between text-[11px] font-bold text-slate-500 mb-1"><span>${t('driveStorageUsed')}</span><span class="font-latin">${usedMb} MB</span></div>
            <div class="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"><div class="h-full bg-brand-600 rounded-full" style="width:${Math.max(4, pct)}%"></div></div>
          </div>
          <label class="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-800 hover:bg-brand-700 text-white text-xs font-bold shadow-sm transition">
            <i data-lucide="upload-cloud" class="w-4 h-4"></i>
            <span>${t('driveUploadBtn')}</span>
            <input id="inpDriveUpload" type="file" class="hidden" />
          </label>
        </div>
      </div>

      <div class="flex flex-wrap gap-2">
        ${[
          { id: 'all', label: t('driveFolderAll') },
          { id: 'lectures', label: t('driveFolderLectures') },
          { id: 'templates', label: t('driveFolderTemplates') },
          { id: 'submissions', label: t('driveFolderSubmissions') }
        ]
          .map(
            (f) => `
          <button type="button" data-drive-folder="${f.id}" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${folder === f.id ? 'bg-brand-800 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}">${f.label}</button>
        `
          )
          .join('')}
      </div>

      ${
        files.length === 0
          ? `<div class="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center text-sm text-slate-500">${t('driveEmpty')}</div>`
          : `<div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${files
            .map(
              (f) => `
            <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div class="flex items-center gap-3 min-w-0">
                <span class="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-300 flex items-center justify-center shrink-0"><i data-lucide="file-text" class="w-5 h-5"></i></span>
                <div class="min-w-0">
                  <div class="text-sm font-bold truncate">${esc(f.name)}</div>
                  <div class="text-[11px] text-slate-500 flex flex-wrap items-center gap-1.5">
                    <span>${esc(loc(f.uploadedBy))}</span> • <span class="font-latin">${f.sizeKb} KB</span> • <span class="font-latin">${f.date}</span>
                    ${f.copyForEach ? `<span class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 text-[10px] font-bold">${t('driveCopyEach')}</span>` : ''}
                  </div>
                </div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" data-drive-dl="${f.id}" class="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-brand-700 dark:text-brand-400" title="${t('driveDownloadBtn')}"><i data-lucide="download" class="w-4 h-4"></i></button>
                ${state.role === 'teacher' ? `<button type="button" data-drive-del="${f.id}" class="p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600" title="${t('driveDeleteBtn')}"><i data-lucide="trash-2" class="w-4 h-4"></i></button>` : ''}
              </div>
            </div>
          `
            )
            .join('')}
        </div>`
      }
    </div>
  `;

  el.querySelectorAll('[data-drive-folder]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.driveFolderFilter = btn.dataset.driveFolder;
      renderDriveTab(el, course, app);
      if (window.lucide) window.lucide.createIcons({ nodes: [el] });
    });
  });

  el.querySelector('#inpDriveUpload')?.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    await driveUseCases.uploadFile(course, file, folder);
    showToast(`${t('toastFileUploaded')} ${file.name}`);
    renderDriveTab(el, course, app);
    if (window.lucide) window.lucide.createIcons({ nodes: [el] });
  });

  el.querySelectorAll('[data-drive-dl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = course.driveFiles.find((x) => x.id === btn.dataset.driveDl);
      if (!f) return;
      driveUseCases.downloadFile(f);
      showToast(`${t('toastPreview')} ${f.name}`, 'info');
    });
  });

  el.querySelectorAll('[data-drive-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      driveUseCases.deleteFile(course, btn.dataset.driveDel);
      showToast(t('toastFileDeleted'), 'info');
      renderDriveTab(el, course, app);
      if (window.lucide) window.lucide.createIcons({ nodes: [el] });
    });
  });
}
