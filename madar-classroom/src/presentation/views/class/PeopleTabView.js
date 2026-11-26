import { esc } from '../../../infrastructure/utils/dom.js';
import { showToast } from '../../components/Toast.js';
import { openCreateGroupModal, openInvitePersonModal } from '../../modals/PeopleModals.js';

export function renderPeopleTab(el, course, app) {
  const { store, peopleUseCases } = app;
  const { state } = store;
  const t = (k) => store.t(k);
  const loc = (v) => store.loc(v);

  el.innerHTML = `
    <div class="max-w-3xl space-y-8">
      <section class="space-y-3">
        <div class="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
          <h3 class="text-lg font-extrabold text-brand-800 dark:text-brand-400">${t('teachersHeading')} (${course.teachers.length})</h3>
          ${state.role === 'teacher' ? `<button id="btnInviteTeacher" type="button" class="px-3 py-1.5 rounded-xl bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-300 text-xs font-bold hover:bg-brand-100 transition">${t('inviteTeacherBtn')}</button>` : ''}
        </div>
        <div class="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          ${course.teachers
            .map((tc) => {
              const tName = loc(tc.name);
              return `
            <div class="p-4 flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-full bg-brand-800 text-white text-xs font-bold flex items-center justify-center">${esc(tName.slice(0, 2))}</div>
                <div>
                  <div class="text-sm font-bold">${esc(tName)} ${tc.primary ? `<span class="text-[11px] font-semibold text-brand-600 ms-1">${t('primaryTag')}</span>` : ''}</div>
                  <div class="text-xs text-slate-400 font-latin">${esc(tc.email)}</div>
                </div>
              </div>
            </div>
          `;
            })
            .join('')}
        </div>
      </section>

      <section class="space-y-3">
        <div class="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
          <h3 class="text-lg font-extrabold text-brand-800 dark:text-brand-400">${t('studentsHeading')} (${course.students.length})</h3>
          ${state.role === 'teacher' ? `<button id="btnInviteStudent" type="button" class="px-3 py-1.5 rounded-xl bg-brand-800 text-white text-xs font-bold hover:bg-brand-700 transition">${t('inviteStudentBtn')}</button>` : ''}
        </div>
        <div class="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          ${course.students
            .map((st) => {
              const sName = loc(st.name);
              return `
            <div class="p-4 flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center">${esc(sName.slice(0, 2))}</div>
                <div>
                  <div class="text-sm font-bold">${esc(sName)}</div>
                  <div class="text-xs text-slate-400 font-latin">${esc(st.email)}</div>
                </div>
              </div>
              <span class="text-xs font-semibold text-emerald-600 dark:text-emerald-400">${t('activeStatus')}</span>
            </div>
          `;
            })
            .join('')}
        </div>
      </section>

      ${
        state.role === 'teacher'
          ? `
        <section class="space-y-3">
          <div class="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
            <h3 class="text-lg font-extrabold text-brand-800 dark:text-brand-400">${t('groupsHeading')} (${(course.studentGroups || []).length})</h3>
            <button id="btnCreateGroup" type="button" class="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition">${t('createGroupBtn')}</button>
          </div>
          ${
            !(course.studentGroups || []).length
              ? `<div class="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">${t('noGroupsYet')}</div>`
              : `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              ${course.studentGroups
                .map(
                  (grp) => `
                <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div class="flex items-center justify-between gap-2">
                    <div class="text-sm font-extrabold text-slate-900 dark:text-white">${esc(loc(grp.name))}</div>
                    <button type="button" data-del-group="${grp.id}" class="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                  </div>
                  <div class="flex flex-wrap gap-1.5">
                    ${grp.memberIds
                      .map((mid) => {
                        const st = course.students.find((x) => x.id === mid);
                        return st
                          ? `<span class="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-300">${esc(loc(st.name))}</span>`
                          : '';
                      })
                      .join('')}
                  </div>
                </div>
              `
                )
                .join('')}
            </div>`
          }
        </section>
      `
          : ''
      }
    </div>
  `;

  el.querySelector('#btnInviteTeacher')?.addEventListener('click', () =>
    openInvitePersonModal(course, 'teacher', app)
  );
  el.querySelector('#btnInviteStudent')?.addEventListener('click', () =>
    openInvitePersonModal(course, 'student', app)
  );
  el.querySelector('#btnCreateGroup')?.addEventListener('click', () =>
    openCreateGroupModal(course, app)
  );

  el.querySelectorAll('[data-del-group]').forEach((btn) => {
    btn.addEventListener('click', () => {
      peopleUseCases.deleteStudentGroup(course, btn.dataset.delGroup);
      showToast(t('toastGroupDeleted'), 'info');
      renderPeopleTab(el, course, app);
      if (window.lucide) window.lucide.createIcons({ nodes: [el] });
    });
  });
}
