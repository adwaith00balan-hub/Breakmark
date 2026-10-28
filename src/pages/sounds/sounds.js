// =========================================================================
// SOUNDS & REST PROMPTS TAB COMPONENT
// =========================================================================
import './sounds.css';
import { state } from '../../core/state.js';
import { playTone } from '../../core/audio.js';

export function initSoundsTab() {
  const elements = {
    selectStartSound: document.getElementById('selectStartSound'),
    sliderStartVol: document.getElementById('sliderStartVol'),
    startVolReadout: document.getElementById('startVolReadout'),
    btnTestStartSound: document.getElementById('btnTestStartSound'),
    endSoundPanel: document.getElementById('endSoundPanel'),
    selectEndSound: document.getElementById('selectEndSound'),
    sliderEndVol: document.getElementById('sliderEndVol'),
    endVolReadout: document.getElementById('endVolReadout'),
    btnTestEndSound: document.getElementById('btnTestEndSound'),
    muteSafeguardAlert: document.getElementById('muteSafeguardAlert'),
    promptSourceButtons: document.querySelectorAll('.prompt-source-btn'),
    customPromptsContainer: document.getElementById('customPromptsContainer'),
    customPromptsInput: document.getElementById('customPromptsInput'),
    togglePreBreak: document.getElementById('togglePreBreak'),
  };

  function checkMuteSafeguard() {
    if ((state.tier === 3 || state.tier === 4) && state.endVolume === 0) {
      if (elements.muteSafeguardAlert) elements.muteSafeguardAlert.classList.remove('hidden');
    } else {
      if (elements.muteSafeguardAlert) elements.muteSafeguardAlert.classList.add('hidden');
    }
  }

  if (elements.selectStartSound) {
    elements.selectStartSound.addEventListener('change', (e) => {
      state.startSound = e.target.value;
    });
  }

  if (elements.sliderStartVol) {
    elements.sliderStartVol.addEventListener('input', (e) => {
      state.startVolume = parseInt(e.target.value) / 100;
      elements.startVolReadout.textContent = `${e.target.value}%`;
    });
  }

  if (elements.btnTestStartSound) {
    elements.btnTestStartSound.addEventListener('click', () => {
      playTone(state.startSound, state.startVolume);
    });
  }

  if (elements.selectEndSound) {
    elements.selectEndSound.addEventListener('change', (e) => {
      state.endSound = e.target.value;
    });
  }

  if (elements.sliderEndVol) {
    elements.sliderEndVol.addEventListener('input', (e) => {
      state.endVolume = parseInt(e.target.value) / 100;
      elements.endVolReadout.textContent = `${e.target.value}%`;
      checkMuteSafeguard();
    });
  }

  if (elements.btnTestEndSound) {
    elements.btnTestEndSound.addEventListener('click', () => {
      playTone(state.endSound, state.endVolume);
    });
  }

  function setPromptSource(source) {
    state.promptSource = source;
    elements.promptSourceButtons.forEach(btn => {
      if (btn.dataset.source === source) {
        btn.className = "prompt-source-btn flex-1 py-1.5 px-3 rounded-md text-xs font-medium transition-colors bg-zinc-800 text-zinc-100 shadow-sm border border-zinc-700/50 text-center";
      } else {
        btn.className = "prompt-source-btn flex-1 py-1.5 px-3 rounded-md text-xs font-medium transition-colors text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50 text-center";
      }
    });

    if (source === 'custom') {
      if (elements.customPromptsContainer) elements.customPromptsContainer.classList.remove('hidden');
    } else {
      if (elements.customPromptsContainer) elements.customPromptsContainer.classList.add('hidden');
    }
  }

  elements.promptSourceButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      setPromptSource(btn.dataset.source);
    });
  });

  if (elements.customPromptsInput) {
    elements.customPromptsInput.addEventListener('input', (e) => {
      state.customPrompts = e.target.value;
    });
  }

  if (elements.togglePreBreak) {
    elements.togglePreBreak.addEventListener('change', (e) => {
      state.preBreakHeadsUp = e.target.checked;
    });
  }

  return { checkMuteSafeguard };
}
