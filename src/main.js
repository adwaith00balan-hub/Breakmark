// =========================================================================
// APPLICATION ROOT ENTRYPOINT & ORCHESTRATOR
// =========================================================================
import './styles/base.css';
import { state, formatHeroCountdown, formatStatusDisplay } from './core/state.js';
import { showToast } from './core/toast.js';

import { initHeader } from './components/header/header.js';
import { initFooter } from './components/footer/footer.js';
import { initTaskbar } from './components/taskbar/taskbar.js';

import { initTimerTab } from './pages/timer/timer.js';
import { initSoundsTab } from './pages/sounds/sounds.js';
import { initAdvancedTab } from './pages/advanced/advanced.js';
import { initInterventions } from './pages/interventions/interventions.js';

// Global UI updater
function updateStatusDisplay() {
  const remaining = state.currentWorkRemaining;
  const timeText = formatStatusDisplay(remaining);

  const heroCountdownCard = document.getElementById('heroCountdownCard');
  const heroCountdown = document.getElementById('heroCountdown');
  const heroCountdownLabel = document.getElementById('heroCountdownLabel');
  const trayStatusDot = document.getElementById('trayStatusDot');
  const trayTooltip = document.getElementById('trayTooltip');
  const systemTrayIcon = document.getElementById('systemTrayIcon');
  const trayMenuStatusPill = document.getElementById('trayMenuStatusPill');
  const btnPauseResume = document.getElementById('btnPauseResume');
  const pauseResumeIcon = document.getElementById('pauseResumeIcon');
  const pauseResumeLabel = document.getElementById('pauseResumeLabel');
  const btnStartStop = document.getElementById('btnStartStop');
  const startStopIcon = document.getElementById('startStopIcon');
  const startStopLabel = document.getElementById('startStopLabel');
  const previewTileTime = document.getElementById('previewTileTime');
  const previewTileLabel = document.getElementById('previewTileLabel');
  const taskbarActiveLine = document.getElementById('taskbarActiveLine');

  if (state.status === 'running') {
    if (heroCountdownCard) heroCountdownCard.classList.add('is-running');
    if (heroCountdown) heroCountdown.textContent = formatHeroCountdown(remaining);
    
    // Check if break is imminent (< 60s) -> Variant 2: "About to end"
    if (remaining <= 60 && remaining > 0) {
      if (heroCountdownCard) heroCountdownCard.classList.add('about-to-end');
      if (heroCountdownLabel) {
        heroCountdownLabel.className = "penpot-status-pill about-to-end";
        heroCountdownLabel.textContent = "About to End";
      }
    } else {
      if (heroCountdownCard) heroCountdownCard.classList.remove('about-to-end');
      if (heroCountdownLabel) {
        heroCountdownLabel.className = "penpot-status-pill running";
        heroCountdownLabel.textContent = "Focus time left";
      }
    }

    const tierNames = { 1: 'Ambient', 2: 'Popup', 3: 'Timed', 4: 'Strict' };
    const trayDynamicTooltip = `Break in ${timeText} (Tier ${state.tier}: ${tierNames[state.tier]})`;
    
    // Status Dot Color: Red if break is imminent (< 60s), otherwise Green (Emerald)
    const dotBg = (remaining <= 60 && remaining > 0) ? 'bg-[#ef4444]' : 'bg-[#22c55e]';
    if (trayStatusDot) trayStatusDot.className = `absolute -top-[2px] -left-[2px] w-[7px] h-[7px] rounded-full ${dotBg} ring-[1.5px] ring-[#0c0c0e] shadow-sm`;
    
    if (trayTooltip) trayTooltip.textContent = trayDynamicTooltip;
    if (systemTrayIcon) systemTrayIcon.title = trayDynamicTooltip;
    if (trayMenuStatusPill) {
      if (remaining <= 60 && remaining > 0) {
        trayMenuStatusPill.textContent = `● About to End`;
        trayMenuStatusPill.className = "text-[#fe7171] font-medium";
      } else {
        trayMenuStatusPill.textContent = `● Focusing: ${timeText}`;
        trayMenuStatusPill.className = "text-[#22c55e] font-medium";
      }
    }

    if (btnPauseResume) {
      btnPauseResume.disabled = false;
      btnPauseResume.classList.remove('opacity-40', 'cursor-not-allowed', 'pointer-events-none');
    }
    if (pauseResumeIcon) pauseResumeIcon.setAttribute('data-lucide', 'pause');
    if (pauseResumeLabel) pauseResumeLabel.textContent = 'Pause';

    if (btnStartStop) {
      btnStartStop.className = "penpot-btn-cta-stop";
    }
    if (startStopIcon) startStopIcon.setAttribute('data-lucide', 'square');
    if (startStopLabel) startStopLabel.textContent = 'Stop Session';

  } else if (state.status === 'paused') {
    if (heroCountdownCard) {
      heroCountdownCard.classList.remove('about-to-end');
      heroCountdownCard.classList.remove('is-running');
    }
    if (heroCountdown) heroCountdown.textContent = formatHeroCountdown(remaining);
    if (heroCountdownLabel) {
      heroCountdownLabel.className = "penpot-status-pill paused";
      heroCountdownLabel.textContent = "Paused";
    }

    if (trayStatusDot) trayStatusDot.className = "absolute -top-[2px] -left-[2px] w-[7px] h-[7px] rounded-full bg-[#f59e0b] ring-[1.5px] ring-[#0c0c0e] shadow-sm";
    if (trayTooltip) trayTooltip.textContent = "Paused: Idle";
    if (systemTrayIcon) systemTrayIcon.title = "Paused: Idle";
    if (trayMenuStatusPill) {
      trayMenuStatusPill.textContent = `● Paused (${timeText})`;
      trayMenuStatusPill.className = "text-[#feb635] font-medium";
    }

    if (btnPauseResume) {
      btnPauseResume.disabled = false;
      btnPauseResume.classList.remove('opacity-40', 'cursor-not-allowed', 'pointer-events-none');
    }
    if (pauseResumeIcon) pauseResumeIcon.setAttribute('data-lucide', 'play');
    if (pauseResumeLabel) pauseResumeLabel.textContent = 'Resume';

    if (btnStartStop) {
      btnStartStop.className = "penpot-btn-cta-stop";
    }
    if (startStopIcon) startStopIcon.setAttribute('data-lucide', 'square');
    if (startStopLabel) startStopLabel.textContent = 'Stop Session';

  } else if (state.status === 'stopped') {
    if (heroCountdownCard) {
      heroCountdownCard.classList.remove('about-to-end');
      heroCountdownCard.classList.remove('is-running');
    }
    if (heroCountdown) heroCountdown.textContent = formatHeroCountdown(state.workDurationSec);
    if (heroCountdownLabel) {
      heroCountdownLabel.className = "penpot-status-pill";
      heroCountdownLabel.textContent = "Ready to focus";
    }

    if (trayStatusDot) trayStatusDot.className = "absolute -top-[2px] -left-[2px] w-[7px] h-[7px] rounded-full bg-[#71717a] ring-[1.5px] ring-[#0c0c0e] shadow-sm";
    if (trayTooltip) trayTooltip.textContent = "Paused: Idle";
    if (systemTrayIcon) systemTrayIcon.title = "Paused: Idle";
    if (trayMenuStatusPill) {
      trayMenuStatusPill.textContent = `● Ready (${formatStatusDisplay(state.workDurationSec)})`;
      trayMenuStatusPill.className = "text-[#999999] font-medium";
    }

    if (btnPauseResume) {
      btnPauseResume.disabled = true;
      btnPauseResume.classList.add('opacity-40', 'cursor-not-allowed', 'pointer-events-none');
    }
    if (pauseResumeIcon) pauseResumeIcon.setAttribute('data-lucide', 'pause');
    if (pauseResumeLabel) pauseResumeLabel.textContent = 'Pause';

    if (btnStartStop) {
      btnStartStop.className = "penpot-btn-cta";
    }
    if (startStopIcon) startStopIcon.setAttribute('data-lucide', 'play');
    if (startStopLabel) startStopLabel.textContent = 'Start Session';

  } else if (state.status === 'afk') {
    if (heroCountdownCard) {
      heroCountdownCard.classList.remove('about-to-end');
      heroCountdownCard.classList.remove('is-running');
    }
    if (heroCountdown) heroCountdown.textContent = formatHeroCountdown(remaining);
    if (heroCountdownLabel) {
      heroCountdownLabel.className = "penpot-status-pill paused";
      heroCountdownLabel.textContent = "Away from keyboard";
    }

    if (trayStatusDot) trayStatusDot.className = "absolute -top-[2px] -left-[2px] w-[7px] h-[7px] rounded-full bg-[#22d3ee] ring-[1.5px] ring-[#0c0c0e] shadow-sm";
    if (trayTooltip) trayTooltip.textContent = `Paused: Idle (${Math.floor(state.afkAwaySeconds / 60)}m AFK)`;
    if (systemTrayIcon) systemTrayIcon.title = trayTooltip.textContent;
    if (trayMenuStatusPill) {
      trayMenuStatusPill.textContent = `● Idle (${Math.floor(state.afkAwaySeconds / 60)}m)`;
      trayMenuStatusPill.className = "text-[#feb635] font-medium";
    }

    if (btnPauseResume) {
      btnPauseResume.disabled = false;
      btnPauseResume.classList.remove('opacity-40', 'cursor-not-allowed', 'pointer-events-none');
    }
    if (pauseResumeIcon) pauseResumeIcon.setAttribute('data-lucide', 'play');
    if (pauseResumeLabel) pauseResumeLabel.textContent = 'Resume';

    if (btnStartStop) {
      btnStartStop.className = "penpot-btn-cta-stop";
    }
    if (startStopIcon) startStopIcon.setAttribute('data-lucide', 'square');
    if (startStopLabel) startStopLabel.textContent = 'Stop Session';
  }

  if (previewTileTime) {
    previewTileTime.textContent = (state.status === 'stopped')
      ? formatHeroCountdown(state.workDurationSec)
      : formatHeroCountdown(remaining);
  }
  if (previewTileLabel) {
    if (state.status === 'running') previewTileLabel.textContent = "FOCUS TIME LEFT";
    else if (state.status === 'paused') previewTileLabel.textContent = "SESSION PAUSED";
    else if (state.status === 'stopped') previewTileLabel.textContent = "READY TO FOCUS";
    else if (state.status === 'afk') previewTileLabel.textContent = "AWAY FROM KEYBOARD";
  }

  if (taskbarActiveLine) {
    if (state.status === 'running') {
      taskbarActiveLine.className = "w-4 h-1 bg-blue-500 rounded-full mx-auto mt-0.5 transition-all shadow-[0_0_8px_rgba(59,130,246,0.7)]";
    } else if (state.status === 'paused') {
      taskbarActiveLine.className = "w-2.5 h-1 bg-amber-500 rounded-full mx-auto mt-0.5 transition-all";
    } else {
      taskbarActiveLine.className = "w-1.5 h-1 bg-zinc-600 rounded-full mx-auto mt-0.5 transition-all";
    }
  }

  if (state.status === 'running' && state.preBreakHeadsUp && remaining <= 60 && remaining > 0) {
    if (systemTrayIcon) systemTrayIcon.classList.add('animate-pulse');
  } else {
    if (systemTrayIcon) systemTrayIcon.classList.remove('animate-pulse');
  }

  if (window.lucide) window.lucide.createIcons();
}

function startWorkClock() {
  if (state.workTimerId) clearInterval(state.workTimerId);
  state.status = 'running';
  updateStatusDisplay();

  state.workTimerId = setInterval(() => {
    if (state.status !== 'running') return;

    if (state.currentWorkRemaining > 0) {
      state.currentWorkRemaining = Math.max(0, state.currentWorkRemaining - 1);
      updateStatusDisplay();

      if (state.currentWorkRemaining === 0) {
        clearInterval(state.workTimerId);
        interventions.triggerBreakSession(state.tier);
      }
    }
  }, 1000 / state.speedMultiplier);
}

// Bootstrap all sub-components
let interventions;
document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) window.lucide.createIcons();

  const { toggleHubWindow } = initHeader({
    onStopSession: () => {
      clearInterval(state.workTimerId);
      clearInterval(state.breakTimerId);
      state.status = 'stopped';
      state.currentWorkRemaining = state.workDurationSec;
      updateStatusDisplay();
    }
  });

  interventions = initInterventions({
    onBreakComplete: startWorkClock,
    updateStatusDisplay,
  });

  const timerTab = initTimerTab({
    onStateChange: updateStatusDisplay,
    triggerBreak: interventions.triggerBreakSession,
  });

  initSoundsTab();
  initAdvancedTab();

  initFooter({
    triggerBreak: interventions.triggerBreakSession,
    startClock: startWorkClock,
    updateStatusDisplay,
    readInputsToState: timerTab.readInputsToState,
  });

  initTaskbar({
    toggleHubWindow,
    triggerBreak: interventions.triggerBreakSession,
    updateStatusDisplay,
  });

  // Input modality tracking: only activate focus rings when navigating via keyboard
  window.addEventListener('keydown', (e) => {
    if (['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.key)) {
      document.body.classList.add('keyboard-nav');
    }
  });

  window.addEventListener('mousedown', () => {
    document.body.classList.remove('keyboard-nav');
  });

  window.addEventListener('touchstart', () => {
    document.body.classList.remove('keyboard-nav');
  }, { passive: true });

  // Global Keyboard Navigation (Section 9: WCAG AAA & Keyboard Mapping)
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName?.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    if (e.code === 'Space') {
      e.preventDefault();
      const btnStartStop = document.getElementById('btnStartStop');
      const btnPauseResume = document.getElementById('btnPauseResume');
      if (state.status === 'running' || state.status === 'paused') {
        if (btnPauseResume && !btnPauseResume.disabled) btnPauseResume.click();
      } else if (state.status === 'stopped') {
        if (btnStartStop && !btnStartStop.disabled) btnStartStop.click();
      }
    }
  });

  // Feedback Action Button (Advanced Tab 3)
  const btnFeedback = document.getElementById('btnFeedback');
  if (btnFeedback) {
    btnFeedback.addEventListener('click', () => {
      showToast("Opening feedback form...", "info");
      // Placeholder: in desktop environment, shell open or window open
      // window.open('https://forms.google.com/...', '_blank');
    });
  }

  // Activity & Auto-Pause Inactivity Monitor
  let lastActiveTimestamp = Date.now();
  let idleCheckIntervalId = null;

  function markUserActive() {
    lastActiveTimestamp = Date.now();
    if (state.status === 'afk') {
      const awayDurationSec = state.afkAwaySeconds;
      state.status = 'running';
      state.afkAwaySeconds = 0;

      // Natural Break Rule: If away for >= break duration, refresh session to default
      if (awayDurationSec >= state.breakDurationSec) {
        state.currentWorkRemaining = state.workDurationSec;
        showToast("Welcome back! Natural break detected: Session refreshed.", "coffee");
      } else {
        showToast("Welcome back! Session resumed.", "play");
      }
      startWorkClock();
    }
  }

  ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'].forEach(eventName => {
    window.addEventListener(eventName, markUserActive, { passive: true });
  });

  // Check every second for idle threshold
  idleCheckIntervalId = setInterval(() => {
    if (!state.afkDetection) return;

    if (state.status === 'running') {
      const idleSeconds = Math.floor((Date.now() - lastActiveTimestamp) / 1000);
      const thresholdSeconds = (state.afkThresholdMins || 3) * 60;

      if (idleSeconds >= thresholdSeconds) {
        state.status = 'afk';
        state.afkAwaySeconds = idleSeconds;
        clearInterval(state.workTimerId);
        updateStatusDisplay();
        showToast(`Inactivity detected (${state.afkThresholdMins}m). Session auto-paused.`, "coffee");
      }
    } else if (state.status === 'afk') {
      state.afkAwaySeconds = Math.floor((Date.now() - lastActiveTimestamp) / 1000);
      updateStatusDisplay();
    }
  }, 1000);

  // Initial Clock Start
  startWorkClock();

  setTimeout(() => {
    showToast("BreakMark active in system tray. 30m work session running.", "timer");
  }, 500);
});
