import { esc } from '../../infrastructure/utils/dom.js';
import { showToast } from '../components/Toast.js';

export function renderAuthView(app) {
  const { store, syncDirectionLayout } = app;
  const { state } = store;
  const overlay = document.getElementById('authOverlay');
  const box = document.getElementById('authContainer');

  if (state.authenticated) {
    overlay.classList.add('hidden');
    return;
  }

  overlay.classList.remove('hidden');
  let selectedRole = state.role || 'teacher';

  function drawAuth() {
    const t = (k) => store.t(k);
    const loc = (v) => store.loc(v);

    box.innerHTML = `
      <div class="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 fade-in">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <span class="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-800 to-brand-500 text-white flex items-center justify-center shadow-sm"><i data-lucide="orbit" class="w-5 h-5"></i></span>
            <div>
              <div class="font-extrabold text-lg leading-tight">${t('brandTitle')}</div>
              <div class="text-[11px] text-slate-500">${t('brandSubtitle')}</div>
            </div>
          </div>
          <button type="button" id="authLangBtn" class="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800">
            <i data-lucide="languages" class="w-3.5 h-3.5 text-brand-600"></i>${t('langSwitchLabel')}
          </button>
        </div>

        <div>
          <h1 class="text-xl font-extrabold">${t('authWelcome')}</h1>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">${t('authSubtitle')}</p>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <button type="button" data-auth-role="teacher" class="text-start p-3.5 rounded-2xl border-2 transition ${selectedRole === 'teacher' ? 'border-brand-700 bg-brand-50/70 dark:bg-brand-950/40' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'}">
            <i data-lucide="graduation-cap" class="w-5 h-5 text-brand-700 dark:text-brand-400 mb-1.5"></i>
            <div class="text-xs font-extrabold">${t('authRoleTeacherTitle')}</div>
            <div class="text-[10px] text-slate-500 mt-0.5 leading-snug">${t('authRoleTeacherDesc')}</div>
          </button>
          <button type="button" data-auth-role="student" class="text-start p-3.5 rounded-2xl border-2 transition ${selectedRole === 'student' ? 'border-brand-700 bg-brand-50/70 dark:bg-brand-950/40' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'}">
            <i data-lucide="user-check" class="w-5 h-5 text-indigo-600 dark:text-indigo-400 mb-1.5"></i>
            <div class="text-xs font-extrabold">${t('authRoleStudentTitle')}</div>
            <div class="text-[10px] text-slate-500 mt-0.5 leading-snug">${t('authRoleStudentDesc')}</div>
          </button>
        </div>

        <form id="authLoginForm" class="space-y-3">
          <div>
            <label class="block text-xs font-bold mb-1">${t('authNameLabel')}</label>
            <input id="authNameInp" type="text" required value="${esc(loc(state.currentUser[selectedRole].name))}" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-bold mb-1">${t('authEmailLabel')}</label>
            <input id="authEmailInp" type="email" required value="${esc(state.currentUser[selectedRole].email)}" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm font-latin" />
          </div>
          <div>
            <label class="block text-xs font-bold mb-1">${t('authPassLabel')}</label>
            <input id="authPassInp" type="password" required value="••••••••" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm font-latin" />
          </div>
          <button type="submit" class="w-full py-2.5 rounded-xl bg-brand-800 hover:bg-brand-700 text-white text-sm font-bold shadow-sm transition">${t('authSubmitBtn')}</button>
        </form>

        <div class="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div class="text-[11px] font-bold text-slate-400 text-center">${t('authQuickDemo')}</div>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" id="authQuickTeacher" class="py-2 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-brand-950/40 text-[11px] font-bold transition">${t('authDemoTeacher')}</button>
            <button type="button" id="authQuickStudent" class="py-2 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-[11px] font-bold transition">${t('authDemoStudent')}</button>
          </div>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons({ nodes: [box] });

    box.querySelector('#authLangBtn').addEventListener('click', () => {
      state.lang = state.lang === 'ar' ? 'en' : 'ar';
      store.persist();
      syncDirectionLayout();
      drawAuth();
    });

    box.querySelectorAll('[data-auth-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedRole = btn.dataset.authRole;
        drawAuth();
      });
    });

    box.querySelector('#authLoginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const nm = box.querySelector('#authNameInp').value.trim();
      const em = box.querySelector('#authEmailInp').value.trim();
      if (!nm || !em) return;
      state.role = selectedRole;
      if (typeof state.currentUser[selectedRole].name === 'object') {
        state.currentUser[selectedRole].name[state.lang] = nm;
      } else {
        state.currentUser[selectedRole].name = nm;
      }
      state.currentUser[selectedRole].email = em;
      state.authenticated = true;
      store.commit();
      showToast(`${t('toastSignedIn')} ${nm}`);
    });

    box.querySelector('#authQuickTeacher').addEventListener('click', () => {
      state.role = 'teacher';
      state.authenticated = true;
      store.commit();
      showToast(`${t('toastSignedIn')} ${loc(state.currentUser.teacher.name)}`);
    });

    box.querySelector('#authQuickStudent').addEventListener('click', () => {
      state.role = 'student';
      state.authenticated = true;
      store.commit();
      showToast(`${t('toastSignedIn')} ${loc(state.currentUser.student.name)}`);
    });
  }

  drawAuth();
}
