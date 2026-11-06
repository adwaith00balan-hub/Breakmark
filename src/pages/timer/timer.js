// =========================================================================
// TIMER TAB COMPONENT (Setup, segmented dials, presets, tier selector)
// Penpot Screen 1 Redesign
// =========================================================================
import './timer.css';
import { state } from '../../core/state.js';
import { showToast } from '../../core/toast.js';

export function initTimerTab({ onStateChange, triggerBreak }) {
  const elements = {
    mainHub: document.getElementById('mainControlHub'),
    tabBtnTimer: document.getElementById('tabBtnTimer'),
    tabBtnSounds: document.getElementById('tabBtnSounds'),
    tabBtnAdvanced: document.getElementById('tabBtnAdvanced'),
    tabTimer: document.getElementById('tabTimer'),
    tabSounds: document.getElementById('tabSounds'),
    tabAdvanced: document.getElementById('tabAdvanced'),

    tierButtons: document.querySelectorAll('.tier-btn'),
    tierGlider: document.getElementById('tierGlider'),
    breakLengthContainer: document.getElementById('breakLengthContainer'),
    presetWorkButtons: document.querySelectorAll('.preset-work'),
    inputWorkH: document.getElementById('inputWorkH'),
    inputWorkM: document.getElementById('inputWorkM'),
    workValidationAlert: document.getElementById('workValidationAlert'),
    presetBreakButtons: document.querySelectorAll('.preset-break'),
    inputBreakM: document.getElementById('inputBreakM'),
    inputBreakS: document.getElementById('inputBreakS'),
    endSoundPanel: document.getElementById('endSoundPanel'),
    muteSafeguardAlert: document.getElementById('muteSafeguardAlert'),
    btnStartStop: document.getElementById('btnStartStop'),
  };

  // Preset Chips UI sync
  function updatePresetChipsUI() {
    elements.presetWorkButtons.forEach(btn => {
      const h = parseInt(btn.dataset.h) || 0;
      const m = parseInt(btn.dataset.m) || 0;
      const sec = (h * 3600) + (m * 60);
      if (sec === state.workDurationSec) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    elements.presetBreakButtons.forEach(btn => {
      const m = parseInt(btn.dataset.m) || 0;
      const s = parseInt(btn.dataset.s) || 0;
      const sec = (m * 60) + s;
      if (sec === state.breakDurationSec) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  // Update Input Fields from State
  function updateInputsFromState() {
    const h = Math.floor(state.workDurationSec / 3600);
    const m = Math.floor((state.workDurationSec % 3600) / 60);
    if (elements.inputWorkH) elements.inputWorkH.value = h;
    if (elements.inputWorkM) elements.inputWorkM.value = m;

    const bm = Math.floor(state.breakDurationSec / 60);
    const bs = state.breakDurationSec % 60;
    if (elements.inputBreakM) elements.inputBreakM.value = bm;
    if (elements.inputBreakS) elements.inputBreakS.value = bs;

    updatePresetChipsUI();
  }

  // Read Input Fields into State
  function readInputsToState() {
    const h = parseInt(elements.inputWorkH ? elements.inputWorkH.value : 0) || 0;
    const m = parseInt(elements.inputWorkM ? elements.inputWorkM.value : 0) || 0;
    const totalWorkSec = (h * 3600) + (m * 60);

    const bm = parseInt(elements.inputBreakM ? elements.inputBreakM.value : 0) || 0;
    const bs = parseInt(elements.inputBreakS ? elements.inputBreakS.value : 0) || 0;
    const totalBreakSec = (bm * 60) + bs;

    // Minimum session is 1 minute (60 seconds)
    if (totalWorkSec < 60) {
      if (elements.workValidationAlert) elements.workValidationAlert.classList.remove('hidden');
      if (elements.btnStartStop) {
        elements.btnStartStop.disabled = true;
        elements.btnStartStop.classList.add('opacity-50', 'cursor-not-allowed');
      }
      return false;
    } else {
      if (elements.workValidationAlert) elements.workValidationAlert.classList.add('hidden');
      if (elements.btnStartStop) {
        elements.btnStartStop.disabled = false;
        elements.btnStartStop.classList.remove('opacity-50', 'cursor-not-allowed');
      }
    }

    state.workDurationSec = totalWorkSec;
    state.breakDurationSec = totalBreakSec > 0 ? totalBreakSec : 30;
    if (state.status === 'stopped') {
      state.currentWorkRemaining = totalWorkSec;
    }

    updatePresetChipsUI();
    if (onStateChange) onStateChange();
    return true;
  }

  // Tier selection logic
  function setTier(tierNumber) {
    state.tier = tierNumber;
    elements.tierButtons.forEach(btn => {
      const t = parseInt(btn.dataset.tier);
      if (t === tierNumber) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Hardware-accelerated fluid glide to active tier (gap: 4px, width: calc((100% - 20px) / 4))
    if (elements.tierGlider && tierNumber >= 1 && tierNumber <= 4) {
      const index = tierNumber - 1;
      elements.tierGlider.style.transform = `translateX(calc(${index * 100}% + ${index * 4}px))`;
    }

    // Combined.md Specification:
    // Tier 1 (Ambient) & Tier 2 (Popup): Break Duration is hidden (untimed/immediate).
    // Tier 3 (Timed) & Tier 4 (Strict): Break Duration is visible.
    if (elements.breakLengthContainer) {
      if (tierNumber === 1 || tierNumber === 2) {
        elements.breakLengthContainer.classList.add('hidden');
      } else {
        elements.breakLengthContainer.classList.remove('hidden');
      }
    }

    // End sound is dimmed when Tier 1 or 2 is active (no completion chime in untimed modes)
    if (elements.endSoundPanel) {
      if (tierNumber === 1 || tierNumber === 2) {
        elements.endSoundPanel.classList.add('opacity-40', 'pointer-events-none');
      } else {
        elements.endSoundPanel.classList.remove('opacity-40', 'pointer-events-none');
      }
    }

    if (onStateChange) onStateChange();
  }

  elements.tierButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      setTier(parseInt(btn.dataset.tier));
    });
  });

  // Preset chips click handlers
  elements.presetWorkButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (elements.inputWorkH) elements.inputWorkH.value = btn.dataset.h || 0;
      if (elements.inputWorkM) elements.inputWorkM.value = btn.dataset.m || 0;
      readInputsToState();
    });
  });

  elements.presetBreakButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (elements.inputBreakM) elements.inputBreakM.value = btn.dataset.m || 0;
      if (elements.inputBreakS) elements.inputBreakS.value = btn.dataset.s || 0;
      readInputsToState();
    });
  });

  // Live input changes
  [elements.inputWorkH, elements.inputWorkM, elements.inputBreakM, elements.inputBreakS].forEach(input => {
    if (input) {
      input.addEventListener('input', () => {
        readInputsToState();
      });
    }
  });

  // Tab navigation with WAI-ARIA arrow key navigation & roving tabindex
  const tabButtons = [elements.tabBtnTimer, elements.tabBtnSounds, elements.tabBtnAdvanced].filter(Boolean);
  const tabGlider = document.getElementById('tabIndicatorGlider');
  const tabOrder = ['tabTimer', 'tabSounds', 'tabAdvanced'];
  let currentActiveTab = 'tabTimer';

  function switchTab(targetTabId, setFocus = false) {
    const currentIndex = tabOrder.indexOf(currentActiveTab);
    const targetIndex = tabOrder.indexOf(targetTabId);
    const isMovingRight = targetIndex >= currentIndex;

    // Glide exactly to the active tab column (100% of 1/3 tab width)
    if (tabGlider && targetIndex !== -1) {
      tabGlider.style.transform = `translateX(${targetIndex * 100}%)`;
    }

    // Switch panels with directional slide-fade animation
    [elements.tabTimer, elements.tabSounds, elements.tabAdvanced].forEach(panel => {
      if (panel) {
        if (panel.id === targetTabId) {
          panel.classList.remove('hidden');
          panel.classList.remove('slide-from-right', 'slide-from-left');
          // Trigger hardware CSS re-flow for snappy restart
          void panel.offsetWidth;
          panel.classList.add(isMovingRight ? 'slide-from-right' : 'slide-from-left');
        } else {
          panel.classList.add('hidden');
          panel.classList.remove('slide-from-right', 'slide-from-left');
        }
      }
    });

    currentActiveTab = targetTabId;

    tabButtons.forEach(btn => {
      const isSelected = btn.dataset.tab === targetTabId;
      if (isSelected) {
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        btn.setAttribute('tabindex', '0');
        if (setFocus) btn.focus();
      } else {
        btn.classList.remove('active');
        btn.setAttribute('aria-selected', 'false');
        btn.setAttribute('tabindex', '-1');
      }
    });
  }

  tabButtons.forEach((btn, index) => {
    btn.addEventListener('click', () => {
      switchTab(btn.dataset.tab);
    });

    btn.addEventListener('keydown', (e) => {
      let targetIndex = -1;
      if (e.key === 'ArrowRight') {
        targetIndex = (index + 1) % tabButtons.length;
      } else if (e.key === 'ArrowLeft') {
        targetIndex = (index - 1 + tabButtons.length) % tabButtons.length;
      } else if (e.key === 'Home') {
        targetIndex = 0;
      } else if (e.key === 'End') {
        targetIndex = tabButtons.length - 1;
      }

      if (targetIndex !== -1) {
        e.preventDefault();
        switchTab(tabButtons[targetIndex].dataset.tab, true);
      }
    });
  });

  // Initialize tabs roving tabindex
  switchTab('tabTimer');

  // Initial populate
  updateInputsFromState();
  setTier(state.tier);

  return {
    updateInputsFromState,
    readInputsToState,
    setTier,
    switchTab,
  };
}
