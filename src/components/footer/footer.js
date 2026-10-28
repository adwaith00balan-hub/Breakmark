// =========================================================================
// FOOTER ACTION BAR COMPONENT (Preview, Pause/Resume, Start/Stop Session)
// =========================================================================
import './footer.css';
import { state } from '../../core/state.js';
import { showToast } from '../../core/toast.js';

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
        showToast("Focus countdown paused", "pause", "amber");
      } else if (state.status === 'paused' || state.status === 'afk') {
        startClock();
        showToast("Focus countdown resumed", "play", "default");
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
        showToast("Focus session stopped. Ready to start.", "square", "amber");
      } else {
        if (!readInputsToState()) return;
        state.currentWorkRemaining = state.workDurationSec;
        startClock();
        showToast("Focus session started!", "timer", "default");
      }
    });
  }
}
