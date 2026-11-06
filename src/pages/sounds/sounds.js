// =========================================================================
// SOUNDS & REST PROMPTS TAB COMPONENT
// =========================================================================
import './sounds.css';
import { state } from '../../core/state.js';
import { playTone } from '../../core/audio.js';
import { showToast } from '../../core/toast.js';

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
    promptGlider: document.getElementById('promptGlider'),
    customPromptsContainer: document.getElementById('customPromptsContainer'),
    phraseInputCapsule: document.getElementById('phraseInputCapsule'),
    inputNewPhrase: document.getElementById('inputNewPhrase'),
    btnAddPhrase: document.getElementById('btnAddPhrase'),
    phraseCharCounter: document.getElementById('phraseCharCounter'),
    customPhraseCount: document.getElementById('customPhraseCount'),
    customPhrasesList: document.getElementById('customPhrasesList'),
    togglePreBreak: document.getElementById('togglePreBreak'),
    modalEditPhrase: document.getElementById('modalEditPhrase'),
    btnDismissEditPhrase: document.getElementById('btnDismissEditPhrase'),
    inputEditPhrase: document.getElementById('inputEditPhrase'),
    editPhraseCharCounter: document.getElementById('editPhraseCharCounter'),
    btnCancelEditPhrase: document.getElementById('btnCancelEditPhrase'),
    btnSaveEditPhrase: document.getElementById('btnSaveEditPhrase'),
  };

  function updateSliderTrack(slider) {
    if (!slider) return;
    const val = slider.value;
    slider.style.background = `linear-gradient(to right, #ffaa31 0%, #ffaa31 ${val}%, #242424 ${val}%, #242424 100%)`;
  }

  // Initialize slider track fills
  if (elements.sliderStartVol) updateSliderTrack(elements.sliderStartVol);
  if (elements.sliderEndVol) updateSliderTrack(elements.sliderEndVol);

  function checkMuteSafeguard() {
    if (state.endVolume === 0) {
      if (elements.muteSafeguardAlert) elements.muteSafeguardAlert.classList.remove('hidden');
    } else {
      if (elements.muteSafeguardAlert) elements.muteSafeguardAlert.classList.add('hidden');
    }
  }

  // Bind Custom Design System Dropdowns
  function setupCustomSelect(containerId, selectEl, onSelect) {
    const container = document.getElementById(containerId);
    if (!container || !selectEl) return;

    const trigger = container.querySelector('.bm-select-trigger');
    const label = container.querySelector('.bm-select-label');
    const options = container.querySelectorAll('.bm-select-option');

    function toggleMenu(isOpen) {
      const willOpen = isOpen !== undefined ? isOpen : !container.classList.contains('is-open');
      if (willOpen) {
        // Close any other open custom dropdowns
        document.querySelectorAll('.bm-custom-select.is-open').forEach(other => {
          if (other !== container) {
            other.classList.remove('is-open');
            other.querySelector('.bm-select-trigger')?.setAttribute('aria-expanded', 'false');
          }
        });
        container.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      } else {
        container.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
      }
    }

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMenu();
    });

    options.forEach(opt => {
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        const val = opt.getAttribute('data-value');
        const text = opt.querySelector('span')?.textContent || '';

        // Update active class
        options.forEach(o => {
          o.classList.remove('is-selected');
          o.setAttribute('aria-selected', 'false');
        });
        opt.classList.add('is-selected');
        opt.setAttribute('aria-selected', 'true');

        // Update trigger label
        if (label) label.textContent = text;

        // Sync hidden select element and fire change event
        selectEl.value = val;
        selectEl.dispatchEvent(new Event('change'));

        if (onSelect) onSelect(val);
        toggleMenu(false);
      });
    });

    // Close on click outside
    document.addEventListener('click', (e) => {
      if (!container.contains(e.target)) {
        toggleMenu(false);
      }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && container.classList.contains('is-open')) {
        toggleMenu(false);
        trigger.focus();
      }
    });
  }

  setupCustomSelect('customSelectStartSound', elements.selectStartSound, (val) => {
    state.startSound = val;
  });

  setupCustomSelect('customSelectEndSound', elements.selectEndSound, (val) => {
    state.endSound = val;
  });

  if (elements.selectStartSound) {
    elements.selectStartSound.addEventListener('change', (e) => {
      state.startSound = e.target.value;
    });
  }

  if (elements.sliderStartVol) {
    elements.sliderStartVol.addEventListener('input', (e) => {
      state.startVolume = parseInt(e.target.value) / 100;
      elements.startVolReadout.textContent = `${e.target.value}%`;
      updateSliderTrack(e.target);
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
      updateSliderTrack(e.target);
      checkMuteSafeguard();
    });
  }

  if (elements.btnTestEndSound) {
    elements.btnTestEndSound.addEventListener('click', () => {
      playTone(state.endSound, state.endVolume);
    });
  }

  // Custom Phrases Management
  function renderCustomPhrases() {
    if (!elements.customPhrasesList) return;
    elements.customPhrasesList.innerHTML = '';

    const phrases = Array.isArray(state.customPrompts) ? state.customPrompts : [];
    
    // Update phrase count indicator
    if (elements.customPhraseCount) {
      elements.customPhraseCount.textContent = `${phrases.length}/8 phrases`;
    }

    // Disable input if max reached
    if (elements.inputNewPhrase && elements.btnAddPhrase) {
      if (phrases.length >= 8) {
        elements.inputNewPhrase.disabled = true;
        elements.inputNewPhrase.placeholder = "Maximum 8 phrases reached";
        elements.btnAddPhrase.disabled = true;
        elements.btnAddPhrase.classList.add('opacity-40', 'cursor-not-allowed');
        if (elements.phraseInputCapsule) {
          elements.phraseInputCapsule.classList.remove('is-expanded');
        }
      } else {
        elements.inputNewPhrase.disabled = false;
        elements.inputNewPhrase.placeholder = "Add custom reminder...";
        elements.btnAddPhrase.disabled = false;
        elements.btnAddPhrase.classList.remove('opacity-40', 'cursor-not-allowed');
      }
    }

    if (phrases.length === 0) {
      const emptyNote = document.createElement('span');
      emptyNote.className = "bm-phrases-empty-note";
      emptyNote.textContent = "No custom phrases. Default ergonomic tips will be used.";
      elements.customPhrasesList.appendChild(emptyNote);
      return;
    }

    phrases.forEach((phrase, idx) => {
      const pill = document.createElement('div');
      pill.className = "bm-phrase-chip";
      pill.title = "Click to edit reminder";

      const text = document.createElement('span');
      text.textContent = phrase;
      text.className = "bm-phrase-chip-text";

      const removeBtn = document.createElement('button');
      removeBtn.type = "button";
      removeBtn.title = "Delete phrase";
      removeBtn.className = "bm-phrase-chip-del";
      removeBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;

      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.customPrompts.splice(idx, 1);
        renderCustomPhrases();
      });

      pill.addEventListener('click', () => {
        openEditModal(idx);
      });

      pill.appendChild(text);
      pill.appendChild(removeBtn);
      elements.customPhrasesList.appendChild(pill);
    });
  }

  // =========================================================================
  // EDIT CUSTOM REMINDER MODAL LOGIC
  // =========================================================================
  let editingPhraseIndex = null;
  let originalPhraseText = '';

  function openEditModal(idx) {
    const phrases = Array.isArray(state.customPrompts) ? state.customPrompts : [];
    if (idx < 0 || idx >= phrases.length) return;

    editingPhraseIndex = idx;
    originalPhraseText = phrases[idx];

    if (elements.inputEditPhrase) {
      elements.inputEditPhrase.value = originalPhraseText;
      updateEditCounter(originalPhraseText.length);
    }

    setSaveButtonState(false);

    if (elements.modalEditPhrase) {
      elements.modalEditPhrase.classList.remove('hidden');
    }

    if (window.lucide) window.lucide.createIcons();

    setTimeout(() => {
      if (elements.inputEditPhrase) {
        elements.inputEditPhrase.focus();
        elements.inputEditPhrase.select();
      }
    }, 60);
  }

  function closeEditModal() {
    if (elements.modalEditPhrase) {
      elements.modalEditPhrase.classList.add('hidden');
    }
    editingPhraseIndex = null;
    originalPhraseText = '';
  }

  function updateEditCounter(len) {
    if (!elements.editPhraseCharCounter) return;
    elements.editPhraseCharCounter.textContent = `${len}/60`;
    if (len >= 54) {
      elements.editPhraseCharCounter.className = "bm-phrase-counter is-warning";
    } else {
      elements.editPhraseCharCounter.className = "bm-phrase-counter";
    }
  }

  function setSaveButtonState(isEnabled) {
    if (!elements.btnSaveEditPhrase) return;
    elements.btnSaveEditPhrase.disabled = !isEnabled;
    if (isEnabled) {
      elements.btnSaveEditPhrase.classList.remove('disabled');
    } else {
      elements.btnSaveEditPhrase.classList.add('disabled');
    }
  }

  function handleSaveEdit() {
    if (editingPhraseIndex === null || !elements.inputEditPhrase) return;
    const newText = elements.inputEditPhrase.value.trim();
    if (!newText || newText === originalPhraseText) return;

    state.customPrompts[editingPhraseIndex] = newText;
    renderCustomPhrases();
    closeEditModal();
    showToast("Custom reminder updated", "check-circle", "amber");
  }

  if (elements.inputEditPhrase) {
    elements.inputEditPhrase.addEventListener('input', (e) => {
      // Clean any accidental pasted newlines to preserve clean single-paragraph flow
      if (e.target.value.includes('\n') || e.target.value.includes('\r')) {
        e.target.value = e.target.value.replace(/[\r\n]+/g, ' ');
      }
      const val = e.target.value;
      const trimmed = val.trim();
      updateEditCounter(val.length);
      const isValidAndChanged = trimmed.length > 0 && trimmed !== originalPhraseText;
      setSaveButtonState(isValidAndChanged);
    });

    elements.inputEditPhrase.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const trimmed = elements.inputEditPhrase.value.trim();
        if (trimmed.length > 0 && trimmed !== originalPhraseText) {
          handleSaveEdit();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeEditModal();
      }
    });
  }

  if (elements.btnSaveEditPhrase) {
    elements.btnSaveEditPhrase.addEventListener('click', handleSaveEdit);
  }

  if (elements.btnCancelEditPhrase) {
    elements.btnCancelEditPhrase.addEventListener('click', closeEditModal);
  }

  if (elements.btnDismissEditPhrase) {
    elements.btnDismissEditPhrase.addEventListener('click', closeEditModal);
  }

  if (elements.modalEditPhrase) {
    elements.modalEditPhrase.addEventListener('click', (e) => {
      if (e.target === elements.modalEditPhrase) {
        closeEditModal();
      }
    });
  }

  function handleAddPhrase() {
    if (!elements.inputNewPhrase) return;
    const text = elements.inputNewPhrase.value.trim();
    if (!text) return;

    if (!Array.isArray(state.customPrompts)) {
      state.customPrompts = [];
    }

    if (state.customPrompts.length >= 8) return;

    state.customPrompts.push(text);
    elements.inputNewPhrase.value = '';
    if (elements.phraseInputCapsule) {
      elements.phraseInputCapsule.classList.remove('is-expanded');
    }
    if (elements.btnAddPhrase) {
      elements.btnAddPhrase.classList.remove('has-input');
    }
    if (elements.phraseCharCounter) {
      elements.phraseCharCounter.textContent = '0/60';
      elements.phraseCharCounter.className = "bm-phrase-counter";
    }

    renderCustomPhrases();
    elements.inputNewPhrase.focus();
  }

  if (elements.btnAddPhrase) {
    elements.btnAddPhrase.addEventListener('click', handleAddPhrase);
  }

  if (elements.inputNewPhrase) {
    elements.inputNewPhrase.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleAddPhrase();
      }
    });

    elements.inputNewPhrase.addEventListener('input', (e) => {
      // Clean any accidental pasted newlines to keep phrase single-paragraph
      if (e.target.value.includes('\n') || e.target.value.includes('\r')) {
        e.target.value = e.target.value.replace(/[\r\n]+/g, ' ');
      }

      const val = e.target.value;
      const len = val.length;

      // Gemini-style hybrid auto-expansion: expand to 2 lines when reaching ~38 chars, collapse < 34
      if (elements.phraseInputCapsule) {
        if (len >= 38) {
          elements.phraseInputCapsule.classList.add('is-expanded');
        } else if (len < 34) {
          elements.phraseInputCapsule.classList.remove('is-expanded');
        }
      }

      // Toggle Gemini-style reactive CTA state
      if (elements.btnAddPhrase) {
        if (val.trim().length > 0) {
          elements.btnAddPhrase.classList.add('has-input');
        } else {
          elements.btnAddPhrase.classList.remove('has-input');
        }
      }

      if (elements.phraseCharCounter) {
        elements.phraseCharCounter.textContent = `${len}/60`;
        if (len >= 54) {
          elements.phraseCharCounter.className = "bm-phrase-counter is-warning";
        } else {
          elements.phraseCharCounter.className = "bm-phrase-counter";
        }
      }
    });
  }

  // Initial render of custom phrases
  renderCustomPhrases();

  function setPromptSource(source) {
    state.promptSource = source;
    elements.promptSourceButtons.forEach(btn => {
      if (btn.dataset.source === source) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Hardware-accelerated fluid glide to active prompt option
    if (elements.promptGlider) {
      if (source === 'custom') {
        elements.promptGlider.style.transform = 'translateX(calc(100% + 4px))';
      } else {
        elements.promptGlider.style.transform = 'translateX(0)';
      }
    }

    if (source === 'custom') {
      if (elements.customPromptsContainer) elements.customPromptsContainer.classList.remove('hidden');
      renderCustomPhrases();
    } else {
      if (elements.customPromptsContainer) elements.customPromptsContainer.classList.add('hidden');
    }
  }

  elements.promptSourceButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      setPromptSource(btn.dataset.source);
    });
  });

  if (elements.togglePreBreak) {
    elements.togglePreBreak.addEventListener('change', (e) => {
      state.preBreakHeadsUp = e.target.checked;
    });
  }

  return { checkMuteSafeguard };
}
