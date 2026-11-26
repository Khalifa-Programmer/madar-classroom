import { THEMES } from '../../domain/constants/themes.js';
import { esc } from '../../infrastructure/utils/dom.js';
import { closeModal, openModal } from '../components/Modal.js';
import { showToast } from '../components/Toast.js';

export function openCreateClassModal(app) {
  const { store, courseUseCases } = app;
  const t = (k) => store.t(k);
  const themeNames = t('themes');

  openModal(
    t('modalCreateClass'),
    `
    <form id="formCreateClass" class="space-y-4">
      <div>
        <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">${t('fieldClassName')}</label>
        <input id="inpClassName" type="text" required placeholder="${t('phClassName')}" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none" />
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">${t('fieldSection')}</label>
          <input id="inpClassSection" type="text" placeholder="${t('phSection')}" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none" />
        </div>
        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">${t('fieldRoom')}</label>
          <input id="inpClassRoom" type="text" placeholder="${t('phRoom')}" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none" />
        </div>
      </div>
      <div>
        <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">${t('fieldTheme')}</label>
        <div class="flex flex-wrap gap-2">
          ${Object.entries(THEMES)
            .map(
              ([k, th], idx) => `
            <label class="cursor-pointer">
              <input type="radio" name="classTheme" value="${k}" ${idx === 0 ? 'checked' : ''} class="sr-only peer" />
              <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold peer-checked:ring-2 peer-checked:ring-brand-600 peer-checked:border-brand-600">
                <span class="w-3 h-3 rounded-full" style="background:${th.dot}"></span>${themeNames[k] || k}
              </span>
            </label>
          `
            )
            .join('')}
        </div>
      </div>
      <div class="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
        <button type="button" data-close-modal class="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">${t('cancelBtn')}</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-brand-800 hover:bg-brand-700 text-white text-xs font-bold">${t('createClassSubmit')}</button>
      </div>
    </form>
  `
  );

  document.querySelector('[data-close-modal]').addEventListener('click', closeModal);
  document.getElementById('formCreateClass').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('inpClassName').value.trim();
    if (!name) return;
    const section = document.getElementById('inpClassSection').value.trim();
    const room = document.getElementById('inpClassRoom').value.trim();
    const theme = document.querySelector('input[name="classTheme"]:checked')?.value || 'emerald';
    const created = courseUseCases.createCourse({ name, section, room, theme });
    closeModal();
    showToast(`${t('toastClassCreated')} ${name} (${created.code})`);
  });
}

export function openJoinClassModal(app) {
  const { store, courseUseCases } = app;
  const t = (k) => store.t(k);
  const loc = (v) => store.loc(v);

  openModal(
    t('modalJoinClass'),
    `
    <form id="formJoinClass" class="space-y-4">
      <p class="text-xs text-slate-500 dark:text-slate-400">${t('joinHint')} <span class="font-latin font-bold text-brand-600">NEW-2026</span>.</p>
      <div>
        <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">${t('fieldClassCode')}</label>
        <input id="inpJoinCode" type="text" required placeholder="NEW-2026" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm font-latin uppercase focus:ring-2 focus:ring-brand-500 focus:outline-none" />
      </div>
      <div class="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
        <button type="button" data-close-modal class="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">${t('cancelBtn')}</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-brand-800 hover:bg-brand-700 text-white text-xs font-bold">${t('joinSubmit')}</button>
      </div>
    </form>
  `
  );

  document.querySelector('[data-close-modal]').addEventListener('click', closeModal);
  document.getElementById('formJoinClass').addEventListener('submit', (e) => {
    e.preventDefault();
    const code = document.getElementById('inpJoinCode').value.trim();
    if (!code) return;
    const { course, created } = courseUseCases.joinCourseByCode(code);
    closeModal();
    showToast(created ? `${t('toastJoined')} ${course.code}` : `${t('toastEntered')} ${loc(course.name)}`);
  });
}

export function openClassSettingsModal(course, app) {
  const { store, courseUseCases } = app;
  const t = (k) => store.t(k);
  const loc = (v) => store.loc(v);

  openModal(
    t('modalSettings'),
    `
    <form id="formClassSettings" class="space-y-4">
      <div>
        <label class="block text-xs font-bold mb-1">${t('fieldClassName')}</label>
        <input id="setCourseName" type="text" value="${esc(loc(course.name))}" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm" />
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-bold mb-1">${t('fieldGradingSystem')}</label>
          <select id="setGradingMode" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-bold">
            <option value="total" ${course.gradingMode === 'total' ? 'selected' : ''}>${t('optTotalPoints')}</option>
            <option value="weighted" ${course.gradingMode === 'weighted' ? 'selected' : ''}>${t('optWeighted')}</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-bold mb-1">${t('fieldGradingScale')}</label>
          <select id="setGradingScale" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-bold">
            <option value="numeric" ${!course.gradingScale || course.gradingScale === 'numeric' ? 'selected' : ''}>${t('scaleNumeric')}</option>
            <option value="letter" ${course.gradingScale === 'letter' ? 'selected' : ''}>${t('scaleLetter')}</option>
            <option value="proficiency" ${course.gradingScale === 'proficiency' ? 'selected' : ''}>${t('scaleProficiency')}</option>
          </select>
        </div>
      </div>
      <div class="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-1.5">
          <button type="button" id="btnCopyThisCourse" class="px-3 py-2 rounded-xl text-xs font-bold text-brand-700 dark:text-brand-300 bg-brand-50 dark:bg-brand-950/50 hover:bg-brand-100 transition flex items-center gap-1.5">
            <i data-lucide="copy-plus" class="w-4 h-4"></i>${t('copyClassBtn')}
          </button>
          <button type="button" id="btnArchiveThisCourse" class="px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition flex items-center gap-1.5">
            <i data-lucide="archive" class="w-4 h-4"></i>${t('archiveClassBtn')}
          </button>
        </div>
        <div class="flex gap-2">
          <button type="button" data-close-modal class="px-4 py-2 rounded-xl text-xs font-bold text-slate-600">${t('cancelBtn')}</button>
          <button type="submit" class="px-5 py-2 rounded-xl bg-brand-800 text-white text-xs font-bold">${t('saveSettingsBtn')}</button>
        </div>
      </div>
    </form>
  `
  );

  document.querySelector('[data-close-modal]').addEventListener('click', closeModal);
  document.getElementById('btnCopyThisCourse').addEventListener('click', () => {
    closeModal();
    const copied = courseUseCases.copyCourse(course);
    showToast(`${t('toastClassCopied')} ${loc(copied.name)}`);
  });
  document.getElementById('btnArchiveThisCourse').addEventListener('click', () => {
    const label = loc(course.name);
    courseUseCases.archiveCourse(course);
    closeModal();
    showToast(`${t('toastArchived')} ${label}`, 'info');
  });
  document.getElementById('formClassSettings').addEventListener('submit', (e) => {
    e.preventDefault();
    courseUseCases.updateCourseSettings(course, {
      name: document.getElementById('setCourseName').value.trim(),
      gradingMode: document.getElementById('setGradingMode').value,
      gradingScale: document.getElementById('setGradingScale')?.value || 'numeric'
    });
    closeModal();
    showToast(t('toastSettingsSaved'));
  });
}
