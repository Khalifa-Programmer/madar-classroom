import { isAssignedToStudent } from '../../../domain/services/AssignmentFilterService.js';
import { copyText, esc } from '../../../infrastructure/utils/dom.js';
import { courseSvgBanner } from '../../../infrastructure/utils/svgBanner.js';
import { showToast } from '../../components/Toast.js';
import { openLiveMeetingModal } from '../../modals/LiveMeetingModal.js';

export function renderStreamTab(el, course, app) {
  const { store, streamUseCases, openAssignmentDrawer } = app;
  const { state } = store;
  const t = (k) => store.t(k);
  const loc = (v) => store.loc(v);

  const upcoming = course.courseWork.filter((w) => w.type !== 'material' && w.dueDate);
  const visiblePosts = course.announcements.filter(
    (p) =>
      state.role === 'teacher' ||
      ((!p.status || p.status === 'PUBLISHED') &&
        isAssignedToStudent(p, state.currentUser.student.id))
  );

  el.innerHTML = `
    <div class="space-y-6">
      <div class="relative rounded-3xl overflow-hidden h-44 sm:h-48 shadow-md">
        ${courseSvgBanner(course.theme)}
        <div class="absolute inset-0 p-6 flex flex-col justify-between text-white">
          <div class="flex items-center justify-between gap-2">
            <span class="px-3 py-1 rounded-full bg-black/25 backdrop-blur-sm text-xs font-bold">${esc(loc(course.subject))} • ${esc(loc(course.room))}</span>
            <button type="button" id="btnCopyClassCode" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-sm text-xs font-bold font-latin transition">
              <i data-lucide="copy" class="w-3.5 h-3.5"></i>
              <span>${esc(course.code)}</span>
            </button>
          </div>
          <div>
            <h1 class="text-2xl sm:text-3xl font-extrabold">${esc(loc(course.name))}</h1>
            <p class="text-sm text-white/85 mt-1">${esc(loc(course.section))}</p>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside class="lg:col-span-4 space-y-4">
          ${
            state.role === 'teacher' || course.meetVisible !== false
              ? `
            <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <div class="flex items-center justify-between gap-2">
                <h3 class="text-sm font-extrabold flex items-center gap-2"><i data-lucide="video" class="w-4 h-4 text-emerald-600"></i>${t('meetCardTitle')}</h3>
                ${state.role === 'teacher' ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${course.meetVisible !== false ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'}">${course.meetVisible !== false ? t('meetVisibleTag') : t('meetHiddenTag')}</span>` : ''}
              </div>
              <div class="flex flex-wrap gap-2">
                <button type="button" id="btnJoinMeet" class="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5">
                  <i data-lucide="video" class="w-3.5 h-3.5"></i>${state.role === 'teacher' ? t('meetStartBtn') : t('meetJoinBtn')}
                </button>
                <button type="button" id="btnCopyMeetLink" class="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300" title="${t('meetCopyLink')}"><i data-lucide="link" class="w-4 h-4"></i></button>
                ${state.role === 'teacher' ? `<button type="button" id="btnToggleMeetVis" class="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300" title="${t('meetToggleVis')}"><i data-lucide="${course.meetVisible !== false ? 'eye' : 'eye-off'}" class="w-4 h-4"></i></button>` : ''}
              </div>
            </div>
          `
              : ''
          }
          <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 class="text-sm font-extrabold flex items-center gap-2"><i data-lucide="calendar-clock" class="w-4 h-4 text-brand-600"></i>${t('dueSoon')}</h3>
            ${
              upcoming.length
                ? upcoming
                    .map(
                      (w) => `
                <button type="button" data-stream-work="${w.id}" class="w-full text-start p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-brand-50 dark:hover:bg-brand-950/30 transition">
                  <div class="text-xs font-bold text-slate-800 dark:text-slate-100">${esc(loc(w.title))}</div>
                  <div class="text-[11px] text-amber-600 dark:text-amber-400 font-latin mt-1">${t('dueDateLabel')} ${esc(w.dueDate)}</div>
                </button>
              `
                    )
                    .join('')
                : `<p class="text-xs text-slate-500">${t('noUpcomingClass')}</p>`
            }
          </div>
        </aside>

        <div class="lg:col-span-8 space-y-4">
          <form id="formPostAnnouncement" class="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <textarea id="inpAnnouncementText" rows="2" placeholder="${state.role === 'teacher' ? t('composerTeacher') : t('composerStudent')}" class="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"></textarea>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <input id="inpAnnouncementAttach" type="text" placeholder="${t('attachOptional')}" class="flex-1 min-w-[160px] rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500" />
              <div class="flex flex-wrap items-center gap-2">
                ${
                  state.role === 'teacher'
                    ? `
                  <select id="inpAnnouncementTarget" class="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-bold">
                    <option value="ALL">${t('allStudentsOpt')}</option>
                    ${(course.studentGroups || []).map((g) => `<option value="GROUP:${g.id}">${t('groupPrefix')} ${esc(loc(g.name))}</option>`).join('')}
                  </select>
                  <select id="inpAnnouncementMode" class="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-bold">
                    <option value="PUBLISHED">${t('pubModeNow')}</option>
                    <option value="DRAFT">${t('pubModeDraft')}</option>
                    <option value="SCHEDULED">${t('pubModeSchedule')}</option>
                  </select>
                  <input id="inpAnnouncementSchedule" type="datetime-local" value="2026-12-01T08:00" class="hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-xs font-latin" />
                `
                    : ''
                }
                <button type="submit" class="px-4 py-2 rounded-xl bg-brand-800 hover:bg-brand-700 text-white text-xs font-bold transition flex items-center gap-1.5">
                  <i data-lucide="send" class="w-3.5 h-3.5"></i>${t('postNow')}
                </button>
              </div>
            </div>
          </form>

          ${
            visiblePosts.length === 0
              ? `<div class="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center text-sm text-slate-500">${t('noPostsYet')}</div>`
              : visiblePosts
                  .map((post) => {
                    const pAuthor = loc(post.author);
                    const pStatus = post.status || 'PUBLISHED';
                    return `
                <article class="p-5 rounded-2xl bg-white dark:bg-slate-900 border ${pStatus !== 'PUBLISHED' ? 'border-amber-300 dark:border-amber-700/70 bg-amber-50/20 dark:bg-amber-950/10' : 'border-slate-200 dark:border-slate-800'} space-y-4">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 rounded-full bg-brand-100 dark:bg-brand-900 text-brand-800 dark:text-brand-200 font-bold text-xs flex items-center justify-center">${esc(pAuthor.slice(0, 2))}</div>
                      <div>
                        <div class="text-sm font-bold">${esc(pAuthor)}</div>
                        <div class="text-[11px] text-slate-400 font-latin flex items-center gap-2">
                          <span>${esc(post.date)}</span>
                          ${Array.isArray(post.assigneeIds) && post.assigneeIds.length ? `<span class="px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-sans font-bold text-[10px]">${t('targetedBadge')} ${post.assigneeIds.length} ${t('studentsUnit')}</span>` : ''}
                        </div>
                      </div>
                    </div>
                    ${
                      pStatus !== 'PUBLISHED'
                        ? `
                      <div class="flex items-center gap-2">
                        <span class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                          ${pStatus === 'DRAFT' ? t('statusDraft') : `${t('statusScheduled')} ${post.scheduledFor || ''}`}
                        </span>
                        <button type="button" data-publish-post="${post.id}" class="px-2.5 py-1 rounded-lg bg-brand-800 hover:bg-brand-700 text-white text-[11px] font-bold transition">${t('publishNowBtn')}</button>
                      </div>
                    `
                        : ''
                    }
                  </div>
                  <p class="text-sm leading-relaxed text-slate-700 dark:text-slate-200">${esc(loc(post.text))}</p>
                  ${
                    post.attachment
                      ? `
                    <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-brand-700 dark:text-brand-300">
                      <i data-lucide="paperclip" class="w-3.5 h-3.5"></i>${esc(post.attachment)}
                    </div>
                  `
                      : ''
                  }

                  <div class="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                    ${post.comments
                      .map(
                        (cm) => `
                      <div class="flex items-start gap-2.5 text-xs bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl">
                        <span class="font-bold text-slate-900 dark:text-white shrink-0">${esc(loc(cm.author))}:</span>
                        <span class="text-slate-600 dark:text-slate-300 flex-1">${esc(loc(cm.text))}</span>
                      </div>
                    `
                      )
                      .join('')}
                    <form data-comment-form="${post.id}" class="flex gap-2">
                      <input type="text" placeholder="${t('addCommentPlaceholder')}" class="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500" />
                      <button type="submit" class="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-brand-700 hover:text-white text-xs font-bold transition">${t('sendBtn')}</button>
                    </form>
                  </div>
                </article>
              `;
                  })
                  .join('')
          }
        </div>
      </div>
    </div>
  `;

  const handleCopy = (val) =>
    copyText(
      val,
      (copied) => showToast(`${t('toastCopied')} ${copied}`),
      () => showToast(t('toastCopyFail'), 'error')
    );

  el.querySelector('#btnCopyClassCode')?.addEventListener('click', () => handleCopy(course.code));
  el.querySelector('#btnJoinMeet')?.addEventListener('click', () => openLiveMeetingModal(course, app));
  el.querySelector('#btnCopyMeetLink')?.addEventListener('click', () =>
    handleCopy(course.meetLink || `https://meet.madar.edu/${course.code.toLowerCase()}`)
  );
  el.querySelector('#btnToggleMeetVis')?.addEventListener('click', () => {
    streamUseCases.toggleMeetVisibility(course);
    renderStreamTab(el, course, app);
    if (window.lucide) window.lucide.createIcons({ nodes: [el] });
  });

  el.querySelectorAll('[data-stream-work]').forEach((b) => {
    b.addEventListener('click', () => openAssignmentDrawer(course.id, b.dataset.streamWork));
  });

  el.querySelector('#inpAnnouncementMode')?.addEventListener('change', (e) => {
    el.querySelector('#inpAnnouncementSchedule')?.classList.toggle(
      'hidden',
      e.target.value !== 'SCHEDULED'
    );
  });

  el.querySelectorAll('[data-publish-post]').forEach((btn) => {
    btn.addEventListener('click', () => {
      streamUseCases.publishAnnouncementNow(course, btn.dataset.publishPost);
      showToast(t('toastPublishedNow'));
      renderStreamTab(el, course, app);
      if (window.lucide) window.lucide.createIcons({ nodes: [el] });
    });
  });

  el.querySelector('#formPostAnnouncement')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = el.querySelector('#inpAnnouncementText').value.trim();
    const attachment = el.querySelector('#inpAnnouncementAttach').value.trim();
    if (!text) return;
    const mode =
      state.role === 'teacher'
        ? el.querySelector('#inpAnnouncementMode')?.value || 'PUBLISHED'
        : 'PUBLISHED';
    const targetVal =
      state.role === 'teacher'
        ? el.querySelector('#inpAnnouncementTarget')?.value || 'ALL'
        : 'ALL';
    const scheduledFor =
      mode === 'SCHEDULED'
        ? (el.querySelector('#inpAnnouncementSchedule')?.value || '').replace('T', ' ')
        : null;

    streamUseCases.postAnnouncement(course, {
      text,
      attachment,
      mode,
      targetVal,
      scheduledFor
    });
    showToast(
      mode === 'DRAFT'
        ? t('toastDraftSaved')
        : mode === 'SCHEDULED'
          ? t('toastScheduledSaved')
          : t('toastPosted')
    );
    renderStreamTab(el, course, app);
    if (window.lucide) window.lucide.createIcons({ nodes: [el] });
  });

  el.querySelectorAll('[data-comment-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = form.querySelector('input');
      const val = inp.value.trim();
      if (!val) return;
      streamUseCases.addComment(course, form.dataset.commentForm, val);
      renderStreamTab(el, course, app);
      if (window.lucide) window.lucide.createIcons({ nodes: [el] });
    });
  });
}
