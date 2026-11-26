export function openModal(title, htmlContent) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = htmlContent;
  const ov = document.getElementById('modalOverlay');
  ov.classList.remove('hidden');
  ov.classList.add('flex');
  if (window.lucide) window.lucide.createIcons({ nodes: [ov] });
}

export function closeModal() {
  const ov = document.getElementById('modalOverlay');
  ov.classList.add('hidden');
  ov.classList.remove('flex');
}
