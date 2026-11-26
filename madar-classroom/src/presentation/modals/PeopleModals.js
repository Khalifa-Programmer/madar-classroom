import { esc } from '../../infrastructure/utils/dom.js';
import { closeModal, openModal } from '../components/Modal.js';
import { showToast } from '../components/Toast.js';

export function openInvitePersonModal(course, targetRole, app) {
  const { store, peopleUseCases } = app;
  const t = (k) => store.t(k);
  const isTeacher = targetRole === 'teacher';
  const isRtl = store.isRtl();

  openModal(
    isTeacher ? t('modalInviteTeacher') : t('modalInviteStudent'),
    `
    <form id="formInvitePerson" class="space-y-4">
      <div>
        <label class="block text-xs font-bold mb-1">${t('fieldFullName')}</label>
        <input id="inpPersonName" type="text" required placeholder="${isTeacher ? (isRtl ? 'م. خالد الدوسري' : 'Eng. Khalid Al-Dosari') : isRtl ? 'نورة الغامدي' : 'Noura Al-Ghamdi'}" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm" />
      </div>
      <div>
        <label class="block text-xs font-bold mb-1">${t('fieldEmail')}</label>
        <input id="inpPersonEmail" type="email" required placeholder="user@madar.edu" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm font-latin" />
      </div>
      <div class="flex justify-end gap-2">
        <button type="button" data-close-modal class="px-4 py-2 rounded-xl text-xs font-bold text-slate-600">${t('cancelBtn')}</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-brand-800 text-white text-xs font-bold">${t('addNowBtn')}</button>
      </div>
    </form>
  `
  );

  document.querySelector('[data-close-modal]').addEventListener('click', closeModal);
  document.getElementById('formInvitePerson').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('inpPersonName').value.trim();
    const email = document.getElementById('inpPersonEmail').value.trim();
    if (!name || !email) return;
    peopleUseCases.invitePerson(course, { targetRole, name, email });
    closeModal();
    showToast(`${t('toastPersonAdded')} ${name}`);
  });
}

export function openCreateGroupModal(course, app) {
  const { store, peopleUseCases } = app;
  const t = (k) => store.t(k);
  const loc = (v) => store.loc(v);

  openModal(
    t('modalCreateGroup'),
    `
    <form id="formCreateGroup" class="space-y-4">
      <div>
        <label class="block text-xs font-bold mb-1">${t('fieldGroupName')}</label>
        <input id="inpGroupName" type="text" required placeholder="${t('phGroupName')}" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
      </div>
      <div>
        <label class="block text-xs font-bold mb-2">${t('fieldSelectMembers')}</label>
        <div class="space-y-1.5 max-h-48 overflow-y-auto custom-scroll p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40">
          ${course.students
            .map(
              (st) => `
            <label class="flex items-center gap-2.5 p-2 rounded-lg hover:bg-white dark:hover:bg-slate-800 cursor-pointer text-xs font-semibold">
              <input type="checkbox" name="grpMember" value="${st.id}" class="rounded border-slate-300 text-brand-700 focus:ring-brand-500" />
              <span>${esc(loc(st.name))}</span>
              <span class="text-[11px] text-slate-400 font-latin ms-auto">${esc(st.email)}</span>
            </label>
          `
            )
            .join('')}
        </div>
      </div>
      <div class="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
        <button type="button" data-close-modal class="px-4 py-2 rounded-xl text-xs font-bold text-slate-600">${t('cancelBtn')}</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-brand-800 text-white text-xs font-bold">${t('addBtn')}</button>
      </div>
    </form>
  `
  );

  document.querySelector('[data-close-modal]').addEventListener('click', closeModal);
  document.getElementById('formCreateGroup').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('inpGroupName').value.trim();
    const memberIds = Array.from(document.querySelectorAll('input[name="grpMember"]:checked')).map(
      (c) => c.value
    );
    if (!name) return;
    if (!memberIds.length) {
      showToast(t('toastPickMember'), 'error');
      return;
    }
    peopleUseCases.createStudentGroup(course, { name, memberIds });
    closeModal();
    showToast(`${t('toastGroupCreated')} ${name}`);
  });
}
