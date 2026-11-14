// =========================================================================
// SOUNDS & REST PROMPTS TAB COMPONENT
// =========================================================================
import './sounds.css';
import { state, saveSettings } from '../../core/state.js';
import { playTone } from '../../core/audio.js';
import { showToast } from '../../core/toast.js';

export function initSoundsTab({ onStateChange } = {}) {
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
    endSoundUnavailableNotice: document.getElementById('endSoundUnavailableNotice'),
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

  function syncCustomSelectValue(containerId, selectEl, value) {
    const container = document.getElementById(containerId);
    if (!container || !selectEl) return;
    const label = container.querySelector('.bm-select-label');
    const options = container.querySelectorAll('.bm-select-option');
    let matchedText = null;

    options.forEach((opt) => {
      const isMatch = opt.getAttribute('data-value') === value;
      opt.classList.toggle('is-selected', isMatch);
      opt.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      if (isMatch) {
        matchedText = opt.querySelector('span')?.textContent || value;
      }
    });

    if (matchedText && label) label.textContent = matchedText;
    selectEl.value = value;
  }

  // Hydrate initial slider & toggle values from persisted state
  const initialStartPct = Math.round((state.startVolume ?? 0.7) * 100);
  if (elements.sliderStartVol) {
    elements.sliderStartVol.value = initialStartPct;
    updateSliderTrack(elements.sliderStartVol);
  }
  if (elements.startVolReadout) elements.startVolReadout.textContent = `${initialStartPct}%`;

  const initialEndPct = Math.round((state.endVolume ?? 0.7) * 100);
  if (elements.sliderEndVol) {
    elements.sliderEndVol.value = initialEndPct;
    updateSliderTrack(elements.sliderEndVol);
  }
  if (elements.endVolReadout) elements.endVolReadout.textContent = `${initialEndPct}%`;
  if (elements.togglePreBreak) elements.togglePreBreak.checked = !!state.preBreakHeadsUp;
  checkMuteSafeguard();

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
    const menu = container.querySelector('.bm-select-menu');
    const label = container.querySelector('.bm-select-label');
    const options = Array.from(container.querySelectorAll('.bm-select-option'));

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

    function selectOption(opt, { focusTrigger = false } = {}) {
      if (!opt) return;
      const val = opt.getAttribute('data-value');
      const text = opt.querySelector('span')?.textContent || '';

      options.forEach(o => {
        o.classList.remove('is-selected');
        o.setAttribute('aria-selected', 'false');
      });
      opt.classList.add('is-selected');
      opt.setAttribute('aria-selected', 'true');

      if (label) label.textContent = text;

      selectEl.value = val;
      selectEl.dispatchEvent(new Event('change'));

      if (onSelect) onSelect(val);
      toggleMenu(false);
      if (focusTrigger) trigger.focus();
    }

    trigger.addEventListener('click', (e) => {
      if (trigger.disabled) return;
      e.stopPropagation();
      toggleMenu();
    });

    trigger.addEventListener('keydown', (e) => {
      if (trigger.disabled) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        toggleMenu(true);
        const selectedIdx = options.findIndex(o => o.classList.contains('is-selected'));
        const fallbackIdx = e.key === 'ArrowUp' ? options.length - 1 : 0;
        (options[selectedIdx >= 0 ? selectedIdx : fallbackIdx])?.focus();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const isOpen = container.classList.contains('is-open');
        if (!isOpen) {
          toggleMenu(true);
          const selectedIdx = options.findIndex(o => o.classList.contains('is-selected'));
          (options[selectedIdx >= 0 ? selectedIdx : 0])?.focus();
        } else {
          toggleMenu(false);
        }
      }
    });

    options.forEach(opt => {
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        selectOption(opt);
      });
    });

    if (menu) {
      menu.addEventListener('keydown', (e) => {
        if (options.length === 0) return;
        const currentIdx = options.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          options[(currentIdx + 1 + options.length) % options.length]?.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          options[(currentIdx - 1 + options.length) % options.length]?.focus();
        } else if (e.key === 'Home') {
          e.preventDefault();
          options[0]?.focus();
        } else if (e.key === 'End') {
          e.preventDefault();
          options[options.length - 1]?.focus();
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          if (currentIdx >= 0) {
            selectOption(options[currentIdx], { focusTrigger: true });
          }
        } else if (e.key === 'Tab') {
          toggleMenu(false);
        }
      });
    }

    // Close on click outside
    document.addEventListener('click', (e) => {
      if (!container.contains(e.target)) {
        toggleMenu(false);
      }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && container.classList.contains('is-open')) {
        e.preventDefault();
        toggleMenu(false);
        trigger.focus();
      }
    });
  }

  setupCustomSelect('customSelectStartSound', elements.selectStartSound, (val) => {
    state.startSound = val;
    saveSettings();
  });

  setupCustomSelect('customSelectEndSound', elements.selectEndSound, (val) => {
    state.endSound = val;
    saveSettings();
  });

  syncCustomSelectValue('customSelectStartSound', elements.selectStartSound, state.startSound);
  syncCustomSelectValue('customSelectEndSound', elements.selectEndSound, state.endSound);

  if (elements.selectStartSound) {
    elements.selectStartSound.addEventListener('change', (e) => {
      state.startSound = e.target.value;
      saveSettings();
    });
  }

  if (elements.sliderStartVol) {
    elements.sliderStartVol.addEventListener('input', (e) => {
      state.startVolume = parseInt(e.target.value, 10) / 100;
      elements.startVolReadout.textContent = `${e.target.value}%`;
      updateSliderTrack(e.target);
      saveSettings();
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
      saveSettings();
    });
  }

  if (elements.sliderEndVol) {
    elements.sliderEndVol.addEventListener('input', (e) => {
      state.endVolume = parseInt(e.target.value, 10) / 100;
      elements.endVolReadout.textContent = `${e.target.value}%`;
      updateSliderTrack(e.target);
      checkMuteSafeguard();
      saveSettings();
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
        elements.inputNewPhrase.placeholder = "e.g. Drink water, stretch wrists, roll shoulders...";
        elements.btnAddPhrase.disabled = false;
        elements.btnAddPhrase.classList.remove('opacity-40', 'cursor-not-allowed');
      }
    }

    if (phrases.length === 0) {
      const emptyNote = document.createElement('span');
      emptyNote.className = "bm-phrases-empty-note";
      emptyNote.textContent = "No custom phrases yet. Add your first reminder above.";
      elements.customPhrasesList.appendChild(emptyNote);
      return;
    }

    phrases.forEach((phrase, idx) => {
      const pill = document.createElement('div');
      pill.className = "bm-phrase-chip";
      pill.title = "Click to edit reminder";
      pill.tabIndex = 0;
      pill.setAttribute('role', 'button');
      pill.setAttribute('aria-label', `Edit custom reminder: ${phrase}`);

      const text = document.createElement('span');
      text.textContent = phrase;
      text.className = "bm-phrase-chip-text";

      const removeBtn = document.createElement('button');
      removeBtn.type = "button";
      removeBtn.title = "Delete phrase";
      removeBtn.setAttribute('aria-label', `Delete reminder: ${phrase}`);
      removeBtn.className = "bm-phrase-chip-del";
      removeBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;

      removeBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.stopPropagation();
        }
      });

      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const focusWasInList = elements.customPhrasesList.contains(document.activeElement);
        state.customPrompts.splice(idx, 1);
        saveSettings();
        renderCustomPhrases();
        if (focusWasInList) {
          const remainingChips = elements.customPhrasesList.querySelectorAll('.bm-phrase-chip');
          if (remainingChips.length > 0) {
            remainingChips[Math.min(idx, remainingChips.length - 1)]?.focus();
          } else {
            elements.inputNewPhrase?.focus();
          }
        }
      });

      pill.addEventListener('click', () => {
        openEditModal(idx);
      });

      pill.addEventListener('keydown', (e) => {
        if (e.target === removeBtn || removeBtn.contains(e.target)) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openEditModal(idx);
        }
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
  let lastEditModalTrigger = null;
  let editFocusTimeoutId = null;

  function openEditModal(idx) {
    const phrases = Array.isArray(state.customPrompts) ? state.customPrompts : [];
    if (idx < 0 || idx >= phrases.length) return;

    lastEditModalTrigger = document.activeElement;
    editingPhraseIndex = idx;
    originalPhraseText = phrases[idx];

    if (elements.inputEditPhrase) {
      elements.inputEditPhrase.value = originalPhraseText;
      updateEditCounter(originalPhraseText.length);
    }

    setSaveButtonState(false);

    if (elements.modalEditPhrase) {
      elements.modalEditPhrase.classList.remove('hidden', 'modal-exit');
      elements.modalEditPhrase.classList.add('modal-enter');
    }

    if (window.lucide) window.lucide.createIcons();

    if (editFocusTimeoutId) {
      clearTimeout(editFocusTimeoutId);
      editFocusTimeoutId = null;
    }
    editFocusTimeoutId = setTimeout(() => {
      editFocusTimeoutId = null;
      if (elements.inputEditPhrase) {
        elements.inputEditPhrase.focus();
        elements.inputEditPhrase.select();
      }
    }, 60);
  }

  let isClosingEditModal = false;

  function closeEditModal({ restoreIndex = null } = {}) {
    if (!elements.modalEditPhrase || isClosingEditModal) return;
    if (editFocusTimeoutId) {
      clearTimeout(editFocusTimeoutId);
      editFocusTimeoutId = null;
    }
    isClosingEditModal = true;
    elements.modalEditPhrase.classList.remove('modal-enter');
    elements.modalEditPhrase.classList.add('modal-exit');

    const finalizeClose = () => {
      elements.modalEditPhrase.removeEventListener('animationend', finalizeClose);
      elements.modalEditPhrase.classList.remove('modal-exit');
      elements.modalEditPhrase.classList.add('hidden');
      isClosingEditModal = false;
      editingPhraseIndex = null;
      originalPhraseText = '';

      let restoreTarget = null;
      if (restoreIndex !== null && elements.customPhrasesList) {
        const chips = elements.customPhrasesList.querySelectorAll('.bm-phrase-chip');
        restoreTarget = chips[restoreIndex] || elements.inputNewPhrase;
      } else if (lastEditModalTrigger && document.contains(lastEditModalTrigger)) {
        restoreTarget = lastEditModalTrigger;
      } else {
        restoreTarget = elements.inputNewPhrase;
      }
      lastEditModalTrigger = null;
      if (restoreTarget && typeof restoreTarget.focus === 'function') {
        try {
          restoreTarget.focus();
        } catch (_) {}
      }
    };

    elements.modalEditPhrase.addEventListener('animationend', finalizeClose, { once: true });
    setTimeout(finalizeClose, 180);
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
    const savedIndex = editingPhraseIndex;
    const newText = elements.inputEditPhrase.value.trim();
    if (!newText || newText === originalPhraseText) return;

    state.customPrompts[savedIndex] = newText;
    saveSettings();
    renderCustomPhrases();
    closeEditModal({ restoreIndex: savedIndex });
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
    elements.btnCancelEditPhrase.addEventListener('click', () => closeEditModal());
  }

  if (elements.btnDismissEditPhrase) {
    elements.btnDismissEditPhrase.addEventListener('click', () => closeEditModal());
  }

  if (elements.modalEditPhrase) {
    elements.modalEditPhrase.addEventListener('click', (e) => {
      if (e.target === elements.modalEditPhrase) {
        closeEditModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (state.status === 'break') return;
    if (!elements.modalEditPhrase || elements.modalEditPhrase.classList.contains('hidden')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeEditModal();
      return;
    }
    if (e.key === 'Tab') {
      const focusables = Array.from(
        elements.modalEditPhrase.querySelectorAll(
          'button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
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
          !elements.modalEditPhrase.contains(document.activeElement)
        ) {
          e.preventDefault();
          last.focus();
        }
      } else if (
        document.activeElement === last ||
        !elements.modalEditPhrase.contains(document.activeElement)
      ) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  function handleAddPhrase() {
    if (!elements.inputNewPhrase) return;
    const text = elements.inputNewPhrase.value.trim();
    if (!text) return;

    if (!Array.isArray(state.customPrompts)) {
      state.customPrompts = [];
    }

    if (state.customPrompts.length >= 8) return;

    state.customPrompts.push(text);
    saveSettings();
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

  function setPromptSource(source, { persist = true } = {}) {
    state.promptSource = source;
    elements.promptSourceButtons.forEach(btn => {
      const isSelected = btn.dataset.source === source;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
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

    if (persist) saveSettings();
  }

  // Hydrate initial prompt source subpanel & glider from persisted state
  setPromptSource(state.promptSource, { persist: false });

  elements.promptSourceButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      setPromptSource(btn.dataset.source);
    });
  });

  if (elements.togglePreBreak) {
    elements.togglePreBreak.addEventListener('change', (e) => {
      state.preBreakHeadsUp = e.target.checked;
      saveSettings();
      if (typeof onStateChange === 'function') onStateChange();
      showToast(
        state.preBreakHeadsUp
          ? "Pre-break heads-up enabled (1m reminder active)"
          : "Pre-break heads-up disabled",
        "timer",
        "amber",
        { osNotify: true }
      );
    });
  }

  return { checkMuteSafeguard };
}
