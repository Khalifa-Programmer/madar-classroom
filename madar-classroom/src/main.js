import { AppStore } from './application/state/AppStore.js';
import { createClassworkUseCases } from './application/useCases/ClassworkUseCases.js';
import { createCourseUseCases } from './application/useCases/CourseUseCases.js';
import { createDriveUseCases } from './application/useCases/DriveUseCases.js';
import { createPeopleUseCases } from './application/useCases/PeopleUseCases.js';
import { createStreamUseCases } from './application/useCases/StreamUseCases.js';
import { createSubmissionUseCases } from './application/useCases/SubmissionUseCases.js';
import { THEMES } from './domain/constants/themes.js';
import { getTodoBadgeCount } from './domain/services/AssignmentFilterService.js';
import { createWorkspaceRepository } from './infrastructure/repositories/RepositoryFactory.js';
import { esc } from './infrastructure/utils/dom.js';
import { closeModal } from './presentation/components/Modal.js';
import { showToast } from './presentation/components/Toast.js';
import { createAssignmentDrawer } from './presentation/modals/AssignmentDrawer.js';
import { openCreateClassModal, openJoinClassModal } from './presentation/modals/ClassModals.js';
import { renderArchivedView } from './presentation/views/ArchivedView.js';
import { renderAuthView } from './presentation/views/AuthView.js';
import { renderCalendarView } from './presentation/views/CalendarView.js';
import { renderClassView } from './presentation/views/ClassShellView.js';
import { renderHomeView } from './presentation/views/HomeView.js';
import { renderTodoView } from './presentation/views/TodoView.js';

/**
 * Composition Root — Wires Clean Architecture layers together:
 * Infrastructure -> Application (Store & Use Cases) -> Presentation.
 */
async function bootstrap() {
  const repository = createWorkspaceRepository();
  const store = new AppStore(repository);

  let mobileSidebarOpen = false;

  const app = {
    store,
    courseUseCases: createCourseUseCases(store),
    classworkUseCases: createClassworkUseCases(store),
    streamUseCases: createStreamUseCases(store),
    submissionUseCases: createSubmissionUseCases(store),
    peopleUseCases: createPeopleUseCases(store),
    driveUseCases: createDriveUseCases(store),
    syncDirectionLayout,
    openAssignmentDrawer: null,
    renderDrawerContent: null
  };

  const drawer = createAssignmentDrawer(app);
  app.openAssignmentDrawer = drawer.open;
  app.renderDrawerContent = drawer.render;

  function syncDirectionLayout() {
    const rtl = store.isRtl();
    document.documentElement.lang = store.state.lang;
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    document.title = store.t('pageTitle');

    const sb = document.getElementById('sidebar');
    sb.classList.remove(
      'right-0',
      'left-0',
      'translate-x-full',
      '-translate-x-full',
      'translate-x-0'
    );
    sb.classList.add(rtl ? 'right-0' : 'left-0');
    sb.classList.add(mobileSidebarOpen ? 'translate-x-0' : rtl ? 'translate-x-full' : '-translate-x-full');

    const dp = document.getElementById('drawerPanel');
    dp.classList.remove('left-0', 'right-0', 'border-r', 'border-l');
    dp.classList.add(rtl ? 'left-0' : 'right-0', rtl ? 'border-r' : 'border-l');

    const tc = document.getElementById('toastContainer');
    tc.classList.remove('left-5', 'right-5');
    tc.classList.add(rtl ? 'left-5' : 'right-5');
  }

  function openMobileSidebar() {
    mobileSidebarOpen = true;
    syncDirectionLayout();
    document.getElementById('sidebarBackdrop').classList.remove('hidden');
  }

  function closeMobileSidebar() {
    mobileSidebarOpen = false;
    syncDirectionLayout();
    document.getElementById('sidebarBackdrop').classList.add('hidden');
  }

  function renderDbStatus() {
    const badge = document.getElementById('dbStatusBadge');
    if (!badge) return;
    const isSupa = store.dbMode === 'supabase';
    const label = isSupa
      ? store.isRtl()
        ? 'متصل بـ Supabase'
        : 'Supabase Live'
      : store.isRtl()
        ? 'وضع محلي تجريبي'
        : 'Local Demo';
    badge.innerHTML = `<span class="w-2 h-2 rounded-full ${isSupa ? 'bg-emerald-500' : 'bg-amber-400'}"></span><span>${label}</span>`;
  }

  function renderAll() {
    const { state } = store;
    const t = (k) => store.t(k);
    const loc = (v) => store.loc(v);

    syncDirectionLayout();
    document.documentElement.classList.toggle('dark', !!state.darkMode);
    renderDbStatus();

    document.getElementById('brandTitle').textContent = t('brandTitle');
    document.getElementById('brandSubtitle').textContent = t('brandSubtitle');
    document.getElementById('roleTeacherLabel').textContent = t('roleTeacher');
    document.getElementById('roleStudentLabel').textContent = t('roleStudent');
    document.getElementById('langToggleLabel').textContent = t('langSwitchLabel');
    document.getElementById('navHomeLabel').textContent = t('navHome');
    document.getElementById('navCalendarLabel').textContent = t('navCalendar');
    document.getElementById('navArchivedLabel').textContent = t('navArchived');
    document.getElementById('resetDemoLabel').textContent = t('resetDemo');

    const btnT = document.getElementById('btnRoleTeacher');
    const btnS = document.getElementById('btnRoleStudent');
    const activeCls = 'bg-white dark:bg-slate-900 text-brand-800 dark:text-brand-400 shadow-sm';
    const idleCls =
      'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200';
    btnT.className = `px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${state.role === 'teacher' ? activeCls : idleCls}`;
    btnS.className = `px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${state.role === 'student' ? activeCls : idleCls}`;

    document.getElementById('btnPrimaryAddLabel').textContent =
      state.role === 'teacher' ? t('newClass') : t('joinClass');
    const u = store.getActiveUser();
    const avatar = document.getElementById('userAvatarBadge');
    avatar.textContent = loc(u.initials);
    avatar.title = loc(u.name);

    document.getElementById('navTodoLabel').textContent =
      state.role === 'teacher' ? t('navToReview') : t('navTodo');
    document.getElementById('navTodoCount').textContent = getTodoBadgeCount(state);
    document.getElementById('sidebarClassesHeading').textContent =
      state.role === 'teacher' ? t('sidebarTeaching') : t('sidebarEnrolled');

    const activeCourses = state.courses.filter((c) => !c.archived);
    const archivedCourses = state.courses.filter((c) => c.archived);
    document.getElementById('sidebarClassesCount').textContent = activeCourses.length;
    document.getElementById('navArchivedCount').textContent = archivedCourses.length;

    document.querySelectorAll('.nav-item').forEach((btn) => {
      const isAct = state.view === btn.dataset.nav;
      btn.className = `nav-item w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
        isAct
          ? 'bg-brand-50 text-brand-800 dark:bg-brand-950/60 dark:text-brand-300 font-bold'
          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
      }`;
      if (!btn.querySelector('span.px-2') && !btn.querySelector('#navArchivedCount')) {
        btn.classList.remove('justify-between');
        btn.classList.add('gap-3');
      }
    });

    const listEl = document.getElementById('sidebarClassList');
    listEl.innerHTML = activeCourses
      .map((c) => {
        const th = THEMES[c.theme] || THEMES.emerald;
        const isSel = state.view === 'class' && state.selectedClassId === c.id;
        return `
        <button type="button" data-side-class="${c.id}" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold truncate transition ${isSel ? 'bg-brand-50 text-brand-800 dark:bg-brand-950/60 dark:text-brand-300 font-bold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}">
          <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${th.dot}"></span>
          <span class="truncate">${esc(loc(c.name))}</span>
        </button>
      `;
      })
      .join('');

    listEl.querySelectorAll('[data-side-class]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.view = 'class';
        state.selectedClassId = btn.dataset.sideClass;
        state.classTab = 'stream';
        closeMobileSidebar();
        renderAll();
      });
    });

    const bc = document.getElementById('headerBreadcrumb');
    if (state.view === 'class') {
      const cur = store.findCourse(state.selectedClassId);
      const chev = store.isRtl() ? 'chevron-left' : 'chevron-right';
      bc.innerHTML = cur
        ? `<i data-lucide="${chev}" class="w-4 h-4"></i><span class="font-bold text-slate-800 dark:text-slate-200 truncate">${esc(loc(cur.name))}</span>`
        : '';
    } else {
      bc.innerHTML = '';
    }

    const main = document.getElementById('mainContent');
    if (state.view === 'home') renderHomeView(main, app);
    else if (state.view === 'todo') renderTodoView(main, app);
    else if (state.view === 'calendar') renderCalendarView(main, app);
    else if (state.view === 'archived') renderArchivedView(main, app);
    else if (state.view === 'class') renderClassView(main, app);

    if (drawer.isOpen()) drawer.render();
    renderAuthView(app);
    if (window.lucide) window.lucide.createIcons();
  }

  // Bind global controls
  document.getElementById('btnToggleSidebar').addEventListener('click', () => {
    if (mobileSidebarOpen) closeMobileSidebar();
    else openMobileSidebar();
  });
  document.getElementById('sidebarBackdrop').addEventListener('click', closeMobileSidebar);

  document.getElementById('btnBrandHome').addEventListener('click', () => {
    store.state.view = 'home';
    store.state.selectedClassId = null;
    renderAll();
  });

  document.getElementById('btnRoleTeacher').addEventListener('click', () => {
    store.state.role = 'teacher';
    store.state.todoFilter = 'pending';
    store.commit();
    showToast(store.t('toastRoleTeacher'), 'info');
  });

  document.getElementById('btnRoleStudent').addEventListener('click', () => {
    store.state.role = 'student';
    store.state.todoFilter = 'pending';
    store.commit();
    showToast(store.t('toastRoleStudent'), 'info');
  });

  document.getElementById('btnPrimaryAdd').addEventListener('click', () => {
    if (store.state.role === 'teacher') openCreateClassModal(app);
    else openJoinClassModal(app);
  });

  document.getElementById('btnToggleLang').addEventListener('click', () => {
    store.state.lang = store.state.lang === 'ar' ? 'en' : 'ar';
    store.commit();
    showToast(store.t('toastLangSwitched'), 'info');
  });

  document.getElementById('btnToggleDark').addEventListener('click', () => {
    store.state.darkMode = !store.state.darkMode;
    store.commit();
  });

  document.getElementById('btnSignOut').addEventListener('click', () => {
    store.state.authenticated = false;
    store.commit();
    showToast(store.t('toastSignedOut'), 'info');
  });

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.state.view = btn.dataset.nav;
      store.state.selectedClassId = null;
      closeMobileSidebar();
      renderAll();
    });
  });

  document.getElementById('btnResetDemo').addEventListener('click', async () => {
    await store.resetDemo();
    drawer.close();
    closeModal();
    showToast(store.t('toastReset'), 'info');
  });

  document.getElementById('btnCloseDrawer').addEventListener('click', drawer.close);
  document.getElementById('drawerBackdrop').addEventListener('click', drawer.close);
  document.getElementById('btnCloseModal').addEventListener('click', closeModal);
  document.getElementById('modalBackdrop').addEventListener('click', closeModal);

  store.subscribe(renderAll);
  await store.init();
}

bootstrap();
