// =========================================================================
// FOOTER ACTION BAR COMPONENT (Preview, Pause/Resume, Start/Stop Session)
// =========================================================================
import './footer.css';
import { state } from '../../core/state.js';

export function initFooter({ triggerBreak, startClock, updateStatusDisplay, readInputsToState, clearPauseAutoResume, cancelBreak, resumeFromAfk }) {
  const elements = {
    btnPreviewBreak: document.getElementById('btnPreviewBreak'),
    btnPauseResume: document.getElementById('btnPauseResume'),
    pauseResumeIcon: document.getElementById('pauseResumeIcon'),
    pauseResumeLabel: document.getElementById('pauseResumeLabel'),
    btnStartStop: document.getElementById('btnStartStop'),
    startStopIcon: document.getElementById('startStopIcon'),
    startStopLabel: document.getElementById('startStopLabel'),
  };

  // Left: Preview Break (Preserves current focus/stopped/paused session state)
  if (elements.btnPreviewBreak) {
    elements.btnPreviewBreak.addEventListener('click', () => {
      triggerBreak(state.tier, { isPreview: true });
    });
  }

  // Center: Pause / Resume
  if (elements.btnPauseResume) {
    elements.btnPauseResume.addEventListener('click', () => {
      if (state.status === 'running') {
        if (clearPauseAutoResume) clearPauseAutoResume();
        if (state.workTimerId) {
          clearInterval(state.workTimerId);
          state.workTimerId = null;
        }
        state.workEndTimestamp = null;
        state.status = 'paused';
        updateStatusDisplay();
      } else if (state.status === 'afk') {
        if (typeof resumeFromAfk === 'function') {
          resumeFromAfk(state.afkAwaySeconds || 0);
        } else {
          startClock({ resetRemaining: false });
        }
      } else if (state.status === 'paused') {
        startClock({ resetRemaining: false });
      }
    });
  }

  // Right: Start / Stop Session CTA
  if (elements.btnStartStop) {
    elements.btnStartStop.addEventListener('click', async () => {
      if (state.status === 'running' || state.status === 'paused' || state.status === 'afk' || state.status === 'break') {
        if (clearPauseAutoResume) clearPauseAutoResume();
        if (state.workTimerId) {
          clearInterval(state.workTimerId);
          state.workTimerId = null;
        }
        state.workEndTimestamp = null;
        state.isBreakPreview = false;
        state.preBreakSnapshot = null;
        state.headsUpFired = false;
        if (cancelBreak) await cancelBreak();
        state.status = 'stopped';
        state.currentWorkRemaining = state.workDurationSec;
        updateStatusDisplay();
      } else {
        if (!readInputsToState({ normalize: true })) return;
        state.currentWorkRemaining = state.workDurationSec;
        startClock({ resetRemaining: true });
      }
    });
  }
}
