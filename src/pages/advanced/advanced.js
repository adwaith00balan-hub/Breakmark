// =========================================================================
// ADVANCED / SYSTEM HARMONY TAB COMPONENT
// =========================================================================
import './advanced.css';
import { state, saveSettings, resetToDefaults } from '../../core/state.js';
import { showToast } from '../../core/toast.js';
import { checkForAppUpdates } from '../../core/updater.js';
import {
  isTauri,
  syncCloseToTray,
  syncAutostart,
  isAutostartEnabled,
  openExternalUrl,
  showOsNotification,
} from '../../core/tauri-bridge.js';

export function initAdvancedTab({ onAfkToggleChange, onResetDefaults } = {}) {
  const desktopTauri = isTauri();
  const elements = {
    toggleAfk: document.getElementById('toggleAfk'),
    afkSettingsSubpanel: document.getElementById('afkSettingsSubpanel'),
    inputAfkMins: document.getElementById('inputAfkMins'),
    btnAfkDec: document.getElementById('btnAfkDec'),
    btnAfkInc: document.getElementById('btnAfkInc'),
    togglePauseMedia: document.getElementById('togglePauseMedia'),
    toggleCloseToTray: document.getElementById('toggleCloseToTray'),
    toggleStartup: document.getElementById('toggleStartup'),
    toggleCheckUpdates: document.getElementById('toggleCheckUpdates'),
    btnResetDefaults: document.getElementById('btnResetDefaults'),
    modalResetConfirm: document.getElementById('modalResetConfirm'),
    btnDismissResetModal: document.getElementById('btnDismissResetModal'),
    btnCancelReset: document.getElementById('btnCancelReset'),
    btnConfirmReset: document.getElementById('btnConfirmReset'),
    btnProjectSite: document.getElementById('btnProjectSite'),
    btnAuthorPortfolio: document.getElementById('btnAuthorPortfolio'),
    btnOpenLicense: document.getElementById('btnOpenLicense'),
    modalMitLicense: document.getElementById('modalMitLicense'),
    btnDismissMitLicense: document.getElementById('btnDismissMitLicense'),
    btnCloseMitLicense: document.getElementById('btnCloseMitLicense'),
    btnFeedback: document.getElementById('btnFeedback'),
  };

  function syncAfkSubpanelState() {
    if (!elements.afkSettingsSubpanel) return;
    const isDisabled = !state.afkDetection;
    elements.afkSettingsSubpanel.classList.toggle('opacity-40', isDisabled);
    elements.afkSettingsSubpanel.classList.toggle('pointer-events-none', isDisabled);
    elements.afkSettingsSubpanel.inert = isDisabled;
    elements.afkSettingsSubpanel
      .querySelectorAll('button, input')
      .forEach((ctrl) => {
        ctrl.disabled = isDisabled;
      });
  }

  // Hydrate Advanced UI from persisted state
  if (elements.toggleAfk) elements.toggleAfk.checked = !!state.afkDetection;
  if (elements.inputAfkMins) elements.inputAfkMins.value = state.afkThresholdMins;
  if (elements.togglePauseMedia) elements.togglePauseMedia.checked = !!state.pauseMediaOnBreak;
  if (elements.toggleCloseToTray) elements.toggleCloseToTray.checked = !!state.closeToTray;
  if (elements.toggleStartup) elements.toggleStartup.checked = !!state.startupLaunch;
  if (elements.toggleCheckUpdates) elements.toggleCheckUpdates.checked = !!state.checkForUpdates;
  syncAfkSubpanelState();

  if (desktopTauri) {
    syncCloseToTray(state.closeToTray);
    (async () => {
      const osEnabled = await isAutostartEnabled();
      if (osEnabled !== null && osEnabled !== Boolean(state.startupLaunch)) {
        await syncAutostart(Boolean(state.startupLaunch));
      }
    })();
  }

  if (elements.btnAfkDec) {
    elements.btnAfkDec.addEventListener('click', () => {
      const val = Math.max(1, (parseInt(elements.inputAfkMins.value, 10) || 3) - 1);
      elements.inputAfkMins.value = val;
      state.afkThresholdMins = val;
      saveSettings();
    });
  }

  if (elements.btnAfkInc) {
    elements.btnAfkInc.addEventListener('click', () => {
      const val = Math.min(15, (parseInt(elements.inputAfkMins.value, 10) || 3) + 1);
      elements.inputAfkMins.value = val;
      state.afkThresholdMins = val;
      saveSettings();
    });
  }

  if (elements.inputAfkMins) {
    elements.inputAfkMins.addEventListener('input', (e) => {
      const raw = String(e.target.value ?? '').trim();
      if (raw === '') return;
      const parsed = parseInt(raw, 10);
      if (Number.isFinite(parsed)) {
        const clamped = Math.min(15, Math.max(1, parsed));
        if (parsed < 1 || parsed > 15) {
          e.target.value = clamped;
        }
        state.afkThresholdMins = clamped;
      } else {
        e.target.value = state.afkThresholdMins || 3;
      }
      saveSettings();
    });

    elements.inputAfkMins.addEventListener('blur', (e) => {
      const parsed = parseInt(e.target.value, 10);
      const clamped = Number.isFinite(parsed) ? Math.min(15, Math.max(1, parsed)) : 3;
      e.target.value = clamped;
      state.afkThresholdMins = clamped;
      saveSettings();
    });
  }

  if (elements.toggleAfk) {
    elements.toggleAfk.addEventListener('change', (e) => {
      state.afkDetection = e.target.checked;
      syncAfkSubpanelState();
      saveSettings();
      if (typeof onAfkToggleChange === 'function') {
        onAfkToggleChange(state.afkDetection);
      }
    });
  }

  if (elements.togglePauseMedia) {
    elements.togglePauseMedia.addEventListener('change', (e) => {
      state.pauseMediaOnBreak = e.target.checked;
      saveSettings();
      showToast(
        state.pauseMediaOnBreak
          ? "Auto-pause media enabled for Strict Mode breaks."
          : "Auto-pause media disabled.",
        "info"
      );
    });
  }

  if (elements.toggleCloseToTray) {
    elements.toggleCloseToTray.addEventListener('change', (e) => {
      state.closeToTray = e.target.checked;
      saveSettings();
      if (desktopTauri) syncCloseToTray(state.closeToTray);
      window.dispatchEvent(new CustomEvent('breakmark://close-to-tray-changed'));
    });
  }

  if (elements.toggleStartup) {
    elements.toggleStartup.addEventListener('change', async (e) => {
      const next = e.target.checked;
      state.startupLaunch = next;
      saveSettings();
      if (desktopTauri) {
        const ok = await syncAutostart(next);
        if (!ok) {
          showToast("Could not update OS startup registration.", "alert-triangle", "amber");
        }
      }
    });
  }

  if (elements.toggleCheckUpdates) {
    elements.toggleCheckUpdates.addEventListener('change', (e) => {
      const next = !!e.target.checked;
      state.checkForUpdates = next;
      saveSettings();
      if (next) {
        checkForAppUpdates();
      }
    });
  }

  // MIT License In-App Modal with physics-eased enter/exit transitions
  let lastLicenseTrigger = null;
  let isClosingLicense = false;

  const openLicenseModal = () => {
    if (!elements.modalMitLicense || isClosingLicense) return;
    lastLicenseTrigger = document.activeElement;
    elements.modalMitLicense.classList.remove('hidden', 'modal-exit');
    elements.modalMitLicense.classList.add('modal-enter');
    if (window.lucide) window.lucide.createIcons();
    const initialFocus = elements.btnCloseMitLicense || elements.btnDismissMitLicense;
    if (initialFocus && typeof initialFocus.focus === 'function') {
      initialFocus.focus();
    }
  };

  const closeLicenseModal = () => {
    if (!elements.modalMitLicense || isClosingLicense) return;
    isClosingLicense = true;
    elements.modalMitLicense.classList.remove('modal-enter');
    elements.modalMitLicense.classList.add('modal-exit');

    const finalizeClose = () => {
      elements.modalMitLicense.removeEventListener('animationend', finalizeClose);
      elements.modalMitLicense.classList.remove('modal-exit');
      elements.modalMitLicense.classList.add('hidden');
      isClosingLicense = false;
      const restoreTarget =
        lastLicenseTrigger && document.contains(lastLicenseTrigger)
          ? lastLicenseTrigger
          : elements.btnOpenLicense;
      lastLicenseTrigger = null;
      if (restoreTarget && typeof restoreTarget.focus === 'function') {
        try {
          restoreTarget.focus();
        } catch (_) { }
      }
    };

    elements.modalMitLicense.addEventListener('animationend', finalizeClose, { once: true });
    setTimeout(finalizeClose, 180);
  };

  if (elements.btnOpenLicense) {
    elements.btnOpenLicense.addEventListener('click', openLicenseModal);
  }
  if (elements.btnDismissMitLicense) {
    elements.btnDismissMitLicense.addEventListener('click', closeLicenseModal);
  }
  if (elements.btnCloseMitLicense) {
    elements.btnCloseMitLicense.addEventListener('click', closeLicenseModal);
  }
  if (elements.modalMitLicense) {
    elements.modalMitLicense.addEventListener('click', (e) => {
      if (e.target === elements.modalMitLicense) closeLicenseModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (state.status === 'break') return;
    if (!elements.modalMitLicense || elements.modalMitLicense.classList.contains('hidden')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeLicenseModal();
      return;
    }
    if (e.key === 'Tab') {
      const focusables = Array.from(
        elements.modalMitLicense.querySelectorAll(
          'button:not([disabled]), [tabindex]:not([tabindex="-1"]), a[href]'
        )
      );
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (
          document.activeElement === first ||
          !elements.modalMitLicense.contains(document.activeElement)
        ) {
          e.preventDefault();
          last.focus();
        }
      } else if (
        document.activeElement === last ||
        !elements.modalMitLicense.contains(document.activeElement)
      ) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // =========================================================================
  // RESET TO DEFAULTS CONFIRMATION MODAL & OS TOAST NOTIFICATION
  // =========================================================================
  let isClosingResetModal = false;
  let lastResetTrigger = null;

  const openResetModal = () => {
    if (!elements.modalResetConfirm) return;
    lastResetTrigger = document.activeElement;
    elements.modalResetConfirm.classList.remove('hidden', 'modal-exit');
    elements.modalResetConfirm.classList.add('modal-enter');
    const cancelBtn = elements.btnCancelReset || elements.modalResetConfirm.querySelector('button');
    if (cancelBtn) {
      setTimeout(() => cancelBtn.focus(), 30);
    }
  };

  const closeResetModal = () => {
    if (!elements.modalResetConfirm || isClosingResetModal || elements.modalResetConfirm.classList.contains('hidden')) return;
    isClosingResetModal = true;
    elements.modalResetConfirm.classList.remove('modal-enter');
    elements.modalResetConfirm.classList.add('modal-exit');

    const finalizeClose = () => {
      elements.modalResetConfirm.classList.remove('modal-exit');
      elements.modalResetConfirm.classList.add('hidden');
      isClosingResetModal = false;
      const restoreTarget =
        lastResetTrigger && document.contains(lastResetTrigger)
          ? lastResetTrigger
          : elements.btnResetDefaults;
      lastResetTrigger = null;
      if (restoreTarget && typeof restoreTarget.focus === 'function') {
        try { restoreTarget.focus(); } catch (_) { }
      }
    };

    elements.modalResetConfirm.addEventListener('animationend', finalizeClose, { once: true });
    setTimeout(finalizeClose, 180);
  };

  if (elements.btnResetDefaults) {
    elements.btnResetDefaults.addEventListener('click', openResetModal);
  }
  if (elements.btnDismissResetModal) {
    elements.btnDismissResetModal.addEventListener('click', closeResetModal);
  }
  if (elements.btnCancelReset) {
    elements.btnCancelReset.addEventListener('click', closeResetModal);
  }
  if (elements.modalResetConfirm) {
    elements.modalResetConfirm.addEventListener('click', (e) => {
      if (e.target === elements.modalResetConfirm) closeResetModal();
    });
  }

  if (elements.btnConfirmReset) {
    elements.btnConfirmReset.addEventListener('click', () => {
      closeResetModal();
      resetToDefaults();

      // Re-hydrate Advanced tab controls
      if (elements.toggleAfk) elements.toggleAfk.checked = !!state.afkDetection;
      if (elements.inputAfkMins) elements.inputAfkMins.value = state.afkThresholdMins;
      if (elements.togglePauseMedia) elements.togglePauseMedia.checked = !!state.pauseMediaOnBreak;
      if (elements.toggleCloseToTray) elements.toggleCloseToTray.checked = !!state.closeToTray;
      if (elements.toggleStartup) elements.toggleStartup.checked = !!state.startupLaunch;
      if (elements.toggleCheckUpdates) elements.toggleCheckUpdates.checked = !!state.checkForUpdates;
      syncAfkSubpanelState();

      if (desktopTauri) {
        syncCloseToTray(state.closeToTray);
        syncAutostart(Boolean(state.startupLaunch));
      }
      window.dispatchEvent(new CustomEvent('breakmark://close-to-tray-changed'));

      closeResetModal();
      // Notify main orchestrator to re-hydrate Timer, Sounds, and live clock displays
      if (typeof onResetDefaults === 'function') {
        onResetDefaults();
      }

      const feedbackEl = document.getElementById('resetStatusFeedback');
      if (feedbackEl) {
        feedbackEl.classList.remove('opacity-0');
        feedbackEl.classList.add('opacity-100');
        setTimeout(() => {
          feedbackEl.classList.remove('opacity-100');
          feedbackEl.classList.add('opacity-0');
        }, 2000);
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (state.status === 'break') return;
    if (!elements.modalResetConfirm || elements.modalResetConfirm.classList.contains('hidden')) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeResetModal();
      return;
    }

    if (e.key === 'Tab') {
      const focusables = Array.from(
        elements.modalResetConfirm.querySelectorAll(
          'button:not([disabled]), [tabindex]:not([tabindex="-1"]), a[href]'
        )
      );
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (
          document.activeElement === first ||
          !elements.modalResetConfirm.contains(document.activeElement)
        ) {
          e.preventDefault();
          last.focus();
        }
      } else if (
        document.activeElement === last ||
        !elements.modalResetConfirm.contains(document.activeElement)
      ) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Project Site / GitHub Repo Action
  if (elements.btnProjectSite) {
    elements.btnProjectSite.addEventListener('click', async () => {
      showToast("Opening BreakMark repository...", "info");
      await openExternalUrl('https://github.com/adwaith00balan-hub/Break-Reminder-App');
    });
  }

  // Author Portfolio Action
  if (elements.btnAuthorPortfolio) {
    elements.btnAuthorPortfolio.addEventListener('click', async () => {
      showToast("Opening Adwaith's portfolio...", "info");
      await openExternalUrl('https://adwaith-ux.framer.website/');
    });
  }

  // Send Feedback Action (Opens user feedback Google Form in browser)
  if (elements.btnFeedback) {
    elements.btnFeedback.addEventListener('click', async () => {
      showToast("Opening feedback form in browser...", "info");
      await openExternalUrl('https://docs.google.com/forms/d/e/1FAIpQLSePGFrPf4VnalLS0U31Q-cFkSMSUaFuYY1ei-5PxU-Qxbpxbw/viewform?usp=dialog');
    });
  }
}
