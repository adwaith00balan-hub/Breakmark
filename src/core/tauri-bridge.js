// =========================================================================
// TAURI DESKTOP BRIDGE (No-ops cleanly when running in browser simulation)
// =========================================================================
import { invoke, isTauri as tauriCoreIsTauri } from '@tauri-apps/api/core';
import { emitTo, listen } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { enable as enableAutostart, disable as disableAutostart, isEnabled as isAutostartEnabledApi } from '@tauri-apps/plugin-autostart';
import { openUrl } from '@tauri-apps/plugin-opener';

export function isTauri() {
  return Boolean(
    typeof window !== 'undefined' &&
      (tauriCoreIsTauri() || '__TAURI_INTERNALS__' in window)
  );
}

export function getWindowLabel() {
  if (typeof window === 'undefined') return '';
  try {
    const search = new URLSearchParams(window.location.search).get('window');
    if (search) return search;
  } catch (_) {}
  try {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, '')).get('window');
    if (hash) return hash;
  } catch (_) {}
  try {
    const href = window.location.href;
    const match = href.match(/[?&]window=([^&#]+)/);
    if (match) return decodeURIComponent(match[1]);
  } catch (_) {}
  try {
    if (window.__TAURI_INTERNALS__?.metadata?.currentWindow?.label) {
      return window.__TAURI_INTERNALS__.metadata.currentWindow.label;
    }
  } catch (_) {}
  try {
    if (window.__TAURI_INTERNALS__?.metadata?.currentWebview?.label) {
      return window.__TAURI_INTERNALS__.metadata.currentWebview.label;
    }
  } catch (_) {}
  try {
    return getCurrentWindow()?.label || '';
  } catch (_) {}
  return '';
}

export function isOverlayWindow() {
  if (!isTauri()) return false;
  const label = getWindowLabel();
  return label === 'overlay' || (label.startsWith('overlay') && !label.includes('backdrop'));
}

export function isBackdropWindow() {
  if (!isTauri()) return false;
  const label = getWindowLabel();
  return label === 'backdrop' || label.startsWith('overlay-backdrop-');
}

export function isTrayWindow() {
  if (!isTauri()) return false;
  const label = getWindowLabel();
  return label === 'tray-popup' || label === 'tray';
}

export function isToastWindow() {
  if (!isTauri()) return false;
  const label = getWindowLabel();
  return label === 'toast-popup' || label === 'toast';
}

export async function revealTrayPopup() {
  if (!isTauri()) return;
  try {
    await invoke('reveal_tray_popup');
  } catch (_) {}
}

export async function hideTrayPopup() {
  if (!isTauri()) return;
  try {
    await invoke('hide_tray_popup');
  } catch (err) {
    console.warn('[tauri-bridge] hide_tray_popup failed:', err);
  }
}

let lastDesktopToastPayload = null;

export async function showDesktopToast({ title = 'BreakMark', message = '', icon = 'sparkles', variant = 'default' } = {}) {
  const payload = {
    title: String(title),
    message: String(message),
    icon: String(icon),
    variant: String(variant),
  };
  lastDesktopToastPayload = payload;
  if (!isTauri()) return;
  try {
    await invoke('show_desktop_toast', payload);
  } catch (err) {
    console.warn('[tauri-bridge] show_desktop_toast failed:', err);
  }
}

export function getLastDesktopToastPayload() {
  return lastDesktopToastPayload;
}

export async function hideDesktopToast() {
  if (!isTauri()) return;
  try {
    await invoke('hide_desktop_toast');
  } catch (err) {
    console.warn('[tauri-bridge] hide_desktop_toast failed:', err);
  }
}

export async function showOsNotification(title, body) {
  if (!isTauri()) return;
  try {
    await invoke('show_os_notification', {
      title: String(title ?? 'BreakMark'),
      body: String(body ?? '')
    });
  } catch (err) {
    console.warn('[tauri-bridge] show_os_notification failed:', err);
  }
}

export async function exitApp() {
  if (!isTauri()) return;
  try {
    await invoke('exit_app');
  } catch (err) {
    console.warn('[tauri-bridge] exit_app failed:', err);
  }
}

let lastTraySyncKey = '';
let lastTimerMode = null;

export async function syncTimerMode(mode) {
  if (!isTauri()) return;
  const normalized = [0, 1, 2, 3].includes(mode) ? mode : 0;
  if (normalized === lastTimerMode) return;
  lastTimerMode = normalized;
  try {
    await invoke('set_timer_mode', { mode: normalized });
  } catch (err) {
    console.warn('[tauri-bridge] set_timer_mode failed:', err);
  }
}

export async function syncTrayState({ tooltip, menuStatus, iconVariant = 'running' }) {
  if (!isTauri()) return;
  const valid = ['running', 'warning', 'paused', 'stopped'];
  const normalizedVariant = valid.includes(iconVariant) ? iconVariant : (iconVariant === 'active' ? 'running' : 'running');
  const key = `${tooltip}::${menuStatus}::${normalizedVariant}`;
  if (key === lastTraySyncKey) return;
  lastTraySyncKey = key;
  try {
    await invoke('update_tray_state', {
      tooltip,
      menuStatus,
      iconVariant: normalizedVariant,
    });
  } catch (err) {
    console.warn('[tauri-bridge] update_tray_state failed:', err);
  }
}

export async function syncCloseToTray(enabled) {
  if (!isTauri()) return;
  try {
    await invoke('set_close_to_tray', { enabled: Boolean(enabled) });
  } catch (err) {
    console.warn('[tauri-bridge] set_close_to_tray failed:', err);
  }
}

export async function syncAutostart(enabled) {
  if (!isTauri()) return false;
  try {
    if (enabled) {
      await enableAutostart();
    } else {
      await disableAutostart();
    }
    return true;
  } catch (err) {
    console.warn('[tauri-bridge] autostart sync failed:', err);
    return false;
  }
}

export async function isAutostartEnabled() {
  if (!isTauri()) return null;
  try {
    return await isAutostartEnabledApi();
  } catch (_) {
    return null;
  }
}

export async function getSystemIdleSeconds() {
  if (!isTauri()) return null;
  try {
    const secs = await invoke('get_system_idle_seconds');
    return typeof secs === 'number' && Number.isFinite(secs) ? secs : null;
  } catch (_) {
    return null;
  }
}

export async function openExternalUrl(url) {
  if (!url) return false;
  if (!isTauri()) {
    window.location.href = url;
    return true;
  }
  try {
    await openUrl(url);
    return true;
  } catch (err) {
    console.warn('[tauri-bridge] openUrl failed, falling back:', err);
    window.location.href = url;
    return false;
  }
}

export async function startDraggingHub() {
  if (!isTauri()) return;
  try {
    await getCurrentWindow().startDragging();
  } catch (err) {
    console.warn('[tauri-bridge] startDragging failed:', err);
  }
}

export async function hideHubToTray() {
  if (!isTauri()) return;
  try {
    document.body.classList.add('is-window-hidden');
    window.dispatchEvent(new CustomEvent('breakmark://hub-hidden-local'));
    await getCurrentWindow().hide();
    invoke('trim_idle_memory').catch(() => {});
  } catch (err) {
    console.warn('[tauri-bridge] hide failed:', err);
  }
}

export async function minimizeHub() {
  if (!isTauri()) return;
  try {
    document.body.classList.add('is-window-hidden');
    window.dispatchEvent(new CustomEvent('breakmark://hub-hidden-local'));
    await getCurrentWindow().minimize();
    invoke('trim_idle_memory').catch(() => {});
  } catch (err) {
    console.warn('[tauri-bridge] minimize failed:', err);
  }
}

export async function exitDesktopApp() {
  if (!isTauri()) return;
  try {
    await invoke('exit_app');
  } catch (err) {
    console.warn('[tauri-bridge] exit_app failed:', err);
  }
}

export async function revealMainWindow() {
  if (!isTauri()) return;
  try {
    await invoke('reveal_main_window');
  } catch (err) {
    try {
      await getCurrentWindow().show();
    } catch (_) {}
  }
}

export function getCurrentWindowLabel() {
  if (!isTauri()) return 'overlay';
  try {
    return getCurrentWindow().label;
  } catch (_) {
    return 'overlay';
  }
}

export async function openBreakOverlay({ ignoreCursor = false, focusable = true, coverAllMonitors = false } = {}) {
  if (!isTauri()) return { label: null, alreadyExisted: false };
  try {
    const result = await invoke('open_break_overlay', {
      ignoreCursor: Boolean(ignoreCursor),
      focusable: Boolean(focusable),
      coverAllMonitors: Boolean(coverAllMonitors),
    });
    if (result && typeof result === 'object' && typeof result.label === 'string') {
      return {
        label: result.label,
        alreadyExisted: Boolean(result.alreadyExisted),
      };
    }
    return { label: 'overlay', alreadyExisted: Boolean(result) };
  } catch (err) {
    console.warn('[tauri-bridge] open_break_overlay failed:', err);
    return { label: null, alreadyExisted: false };
  }
}

export async function syncOverlayMonitors({ ignoreCursor = false, focusable = true, coverAllMonitors = false } = {}) {
  if (!isTauri()) return;
  try {
    await invoke('sync_overlay_monitors', {
      ignoreCursor: Boolean(ignoreCursor),
      focusable: Boolean(focusable),
      coverAllMonitors: Boolean(coverAllMonitors),
    });
  } catch (err) {
    console.warn('[tauri-bridge] sync_overlay_monitors failed:', err);
  }
}

export async function focusBreakOverlay() {
  if (!isTauri()) return;
  try {
    await invoke('focus_break_overlay');
  } catch (err) {
    console.warn('[tauri-bridge] focus_break_overlay failed:', err);
  }
}

export async function showOverlayWindow({ label, focus = true } = {}) {
  if (!isTauri()) return;
  try {
    await invoke('reveal_overlay_window', {
      label: label || getCurrentWindowLabel(),
      focus: Boolean(focus),
    });
  } catch (err) {
    console.warn('[tauri-bridge] reveal_overlay_window failed:', err);
  }
}

export async function toggleMediaPlayback() {
  if (!isTauri()) return;
  try {
    await invoke('toggle_media_playback');
  } catch (err) {
    console.warn('[tauri-bridge] toggle_media_playback failed:', err);
  }
}

export async function closeBreakOverlay() {
  if (!isTauri()) return;
  try {
    await invoke('close_break_overlay');
  } catch (err) {
    console.warn('[tauri-bridge] close_break_overlay failed:', err);
  }
}

export async function emitToWindow(label, eventName, payload) {
  if (!isTauri()) return;
  try {
    await emitTo(label, eventName, payload);
  } catch (err) {
    console.warn(`[tauri-bridge] emitTo(${label}, ${eventName}) failed:`, err);
  }
}

export async function listenBridgeEvent(eventName, handler) {
  if (!isTauri()) return () => {};
  try {
    return await listen(eventName, (event) => {
      handler(event.payload, event);
    });
  } catch (err) {
    console.warn(`[tauri-bridge] listen(${eventName}) failed:`, err);
    return () => {};
  }
}

