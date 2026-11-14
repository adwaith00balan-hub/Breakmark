// =========================================================================
// OS TOAST NOTIFICATION ENGINE
// =========================================================================
import { renderIcons } from './icons.js';
import { isTauri, showOsNotification } from './tauri-bridge.js';

export function showToast(message, icon = 'info', type = 'default', { nativeOnly = false, inApp = true, osNotify = false } = {}) {
  const text = String(message ?? '');

  // Dispatch Native OS Desktop Notification strictly if explicitly requested (e.g., high-priority milestone)
  if (osNotify || nativeOnly) {
    if (isTauri()) {
      showOsNotification('BreakMark', text);
    } else if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        if (Notification.permission === 'granted') {
          new Notification('BreakMark', { body: text, silent: true });
        } else if (Notification.permission !== 'denied') {
          Notification.requestPermission().then((perm) => {
            if (perm === 'granted') {
              new Notification('BreakMark', { body: text, silent: true });
            }
          });
        }
      } catch (_) {}
    }
    if (nativeOnly) return;
  }

  if (!inApp) return;

  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `px-3.5 py-2.5 rounded-lg border text-xs font-sans shadow-2xl flex items-center gap-2 select-none animate-in slide-in-from-bottom-2 fade-in duration-200 pointer-events-auto backdrop-blur-md ${
    type === 'amber'
      ? 'bg-amber-950/70 border-amber-500/20 text-amber-200'
      : type === 'red'
      ? 'bg-red-950/70 border-red-500/20 text-red-200'
      : 'bg-zinc-900/90 border-white/10 text-zinc-200'
  }`;

  let iconColor = 'text-zinc-400';
  if (type === 'amber') iconColor = 'text-amber-400';
  if (type === 'red') iconColor = 'text-red-400';

  const iconEl = document.createElement('i');
  iconEl.setAttribute('data-lucide', icon);
  iconEl.className = `w-4 h-4 ${iconColor} shrink-0`;

  const textEl = document.createElement('span');
  textEl.textContent = text;

  toast.appendChild(iconEl);
  toast.appendChild(textEl);
  container.appendChild(toast);
  renderIcons(toast);

  setTimeout(() => {
    toast.classList.add('opacity-0', 'transition-opacity', 'duration-300');
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}
