// =========================================================================
// APPLICATION ROOT ENTRYPOINT & ORCHESTRATOR
// =========================================================================
import './styles/base.css';
import { state, formatHeroCountdown, formatStatusDisplay } from './core/state.js';
import { showToast } from './core/toast.js';

import { initHeader } from './components/header/header.js';
import { initFooter } from './components/footer/footer.js';
import { initTaskbar } from './components/taskbar/taskbar.js';
import { initSimulationRig } from './components/simulation-rig/simulation-rig.js';

import { initTimerTab } from './pages/timer/timer.js';
import { initSoundsTab } from './pages/sounds/sounds.js';
import { initAdvancedTab } from './pages/advanced/advanced.js';
import { initInterventions } from './pages/interventions/interventions.js';

// Global UI updater
function updateStatusDisplay() {
  const remaining = state.currentWorkRemaining;
  const timeText = formatStatusDisplay(remaining);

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
    if (heroCountdown) heroCountdown.textContent = formatHeroCountdown(remaining);
    if (heroCountdownLabel) {
      heroCountdownLabel.className = "text-zinc-500 text-xs font-semibold tracking-wider uppercase";
      heroCountdownLabel.textContent = "FOCUS SESSION REMAINING";
    }

    const tierNames = { 1: 'Ambient', 2: 'Popup', 3: 'Timed', 4: 'Strict' };
    const trayDynamicTooltip = `Break in ${timeText} (Tier ${state.tier}: ${tierNames[state.tier]})`;
    if (trayStatusDot) trayStatusDot.className = "absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 border border-zinc-950";
    if (trayTooltip) trayTooltip.textContent = trayDynamicTooltip;
    if (systemTrayIcon) systemTrayIcon.title = trayDynamicTooltip;
    if (trayMenuStatusPill) {
      trayMenuStatusPill.textContent = `● Focusing: ${timeText}`;
      trayMenuStatusPill.className = "text-emerald-400";
    }

    if (btnPauseResume) {
      btnPauseResume.disabled = false;
      btnPauseResume.classList.remove('opacity-40', 'cursor-not-allowed', 'pointer-events-none');
    }
    if (pauseResumeIcon) pauseResumeIcon.setAttribute('data-lucide', 'pause');
    if (pauseResumeLabel) pauseResumeLabel.textContent = 'Pause';

    if (btnStartStop) {
      btnStartStop.className = "px-4 py-1.5 rounded-md bg-red-950/40 text-red-300 border border-red-900/50 hover:bg-red-900/50 hover:text-red-200 font-medium text-xs shadow-sm transition-all active:scale-[0.98] flex items-center gap-1.5";
    }
    if (startStopIcon) startStopIcon.setAttribute('data-lucide', 'square');
    if (startStopLabel) startStopLabel.textContent = 'Stop Session';

  } else if (state.status === 'paused') {
    if (heroCountdown) heroCountdown.textContent = formatHeroCountdown(remaining);
    if (heroCountdownLabel) {
      heroCountdownLabel.className = "text-amber-400 text-xs font-semibold tracking-wider uppercase";
      heroCountdownLabel.textContent = "SESSION PAUSED";
    }

    if (trayStatusDot) trayStatusDot.className = "absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-500 border border-zinc-950";
    if (trayTooltip) trayTooltip.textContent = "Paused: Idle";
    if (systemTrayIcon) systemTrayIcon.title = "Paused: Idle";
    if (trayMenuStatusPill) {
      trayMenuStatusPill.textContent = `⏸ Paused (${timeText})`;
      trayMenuStatusPill.className = "text-amber-400";
    }

    if (btnPauseResume) {
      btnPauseResume.disabled = false;
      btnPauseResume.classList.remove('opacity-40', 'cursor-not-allowed', 'pointer-events-none');
    }
    if (pauseResumeIcon) pauseResumeIcon.setAttribute('data-lucide', 'play');
    if (pauseResumeLabel) pauseResumeLabel.textContent = 'Resume';

    if (btnStartStop) {
      btnStartStop.className = "px-4 py-1.5 rounded-md bg-red-950/40 text-red-300 border border-red-900/50 hover:bg-red-900/50 hover:text-red-200 font-medium text-xs shadow-sm transition-all active:scale-[0.98] flex items-center gap-1.5";
    }
    if (startStopIcon) startStopIcon.setAttribute('data-lucide', 'square');
    if (startStopLabel) startStopLabel.textContent = 'Stop Session';

  } else if (state.status === 'stopped') {
    if (heroCountdown) heroCountdown.textContent = formatHeroCountdown(state.workDurationSec);
    if (heroCountdownLabel) {
      heroCountdownLabel.className = "text-zinc-500 text-xs font-semibold tracking-wider uppercase";
      heroCountdownLabel.textContent = "READY TO FOCUS";
    }

    if (trayStatusDot) trayStatusDot.className = "absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-zinc-500 border border-zinc-950";
    if (trayTooltip) trayTooltip.textContent = "Paused: Idle";
    if (systemTrayIcon) systemTrayIcon.title = "Paused: Idle";
    if (trayMenuStatusPill) {
      trayMenuStatusPill.textContent = `○ Ready (${formatStatusDisplay(state.workDurationSec)})`;
      trayMenuStatusPill.className = "text-zinc-400";
    }

    if (btnPauseResume) {
      btnPauseResume.disabled = true;
      btnPauseResume.classList.add('opacity-40', 'cursor-not-allowed', 'pointer-events-none');
    }
    if (pauseResumeIcon) pauseResumeIcon.setAttribute('data-lucide', 'pause');
    if (pauseResumeLabel) pauseResumeLabel.textContent = 'Pause';

    if (btnStartStop) {
      btnStartStop.className = "px-4 py-1.5 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-xs shadow-sm transition-all active:scale-[0.98] flex items-center gap-1.5";
    }
    if (startStopIcon) startStopIcon.setAttribute('data-lucide', 'play');
    if (startStopLabel) startStopLabel.textContent = 'Start Session';

  } else if (state.status === 'afk') {
    if (heroCountdown) heroCountdown.textContent = formatHeroCountdown(remaining);
    if (heroCountdownLabel) {
      heroCountdownLabel.className = "text-cyan-400 text-xs font-semibold tracking-wider uppercase";
      heroCountdownLabel.textContent = "AWAY FROM KEYBOARD";
    }

    if (trayStatusDot) trayStatusDot.className = "absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-cyan-400 border border-zinc-950";
    if (trayTooltip) trayTooltip.textContent = `Paused: Idle (${Math.floor(state.afkAwaySeconds / 60)}m AFK)`;
    if (systemTrayIcon) systemTrayIcon.title = trayTooltip.textContent;
    if (trayMenuStatusPill) {
      trayMenuStatusPill.textContent = `○ Idle (${Math.floor(state.afkAwaySeconds / 60)}m)`;
      trayMenuStatusPill.className = "text-cyan-400";
    }
  }

  if (previewTileTime) {
    previewTileTime.textContent = (state.status === 'stopped')
      ? formatHeroCountdown(state.workDurationSec)
      : formatHeroCountdown(remaining);
  }
  if (previewTileLabel) {
    if (state.status === 'running') previewTileLabel.textContent = "FOCUS SESSION REMAINING";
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
    if (systemTrayIcon) systemTrayIcon.classList.add('ring-2', 'ring-amber-500', 'ring-offset-2', 'ring-offset-zinc-950');
  } else {
    if (systemTrayIcon) systemTrayIcon.classList.remove('ring-2', 'ring-amber-500', 'ring-offset-2', 'ring-offset-zinc-950');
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

  const { toggleHubWindow } = initHeader();
  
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

  initSimulationRig({
    startClock: startWorkClock,
    updateStatusDisplay,
    toggleHubWindow,
  });

  // Initial Clock Start
  startWorkClock();

  setTimeout(() => {
    showToast("BreakMark active in system tray. 30m work session running.", "timer");
  }, 500);
});
