// =========================================================================
// INTERVENTIONS CONTROLLER (Tier 1 Ambient, Tier 2 Popup, Tier 3 Timed, Tier 4 Strict)
// =========================================================================
import './interventions.css';
import { state, getActivePrompt, formatTimeDigital } from '../../core/state.js';
import { playTone } from '../../core/audio.js';
import { showToast } from '../../core/toast.js';

export function initInterventions({ onBreakComplete, updateStatusDisplay }) {
  const elements = {
    ambientEdgeOverlay: document.getElementById('ambientEdgeOverlay'),
    tier2PopupModal: document.getElementById('tier2PopupModal'),
    tier2TipTitle: document.getElementById('tier2TipTitle'),
    btnTier2GotIt: document.getElementById('btnTier2GotIt'),
    tier3TimedModal: document.getElementById('tier3TimedModal'),
    tier3TimeLeft: document.getElementById('tier3TimeLeft'),
    tier3ProgressBar: document.getElementById('tier3ProgressBar'),
    tier3TipText: document.getElementById('tier3TipText'),
    tier3CheatingNotice: document.getElementById('tier3CheatingNotice'),
    btnTier3Skip: document.getElementById('btnTier3Skip'),
    tier4StrictOverlay: document.getElementById('tier4StrictOverlay'),
    tier4Prompt: document.getElementById('tier4Prompt'),
    tier4TimeLeft: document.getElementById('tier4TimeLeft'),
    tier4EscRing: document.getElementById('tier4EscRing'),
  };

  let cheatingThrottle = false;

  function triggerBreakSession(tier) {
    state.status = 'break';
    state.activeBreakTier = tier;
    if (updateStatusDisplay) updateStatusDisplay();

    // 1. Play Start Alert chime
    playTone(state.startSound, state.startVolume);

    const currentPrompt = getActivePrompt();

    if (tier === 1) {
      // TIER 1: AMBIENT NUDGE
      elements.ambientEdgeOverlay.classList.remove('opacity-0');
      elements.ambientEdgeOverlay.classList.add('opacity-100', 'ambient-screen-pulse');

      setTimeout(() => {
        elements.ambientEdgeOverlay.classList.remove('opacity-100', 'ambient-screen-pulse');
        elements.ambientEdgeOverlay.classList.add('opacity-0');
        
        state.currentWorkRemaining = state.workDurationSec;
        if (onBreakComplete) onBreakComplete();
        showToast("Session refreshed. Ambient flow unbroken.", "sparkles");
      }, 1100);

    } else if (tier === 2) {
      // TIER 2: POPUP MODAL (300ms Anti-Twitch Guard)
      elements.tier2TipTitle.textContent = currentPrompt;
      elements.tier2PopupModal.classList.remove('hidden');
      elements.tier2PopupModal.classList.add('flex');
      if (window.lucide) window.lucide.createIcons();

      elements.btnTier2GotIt.disabled = true;
      elements.btnTier2GotIt.classList.add('opacity-50', 'cursor-not-allowed');

      setTimeout(() => {
        elements.btnTier2GotIt.disabled = false;
        elements.btnTier2GotIt.classList.remove('opacity-50', 'cursor-not-allowed');
      }, 300);

    } else if (tier === 3) {
      // TIER 3: TIMED BREAK CARD
      state.currentBreakRemaining = state.breakDurationSec;
      const totalDuration = state.breakDurationSec;

      elements.tier3TipText.textContent = currentPrompt;
      elements.tier3TimeLeft.textContent = formatTimeDigital(state.currentBreakRemaining);
      elements.tier3ProgressBar.style.width = '0%';
      elements.tier3CheatingNotice.classList.add('opacity-0');
      elements.tier3ProgressBar.classList.remove('progress-cheating-pulse');

      elements.tier3TimedModal.classList.remove('hidden');
      elements.tier3TimedModal.classList.add('flex');
      if (window.lucide) window.lucide.createIcons();

      if (state.breakTimerId) clearInterval(state.breakTimerId);
      state.breakTimerId = setInterval(() => {
        if (state.currentBreakRemaining > 0) {
          state.currentBreakRemaining--;
          elements.tier3TimeLeft.textContent = formatTimeDigital(state.currentBreakRemaining);

          const elapsed = totalDuration - state.currentBreakRemaining;
          const pct = Math.min(100, (elapsed / totalDuration) * 100);
          elements.tier3ProgressBar.style.width = `${pct}%`;

          if (state.currentBreakRemaining === 0) {
            clearInterval(state.breakTimerId);
            playTone(state.endSound, state.endVolume);
            showToast("Break complete! Ready to refocus.", "check-circle", "default");

            setTimeout(() => {
              elements.tier3TimedModal.classList.add('hidden');
              elements.tier3TimedModal.classList.remove('flex');
              state.currentWorkRemaining = state.workDurationSec;
              if (onBreakComplete) onBreakComplete();
            }, 600);
          }
        }
      }, 1000 / state.speedMultiplier);

    } else if (tier === 4) {
      // TIER 4: STRICT LOCKOUT OVERLAY
      state.currentBreakRemaining = state.breakDurationSec;
      elements.tier4Prompt.textContent = currentPrompt;
      elements.tier4TimeLeft.textContent = formatTimeDigital(state.currentBreakRemaining);
      elements.tier4EscRing.style.strokeDashoffset = '125.6';

      elements.tier4StrictOverlay.classList.remove('hidden');
      elements.tier4StrictOverlay.classList.add('flex');
      if (window.lucide) window.lucide.createIcons();

      if (state.breakTimerId) clearInterval(state.breakTimerId);
      state.breakTimerId = setInterval(() => {
        if (state.currentBreakRemaining > 0) {
          state.currentBreakRemaining--;
          elements.tier4TimeLeft.textContent = formatTimeDigital(state.currentBreakRemaining);

          if (state.currentBreakRemaining === 0) {
            clearInterval(state.breakTimerId);
            playTone(state.endSound, state.endVolume);
            elements.tier4StrictOverlay.classList.add('hidden');
            elements.tier4StrictOverlay.classList.remove('flex');

            state.currentWorkRemaining = state.workDurationSec;
            if (onBreakComplete) onBreakComplete();
            showToast("Strict break elapsed. Display unlocked.", "shield-check");
          }
        }
      }, 1000 / state.speedMultiplier);
    }
  }

  function dismissTier2Popup() {
    if (elements.btnTier2GotIt.disabled) return;
    elements.tier2PopupModal.classList.add('hidden');
    elements.tier2PopupModal.classList.remove('flex');
    state.currentWorkRemaining = state.workDurationSec;
    if (onBreakComplete) onBreakComplete();
    showToast("Session refreshed: Focusing started", "clock");
  }

  function skipTier3Break() {
    clearInterval(state.breakTimerId);
    elements.tier3TimedModal.classList.add('hidden');
    elements.tier3TimedModal.classList.remove('flex');
    state.currentWorkRemaining = state.workDurationSec;
    if (onBreakComplete) onBreakComplete();
    showToast("Break skipped: Work timer reset", "skip-forward", "amber");
  }

  function startEscHold() {
    if (state.escHoldTimerId) return;
    state.escHoldStartTime = Date.now();
    const duration = 5000;

    state.escHoldTimerId = setInterval(() => {
      const elapsed = Date.now() - state.escHoldStartTime;
      const progress = Math.min(1, elapsed / duration);
      const circumference = 125.6;
      elements.tier4EscRing.style.strokeDashoffset = String(circumference * (1 - progress));

      if (progress >= 1) {
        clearInterval(state.escHoldTimerId);
        state.escHoldTimerId = null;
        clearInterval(state.breakTimerId);
        elements.tier4StrictOverlay.classList.add('hidden');
        elements.tier4StrictOverlay.classList.remove('flex');

        state.status = 'paused';
        if (updateStatusDisplay) updateStatusDisplay();
        showToast("Emergency override: Break skipped. Timer paused for 15m.", "alert-triangle", "red");
      }
    }, 50);
  }

  function cancelEscHold() {
    if (state.escHoldTimerId) {
      clearInterval(state.escHoldTimerId);
      state.escHoldTimerId = null;
      elements.tier4EscRing.style.strokeDashoffset = '125.6';
    }
  }

  // Keyboard and Cheating listeners
  window.addEventListener('keydown', (e) => {
    if (state.status === 'break' && state.activeBreakTier === 4 && e.key === 'Escape') {
      startEscHold();
    }
    if (!elements.tier3TimedModal.classList.contains('hidden')) {
      if (cheatingThrottle) return;
      cheatingThrottle = true;
      elements.tier3CheatingNotice.classList.remove('opacity-0');
      elements.tier3ProgressBar.classList.add('progress-cheating-pulse');
      setTimeout(() => {
        elements.tier3CheatingNotice.classList.add('opacity-0');
        elements.tier3ProgressBar.classList.remove('progress-cheating-pulse');
        cheatingThrottle = false;
      }, 1200);
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.key === 'Escape') cancelEscHold();
  });

  if (elements.btnTier2GotIt) elements.btnTier2GotIt.addEventListener('click', dismissTier2Popup);
  if (elements.btnTier3Skip) elements.btnTier3Skip.addEventListener('click', skipTier3Break);

  return { triggerBreakSession, dismissTier2Popup, skipTier3Break };
}
