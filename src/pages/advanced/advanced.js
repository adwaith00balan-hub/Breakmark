// =========================================================================
// ADVANCED / SYSTEM HARMONY TAB COMPONENT
// =========================================================================
import './advanced.css';
import { state } from '../../core/state.js';
import { showToast } from '../../core/toast.js';

export function initAdvancedTab() {
  const elements = {
    toggleAfk: document.getElementById('toggleAfk'),
    inputAfkMins: document.getElementById('inputAfkMins'),
    btnAfkDec: document.getElementById('btnAfkDec'),
    btnAfkInc: document.getElementById('btnAfkInc'),
    togglePresentation: document.getElementById('togglePresentation'),
    toggleCloseToTray: document.getElementById('toggleCloseToTray'),
    toggleStartup: document.getElementById('toggleStartup'),
    btnOpenLicense: document.getElementById('btnOpenLicense'),
    modalMitLicense: document.getElementById('modalMitLicense'),
    btnDismissMitLicense: document.getElementById('btnDismissMitLicense'),
    btnCloseMitLicense: document.getElementById('btnCloseMitLicense'),
    btnFeedback: document.getElementById('btnFeedback'),
  };

  if (elements.btnAfkDec) {
    elements.btnAfkDec.addEventListener('click', () => {
      const val = Math.max(1, (parseInt(elements.inputAfkMins.value) || 3) - 1);
      elements.inputAfkMins.value = val;
      state.afkThresholdMins = val;
    });
  }

  if (elements.btnAfkInc) {
    elements.btnAfkInc.addEventListener('click', () => {
      const val = Math.min(15, (parseInt(elements.inputAfkMins.value) || 3) + 1);
      elements.inputAfkMins.value = val;
      state.afkThresholdMins = val;
    });
  }

  if (elements.inputAfkMins) {
    elements.inputAfkMins.addEventListener('input', (e) => {
      state.afkThresholdMins = parseInt(e.target.value) || 3;
    });
  }

  if (elements.toggleAfk) {
    elements.toggleAfk.addEventListener('change', (e) => {
      state.afkDetection = e.target.checked;
    });
  }

  if (elements.togglePresentation) {
    elements.togglePresentation.addEventListener('change', (e) => {
      state.presentationShield = e.target.checked;
    });
  }

  if (elements.toggleCloseToTray) {
    elements.toggleCloseToTray.addEventListener('change', (e) => {
      state.closeToTray = e.target.checked;
    });
  }

  if (elements.toggleStartup) {
    elements.toggleStartup.addEventListener('change', (e) => {
      state.startupLaunch = e.target.checked;
    });
  }

  // MIT License In-App Modal
  const openLicenseModal = () => {
    if (!elements.modalMitLicense) return;
    elements.modalMitLicense.classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons();
  };

  const closeLicenseModal = () => {
    if (!elements.modalMitLicense) return;
    elements.modalMitLicense.classList.add('hidden');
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
    if (e.key === 'Escape' && elements.modalMitLicense && !elements.modalMitLicense.classList.contains('hidden')) {
      closeLicenseModal();
    }
  });

  // Send Feedback Action (Matches website footer mailto)
  if (elements.btnFeedback) {
    elements.btnFeedback.addEventListener('click', () => {
      showToast("Opening email client for feedback...", "info");
      window.location.href = 'mailto:adwaith00balan@gmail.com?subject=BreakMark%20v1.0%20Feedback';
    });
  }
}
