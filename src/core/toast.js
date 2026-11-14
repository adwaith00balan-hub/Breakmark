// =========================================================================
// DESKTOP TOAST NOTIFICATION ENGINE
// =========================================================================
import { isTauri, showDesktopToast } from './tauri-bridge.js';

export function showToast(
  message,
  icon = 'info',
  type = 'default',
  { nativeOnly = false, inApp = false, osNotify = false } = {}
) {
  const text = String(message ?? '');
  if (!text) return;

  // STRICT NOTIFICATION POLICY:
  // Only high-priority milestones (osNotify: true or nativeOnly: true) trigger desktop notifications.
  // In-app DOM overlays inside the 520x669 window are completely eliminated.
  if (osNotify || nativeOnly) {
    if (isTauri()) {
      const normalizedIcon =
        icon === 'timer'
          ? 'clock'
          : icon === 'coffee'
          ? 'coffee'
          : icon === 'check-circle'
          ? 'check-circle'
          : icon === 'alert-triangle'
          ? 'alert-triangle'
          : 'sparkles';

      showDesktopToast({
        title: 'BreakMark',
        message: text,
        icon: normalizedIcon,
        variant: type,
      });
    } else if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        if (Notification.permission === 'granted') {
          new Notification('BreakMark', { body: text, silent: true });
        }
      } catch (_) {}
    }
  }
}
