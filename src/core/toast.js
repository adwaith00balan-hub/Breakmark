// =========================================================================
// DESKTOP TOAST NOTIFICATION ENGINE
// =========================================================================
import { isTauri, showOsNotification } from './tauri-bridge.js';

export function showToast(
  message,
  _icon = 'info',
  _type = 'default',
  _options = {}
) {
  const text = String(message ?? '');
  if (!text) return;

  if (isTauri()) {
    showOsNotification('BreakMark', text);
  } else if (typeof window !== 'undefined' && 'Notification' in window) {
    try {
      if (Notification.permission === 'granted') {
        new Notification('BreakMark', { body: text, silent: true });
      }
    } catch (_) {}
  }
}
