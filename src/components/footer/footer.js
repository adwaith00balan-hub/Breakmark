// =========================================================================
// FOOTER ACTION BAR COMPONENT (Preview, Pause/Resume, Start/Stop Session)
// =========================================================================
import './footer.css';
import { state } from '../../core/state.js';

export function initFooter({ triggerBreak, startClock, updateStatusDisplay, readInputsToState }) {
  const elements = {
    btnPreviewBreak: document.getElementById('btnPreviewBreak'),
    btnPauseResume: document.getElementById('btnPauseResume'),
    pauseResumeIcon: document.getElementById('pauseResumeIcon'),
    pauseResumeLabel: document.getElementById('pauseResumeLabel'),
    btnStartStop: document.getElementById('btnStartStop'),
    startStopIcon: document.getElementById('startStopIcon'),
    startStopLabel: document.getElementById('startStopLabel'),
  };

  // Left: Preview Break
  if (elements.btnPreviewBreak) {
    elements.btnPreviewBreak.addEventListener('click', () => {
      triggerBreak(state.tier);
    });
  }

  // Center: Pause / Resume
  if (elements.btnPauseResume) {
    elements.btnPauseResume.addEventListener('click', () => {
      if (state.status === 'running') {
        state.status = 'paused';
        updateStatusDisplay();
      } else if (state.status === 'paused' || state.status === 'afk') {
        startClock();
      }
    });
  }

  // Right: Start / Stop Session CTA
  if (elements.btnStartStop) {
    elements.btnStartStop.addEventListener('click', () => {
      if (state.status === 'running' || state.status === 'paused' || state.status === 'afk') {
        if (state.workTimerId) clearInterval(state.workTimerId);
        state.status = 'stopped';
        state.currentWorkRemaining = state.workDurationSec;
        updateStatusDisplay();
      } else {
        if (!readInputsToState()) return;
        state.currentWorkRemaining = state.workDurationSec;
        startClock();
      }
    });
  }
}
