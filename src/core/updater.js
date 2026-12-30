import { check } from '@tauri-apps/plugin-updater';
import { relaunch } from '@tauri-apps/plugin-process';
import { state } from './state.js';
import { isTauri } from './tauri-bridge.js';

let pendingUpdate = null;
let checkInFlight = false;
let initialized = false;

/** Bind modal buttons for the in-app update prompt. */
export function initUpdaterModal() {
  if (initialized) return;
  initialized = true;

  const modal = document.getElementById('modalUpdateAvailable');
  const btnLater = document.getElementById('btnUpdateLater');
  const btnNow = document.getElementById('btnUpdateNow');

  if (btnLater && modal) {
    btnLater.addEventListener('click', () => {
      modal.classList.add('hidden');
    });
  }

  if (btnNow && modal) {
    btnNow.addEventListener('click', async () => {
      if (!pendingUpdate) {
        modal.classList.add('hidden');
        return;
      }
      const label = btnNow.querySelector('span');
      const prevText = label ? label.textContent : 'Update Now';
      btnNow.disabled = true;
      if (btnLater) btnLater.disabled = true;
      if (label) label.textContent = 'Updating...';

      try {
        await pendingUpdate.downloadAndInstall();
        await relaunch();
      } catch (_) {
        btnNow.disabled = false;
        if (btnLater) btnLater.disabled = false;
        if (label) label.textContent = prevText;
        modal.classList.add('hidden');
      }
    });
  }
}

/** Silently check GitHub Releases for a signed update when enabled. */
export async function checkForAppUpdates() {
  if (!isTauri() || !state.checkForUpdates || checkInFlight) return;
  checkInFlight = true;
  try {
    const update = await check();
    if (update) {
      pendingUpdate = update;
      const modal = document.getElementById('modalUpdateAvailable');
      const desc = document.getElementById('modalUpdateAvailableDesc');
      if (desc) {
        desc.textContent = `BreakMark v${update.version} is ready to install.`;
      }
      if (modal) {
        modal.classList.remove('hidden');
      }
    }
  } catch (_) {
    // Fail silently when offline, firewalled, or if GitHub is unreachable
  } finally {
    checkInFlight = false;
  }
}
