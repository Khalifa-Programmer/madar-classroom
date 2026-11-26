import { esc } from '../../infrastructure/utils/dom.js';
import { closeModal, openModal } from '../components/Modal.js';
import { showToast } from '../components/Toast.js';

export function openLiveMeetingModal(course, app) {
  const { store } = app;
  const { state } = store;
  const t = (k) => store.t(k);
  const loc = (v) => store.loc(v);

  const meetState = {
    mic: true,
    cam: true,
    hand: false,
    share: false,
    chat: [
      {
        author: loc(course.teachers[0]?.name || 'Host'),
        text: store.isRtl() ? 'أهلاً بكم في الجلسة المباشرة!' : 'Welcome to our live session!'
      }
    ]
  };
  const me = store.getActiveUser();
  showToast(t('toastMeetJoined'));

  function renderRoom() {
    const participants = [
      {
        name: loc(me.name),
        role: state.role === 'teacher' ? t('roleTeacher') : t('roleStudent'),
        isMe: true
      },
      ...course.students
        .filter((s) => s.id !== me.id)
        .slice(0, 3)
        .map((s) => ({ name: loc(s.name), role: t('roleStudent'), isMe: false }))
    ];

    openModal(
      `${t('meetRoomTitle')} — ${loc(course.name)}`,
      `
      <div class="space-y-4">
        ${meetState.share ? `<div class="p-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-2"><i data-lucide="monitor" class="w-4 h-4"></i>${t('meetSharingBanner')}</div>` : ''}
        <div class="grid grid-cols-2 gap-2.5">
          ${participants
            .map(
              (p, idx) => `
            <div class="relative h-28 rounded-2xl ${p.isMe && !meetState.cam ? 'bg-slate-800' : idx === 0 ? 'bg-gradient-to-br from-brand-800 to-brand-600' : 'bg-slate-900'} text-white p-3 flex flex-col justify-between border-2 ${idx === 0 ? 'border-emerald-400' : 'border-slate-700'}">
              <div class="flex items-center justify-between text-[10px]">
                <span class="px-2 py-0.5 rounded-full bg-black/30 font-bold">${p.role}</span>
                ${p.isMe && meetState.hand ? `<span class="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-extrabold">✋</span>` : ''}
              </div>
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold truncate">${esc(p.name)}</span>
                <i data-lucide="${p.isMe && !meetState.mic ? 'mic-off' : 'mic'}" class="w-3.5 h-3.5 ${p.isMe && !meetState.mic ? 'text-rose-400' : 'text-emerald-300'}"></i>
              </div>
            </div>
          `
            )
            .join('')}
        </div>

        <div class="flex flex-wrap items-center justify-center gap-2 py-2 border-y border-slate-200 dark:border-slate-800">
          <button type="button" id="mBtnMic" class="px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${meetState.mic ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100' : 'bg-rose-600 text-white'}"><i data-lucide="${meetState.mic ? 'mic' : 'mic-off'}" class="w-4 h-4"></i>${t('meetMic')}</button>
          <button type="button" id="mBtnCam" class="px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${meetState.cam ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100' : 'bg-rose-600 text-white'}"><i data-lucide="${meetState.cam ? 'video' : 'video-off'}" class="w-4 h-4"></i>${t('meetCam')}</button>
          <button type="button" id="mBtnHand" class="px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${meetState.hand ? 'bg-amber-400 text-slate-950' : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'}"><i data-lucide="hand" class="w-4 h-4"></i>${t('meetHand')}</button>
          <button type="button" id="mBtnShare" class="px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${meetState.share ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'}"><i data-lucide="monitor-up" class="w-4 h-4"></i>${t('meetShare')}</button>
          <button type="button" id="mBtnLeave" class="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5"><i data-lucide="phone-off" class="w-4 h-4"></i>${t('meetLeave')}</button>
        </div>

        <div class="space-y-2">
          <div class="text-xs font-extrabold text-slate-600 dark:text-slate-300">${t('meetChatTitle')}</div>
          <div class="max-h-28 overflow-y-auto custom-scroll space-y-1.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            ${meetState.chat.map((m) => `<div class="text-xs"><strong class="text-brand-700 dark:text-brand-400">${esc(m.author)}:</strong> <span>${esc(m.text)}</span></div>`).join('')}
          </div>
          <form id="mChatForm" class="flex gap-2">
            <input id="mChatInput" type="text" placeholder="${t('meetChatPh')}" class="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs" />
            <button type="submit" class="px-3.5 py-1.5 rounded-xl bg-brand-800 text-white text-xs font-bold">${t('sendBtn')}</button>
          </form>
        </div>
      </div>
    `
    );

    const mb = document.getElementById('modalBody');
    mb.querySelector('#mBtnMic').addEventListener('click', () => {
      meetState.mic = !meetState.mic;
      renderRoom();
    });
    mb.querySelector('#mBtnCam').addEventListener('click', () => {
      meetState.cam = !meetState.cam;
      renderRoom();
    });
    mb.querySelector('#mBtnHand').addEventListener('click', () => {
      meetState.hand = !meetState.hand;
      if (meetState.hand) showToast(t('meetHandRaised'), 'info');
      renderRoom();
    });
    mb.querySelector('#mBtnShare').addEventListener('click', () => {
      meetState.share = !meetState.share;
      renderRoom();
    });
    mb.querySelector('#mBtnLeave').addEventListener('click', () => {
      closeModal();
      showToast(t('toastMeetLeft'), 'info');
    });
    mb.querySelector('#mChatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = mb.querySelector('#mChatInput').value.trim();
      if (!val) return;
      meetState.chat.push({ author: loc(me.name), text: val });
      renderRoom();
    });
  }

  renderRoom();
}
