import {
  getSubmissionBadge,
  getTargetStudentsForWork,
  getTypeMeta
} from '../../domain/services/AssignmentFilterService.js';
import { getRubricMaxPoints } from '../../domain/services/GradingService.js';
import { isQuizAnswerCorrect } from '../../domain/services/QuizScoringService.js';
import { esc } from '../../infrastructure/utils/dom.js';
import { showToast } from '../components/Toast.js';
import { openQuizBuilderModal, openRubricBuilderModal } from './BuilderModals.js';

export function createAssignmentDrawer(app) {
  let activeContext = null;

  function open(courseId, cwId) {
    activeContext = { courseId, cwId };
    render();
    document.getElementById('drawerOverlay').classList.remove('hidden');
  }

  function close() {
    activeContext = null;
    document.getElementById('drawerOverlay').classList.add('hidden');
  }

  function renderStudentRubricBlock(cw, sub, t, loc) {
    if (!cw.rubric || !cw.rubric.length) return '';
    const scores = (sub && sub.rubricScores) || {};
    const totalMax = getRubricMaxPoints(cw.rubric);
    return `
      <div class="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
        <div class="flex items-center justify-between">
          <h4 class="text-xs font-extrabold text-brand-700 dark:text-brand-400 flex items-center gap-1.5">
            <i data-lucide="list-checks" class="w-4 h-4"></i>${t('rubricHeading')}
          </h4>
          <span class="text-xs font-bold font-latin text-slate-500">${t('rubricTotal')} ${totalMax} ${t('pointsUnit')}</span>
        </div>
        <div class="space-y-2.5">
          ${cw.rubric
            .map(
              (cr) => `
            <div class="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 space-y-2">
              <div class="text-xs font-bold text-slate-800 dark:text-slate-100">${esc(loc(cr.title))}</div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                ${cr.levels
                  .map((lv) => {
                    const picked =
                      sub &&
                      sub.state === 'RETURNED' &&
                      Number(scores[cr.id]) === Number(lv.points);
                    return `
                    <div class="p-2 rounded-lg border text-xs ${picked ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 ring-1 ring-emerald-500' : 'border-slate-200/80 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50'}">
                      <div class="flex items-center justify-between font-bold ${picked ? 'text-emerald-800 dark:text-emerald-300' : 'text-slate-700 dark:text-slate-200'}">
                        <span>${esc(loc(lv.label))}</span>
                        <span class="font-latin">${lv.points}</span>
                      </div>
                      ${lv.desc ? `<div class="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">${esc(loc(lv.desc))}</div>` : ''}
                    </div>
                  `;
                  })
                  .join('')}
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  function renderQuizInsightsBlock(course, cw, t, loc) {
    if (!cw.quizQuestions || !cw.quizQuestions.length) return '';
    const target = getTargetStudentsForWork(course, cw);
    const answeredSubs = target
      .map((st) => cw.submissions[st.id])
      .filter((s) => s && s.quizAnswers && Object.keys(s.quizAnswers).length);

    return `
      <div class="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/25 border border-indigo-200/80 dark:border-indigo-800/70 space-y-3">
        <div class="flex items-center justify-between">
          <h4 class="text-xs font-extrabold text-indigo-800 dark:text-indigo-300 flex items-center gap-1.5">
            <i data-lucide="bar-chart-2" class="w-4 h-4"></i>${t('insightsHeading')} — ${t('insightsPerQ')}
          </h4>
          <span class="text-[11px] font-latin text-indigo-700/80 dark:text-indigo-300/80">${answeredSubs.length}/${target.length}</span>
        </div>
        <div class="space-y-2">
          ${cw.quizQuestions
            .map((q, idx) => {
              let correct = 0;
              answeredSubs.forEach((s) => {
                if (isQuizAnswerCorrect(q, s.quizAnswers[q.id])) correct++;
              });
              const pct = answeredSubs.length ? Math.round((correct / answeredSubs.length) * 100) : 0;
              const barCls =
                pct >= 75 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-rose-500';
              return `
              <div class="space-y-1">
                <div class="flex items-center justify-between text-[11px] gap-2">
                  <span class="font-semibold text-slate-700 dark:text-slate-200 truncate">Q${idx + 1}: ${esc(loc(q.prompt))}</span>
                  <span class="font-latin font-extrabold shrink-0 ${pct < 75 && answeredSubs.length ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'}">${answeredSubs.length ? pct + '%' : '—'}</span>
                </div>
                <div class="h-2 rounded-full bg-white dark:bg-slate-800 overflow-hidden">
                  <div class="h-full rounded-full ${barCls} transition-all" style="width:${pct}%"></div>
                </div>
              </div>
            `;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  function render() {
    if (!activeContext) return;
    const { store, submissionUseCases } = app;
    const { state } = store;
    const t = (k) => store.t(k);
    const loc = (v) => store.loc(v);

    const course = store.findCourse(activeContext.courseId);
    if (!course) return close();
    const cw = course.courseWork.find((x) => x.id === activeContext.cwId);
    if (!cw) return close();

    const meta = getTypeMeta(cw.type, t);
    document.getElementById('drawerSubtitle').textContent = `${loc(course.name)} • ${meta.label}`;
    document.getElementById('drawerTitle').textContent = loc(cw.title);

    const body = document.getElementById('drawerBody');
    const dueLabel = cw.dueDate ? `${t('dueFinal')} ${cw.dueDate}` : t('noDueDate');
    const ptsLabel = cw.maxPoints > 0 ? `${cw.maxPoints} ${t('pointsUnit')}` : t('ungraded');

    if (cw.type === 'material') {
      body.innerHTML = `
        <div class="space-y-5">
          <div class="flex flex-wrap gap-2 text-xs">
            <span class="px-2.5 py-1 rounded-lg font-bold ${meta.cls}">${meta.label}</span>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
            ${esc(loc(cw.instructions))}
          </div>
          ${
            cw.attachment
              ? `
            <div class="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
              <div class="flex items-center gap-3">
                <span class="w-9 h-9 rounded-lg bg-brand-100 dark:bg-brand-900/50 text-brand-700 dark:text-brand-300 flex items-center justify-center"><i data-lucide="paperclip" class="w-4 h-4"></i></span>
                <div>
                  <div class="text-sm font-bold">${esc(cw.attachment)}</div>
                  <div class="text-xs text-slate-500">${t('eduAttachment')}</div>
                </div>
              </div>
              <button type="button" data-action="preview-attach" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-700 hover:bg-brand-100 dark:hover:bg-brand-900 text-slate-700 dark:text-slate-200 transition">${t('previewBtn')}</button>
            </div>`
              : ''
          }
        </div>
      `;
    } else if (state.role === 'student') {
      const sid = state.currentUser.student.id;
      const sub = cw.submissions[sid] || {
        state: 'ASSIGNED',
        content: '',
        grade: null,
        feedback: '',
        submittedAt: null
      };
      const sb = getSubmissionBadge(sub.state, t);
      const isSubmitted = sub.state === 'TURNED_IN' || sub.state === 'RETURNED';

      body.innerHTML = `
        <div class="space-y-6">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div class="flex flex-wrap gap-2 text-xs">
              <span class="px-2.5 py-1 rounded-lg font-bold ${sb.cls}">${sb.label}</span>
              <span class="px-2.5 py-1 rounded-lg font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">${ptsLabel}</span>
              <span class="px-2.5 py-1 rounded-lg font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">${dueLabel}</span>
            </div>
            ${sub.state === 'RETURNED' && typeof sub.grade === 'number' ? `<div class="px-3 py-1 rounded-xl bg-emerald-600 text-white text-sm font-extrabold font-latin">${sub.grade} / ${cw.maxPoints}</div>` : ''}
          </div>

          <div>
            <h4 class="text-xs font-bold text-slate-500 mb-2">${t('instructionsLabel')}</h4>
            <p class="text-sm leading-relaxed text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80">${esc(loc(cw.instructions))}</p>
          </div>

          ${
            cw.attachment
              ? `
            <div class="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-700">
              <span class="flex items-center gap-2 text-sm font-semibold"><i data-lucide="file" class="w-4 h-4 text-brand-600"></i>${esc(cw.attachment)}</span>
              <button type="button" data-action="preview-attach" class="text-xs font-bold text-brand-600 hover:underline">${t('openAttachment')}</button>
            </div>`
              : ''
          }

          ${
            sub.feedback
              ? `
            <div class="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
              <div class="text-xs font-bold text-emerald-800 dark:text-emerald-300 mb-1 flex items-center gap-1.5"><i data-lucide="message-square-quote" class="w-4 h-4"></i>${t('teacherFeedbackLabel')}</div>
              <p class="text-sm text-emerald-950 dark:text-emerald-100">${esc(sub.feedback)}</p>
            </div>`
              : ''
          }

          ${renderStudentRubricBlock(cw, sub, t, loc)}

          ${
            cw.type === 'quiz' && cw.quizQuestions && cw.quizQuestions.length
              ? `
            <form id="studentQuizForm" class="space-y-4 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-extrabold text-indigo-700 dark:text-indigo-400 flex items-center gap-1.5">
                  <i data-lucide="sparkles" class="w-4 h-4"></i>${t('quizHeading')}
                </h4>
              </div>
              ${cw.quizQuestions
                .map((q, qIdx) => {
                  const qt = q.qType || 'mcq';
                  const picked = sub.quizAnswers ? sub.quizAnswers[q.id] : undefined;
                  const showResult = isSubmitted && picked !== undefined;
                  const isRight = showResult && isQuizAnswerCorrect(q, picked);
                  const qBadge =
                    qt === 'tf'
                      ? t('qTypeTf')
                      : qt === 'multi'
                        ? t('qTypeMulti')
                        : qt === 'short'
                          ? t('qTypeShort')
                          : t('qTypeMcq');
                  return `
                  <div class="p-4 rounded-2xl border ${showResult ? (isRight ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-800 dark:bg-emerald-950/20' : 'border-rose-300 bg-rose-50/40 dark:border-rose-800 dark:bg-rose-950/20') : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60'} space-y-2.5">
                    <div class="flex items-start justify-between gap-2">
                      <div>
                        <span class="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 mb-1">${qBadge}</span>
                        <div class="text-xs sm:text-sm font-bold">${qIdx + 1}. ${esc(loc(q.prompt))}</div>
                      </div>
                      <span class="font-latin text-xs text-slate-400 shrink-0">${q.points} ${t('pointsUnit')}</span>
                    </div>
                    ${
                      qt === 'tf'
                        ? `
                      <div class="grid grid-cols-2 gap-2">
                        ${[true, false]
                          .map((val) => {
                            const checked = picked !== undefined && Boolean(picked) === val;
                            const corr = showResult && Boolean(q.correctBool) === val;
                            return `
                            <label class="flex items-center gap-2 p-2.5 rounded-xl border text-xs font-bold cursor-pointer ${corr ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200' : 'border-slate-200 dark:border-slate-700'}">
                              <input type="radio" name="sq_${q.id}" value="${val}" ${checked ? 'checked' : ''} ${isSubmitted ? 'disabled' : ''} />
                              <span>${val ? t('tfTrue') : t('tfFalse')}</span>
                            </label>
                          `;
                          })
                          .join('')}
                      </div>
                    `
                        : qt === 'short'
                          ? `
                      <div class="space-y-1.5">
                        <input type="text" name="sq_${q.id}" value="${picked !== undefined ? esc(picked) : ''}" ${isSubmitted ? 'disabled' : ''} placeholder="${t('shortAnsPh')}" class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold" />
                        ${showResult && !isRight ? `<div class="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">${t('expectedKeyLabel')} <span class="font-latin">${esc(q.acceptedAnswer)}</span></div>` : ''}
                      </div>
                    `
                          : qt === 'multi'
                            ? `
                      <div class="space-y-1.5">
                        <div class="text-[11px] text-slate-400">${t('multiHint')}</div>
                        ${(q.options || [])
                          .map((opt, oIdx) => {
                            const checked =
                              Array.isArray(picked) && picked.map(Number).includes(oIdx);
                            const corr = showResult && (q.correctIndices || []).includes(oIdx);
                            return `
                            <label class="flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer ${corr ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200' : 'border-slate-200/80 dark:border-slate-700'}">
                              <input type="checkbox" name="sq_${q.id}" value="${oIdx}" ${checked ? 'checked' : ''} ${isSubmitted ? 'disabled' : ''} class="rounded text-brand-700" />
                              <span class="flex-1">${esc(loc(opt))}</span>
                              ${corr ? `<span class="text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">✓</span>` : ''}
                            </label>
                          `;
                          })
                          .join('')}
                      </div>
                    `
                            : `
                      <div class="space-y-1.5">
                        ${(q.options || [])
                          .map((opt, oIdx) => {
                            const checked = picked !== undefined && Number(picked) === oIdx;
                            const correctHighlight = showResult && oIdx === Number(q.correctIndex);
                            return `
                            <label class="flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition ${correctHighlight ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200' : 'border-slate-200/80 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'}">
                              <input type="radio" name="sq_${q.id}" value="${oIdx}" ${checked ? 'checked' : ''} ${isSubmitted ? 'disabled' : ''} class="text-brand-700 focus:ring-brand-500" />
                              <span class="flex-1">${esc(loc(opt))}</span>
                              ${correctHighlight ? `<span class="text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">✓ ${t('quizCorrectTag')}</span>` : ''}
                            </label>
                          `;
                          })
                          .join('')}
                      </div>
                    `
                    }
                  </div>
                `;
                })
                .join('')}
              <div class="flex items-center justify-between gap-3">
                <span class="text-xs text-slate-500">${sub.submittedAt ? `${t('lastSubmitted')} ${sub.submittedAt}` : t('notSubmittedYet')}</span>
                ${
                  isSubmitted
                    ? `<button type="button" id="btnUnsubmitWork" class="px-4 py-2 rounded-xl border border-rose-300 text-rose-700 dark:border-rose-700 dark:text-rose-300 text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-950/40 transition">${t('unsubmitBtn')}</button>`
                    : `<button type="submit" class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-sm transition flex items-center gap-2">
                        <i data-lucide="check-circle-2" class="w-4 h-4"></i>
                        <span>${t('quizSubmitBtn')}</span>
                      </button>`
                }
              </div>
            </form>
          `
              : `
          <form id="studentSubmitForm" class="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <label class="block text-sm font-bold text-slate-800 dark:text-slate-100">${t('yourWorkLabel')}</label>
            <textarea id="studentSubmissionInput" rows="4" ${isSubmitted ? 'disabled' : ''} placeholder="${t('yourWorkPlaceholder')}" class="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:opacity-60">${esc(sub.content)}</textarea>
            <div class="flex items-center justify-between gap-3">
              <span class="text-xs text-slate-500">${sub.submittedAt ? `${t('lastSubmitted')} ${sub.submittedAt}` : t('notSubmittedYet')}</span>
              ${
                isSubmitted
                  ? `<button type="button" id="btnUnsubmitWork" class="px-4 py-2 rounded-xl border border-rose-300 text-rose-700 dark:border-rose-700 dark:text-rose-300 text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-950/40 transition">${t('unsubmitBtn')}</button>`
                  : `<button type="submit" class="px-5 py-2.5 rounded-xl bg-brand-800 hover:bg-brand-700 text-white text-xs sm:text-sm font-bold shadow-sm transition flex items-center gap-2">
                      <i data-lucide="send" class="w-4 h-4"></i>
                      <span>${t('turnInBtn')}</span>
                    </button>`
              }
            </div>
          </form>
          `
          }
        </div>
      `;
    } else {
      const targetStudents = getTargetStudentsForWork(course, cw);
      const turnedInCount = targetStudents.filter(
        (st) => cw.submissions[st.id]?.state === 'TURNED_IN'
      ).length;
      const returnedCount = targetStudents.filter(
        (st) => cw.submissions[st.id]?.state === 'RETURNED'
      ).length;
      const assignedCount = targetStudents.length - turnedInCount - returnedCount;

      body.innerHTML = `
        <div class="space-y-6">
          <div class="grid grid-cols-3 gap-3 text-center">
            <div class="p-3 rounded-2xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200/70 dark:border-sky-800">
              <div class="text-2xl font-extrabold text-sky-700 dark:text-sky-300 font-latin">${turnedInCount}</div>
              <div class="text-xs font-semibold text-sky-900/70 dark:text-sky-200/70">${t('statPendingReview')}</div>
            </div>
            <div class="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800">
              <div class="text-2xl font-extrabold text-amber-700 dark:text-amber-300 font-latin">${assignedCount}</div>
              <div class="text-xs font-semibold text-amber-900/70 dark:text-amber-200/70">${t('statNotTurnedIn')}</div>
            </div>
            <div class="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800">
              <div class="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300 font-latin">${returnedCount}</div>
              <div class="text-xs font-semibold text-emerald-900/70 dark:text-emerald-200/70">${t('statGradedReturned')}</div>
            </div>
          </div>

          <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="font-bold text-slate-800 dark:text-slate-100">${t('instructionsLabel')} (${ptsLabel} • ${dueLabel})</div>
              <div class="flex flex-wrap gap-1.5">
                ${
                  cw.type === 'quiz'
                    ? `
                  <button type="button" id="btnOpenQuizBuilder" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-100 dark:bg-indigo-900/50 text-indigo-800 dark:text-indigo-300 text-xs font-bold hover:bg-indigo-200 dark:hover:bg-indigo-900 transition">
                    <i data-lucide="help-circle" class="w-3.5 h-3.5"></i>
                    <span>${t('quizEditBtn')}</span>
                  </button>
                `
                    : ''
                }
                <button type="button" id="btnOpenRubricBuilder" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-100 dark:bg-brand-900/50 text-brand-800 dark:text-brand-300 text-xs font-bold hover:bg-brand-200 dark:hover:bg-brand-900 transition">
                  <i data-lucide="list-checks" class="w-3.5 h-3.5"></i>
                  <span>${cw.rubric && cw.rubric.length ? t('rubricEditBtn') : t('rubricAddBtn')}</span>
                </button>
              </div>
            </div>
            <div>${esc(loc(cw.instructions))}</div>
          </div>

          ${cw.type === 'quiz' ? renderQuizInsightsBlock(course, cw, t, loc) : ''}

          <div class="space-y-3">
            <h4 class="text-sm font-extrabold text-slate-800 dark:text-slate-100">${t('submissionsHeading')} (${targetStudents.length})</h4>
            ${targetStudents
              .map((st) => {
                const sub = cw.submissions[st.id] || {
                  state: 'ASSIGNED',
                  content: '',
                  grade: null,
                  feedback: ''
                };
                const sb = getSubmissionBadge(sub.state, t);
                const sName = loc(st.name);
                return `
                <div class="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 space-y-3">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2.5">
                      <div class="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900 text-brand-800 dark:text-brand-200 text-xs font-bold flex items-center justify-center">${esc(sName.slice(0, 2))}</div>
                      <div>
                        <div class="text-sm font-bold">${esc(sName)}</div>
                        <div class="text-[11px] text-slate-500">${sub.submittedAt ? `${t('submittedAtPrefix')} ${sub.submittedAt}` : t('noSubmissionYet')}</div>
                      </div>
                    </div>
                    <span class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${sb.cls}">${sb.label}</span>
                  </div>
                  ${sub.content ? `<div class="text-xs bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-xl text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-700">${esc(sub.content)}</div>` : ''}
                  ${
                    cw.rubric && cw.rubric.length
                      ? `
                    <div class="p-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-700/70 space-y-2">
                      <div class="text-[11px] font-bold text-brand-700 dark:text-brand-400 flex items-center gap-1"><i data-lucide="list-checks" class="w-3.5 h-3.5"></i>${t('rubricGradeToggle')}</div>
                      ${cw.rubric
                        .map((cr) => {
                          const curPts = sub.rubricScores ? sub.rubricScores[cr.id] : undefined;
                          return `
                          <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            <span class="font-semibold text-slate-700 dark:text-slate-300">${esc(loc(cr.title))}</span>
                            <div class="flex flex-wrap gap-1">
                              ${cr.levels
                                .map((lv) => {
                                  const activeLv =
                                    curPts !== undefined && Number(curPts) === Number(lv.points);
                                  return `<button type="button" data-rubric-pick="${st.id}|${cr.id}|${lv.points}" class="px-2 py-0.5 rounded-md border font-bold transition ${activeLv ? 'bg-brand-800 text-white border-brand-800' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-500'}">${esc(loc(lv.label))} <span class="font-latin">(${lv.points})</span></button>`;
                                })
                                .join('')}
                            </div>
                          </div>
                        `;
                        })
                        .join('')}
                    </div>
                  `
                      : ''
                  }
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <div class="sm:col-span-3 flex items-center gap-1.5">
                      <input type="number" min="0" max="${cw.maxPoints}" data-grade-student="${st.id}" value="${sub.grade !== null && sub.grade !== undefined ? sub.grade : ''}" placeholder="${t('gradePlaceholder')}" class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-bold font-latin focus:ring-2 focus:ring-brand-500 focus:outline-none" />
                      <span class="text-xs text-slate-400 font-latin shrink-0">/${cw.maxPoints}</span>
                    </div>
                    <div class="sm:col-span-6">
                      <input type="text" data-feedback-student="${st.id}" value="${esc(sub.feedback || '')}" placeholder="${t('feedbackPlaceholder')}" class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none" />
                    </div>
                    <div class="sm:col-span-3 flex gap-1.5">
                      <button type="button" data-action="return-grade" data-student-id="${st.id}" class="flex-1 py-1.5 px-2.5 rounded-xl bg-brand-800 hover:bg-brand-700 text-white text-[11px] font-bold transition">${t('returnGradeBtn')}</button>
                      <button type="button" data-action="toggle-excuse" data-student-id="${st.id}" class="py-1.5 px-2.5 rounded-xl border ${sub.state === 'EXCUSED' ? 'border-violet-400 bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300' : 'border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'} text-[11px] font-bold transition" title="${sub.state === 'EXCUSED' ? t('unexcuseBtn') : t('excuseBtn')}">${sub.state === 'EXCUSED' ? t('unexcuseBtn') : t('excuseBtn')}</button>
                    </div>
                  </div>
                </div>
              `;
              })
              .join('')}
          </div>
        </div>
      `;
    }

    if (window.lucide) window.lucide.createIcons({ nodes: [body] });

    body
      .querySelector('[data-action="preview-attach"]')
      ?.addEventListener('click', () => showToast(`${t('toastPreview')} ${cw.attachment}`, 'info'));

    body.querySelector('#studentSubmitForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('studentSubmissionInput').value.trim();
      if (!val) {
        showToast(t('toastEnterAnswer'), 'error');
        return;
      }
      submissionUseCases.turnInWork(cw, val);
      showToast(t('toastTurnedIn'));
      render();
    });

    body.querySelector('#btnUnsubmitWork')?.addEventListener('click', () => {
      submissionUseCases.unsubmitWork(cw);
      showToast(t('toastUnsubmitted'), 'info');
      render();
    });

    body
      .querySelector('#btnOpenRubricBuilder')
      ?.addEventListener('click', () => openRubricBuilderModal(course, cw, app));

    body
      .querySelector('#btnOpenQuizBuilder')
      ?.addEventListener('click', () => openQuizBuilderModal(course, cw, app));

    body.querySelector('#studentQuizForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const answers = {};
      for (const q of cw.quizQuestions || []) {
        const qt = q.qType || 'mcq';
        if (qt === 'short') {
          const inp = body.querySelector(`input[name="sq_${q.id}"]`);
          const val = inp ? inp.value.trim() : '';
          if (!val) {
            showToast(t('quizAnswerAllToast'), 'error');
            return;
          }
          answers[q.id] = val;
        } else if (qt === 'multi') {
          const chks = Array.from(body.querySelectorAll(`input[name="sq_${q.id}"]:checked`)).map(
            (c) => Number(c.value)
          );
          if (!chks.length) {
            showToast(t('quizAnswerAllToast'), 'error');
            return;
          }
          answers[q.id] = chks;
        } else if (qt === 'tf') {
          const chosen = body.querySelector(`input[name="sq_${q.id}"]:checked`);
          if (!chosen) {
            showToast(t('quizAnswerAllToast'), 'error');
            return;
          }
          answers[q.id] = chosen.value === 'true';
        } else {
          const chosen = body.querySelector(`input[name="sq_${q.id}"]:checked`);
          if (!chosen) {
            showToast(t('quizAnswerAllToast'), 'error');
            return;
          }
          answers[q.id] = Number(chosen.value);
        }
      }
      const earned = submissionUseCases.submitAutoGradedQuiz(cw, answers);
      showToast(`${t('quizAutoGradedToast')} ${earned}/${cw.maxPoints}`);
      render();
    });

    body.querySelectorAll('[data-rubric-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [stId, crId, ptsStr] = btn.dataset.rubricPick.split('|');
        submissionUseCases.pickRubricLevel(cw, stId, crId, Number(ptsStr) || 0);
        render();
      });
    });

    body.querySelectorAll('[data-action="toggle-excuse"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const excused = submissionUseCases.toggleExcuse(cw, btn.dataset.studentId);
        showToast(excused ? t('toastExcused') : t('toastUnexcused'), 'info');
        render();
      });
    });

    body.querySelectorAll('[data-action="return-grade"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stId = btn.dataset.studentId;
        const gInput = body.querySelector(`[data-grade-student="${stId}"]`);
        const fInput = body.querySelector(`[data-feedback-student="${stId}"]`);
        const rawVal = gInput.value.trim();
        if (rawVal === '' || isNaN(Number(rawVal))) {
          showToast(t('toastInvalidGrade'), 'error');
          return;
        }
        submissionUseCases.returnGrade(cw, stId, Number(rawVal), fInput.value.trim());
        showToast(t('toastGradeReturned'));
        render();
      });
    });
  }

  return { open, close, render, isOpen: () => Boolean(activeContext) };
}
