// =========================================================================
// DEV SIMULATION RIG COMPONENT
// =========================================================================
import { state } from '../../core/state.js';
import { showToast } from '../../core/toast.js';

export function initSimulationRig({ startClock, updateStatusDisplay, toggleHubWindow }) {
  const elements = {
    btnDevJump: document.getElementById('btnDevJump'),
    btnDevAfk: document.getElementById('btnDevAfk'),
    btnDevAfkText: document.getElementById('btnDevAfkText'),
    btnDevReset: document.getElementById('btnDevReset'),
    btnDevToggleHub: document.getElementById('btnDevToggleHub'),
  };

  // Jump to 00:02
  if (elements.btnDevJump) {
    elements.btnDevJump.addEventListener('click', () => {
      state.currentWorkRemaining = 2;
      startClock();
      showToast("Clock advanced to 00:02 — Break incoming!", "fast-forward", "amber");
    });
  }

  // Simulate 3m AFK
  if (elements.btnDevAfk) {
    elements.btnDevAfk.addEventListener('click', () => {
      if (!state.isAfkSimulated) {
        state.isAfkSimulated = true;
        state.status = 'afk';
        state.afkAwaySeconds = state.afkThresholdMins * 60;
        updateStatusDisplay();
        elements.btnDevAfkText.textContent = "Return to Desk";
        showToast(`AFK Hook: Inactivity detected (${state.afkThresholdMins}m). Session paused.`, "coffee", "amber");
      } else {
        state.isAfkSimulated = false;
        elements.btnDevAfkText.textContent = "Simulate 3m AFK";
        
        const awayLongerThanBreak = state.afkAwaySeconds >= state.breakDurationSec;
        if (awayLongerThanBreak) {
          state.currentWorkRemaining = state.workDurationSec;
          showToast("Welcome back! Natural break detected: Session refreshed.", "sparkles", "default");
        } else {
          showToast("Welcome back! Session resumed where you left off.", "play", "default");
        }
        startClock();
      }
    });
  }

  // Reset Timer
  if (elements.btnDevReset) {
    elements.btnDevReset.addEventListener('click', () => {
      state.currentWorkRemaining = state.workDurationSec;
      startClock();
      showToast("Timer reset to default focus session", "rotate-ccw");
    });
  }

  // Toggle Hub
  if (elements.btnDevToggleHub) {
    elements.btnDevToggleHub.addEventListener('click', () => {
      toggleHubWindow();
    });
  }
}
