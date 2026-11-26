import { renderHomeView } from './HomeView.js';
import { renderStreamTab } from './class/StreamTabView.js';
import { renderClassworkTab } from './class/ClassworkTabView.js';
import { renderPeopleTab } from './class/PeopleTabView.js';
import { renderDriveTab } from './class/DriveTabView.js';
import { renderGradesTab } from './class/GradesTabView.js';
import { openClassSettingsModal } from '../modals/ClassModals.js';

export function renderClassView(container, app) {
  const { store } = app;
  const { state } = store;
  const t = (k) => store.t(k);

  const course = store.findCourse(state.selectedClassId);
  if (!course) {
    state.view = 'home';
    return renderHomeView(container, app);
  }

  const tabs = [
    { id: 'stream', label: t('tabStream'), icon: 'message-square-text' },
    { id: 'classwork', label: t('tabClasswork'), icon: 'folder-kanban' },
    { id: 'people', label: t('tabPeople'), icon: 'users' },
    { id: 'drive', label: t('tabDrive'), icon: 'hard-drive' },
    {
      id: 'grades',
      label: state.role === 'teacher' ? t('tabGradesTeacher') : t('tabGradesStudent'),
      icon: 'bar-chart-3'
    }
  ];

  container.innerHTML = `
    <div class="space-y-6 fade-in">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div class="flex items-center gap-1 overflow-x-auto">
          ${tabs
            .map(
              (tb) => `
            <button type="button" data-class-tab="${tb.id}" class="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${state.classTab === tb.id ? 'bg-brand-800 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}">
              <i data-lucide="${tb.icon}" class="w-4 h-4"></i>
              <span>${tb.label}</span>
            </button>
          `
            )
            .join('')}
        </div>
        ${
          state.role === 'teacher'
            ? `
          <button id="btnClassSettings" type="button" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
            <i data-lucide="settings" class="w-4 h-4"></i>
            <span>${t('classSettings')}</span>
          </button>
        `
            : ''
        }
      </div>

      <div id="classTabContent"></div>
    </div>
  `;

  container.querySelectorAll('[data-class-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.classTab = btn.dataset.classTab;
      renderClassView(container, app);
      if (window.lucide) window.lucide.createIcons({ nodes: [container] });
    });
  });

  container
    .querySelector('#btnClassSettings')
    ?.addEventListener('click', () => openClassSettingsModal(course, app));

  const tabBody = container.querySelector('#classTabContent');
  if (state.classTab === 'stream') renderStreamTab(tabBody, course, app);
  else if (state.classTab === 'classwork') renderClassworkTab(tabBody, course, app);
  else if (state.classTab === 'people') renderPeopleTab(tabBody, course, app);
  else if (state.classTab === 'drive') renderDriveTab(tabBody, course, app);
  else renderGradesTab(tabBody, course, app);
}
