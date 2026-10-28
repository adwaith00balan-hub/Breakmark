// =========================================================================
// TIMER TAB COMPONENT (Setup, countdown display, presets, tier selector)
// =========================================================================
import './timer.css';
import { state, formatHeroCountdown } from '../../core/state.js';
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
    
    heroCountdownCard: document.getElementById('heroCountdownCard'),
    heroCountdown: document.getElementById('heroCountdown'),
    heroCountdownLabel: document.getElementById('heroCountdownLabel'),
    tierButtons: document.querySelectorAll('.tier-btn'),
    presetWorkButtons: document.querySelectorAll('.preset-work'),
    inputWorkH: document.getElementById('inputWorkH'),
    inputWorkM: document.getElementById('inputWorkM'),
    workInputContainer: document.getElementById('workInputContainer'),
    workValidationAlert: document.getElementById('workValidationAlert'),
    breakLengthContainer: document.getElementById('breakLengthContainer'),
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
        btn.className = "preset-work preset-work-active px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors text-zinc-100 bg-zinc-750 border border-zinc-600 font-semibold";
      } else {
        btn.className = "preset-work px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors text-zinc-400 hover:text-zinc-200 bg-zinc-800 border border-zinc-700/60";
      }
    });

    elements.presetBreakButtons.forEach(btn => {
      const m = parseInt(btn.dataset.m) || 0;
      const s = parseInt(btn.dataset.s) || 0;
      const sec = (m * 60) + s;
      if (sec === state.breakDurationSec) {
        btn.className = "preset-break preset-break-active px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors text-zinc-100 bg-zinc-750 border border-zinc-600 font-semibold";
      } else {
        btn.className = "preset-break px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors text-zinc-400 hover:text-zinc-200 bg-zinc-800 border border-zinc-700/60";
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
    const h = parseInt(elements.inputWorkH.value) || 0;
    const m = parseInt(elements.inputWorkM.value) || 0;
    const totalWorkSec = (h * 3600) + (m * 60);

    const bm = parseInt(elements.inputBreakM.value) || 0;
    const bs = parseInt(elements.inputBreakS.value) || 0;
    const totalBreakSec = (bm * 60) + bs;

    // Minimum session is 5 minutes (300 seconds)
    if (totalWorkSec < 300) {
      elements.workInputContainer.classList.add('border-amber-700/60', 'bg-amber-950/20');
      elements.workValidationAlert.classList.remove('hidden');
      if (elements.btnStartStop) {
        elements.btnStartStop.disabled = true;
        elements.btnStartStop.classList.add('opacity-50', 'cursor-not-allowed');
      }
      return false;
    } else {
      elements.workInputContainer.classList.remove('border-amber-700/60', 'bg-amber-950/20');
      elements.workValidationAlert.classList.add('hidden');
      if (elements.btnStartStop) {
        elements.btnStartStop.disabled = false;
        elements.btnStartStop.classList.remove('opacity-50', 'cursor-not-allowed');
      }
    }

    state.workDurationSec = totalWorkSec;
    state.breakDurationSec = totalBreakSec > 0 ? totalBreakSec : 300;

    if (state.status === 'stopped') {
      state.currentWorkRemaining = state.workDurationSec;
      if (onStateChange) onStateChange();
    }

    updatePresetChipsUI();
    return true;
  }

  // Set Tier Intervention
  function setTier(newTier) {
    state.tier = parseInt(newTier);
    elements.tierButtons.forEach(btn => {
      const t = parseInt(btn.dataset.tier);
      if (t === state.tier) {
        btn.className = "tier-btn relative group py-1.5 px-2 rounded-md text-xs font-medium transition-all bg-zinc-800 text-zinc-100 shadow-sm text-center";
      } else {
        btn.className = "tier-btn relative group py-1.5 px-2 rounded-md text-xs font-medium transition-all text-zinc-400 hover:text-zinc-200 text-center";
      }
    });

    if (state.tier === 1 || state.tier === 2) {
      elements.breakLengthContainer.classList.add('hidden', 'opacity-0', 'translate-y-1');
      elements.breakLengthContainer.classList.remove('opacity-100', 'translate-y-0');
      
      elements.mainHub.classList.remove('h-[530px]', 'min-h-[530px]', 'h-[669px]', 'min-h-[669px]');
      elements.mainHub.classList.add('h-[440px]', 'min-h-[440px]');
      
      if (elements.endSoundPanel) elements.endSoundPanel.classList.add('opacity-40', 'pointer-events-none');
      if (elements.muteSafeguardAlert) elements.muteSafeguardAlert.classList.add('hidden');
    } else {
      elements.breakLengthContainer.classList.remove('hidden');
      requestAnimationFrame(() => {
        elements.breakLengthContainer.classList.remove('opacity-0', 'translate-y-1');
        elements.breakLengthContainer.classList.add('opacity-100', 'translate-y-0');
      });

      elements.mainHub.classList.remove('h-[440px]', 'min-h-[440px]', 'h-[580px]', 'min-h-[580px]');
      elements.mainHub.classList.add('h-[530px]', 'min-h-[530px]');

      if (elements.endSoundPanel) elements.endSoundPanel.classList.remove('opacity-40', 'pointer-events-none');
    }

    if (onStateChange) onStateChange();
  }

  // Bind Preset Work Buttons
  elements.presetWorkButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.inputWorkH.value = btn.dataset.h;
      elements.inputWorkM.value = btn.dataset.m;
      readInputsToState();
      showToast(`Work duration set to ${btn.textContent.trim()}`, "clock");
    });
  });

  // Bind Preset Break Buttons
  elements.presetBreakButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.inputBreakM.value = btn.dataset.m;
      elements.inputBreakS.value = btn.dataset.s;
      readInputsToState();
      showToast(`Break duration set to ${btn.textContent.trim()}`, "coffee");
    });
  });

  // Inputs change handlers
  [elements.inputWorkH, elements.inputWorkM, elements.inputBreakM, elements.inputBreakS].forEach(input => {
    if (input) input.addEventListener('input', readInputsToState);
  });

  // Tier buttons handler
  elements.tierButtons.forEach(btn => {
    btn.addEventListener('click', () => setTier(btn.dataset.tier));
  });

  // Tab Switcher Handler
  const tabButtons = [
    { btn: elements.tabBtnTimer, panel: elements.tabTimer },
    { btn: elements.tabBtnSounds, panel: elements.tabSounds },
    { btn: elements.tabBtnAdvanced, panel: elements.tabAdvanced }
  ];

  tabButtons.forEach(tab => {
    if (!tab.btn) return;
    tab.btn.addEventListener('click', () => {
      tabButtons.forEach(t => {
        if (!t.btn || !t.panel) return;
        t.panel.classList.add('hidden');
        t.btn.classList.remove('bm-tab-active');
        t.btn.style.color = '#808080';
        const icon = t.btn.querySelector('i');
        if (icon) icon.style.color = '#808080';
      });
      tab.panel.classList.remove('hidden');
      tab.btn.classList.add('bm-tab-active');
      tab.btn.style.color = '#e5e5e5';
      const icon = tab.btn.querySelector('i');
      if (icon) icon.style.color = '#e5e5e5';
      if (window.lucide) window.lucide.createIcons();
    });
  });

  // Initialize display
  updateInputsFromState();
  setTier(3);

  return {
    updateInputsFromState,
    readInputsToState,
    setTier,
    updatePresetChipsUI
  };
}
