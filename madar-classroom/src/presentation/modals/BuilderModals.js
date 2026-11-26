import { getRubricMaxPoints } from '../../domain/services/GradingService.js';
import { esc } from '../../infrastructure/utils/dom.js';
import { closeModal, openModal } from '../components/Modal.js';
import { showToast } from '../components/Toast.js';

export function openRubricBuilderModal(course, cw, app) {
  const { store, classworkUseCases, renderDrawerContent } = app;
  const t = (k) => store.t(k);
  const loc = (v) => store.loc(v);

  const draft =
    cw.rubric && cw.rubric.length
      ? JSON.parse(JSON.stringify(cw.rubric))
      : [
          {
            id: 'rc_' + Date.now(),
            title: { ar: 'جودة التنفيذ والاكتمال', en: 'Execution Quality & Completeness' },
            levels: [
              {
                label: { ar: 'ممتاز', en: 'Excellent' },
                points: 50,
                desc: { ar: 'يلبي جميع المتطلبات بدقة', en: 'Meets all requirements thoroughly' }
              },
              {
                label: { ar: 'جيد', en: 'Good' },
                points: 35,
                desc: { ar: 'يلبي معظم المتطلبات', en: 'Meets most requirements' }
              },
              {
                label: { ar: 'يحتاج تحسين', en: 'Needs Work' },
                points: 20,
                desc: { ar: 'يحتاج مراجعة إضافية', en: 'Needs additional revision' }
              }
            ]
          }
        ];

  function renderBuilder() {
    const total = getRubricMaxPoints(draft);
    openModal(
      t('rubricModalTitle'),
      `
      <div class="space-y-4">
        <div class="flex items-center justify-between text-xs bg-brand-50 dark:bg-brand-950/40 text-brand-800 dark:text-brand-300 px-3.5 py-2.5 rounded-xl font-bold">
          <span>${esc(loc(cw.title))}</span>
          <span class="font-latin">${t('rubricTotal')} ${total} ${t('pointsUnit')}</span>
        </div>
        <div id="rubricCriteriaList" class="space-y-3">
          ${draft
            .map(
              (cr, idx) => `
            <div class="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 space-y-2.5">
              <div class="flex items-center gap-2">
                <input type="text" data-rc-title="${idx}" value="${esc(loc(cr.title))}" placeholder="${t('rubricCriterionTitle')}" class="flex-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-bold" />
                ${draft.length > 1 ? `<button type="button" data-rc-del="${idx}" class="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"><i data-lucide="trash-2" class="w-4 h-4"></i></button>` : ''}
              </div>
              <div class="grid grid-cols-3 gap-2">
                ${cr.levels
                  .map(
                    (lv, lIdx) => `
                  <div class="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1">
                    <div class="text-[11px] font-bold text-slate-600 dark:text-slate-300">${esc(loc(lv.label))}</div>
                    <input type="number" min="0" max="500" data-rc-pts="${idx}|${lIdx}" value="${lv.points}" class="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-xs font-bold font-latin" />
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
            )
            .join('')}
        </div>
        <button type="button" id="btnAddRubricCriterion" class="w-full py-2 rounded-xl border border-dashed border-brand-500 text-brand-700 dark:text-brand-400 text-xs font-bold hover:bg-brand-50 dark:hover:bg-brand-950/30 transition">${t('rubricAddCriterion')}</button>
        <div class="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button type="button" data-close-modal class="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">${t('cancelBtn')}</button>
          <button type="button" id="btnSaveRubric" class="px-5 py-2 rounded-xl bg-brand-800 hover:bg-brand-700 text-white text-xs font-bold">${t('rubricSaveBtn')}</button>
        </div>
      </div>
    `
    );

    const mb = document.getElementById('modalBody');
    mb.querySelector('[data-close-modal]').addEventListener('click', closeModal);
    mb.querySelectorAll('[data-rc-title]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const i = Number(inp.dataset.rcTitle);
        if (typeof draft[i].title === 'object') draft[i].title[store.state.lang] = inp.value;
        else draft[i].title = inp.value;
      });
    });
    mb.querySelectorAll('[data-rc-pts]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const [i, li] = inp.dataset.rcPts.split('|').map(Number);
        draft[i].levels[li].points = Math.max(0, Number(inp.value) || 0);
        renderBuilder();
      });
    });
    mb.querySelectorAll('[data-rc-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.splice(Number(btn.dataset.rcDel), 1);
        renderBuilder();
      });
    });
    mb.querySelector('#btnAddRubricCriterion').addEventListener('click', () => {
      draft.push({
        id: 'rc_' + Date.now() + '_' + draft.length,
        title: { ar: `معيار ${draft.length + 1}`, en: `Criterion ${draft.length + 1}` },
        levels: [
          { label: { ar: 'ممتاز', en: 'Excellent' }, points: 20, desc: { ar: '', en: '' } },
          { label: { ar: 'جيد', en: 'Good' }, points: 15, desc: { ar: '', en: '' } },
          { label: { ar: 'يحتاج تحسين', en: 'Needs Work' }, points: 8, desc: { ar: '', en: '' } }
        ]
      });
      renderBuilder();
    });
    mb.querySelector('#btnSaveRubric').addEventListener('click', () => {
      classworkUseCases.saveRubric(cw, draft);
      closeModal();
      showToast(t('rubricSavedToast'));
      renderDrawerContent();
    });
  }

  renderBuilder();
}

export function openQuizBuilderModal(course, cw, app) {
  const { store, classworkUseCases, renderDrawerContent } = app;
  const t = (k) => store.t(k);
  const loc = (v) => store.loc(v);

  const draft =
    cw.quizQuestions && cw.quizQuestions.length
      ? JSON.parse(JSON.stringify(cw.quizQuestions))
      : [
          {
            id: 'qq_' + Date.now(),
            qType: 'mcq',
            prompt: { ar: 'السؤال الأول', en: 'Question 1' },
            options: [
              { ar: 'الخيار أ', en: 'Option A' },
              { ar: 'الخيار ب', en: 'Option B' },
              { ar: 'الخيار ج', en: 'Option C' }
            ],
            correctIndex: 0,
            points: 10
          }
        ];

  function renderQuizEditor() {
    const totalPts = draft.reduce((sum, q) => sum + (Number(q.points) || 0), 0);
    openModal(
      t('quizModalTitle'),
      `
      <div class="space-y-4">
        <div class="flex items-center justify-between text-xs bg-indigo-50 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-300 px-3.5 py-2.5 rounded-xl font-bold">
          <span>${esc(loc(cw.title))}</span>
          <span class="font-latin">${totalPts} ${t('pointsUnit')}</span>
        </div>
        <div class="space-y-3">
          ${draft
            .map((q, qIdx) => {
              const qt = q.qType || 'mcq';
              return `
            <div class="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 space-y-2.5">
              <div class="flex flex-wrap items-center gap-2">
                <select data-qq-type="${qIdx}" class="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                  <option value="mcq" ${qt === 'mcq' ? 'selected' : ''}>${t('qTypeMcq')}</option>
                  <option value="tf" ${qt === 'tf' ? 'selected' : ''}>${t('qTypeTf')}</option>
                  <option value="multi" ${qt === 'multi' ? 'selected' : ''}>${t('qTypeMulti')}</option>
                  <option value="short" ${qt === 'short' ? 'selected' : ''}>${t('qTypeShort')}</option>
                </select>
                <input type="number" min="1" max="100" data-qq-pts="${qIdx}" value="${q.points}" class="w-16 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-bold font-latin text-center ms-auto" />
                ${draft.length > 1 ? `<button type="button" data-qq-del="${qIdx}" class="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"><i data-lucide="trash-2" class="w-4 h-4"></i></button>` : ''}
              </div>
              <input type="text" data-qq-prompt="${qIdx}" value="${esc(loc(q.prompt))}" placeholder="${t('quizPromptPh')}" class="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-bold" />
              ${
                qt === 'tf'
                  ? `
                <div class="flex gap-4 text-xs font-bold">
                  <label class="flex items-center gap-1.5 cursor-pointer"><input type="radio" name="qq_tf_${qIdx}" data-qq-tf="${qIdx}|true" ${q.correctBool !== false ? 'checked' : ''} />${t('tfTrue')}</label>
                  <label class="flex items-center gap-1.5 cursor-pointer"><input type="radio" name="qq_tf_${qIdx}" data-qq-tf="${qIdx}|false" ${q.correctBool === false ? 'checked' : ''} />${t('tfFalse')}</label>
                </div>
              `
                  : qt === 'short'
                    ? `
                <div class="space-y-1">
                  <label class="text-[11px] font-semibold text-slate-500">${t('expectedKeyLabel')}</label>
                  <input type="text" data-qq-short="${qIdx}" value="${esc(q.acceptedAnswer || '')}" placeholder="403" class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-bold" />
                </div>
              `
                    : `
                <div class="space-y-1.5">
                  ${(q.options || [])
                    .map(
                      (opt, oIdx) => `
                    <div class="flex items-center gap-2">
                      ${
                        qt === 'multi'
                          ? `<input type="checkbox" data-qq-multi="${qIdx}|${oIdx}" ${(q.correctIndices || []).includes(oIdx) ? 'checked' : ''} class="rounded text-emerald-600" />`
                          : `<input type="radio" name="qq_corr_${qIdx}" data-qq-corr="${qIdx}|${oIdx}" ${Number(q.correctIndex) === oIdx ? 'checked' : ''} class="text-emerald-600" />`
                      }
                      <input type="text" data-qq-opt="${qIdx}|${oIdx}" value="${esc(loc(opt))}" placeholder="${t('quizOptPh')} ${oIdx + 1}" class="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs" />
                    </div>
                  `
                    )
                    .join('')}
                </div>
              `
              }
            </div>
          `;
            })
            .join('')}
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button type="button" id="btnAddQuizQ" data-add-qtype="mcq" class="py-2 px-2 rounded-xl border border-dashed border-indigo-400 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold hover:bg-indigo-50 dark:hover:bg-indigo-950/30">+ ${t('qTypeMcq')}</button>
          <button type="button" data-add-qtype="tf" class="py-2 px-2 rounded-xl border border-dashed border-emerald-400 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold hover:bg-emerald-50 dark:hover:bg-emerald-950/30">+ ${t('qTypeTf')}</button>
          <button type="button" data-add-qtype="multi" class="py-2 px-2 rounded-xl border border-dashed border-amber-400 text-amber-700 dark:text-amber-300 text-[11px] font-bold hover:bg-amber-50 dark:hover:bg-amber-950/30">+ ${t('qTypeMulti')}</button>
          <button type="button" data-add-qtype="short" class="py-2 px-2 rounded-xl border border-dashed border-sky-400 text-sky-700 dark:text-sky-300 text-[11px] font-bold hover:bg-sky-50 dark:hover:bg-sky-950/30">+ ${t('qTypeShort')}</button>
        </div>
        <div class="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button type="button" data-close-modal class="px-4 py-2 rounded-xl text-xs font-bold text-slate-600">${t('cancelBtn')}</button>
          <button type="button" id="btnSaveQuizQ" class="px-5 py-2 rounded-xl bg-brand-800 hover:bg-brand-700 text-white text-xs font-bold">${t('quizSaveBtn')}</button>
        </div>
      </div>
    `
    );

    const mb = document.getElementById('modalBody');
    mb.querySelector('[data-close-modal]').addEventListener('click', closeModal);
    mb.querySelectorAll('[data-qq-prompt]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const i = Number(inp.dataset.qqPrompt);
        if (typeof draft[i].prompt === 'object') draft[i].prompt[store.state.lang] = inp.value;
        else draft[i].prompt = inp.value;
      });
    });
    mb.querySelectorAll('[data-qq-pts]').forEach((inp) => {
      inp.addEventListener('change', () => {
        draft[Number(inp.dataset.qqPts)].points = Math.max(1, Number(inp.value) || 5);
        renderQuizEditor();
      });
    });
    mb.querySelectorAll('[data-qq-opt]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const [qi, oi] = inp.dataset.qqOpt.split('|').map(Number);
        if (typeof draft[qi].options[oi] === 'object') {
          draft[qi].options[oi][store.state.lang] = inp.value;
        } else {
          draft[qi].options[oi] = inp.value;
        }
      });
    });
    mb.querySelectorAll('[data-qq-corr]').forEach((rad) => {
      rad.addEventListener('change', () => {
        const [qi, oi] = rad.dataset.qqCorr.split('|').map(Number);
        draft[qi].correctIndex = oi;
      });
    });
    mb.querySelectorAll('[data-qq-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.splice(Number(btn.dataset.qqDel), 1);
        renderQuizEditor();
      });
    });
    mb.querySelectorAll('[data-qq-type]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const i = Number(sel.dataset.qqType);
        const nt = sel.value;
        draft[i].qType = nt;
        if (nt === 'tf') draft[i].correctBool = true;
        if (nt === 'short') draft[i].acceptedAnswer = draft[i].acceptedAnswer || '';
        if ((nt === 'mcq' || nt === 'multi') && (!draft[i].options || !draft[i].options.length)) {
          draft[i].options = [
            { ar: 'خيار 1', en: 'Option 1' },
            { ar: 'خيار 2', en: 'Option 2' },
            { ar: 'خيار 3', en: 'Option 3' }
          ];
        }
        if (nt === 'multi' && !Array.isArray(draft[i].correctIndices)) draft[i].correctIndices = [0];
        renderQuizEditor();
      });
    });
    mb.querySelectorAll('[data-qq-tf]').forEach((rad) => {
      rad.addEventListener('change', () => {
        const [qi, b] = rad.dataset.qqTf.split('|');
        draft[Number(qi)].correctBool = b === 'true';
      });
    });
    mb.querySelectorAll('[data-qq-short]').forEach((inp) => {
      inp.addEventListener('input', () => {
        draft[Number(inp.dataset.qqShort)].acceptedAnswer = inp.value;
      });
    });
    mb.querySelectorAll('[data-qq-multi]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const [qi, oi] = chk.dataset.qqMulti.split('|').map(Number);
        const set = new Set(draft[qi].correctIndices || []);
        if (chk.checked) set.add(oi);
        else set.delete(oi);
        draft[qi].correctIndices = Array.from(set).sort();
      });
    });
    mb.querySelectorAll('[data-add-qtype]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qt = btn.dataset.addQtype;
        const base = {
          id: 'qq_' + Date.now() + '_' + draft.length,
          qType: qt,
          prompt: { ar: `سؤال ${draft.length + 1}`, en: `Question ${draft.length + 1}` },
          points: 5
        };
        if (qt === 'tf') base.correctBool = true;
        else if (qt === 'short') base.acceptedAnswer = '';
        else {
          base.options = [
            { ar: 'الخيار الأول', en: 'Option 1' },
            { ar: 'الخيار الثاني', en: 'Option 2' },
            { ar: 'الخيار الثالث', en: 'Option 3' }
          ];
          if (qt === 'multi') base.correctIndices = [0, 1];
          else base.correctIndex = 0;
        }
        draft.push(base);
        renderQuizEditor();
      });
    });
    mb.querySelector('#btnSaveQuizQ').addEventListener('click', () => {
      classworkUseCases.saveQuizQuestions(cw, draft);
      closeModal();
      showToast(t('quizSavedToast'));
      renderDrawerContent();
    });
  }

  renderQuizEditor();
}
