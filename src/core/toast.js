// =========================================================================
// OS TOAST NOTIFICATION ENGINE
// =========================================================================

export function showToast(message, icon = 'info', type = 'default') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `px-3.5 py-2.5 rounded-lg border text-xs font-sans shadow-2xl flex items-center gap-2 select-none animate-in slide-in-from-bottom-2 fade-in duration-200 pointer-events-auto ${
    type === 'amber'
      ? 'bg-amber-950/80 border-amber-800 text-amber-200'
      : type === 'red'
      ? 'bg-red-950/80 border-red-800 text-red-200'
      : 'bg-zinc-900 border-zinc-800 text-zinc-200'
  }`;

  let iconColor = 'text-zinc-400';
  if (type === 'amber') iconColor = 'text-amber-400';
  if (type === 'red') iconColor = 'text-red-400';

  toast.innerHTML = `
    <i data-lucide="${icon}" class="w-4 h-4 ${iconColor} shrink-0"></i>
    <span>${message}</span>
  `;
  container.appendChild(toast);
  if (window.lucide) window.lucide.createIcons();

  setTimeout(() => {
    toast.classList.add('opacity-0', 'transition-opacity', 'duration-300');
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}
