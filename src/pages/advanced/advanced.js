// =========================================================================
// ADVANCED / SYSTEM HARMONY TAB COMPONENT
// =========================================================================
import './advanced.css';
import { state } from '../../core/state.js';

export function initAdvancedTab() {
  const elements = {
    toggleAfk: document.getElementById('toggleAfk'),
    inputAfkMins: document.getElementById('inputAfkMins'),
    btnAfkDec: document.getElementById('btnAfkDec'),
    btnAfkInc: document.getElementById('btnAfkInc'),
    togglePresentation: document.getElementById('togglePresentation'),
    toggleCloseToTray: document.getElementById('toggleCloseToTray'),
    toggleStartup: document.getElementById('toggleStartup'),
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
}
