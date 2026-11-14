// =========================================================================
// TIMER TAB COMPONENT (Setup, segmented dials, presets, tier selector)
// Penpot Screen 1 Redesign
// =========================================================================
import './timer.css';
import { state, saveSettings } from '../../core/state.js';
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
    endSoundUnavailableNotice: document.getElementById('endSoundUnavailableNotice'),
    muteSafeguardAlert: document.getElementById('muteSafeguardAlert'),
    btnStartStop: document.getElementById('btnStartStop'),
  };

  // Preset Chips UI sync
  function updatePresetChipsUI() {
    elements.presetWorkButtons.forEach(btn => {
      const h = parseInt(btn.dataset.h) || 0;
      const m = parseInt(btn.dataset.m) || 0;
      const sec = (h * 3600) + (m * 60);
      const isMatch = sec === state.workDurationSec;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    elements.presetBreakButtons.forEach(btn => {
      const m = parseInt(btn.dataset.m) || 0;
      const s = parseInt(btn.dataset.s) || 0;
      const sec = (m * 60) + s;
      const isMatch = sec === state.breakDurationSec;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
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
  function clampInt(raw, min, max, fallback = 0) {
    const parsed = parseInt(raw, 10);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(max, Math.max(min, parsed));
  }

  function sanitizeNumericField(input, min, max) {
    if (!input) return 0;
    const raw = String(input.value ?? '').trim();
    if (raw === '') return 0;
    const clamped = clampInt(raw, min, max, 0);
    if (String(clamped) !== raw) {
      input.value = clamped;
    }
    return clamped;
  }

  function isWorkDurationValid() {
    const h = clampInt(elements.inputWorkH?.value, 0, 12, 0);
    const m = clampInt(elements.inputWorkM?.value, 0, 59, 0);
    return (h * 3600) + (m * 60) >= 60;
  }

  function syncStartButtonState(isValid = isWorkDurationValid()) {
    if (elements.workValidationAlert) {
      elements.workValidationAlert.classList.toggle('hidden', isValid);
    }
    if (elements.btnStartStop) {
      const shouldDisable = state.status === 'stopped' && !isValid;
      elements.btnStartStop.disabled = shouldDisable;
      elements.btnStartStop.classList.toggle('opacity-50', shouldDisable);
      elements.btnStartStop.classList.toggle('cursor-not-allowed', shouldDisable);
    }
  }

  function readInputsToState({ normalize = false } = {}) {
    const h = sanitizeNumericField(elements.inputWorkH, 0, 12);
    const m = sanitizeNumericField(elements.inputWorkM, 0, 59);
    const totalWorkSec = (h * 3600) + (m * 60);

    const bm = sanitizeNumericField(elements.inputBreakM, 0, 59);
    const bs = sanitizeNumericField(elements.inputBreakS, 0, 59);
    const totalBreakSec = (bm * 60) + bs;

    if (normalize) {
      if (elements.inputWorkH && String(elements.inputWorkH.value).trim() === '') elements.inputWorkH.value = h;
      if (elements.inputWorkM && String(elements.inputWorkM.value).trim() === '') elements.inputWorkM.value = m;
      if (totalBreakSec <= 0) {
        if (elements.inputBreakM) elements.inputBreakM.value = 0;
        if (elements.inputBreakS) elements.inputBreakS.value = 30;
      } else {
        if (elements.inputBreakM && String(elements.inputBreakM.value).trim() === '') elements.inputBreakM.value = bm;
        if (elements.inputBreakS && String(elements.inputBreakS.value).trim() === '') elements.inputBreakS.value = bs;
      }
    }

    // Minimum session is 1 minute (60 seconds); never disable Stop Session while active
    const isValid = totalWorkSec >= 60;
    syncStartButtonState(isValid);
    if (!isValid) {
      return false;
    }

    state.workDurationSec = totalWorkSec;
    state.breakDurationSec = totalBreakSec > 0 ? totalBreakSec : 30;
    if (state.status === 'stopped') {
      state.currentWorkRemaining = totalWorkSec;
      state.headsUpFired = false;
    }

    updatePresetChipsUI();
    saveSettings();
    if (onStateChange) onStateChange();
    return true;
  }

  // Tier selection logic
  function setTier(tierNumber, { persist = true } = {}) {
    state.tier = tierNumber;
    elements.tierButtons.forEach(btn => {
      const t = parseInt(btn.dataset.tier);
      const isSelected = t === tierNumber;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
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

    // End sound is dimmed and non-interactive when Tier 1 or 2 is active (no completion chime in untimed modes)
    if (elements.endSoundPanel) {
      const isDisabled = tierNumber === 1 || tierNumber === 2;
      elements.endSoundPanel.classList.toggle('opacity-40', isDisabled);
      elements.endSoundPanel.classList.toggle('pointer-events-none', isDisabled);
      elements.endSoundPanel.inert = isDisabled;
      elements.endSoundPanel
        .querySelectorAll('button, input')
        .forEach((ctrl) => {
          ctrl.disabled = isDisabled;
        });
      if (isDisabled) {
        const openSelect = elements.endSoundPanel.querySelector('.bm-custom-select.is-open');
        if (openSelect) {
          openSelect.classList.remove('is-open');
          openSelect.querySelector('.bm-select-trigger')?.setAttribute('aria-expanded', 'false');
        }
      }
    }

    if (elements.endSoundUnavailableNotice) {
      const isUntimedTier = tierNumber === 1 || tierNumber === 2;
      elements.endSoundUnavailableNotice.classList.toggle('hidden', !isUntimedTier);
    }

    if (persist) saveSettings();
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

  // Live input changes & blur normalization
  [elements.inputWorkH, elements.inputWorkM, elements.inputBreakM, elements.inputBreakS].forEach(input => {
    if (input) {
      input.addEventListener('input', () => {
        readInputsToState({ normalize: false });
      });
      input.addEventListener('blur', () => {
        readInputsToState({ normalize: true });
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
  setTier(state.tier, { persist: false });
  syncStartButtonState();

  return {
    updateInputsFromState,
    readInputsToState,
    setTier,
    switchTab,
    syncStartButtonState,
    isWorkDurationValid,
  };
}
