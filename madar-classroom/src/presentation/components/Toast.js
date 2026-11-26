import { esc } from '../../infrastructure/utils/dom.js';

export function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const el = document.createElement('div');
  const styles =
    type === 'error'
      ? 'bg-rose-600 text-white'
      : type === 'info'
        ? 'bg-slate-800 text-white dark:bg-slate-700'
        : 'bg-brand-800 text-white';

  el.className = `pointer-events-auto fade-in px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-bold flex items-center gap-2 ${styles}`;
  const icon = type === 'error' ? 'alert-circle' : type === 'info' ? 'info' : 'check-circle-2';
  el.innerHTML = `<i data-lucide="${icon}" class="w-4 h-4 shrink-0"></i><span>${esc(message)}</span>`;
  container.appendChild(el);
  if (window.lucide) window.lucide.createIcons({ nodes: [el] });

  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s';
    setTimeout(() => el.remove(), 260);
  }, 2800);
}
