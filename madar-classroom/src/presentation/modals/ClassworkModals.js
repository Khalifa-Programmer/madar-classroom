import { getTypeMeta } from '../../domain/services/AssignmentFilterService.js';
import { esc } from '../../infrastructure/utils/dom.js';
import { closeModal, openModal } from '../components/Modal.js';
import { showToast } from '../components/Toast.js';

export function openCreateWorkModal(course, app) {
  const { store, classworkUseCases } = app;
  const t = (k) => store.t(k);
  const loc = (v) => store.loc(v);

  openModal(
    t('modalCreateWork'),
    `
    <form id="formCreateWork" class="space-y-4">
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-bold mb-1">${t('fieldType')}</label>
          <select id="inpWorkType" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm">
            <option value="assignment">${t('typeAssignment')}</option>
            <option value="quiz">${t('typeQuiz')}</option>
            <option value="question">${t('typeQuestion')}</option>
            <option value="material">${t('typeMaterial')}</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-bold mb-1">${t('fieldTopic')}</label>
          <select id="inpWorkTopic" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm">
            <option value="">${t('noTopicOpt')}</option>
            ${course.topics.map((tp) => `<option value="${tp.id}">${esc(loc(tp.name))}</option>`).join('')}
          </select>
        </div>
      </div>
      <div>
        <label class="block text-xs font-bold mb-1">${t('fieldTitle')}</label>
        <input id="inpWorkTitle" type="text" required placeholder="${t('phWorkTitle')}" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm" />
      </div>
      <div>
        <label class="block text-xs font-bold mb-1">${t('fieldInstructions')}</label>
        <textarea id="inpWorkDesc" rows="3" placeholder="${t('phWorkDesc')}" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm"></textarea>
      </div>
      <div class="grid grid-cols-2 gap-3" id="workPointsRow">
        <div>
          <label class="block text-xs font-bold mb-1">${t('fieldMaxPoints')}</label>
          <input id="inpWorkPoints" type="number" min="0" max="500" value="100" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm font-latin" />
        </div>
        <div>
          <label class="block text-xs font-bold mb-1">${t('fieldDueDate')}</label>
          <input id="inpWorkDue" type="date" value="2026-12-05" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm font-latin" />
        </div>
        ${
          course.gradingPeriods && course.gradingPeriods.length
            ? `
          <div class="col-span-2">
            <label class="block text-xs font-bold mb-1">${t('fieldPeriod')}</label>
            <select id="inpWorkPeriod" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-bold">
              <option value="">${t('allPeriodsOpt')}</option>
              ${course.gradingPeriods.map((gp) => `<option value="${gp.id}">${esc(loc(gp.name))}</option>`).join('')}
            </select>
          </div>
        `
            : ''
        }
        <label class="col-span-2 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
          <input id="inpWorkRubric" type="checkbox" checked class="rounded border-slate-300 text-brand-700 focus:ring-brand-500" />
          <span>${t('rubricIncludeToggle')}</span>
        </label>
      </div>
      <div class="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <label class="block text-xs font-bold">${t('assignToLabel')}</label>
        <select id="inpWorkAssignMode" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-bold">
          <option value="ALL">${t('allStudentsOpt')} (${course.students.length})</option>
          ${(course.studentGroups || []).map((g) => `<option value="GROUP:${g.id}">${t('groupPrefix')} ${esc(loc(g.name))} (${g.memberIds.length})</option>`).join('')}
          <option value="SPECIFIC">${t('specificStudentsOpt')}</option>
        </select>
        <div id="workSpecificStudentsWrap" class="hidden grid grid-cols-2 gap-1.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          ${course.students
            .map(
              (st) => `
            <label class="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input type="checkbox" name="cwAssignee" value="${st.id}" checked class="rounded border-slate-300 text-brand-700" />
              <span class="truncate">${esc(loc(st.name))}</span>
            </label>
          `
            )
            .join('')}
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div>
          <label class="block text-xs font-bold mb-1">${t('pubModeNow')} / ${t('pubModeDraft')}</label>
          <select id="inpWorkStatus" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-bold">
            <option value="PUBLISHED">${t('pubModeNow')}</option>
            <option value="DRAFT">${t('pubModeDraft')}</option>
            <option value="SCHEDULED">${t('pubModeSchedule')}</option>
          </select>
        </div>
        <div id="workScheduleWrap" class="hidden">
          <label class="block text-xs font-bold mb-1">${t('statusScheduled')}</label>
          <input id="inpWorkSchedule" type="datetime-local" value="2026-12-01T09:00" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-latin" />
        </div>
      </div>
      <div class="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
        <button type="button" data-close-modal class="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">${t('cancelBtn')}</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-brand-800 hover:bg-brand-700 text-white text-xs font-bold">${t('publishWorkBtn')}</button>
      </div>
    </form>
  `
  );

  document.querySelector('[data-close-modal]').addEventListener('click', closeModal);
  document.getElementById('inpWorkType').addEventListener('change', (e) => {
    document.getElementById('workPointsRow').style.display =
      e.target.value === 'material' ? 'none' : 'grid';
  });
  document.getElementById('inpWorkAssignMode').addEventListener('change', (e) => {
    document
      .getElementById('workSpecificStudentsWrap')
      .classList.toggle('hidden', e.target.value !== 'SPECIFIC');
  });
  document.getElementById('inpWorkStatus').addEventListener('change', (e) => {
    document
      .getElementById('workScheduleWrap')
      .classList.toggle('hidden', e.target.value !== 'SCHEDULED');
  });

  document.getElementById('formCreateWork').addEventListener('submit', (e) => {
    e.preventDefault();
    const type = document.getElementById('inpWorkType').value;
    const title = document.getElementById('inpWorkTitle').value.trim();
    if (!title) return;

    const assignVal = document.getElementById('inpWorkAssignMode')?.value || 'ALL';
    let assigneeIds = null;
    if (assignVal.startsWith('GROUP:')) {
      const grp = (course.studentGroups || []).find((g) => g.id === assignVal.slice(6));
      assigneeIds = grp ? [...grp.memberIds] : null;
    } else if (assignVal === 'SPECIFIC') {
      assigneeIds = Array.from(document.querySelectorAll('input[name="cwAssignee"]:checked')).map(
        (c) => c.value
      );
      if (!assigneeIds.length) {
        showToast(t('toastPickMember'), 'error');
        return;
      }
    }

    const status = document.getElementById('inpWorkStatus')?.value || 'PUBLISHED';
    const scheduledFor =
      status === 'SCHEDULED'
        ? (document.getElementById('inpWorkSchedule')?.value || '').replace('T', ' ')
        : null;

    classworkUseCases.createWork(course, {
      type,
      title,
      instructions: document.getElementById('inpWorkDesc').value.trim(),
      topicId: document.getElementById('inpWorkTopic').value || null,
      periodId: document.getElementById('inpWorkPeriod')?.value || null,
      maxPoints: Number(document.getElementById('inpWorkPoints').value) || 100,
      dueDate: document.getElementById('inpWorkDue').value || null,
      includeRubric: Boolean(document.getElementById('inpWorkRubric')?.checked),
      assigneeIds,
      status,
      scheduledFor
    });

    closeModal();
    showToast(
      status === 'DRAFT'
        ? t('toastDraftSaved')
        : status === 'SCHEDULED'
          ? t('toastScheduledSaved')
          : t('toastWorkPublished')
    );
  });
}

export function openAddTopicModal(course, app) {
  const { store, classworkUseCases } = app;
  const t = (k) => store.t(k);

  openModal(
    t('modalAddTopic'),
    `
    <form id="formAddTopic" class="space-y-4">
      <div>
        <label class="block text-xs font-bold mb-1">${t('fieldTopicName')}</label>
        <input id="inpTopicName" type="text" required placeholder="${t('phTopicName')}" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm" />
      </div>
      <div class="flex justify-end gap-2">
        <button type="button" data-close-modal class="px-4 py-2 rounded-xl text-xs font-bold text-slate-600">${t('cancelBtn')}</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-brand-800 text-white text-xs font-bold">${t('addBtn')}</button>
      </div>
    </form>
  `
  );

  document.querySelector('[data-close-modal]').addEventListener('click', closeModal);
  document.getElementById('formAddTopic').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('inpTopicName').value.trim();
    if (!name) return;
    classworkUseCases.addTopic(course, name);
    closeModal();
    showToast(`${t('toastTopicAdded')} ${name}`);
  });
}

export function openReusePostModal(targetCourse, app) {
  const { store, classworkUseCases } = app;
  const t = (k) => store.t(k);
  const loc = (v) => store.loc(v);

  const allItems = [];
  store.state.courses.forEach((c) => {
    (c.courseWork || []).forEach((cw) => {
      allItems.push({ sourceCourse: c, cw });
    });
  });

  openModal(
    t('reuseModalTitle'),
    `
    <div class="space-y-3">
      ${
        allItems.length === 0
          ? `<p class="text-xs text-slate-500 text-center py-6">${t('reuseEmpty')}</p>`
          : allItems
              .map((entry, idx) => {
                const meta = getTypeMeta(entry.cw.type, t);
                return `
            <div class="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 flex items-center justify-between gap-3">
              <div class="min-w-0">
                <div class="text-[11px] font-bold text-brand-700 dark:text-brand-400 truncate">${esc(loc(entry.sourceCourse.name))} • ${meta.label}</div>
                <div class="text-sm font-bold text-slate-900 dark:text-white truncate">${esc(loc(entry.cw.title))}</div>
              </div>
              <button type="button" data-reuse-idx="${idx}" class="px-3 py-1.5 rounded-lg bg-brand-800 hover:bg-brand-700 text-white text-xs font-bold shrink-0 transition">${t('reuseActionBtn')}</button>
            </div>
          `;
              })
              .join('')
      }
    </div>
  `
  );

  document.getElementById('modalBody').querySelectorAll('[data-reuse-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const picked = allItems[Number(btn.dataset.reuseIdx)];
      if (!picked) return;
      classworkUseCases.reusePost(targetCourse, picked.cw);
      closeModal();
      showToast(t('toastReusedPost'));
    });
  });
}
