// =========================================================================
// DESKTOP TOAST NOTIFICATION ENGINE
// =========================================================================
import { isTauri, showDesktopToast, showOsNotification } from './tauri-bridge.js';

export function showToast(
  message,
  icon = 'info',
  type = 'default',
  { nativeOnly = false, inApp = false, osNotify = false } = {}
) {
  const text = String(message ?? '');
  if (!text) return;

  if (isTauri()) {
    const normalizedIcon =
      icon === 'timer' || icon === 'clock'
        ? 'clock'
        : icon === 'coffee'
        ? 'coffee'
        : icon === 'check-circle' || icon === 'shield-check'
        ? 'check-circle'
        : icon === 'alert-triangle'
        ? 'alert-triangle'
        : icon === 'pause'
        ? 'pause-circle'
        : icon === 'play'
        ? 'play'
        : icon === 'shield'
        ? 'shield'
        : icon === 'power'
        ? 'power'
        : 'sparkles';

    if (!nativeOnly) {
      showDesktopToast({
        title: 'BreakMark',
        message: text,
        icon: normalizedIcon,
        variant: type,
      });
    }

    if (osNotify || nativeOnly) {
      showOsNotification('BreakMark', text);
    }
  } else if (typeof window !== 'undefined' && 'Notification' in window) {
    try {
      if (Notification.permission === 'granted') {
        new Notification('BreakMark', { body: text, silent: true });
      }
    } catch (_) {}
  }
}
