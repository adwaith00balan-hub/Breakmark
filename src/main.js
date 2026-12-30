// =========================================================================
// APPLICATION ROOT ENTRYPOINT & ORCHESTRATOR
// =========================================================================
import './styles/base.css';
import { state, formatHeroCountdown, formatStatusDisplay } from './core/state.js';
import { initLocalIcons, setLucideIcon, renderIcons } from './core/icons.js';
import { suspendAudioContext } from './core/audio.js';
import { showToast } from './core/toast.js';
import { initUpdaterModal, checkForAppUpdates } from './core/updater.js';
import {
  isTauri,
  isOverlayWindow,
  isBackdropWindow,
  isTrayWindow,
  isToastWindow,
  hideTrayPopup,
  revealTrayPopup,
  hideDesktopToast,
  emitToWindow,
  syncTrayState,
  syncTimerMode,
  getSystemIdleSeconds,
  listenBridgeEvent,
  revealMainWindow,
  getLastDesktopToastPayload,
  exitApp,
} from './core/tauri-bridge.js';

import { initHeader } from './components/header/header.js';
import { initFooter } from './components/footer/footer.js';
import { initTaskbar } from './components/taskbar/taskbar.js';

import { initTimerTab } from './pages/timer/timer.js';
import { initSoundsTab } from './pages/sounds/sounds.js';
import { initAdvancedTab } from './pages/advanced/advanced.js';
import { initInterventions, initOverlayMode, initBackdropMode } from './pages/interventions/interventions.js';

let timerTab = null;

// Global UI updater
function updateStatusDisplay() {
  const remaining = state.currentWorkRemaining;
  const timeText = formatStatusDisplay(remaining);
  const desktopTauri = isTauri();
  const isWindowHidden =
    desktopTauri &&
    document.body.classList.contains('is-window-hidden') &&
    (document.hidden || !document.hasFocus());

  if (isWindowHidden) {
    const tierNames = { 1: 'Ambient', 2: 'Popup', 3: 'Timed', 4: 'Strict' };
    const isImminent = state.status === 'running' && state.preBreakHeadsUp && remaining <= 60 && remaining > 0;
    const trayTimeText = timeText;
    let nativeTooltip = 'BreakMark';
    let nativeMenuStatus = 'Ready to focus';
    let nativeIconVariant = 'stopped';

    if (state.status === 'running') {
      nativeTooltip = isImminent
        ? `Break soon in ${trayTimeText}`
        : `Break in ${trayTimeText}`;
      nativeMenuStatus = isImminent ? `About to End: ${trayTimeText}` : `Focusing: ${trayTimeText}`;
      nativeIconVariant = isImminent ? 'warning' : 'running';
    } else if (state.status === 'paused') {
      nativeTooltip = 'BreakMark: Timer Paused';
      nativeMenuStatus = `Timer Paused (${trayTimeText})`;
      nativeIconVariant = 'paused';
    } else if (state.status === 'stopped') {
      nativeTooltip = 'BreakMark: Ready to Focus';
      nativeMenuStatus = `Ready (${formatStatusDisplay(state.workDurationSec)})`;
      nativeIconVariant = 'stopped';
    } else if (state.status === 'afk') {
      const afkMins = Math.floor(state.afkAwaySeconds / 60);
      nativeTooltip = `BreakMark: Idle (${afkMins}m AFK)`;
      nativeMenuStatus = `Idle (${afkMins}m)`;
      nativeIconVariant = 'paused';
    } else if (state.status === 'break') {
      nativeTooltip = 'BreakMark: Break in Progress';
      nativeMenuStatus = 'Break in progress';
      nativeIconVariant = 'running';
    }

    let timerMode = 0;
    if (state.status === 'break') {
      timerMode = 2;
    } else if (
      state.status === 'running' ||
      state.status === 'afk' ||
      (state.status === 'paused' && Boolean(state.pauseEndTimestamp))
    ) {
      timerMode = 1;
    }
    syncTimerMode(timerMode);
    syncTrayState({
      tooltip: nativeTooltip,
      menuStatus: nativeMenuStatus,
      iconVariant: nativeIconVariant,
    });
    return;
  }

  const heroCountdownCard = document.getElementById('heroCountdownCard');
  const heroCountdown = document.getElementById('heroCountdown');
  const heroCountdownLabel = document.getElementById('heroCountdownLabel');
  const trayStatusDot = document.getElementById('trayStatusDot');
  const trayTooltip = document.getElementById('trayTooltip');
  const systemTrayIcon = document.getElementById('systemTrayIcon');
  const trayMenuStatusPill = document.getElementById('trayMenuStatusPill');
  const btnPauseResume = document.getElementById('btnPauseResume');
  const pauseResumeLabel = document.getElementById('pauseResumeLabel');
  const btnStartStop = document.getElementById('btnStartStop');
  const startStopLabel = document.getElementById('startStopLabel');
  const previewTileTime = document.getElementById('previewTileTime');
  const previewTileLabel = document.getElementById('previewTileLabel');
  const taskbarActiveLine = document.getElementById('taskbarActiveLine');

  const updateTrayPill = (iconName, text, colorClass) => {
    if (!trayMenuStatusPill) return;
    trayMenuStatusPill.className = `flex items-center gap-1.5 ${colorClass} font-medium`;
    trayMenuStatusPill.innerHTML = `<i data-lucide="${iconName}" class="w-3.5 h-3.5 shrink-0"></i><span>${text}</span>`;
    renderIcons(trayMenuStatusPill);
  };

  let nativeTooltip = 'BreakMark';
  let nativeMenuStatus = 'Ready to focus';
  let nativeIconVariant = 'active';

  if (state.status === 'running') {
    if (heroCountdownCard) heroCountdownCard.classList.add('is-running');
    if (heroCountdown) heroCountdown.textContent = formatHeroCountdown(remaining);

    // Check if break is imminent (< 60s and heads-up enabled) -> Variant 2: "About to end"
    const isImminent = state.preBreakHeadsUp && remaining <= 60 && remaining > 0;
    if (isImminent) {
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
    const trayDynamicTooltip = isImminent
      ? `Break soon in ${timeText}`
      : `Break in ${timeText}`;
    nativeTooltip = trayDynamicTooltip;
    nativeMenuStatus = isImminent ? `About to End: ${timeText}` : `Focusing: ${timeText}`;
    nativeIconVariant = isImminent ? 'warning' : 'running';

    // Status Dot Color: Red if break is imminent (< 60s and heads-up on), otherwise Green (Emerald)
    const dotBg = isImminent ? 'bg-[#ef4444]' : 'bg-[#22c55e]';
    if (trayStatusDot) trayStatusDot.className = `absolute -top-[2px] -left-[2px] w-[7px] h-[7px] rounded-full ${dotBg} ring-[1.5px] ring-[#0c0c0e] shadow-sm`;

    if (trayTooltip) trayTooltip.textContent = trayDynamicTooltip;
    if (systemTrayIcon) systemTrayIcon.title = trayDynamicTooltip;
    if (isImminent) {
      updateTrayPill('alert-triangle', `About to End (${timeText})`, 'text-[#fe7171]');
    } else {
      updateTrayPill('clock', `Focusing: ${timeText}`, 'text-[#22c55e]');
    }

    if (btnPauseResume) {
      btnPauseResume.disabled = false;
      btnPauseResume.classList.remove('opacity-40', 'cursor-not-allowed', 'pointer-events-none');
    }
    setLucideIcon(document.getElementById('pauseResumeIcon'), 'pause');
    if (pauseResumeLabel) pauseResumeLabel.textContent = 'Pause';

    if (btnStartStop) {
      btnStartStop.className = "penpot-btn-cta-stop";
    }
    setLucideIcon(document.getElementById('startStopIcon'), 'square');
    if (startStopLabel) startStopLabel.textContent = 'Stop Session';

  } else if (state.status === 'paused') {
    nativeTooltip = 'BreakMark: Timer Paused';
    nativeMenuStatus = `Timer Paused (${timeText})`;
    nativeIconVariant = 'paused';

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
    if (trayTooltip) trayTooltip.textContent = "BreakMark: Timer Paused";
    if (systemTrayIcon) systemTrayIcon.title = "BreakMark: Timer Paused";
    updateTrayPill('pause-circle', `Paused (${timeText})`, 'text-[#feb635]');

    if (btnPauseResume) {
      btnPauseResume.disabled = false;
      btnPauseResume.classList.remove('opacity-40', 'cursor-not-allowed', 'pointer-events-none');
    }
    setLucideIcon(document.getElementById('pauseResumeIcon'), 'play');
    if (pauseResumeLabel) pauseResumeLabel.textContent = 'Resume';

    if (btnStartStop) {
      btnStartStop.className = "penpot-btn-cta-stop";
    }
    setLucideIcon(document.getElementById('startStopIcon'), 'square');
    if (startStopLabel) startStopLabel.textContent = 'Stop Session';

  } else if (state.status === 'stopped') {
    nativeTooltip = 'BreakMark: Ready to Focus';
    nativeMenuStatus = `Ready (${formatStatusDisplay(state.workDurationSec)})`;
    nativeIconVariant = 'stopped';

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
    if (trayTooltip) trayTooltip.textContent = "BreakMark: Ready to Focus";
    if (systemTrayIcon) systemTrayIcon.title = "BreakMark: Ready to Focus";
    updateTrayPill('check-circle', `Ready (${formatStatusDisplay(state.workDurationSec)})`, 'text-[#999999]');

    if (btnPauseResume) {
      btnPauseResume.disabled = true;
      btnPauseResume.classList.add('opacity-40', 'cursor-not-allowed', 'pointer-events-none');
    }
    setLucideIcon(document.getElementById('pauseResumeIcon'), 'pause');
    if (pauseResumeLabel) pauseResumeLabel.textContent = 'Pause';

    if (btnStartStop) {
      btnStartStop.className = "penpot-btn-cta";
    }
    setLucideIcon(document.getElementById('startStopIcon'), 'play');
    if (startStopLabel) startStopLabel.textContent = 'Start Session';

  } else if (state.status === 'afk') {
    const afkMins = Math.floor(state.afkAwaySeconds / 60);
    nativeTooltip = `BreakMark: Idle (${afkMins}m AFK)`;
    nativeMenuStatus = `Idle (${afkMins}m)`;
    nativeIconVariant = 'paused';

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
    if (trayTooltip) trayTooltip.textContent = `Paused: Idle (${afkMins}m AFK)`;
    if (systemTrayIcon) systemTrayIcon.title = trayTooltip.textContent;
    updateTrayPill('moon', `Idle (${afkMins}m)`, 'text-[#feb635]');

    if (btnPauseResume) {
      btnPauseResume.disabled = false;
      btnPauseResume.classList.remove('opacity-40', 'cursor-not-allowed', 'pointer-events-none');
    }
    setLucideIcon(document.getElementById('pauseResumeIcon'), 'play');
    if (pauseResumeLabel) pauseResumeLabel.textContent = 'Resume';

    if (btnStartStop) {
      btnStartStop.className = "penpot-btn-cta-stop";
    }
    setLucideIcon(document.getElementById('startStopIcon'), 'square');
    if (startStopLabel) startStopLabel.textContent = 'Stop Session';

  } else if (state.status === 'break') {
    nativeTooltip = 'BreakMark: Break in progress';
    nativeMenuStatus = 'Break in progress';
    nativeIconVariant = 'running';

    if (heroCountdownCard) {
      heroCountdownCard.classList.remove('about-to-end');
      heroCountdownCard.classList.remove('is-running');
    }
    if (heroCountdown) heroCountdown.textContent = formatHeroCountdown(remaining);
    if (heroCountdownLabel) {
      heroCountdownLabel.className = "penpot-status-pill paused";
      heroCountdownLabel.textContent = "Break in progress";
    }

    if (trayStatusDot) trayStatusDot.className = "absolute -top-[2px] -left-[2px] w-[7px] h-[7px] rounded-full bg-[#38bdf8] ring-[1.5px] ring-[#0c0c0e] shadow-sm";
    if (trayTooltip) trayTooltip.textContent = "Break in progress";
    if (systemTrayIcon) systemTrayIcon.title = "Break in progress";
    updateTrayPill('coffee', 'Break in progress', 'text-[#38bdf8]');

    if (btnPauseResume) {
      btnPauseResume.disabled = true;
      btnPauseResume.classList.add('opacity-40', 'cursor-not-allowed', 'pointer-events-none');
    }
    setLucideIcon(document.getElementById('pauseResumeIcon'), 'pause');
    if (pauseResumeLabel) pauseResumeLabel.textContent = 'Pause';

    if (btnStartStop) {
      btnStartStop.className = "penpot-btn-cta-stop";
    }
    setLucideIcon(document.getElementById('startStopIcon'), 'square');
    if (startStopLabel) startStopLabel.textContent = 'Stop Session';
  }

  if (desktopTauri) {
    const timerMode =
      state.status === 'break'
        ? 2
        : state.status === 'running' ||
          state.status === 'afk' ||
          (state.status === 'paused' && Boolean(state.pauseEndTimestamp))
          ? 1
          : 0;
    syncTimerMode(timerMode);
    syncTrayState({
      tooltip: nativeTooltip,
      menuStatus: nativeMenuStatus,
      iconVariant: nativeIconVariant,
    });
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
    else if (state.status === 'break') previewTileLabel.textContent = "BREAK IN PROGRESS";
  }

  if (taskbarActiveLine) {
    if (state.status === 'running') {
      taskbarActiveLine.className = "w-4 h-1 bg-blue-500 rounded-full mx-auto mt-0.5 transition-all shadow-[0_0_8px_rgba(59,130,246,0.7)]";
    } else if (state.status === 'paused' || state.status === 'break') {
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

  timerTab?.syncStartButtonState?.();
}

let lastActiveTimestamp = Date.now();
let lastObservedOsIdle = 0;
let afkStartedAt = null;
let lastWorkTickAt = Date.now();
let pauseResumeToastMsg = 'Pause period ended — focus session resumed.';
const SLEEP_JUMP_THRESHOLD_MS = 90000;

function tickWorkClock() {
  if (state.status !== 'running' || !state.workEndTimestamp) return;

  const now = Date.now();
  const tickDelta = now - lastWorkTickAt;
  lastWorkTickAt = now;

  // Flow 4 Safeguard: System sleep / lid close resets session cleanly on wake
  if (tickDelta > SLEEP_JUMP_THRESHOLD_MS) {
    lastActiveTimestamp = now;
    state.currentWorkRemaining = state.workDurationSec;
    state.workEndTimestamp = now + state.workDurationSec * 1000;
    updateStatusDisplay();
    return;
  }

  const nextRemaining = Math.max(
    0,
    Math.ceil((state.workEndTimestamp - now) / 1000)
  );

  if (nextRemaining !== state.currentWorkRemaining) {
    if (state.preBreakHeadsUp && nextRemaining <= 60 && nextRemaining > 0 && !state.headsUpFired && state.status === 'running') {
      state.headsUpFired = true;
      showToast("Break incoming in 1 minute. Wrap up your current thought.", "timer", "amber", { osNotify: true });
    }
    state.currentWorkRemaining = nextRemaining;
    updateStatusDisplay();
  }

  if (nextRemaining === 0) {
    if (state.workTimerId) {
      clearInterval(state.workTimerId);
      state.workTimerId = null;
    }
    state.workEndTimestamp = null;
    interventions.triggerBreakSession(state.tier, { isPreview: false });
  }
}

function clearPauseAutoResume() {
  if (state.pauseAutoResumeTimerId) {
    clearTimeout(state.pauseAutoResumeTimerId);
    state.pauseAutoResumeTimerId = null;
  }
  state.pauseEndTimestamp = null;
}

function checkTimedPauseExpiry() {
  if (state.status !== 'paused' || !state.pauseEndTimestamp) return false;
  if (Date.now() < state.pauseEndTimestamp) return false;
  const msg = pauseResumeToastMsg || 'Pause period ended — focus session resumed.';
  clearPauseAutoResume();
  startWorkClock({ resetRemaining: false });
  showToast(msg, 'play', 'default', { nativeOnly: true });
  return true;
}

function pauseForDuration(durationMs, resumeToastMessage = 'Pause period ended — focus session resumed.') {
  clearPauseAutoResume();
  if (state.workTimerId) {
    clearInterval(state.workTimerId);
    state.workTimerId = null;
  }
  state.workEndTimestamp = null;
  state.status = 'paused';
  updateStatusDisplay();

  if (typeof durationMs === 'number' && durationMs > 0) {
    const scaledMs = Math.max(50, durationMs);
    state.pauseEndTimestamp = Date.now() + scaledMs;
    pauseResumeToastMsg = resumeToastMessage;
    state.pauseAutoResumeTimerId = setTimeout(() => {
      checkTimedPauseExpiry();
    }, scaledMs);
  }
}

function startWorkClock({ resetRemaining = false } = {}) {
  clearPauseAutoResume();
  lastActiveTimestamp = Date.now();
  lastObservedOsIdle = 0;
  afkStartedAt = null;
  state.afkAwaySeconds = 0;
  if (state.workTimerId) clearInterval(state.workTimerId);
  if (resetRemaining || state.currentWorkRemaining <= 0 || state.status === 'stopped') {
    state.currentWorkRemaining = state.workDurationSec;
    state.headsUpFired = false;
  } else if (state.currentWorkRemaining > 60) {
    state.headsUpFired = false;
  }

  state.status = 'running';
  const remainingMs = state.currentWorkRemaining * 1000;
  state.workEndTimestamp = Date.now() + remainingMs;
  lastWorkTickAt = Date.now();
  updateStatusDisplay();

  const tickMs = 250;
  if (!isTauri() || !document.body.classList.contains('is-window-hidden')) {
    state.workTimerId = setInterval(tickWorkClock, tickMs);
  }
}

function onPreviewComplete(snap) {
  if (!snap) {
    state.status = 'stopped';
    state.currentWorkRemaining = state.workDurationSec;
    updateStatusDisplay();
    return;
  }

  state.currentWorkRemaining = snap.remaining ?? state.workDurationSec;

  if (snap.status === 'running') {
    startWorkClock({ resetRemaining: false });
  } else if (snap.status === 'paused') {
    state.status = 'paused';
    if (snap.pauseEndTimestamp) {
      const remainingPauseMs = snap.pauseEndTimestamp - Date.now();
      if (remainingPauseMs <= 0) {
        clearPauseAutoResume();
        startWorkClock({ resetRemaining: false });
        return;
      }
      clearPauseAutoResume();
      state.pauseEndTimestamp = snap.pauseEndTimestamp;
      state.pauseAutoResumeTimerId = setTimeout(() => {
        checkTimedPauseExpiry();
      }, remainingPauseMs);
    }
    updateStatusDisplay();
  } else if (snap.status === 'afk') {
    state.status = 'afk';
    updateStatusDisplay();
  } else {
    state.status = 'stopped';
    state.currentWorkRemaining = state.workDurationSec;
    updateStatusDisplay();
  }
}

// Dedicated Custom Penpot Tray Popup Window Controller (?window=tray)
async function initTrayPopupMode() {
  const trayMenu = document.getElementById('trayContextMenu');
  if (!trayMenu) return;

  renderIcons(trayMenu);

  const statusPill = document.getElementById('trayMenuStatusPill');
  const itemBreakNow = document.getElementById('menuItemBreakNow');
  const itemPause30m = document.getElementById('menuPause30m');
  const itemPause1h = document.getElementById('menuPause1h');
  const itemPauseTomorrow = document.getElementById('menuPauseTomorrow');
  const itemSettings = document.getElementById('menuItemSettings');
  const itemQuit = document.getElementById('menuItemQuit');

  if (itemBreakNow) {
    itemBreakNow.addEventListener('click', async () => {
      await emitToWindow('main', 'breakmark://tray-action', 'break-now');
      await hideTrayPopup();
    });
  }
  if (itemPause30m) {
    itemPause30m.addEventListener('click', async () => {
      await emitToWindow('main', 'breakmark://tray-action', 'pause-30m');
      await hideTrayPopup();
    });
  }
  if (itemPause1h) {
    itemPause1h.addEventListener('click', async () => {
      await emitToWindow('main', 'breakmark://tray-action', 'pause-1h');
      await hideTrayPopup();
    });
  }
  if (itemPauseTomorrow) {
    itemPauseTomorrow.addEventListener('click', async () => {
      await emitToWindow('main', 'breakmark://tray-action', 'pause-tomorrow');
      await hideTrayPopup();
    });
  }
  if (itemSettings) {
    itemSettings.addEventListener('click', async () => {
      await revealMainWindow();
      await hideTrayPopup();
    });
  }
  if (itemQuit) {
    itemQuit.addEventListener('click', async () => {
      await exitApp();
    });
  }

  window.addEventListener('blur', () => {
    hideTrayPopup();
  });

  await listenBridgeEvent('breakmark://tray-status-update', (payload) => {
    if (!statusPill) return;
    const variant = payload?.variant || 'running';
    const statusText = payload?.status || '';
    const iconName =
      variant === 'warning'
        ? 'alert-triangle'
        : variant === 'paused'
          ? 'pause-circle'
          : variant === 'stopped'
            ? 'check-circle'
            : 'clock';
    const colorClass =
      variant === 'warning'
        ? 'text-[#fe7171]'
        : variant === 'paused'
          ? 'text-[#feb635]'
          : variant === 'stopped'
            ? 'text-[#999999]'
            : 'text-[#22c55e]';
    statusPill.className = `flex items-center gap-1.5 ${colorClass} font-medium`;
    statusPill.innerHTML = `<i data-lucide="${iconName}" class="w-3.5 h-3.5 shrink-0"></i><span>${statusText}</span>`;
    renderIcons(statusPill);
  });

  await listenBridgeEvent('breakmark://tray-popup-opened', async () => {
    renderIcons(trayMenu);
    await emitToWindow('main', 'breakmark://request-tray-status');
  });

  // Request current status immediately on lazy creation, then reveal only after first frame paints
  await emitToWindow('main', 'breakmark://request-tray-status');
  requestAnimationFrame(() => {
    revealTrayPopup();
  });
}

// Dedicated Custom Penpot Desktop Toast Notification Window Controller (?window=toast)
let toastHideTimer = null;
let toastFadeTimer = null;

async function initToastWindowMode() {
  const toastCard = document.getElementById('desktopToastCard');
  if (!toastCard) return;

  const titleEl = document.getElementById('desktopToastTitle');
  const bodyEl = document.getElementById('desktopToastBody');
  const iconEl = document.getElementById('desktopToastIcon');
  const iconWrap = document.getElementById('desktopToastIconWrap');

  await listenBridgeEvent('breakmark://toast-payload', (payload) => {
    if (!payload) return;
    if (toastHideTimer) {
      clearTimeout(toastHideTimer);
      toastHideTimer = null;
    }
    if (toastFadeTimer) {
      clearTimeout(toastFadeTimer);
      toastFadeTimer = null;
    }

    if (titleEl) titleEl.textContent = payload.title || 'BreakMark';
    if (bodyEl) bodyEl.textContent = payload.message || '';

    const icon = payload.icon || 'sparkles';
    const variant = payload.variant || 'default';

    if (iconEl) {
      iconEl.setAttribute('data-lucide', icon);
      if (variant === 'amber') {
        iconEl.className = 'w-5 h-5 text-amber-400';
      } else if (variant === 'red') {
        iconEl.className = 'w-5 h-5 text-red-400';
      } else {
        iconEl.className = 'w-5 h-5 text-[#22c55e]';
      }
    }

    if (iconWrap) {
      if (variant === 'amber') {
        iconWrap.className = 'w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0';
      } else if (variant === 'red') {
        iconWrap.className = 'w-10 h-10 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center shrink-0';
      } else {
        iconWrap.className = 'w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0';
      }
    }

    renderIcons(toastCard);

    toastCard.classList.remove('hidden', 'opacity-0');
    toastCard.classList.add('flex', 'opacity-100', 'animate-in', 'slide-in-from-bottom-2', 'fade-in', 'duration-200');

    toastHideTimer = setTimeout(() => {
      toastCard.classList.remove('opacity-100');
      toastCard.classList.add('opacity-0', 'transition-opacity', 'duration-300');
      toastFadeTimer = setTimeout(async () => {
        toastCard.classList.add('hidden');
        toastCard.classList.remove('flex');
        await hideDesktopToast();
      }, 300);
    }, 3500);
  });

  await emitToWindow('main', 'breakmark://toast-ready');
}

// Bootstrap all sub-components
let interventions;
async function bootstrapApp() {
  // Dedicated Custom Penpot Desktop Toast Window entrypoint (?window=toast)
  if (isToastWindow()) {
    document.documentElement.classList.add('is-toast-root');
    document.documentElement.style.background = 'transparent';
    document.body.classList.add('is-toast-window');
    document.body.style.background = 'transparent';
    document.body.style.backgroundColor = 'transparent';
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.body.style.overflow = 'hidden';
    await initToastWindowMode();
    return;
  }

  // Dedicated Custom Penpot Tray Popup Window entrypoint (?window=tray)
  if (isTrayWindow()) {
    document.documentElement.classList.add('is-tray-root');
    document.documentElement.style.background = 'transparent';
    document.body.classList.add('is-tray-popup');
    await initTrayPopupMode();
    return;
  }

  // Monitor-spanning transparent break overlay window entrypoint (?window=overlay)
  if (isOverlayWindow()) {
    document.documentElement.classList.add('is-overlay-root');
    document.documentElement.style.background = 'transparent';
    document.body.classList.add('is-overlay');
    await initOverlayMode();
    return;
  }

  // Secondary monitor Tier 4 backdrop scrim window entrypoint (?window=backdrop)
  if (isBackdropWindow()) {
    document.documentElement.classList.add('is-backdrop-root');
    document.documentElement.style.background = 'transparent';
    document.body.classList.add('is-backdrop');
    await initBackdropMode();
    return;
  }

  const desktopTauri = isTauri();
  initLocalIcons();
  if (desktopTauri) {
    document.documentElement.classList.add('is-tauri-root');
    document.documentElement.style.background = 'transparent';
    document.body.classList.add('is-tauri');

    // Prune browser-simulation DOM elements unused in native Tauri mode
    [
      document.getElementById('desktopTaskbar'),
      document.getElementById('trayContextMenu'),
      document.getElementById('desktopToastCard'),
      document.querySelector('#desktopCanvas > div.pointer-events-none'),
    ].forEach((el) => el?.remove());

    initUpdaterModal();
    setTimeout(() => {
      checkForAppUpdates();
    }, 3000);
  }

  const { toggleHubWindow } = initHeader({
    onStopSession: async () => {
      clearPauseAutoResume();
      if (state.workTimerId) {
        clearInterval(state.workTimerId);
        state.workTimerId = null;
      }
      state.workEndTimestamp = null;
      state.isBreakPreview = false;
      state.preBreakSnapshot = null;
      state.headsUpFired = false;
      if (interventions) await interventions.cancelActiveBreak();
      state.status = 'stopped';
      state.currentWorkRemaining = state.workDurationSec;
      updateStatusDisplay();
    }
  });

  interventions = initInterventions({
    onBreakComplete: () => startWorkClock({ resetRemaining: true }),
    onPreviewComplete,
    updateStatusDisplay,
    pauseForDuration,
    clearPauseAutoResume,
  });

  timerTab = initTimerTab({
    onStateChange: updateStatusDisplay,
    triggerBreak: interventions.triggerBreakSession,
  });

  initSoundsTab({ onStateChange: updateStatusDisplay });
  initAdvancedTab({
    onAfkToggleChange: (enabled) => {
      if (!enabled && state.status === 'afk') {
        showToast('Auto-pause disabled. Session resumed.', 'play');
        startWorkClock({ resetRemaining: false });
      }
    },
  });

  initFooter({
    triggerBreak: interventions.triggerBreakSession,
    startClock: startWorkClock,
    updateStatusDisplay,
    readInputsToState: timerTab.readInputsToState,
    clearPauseAutoResume,
    cancelBreak: () => interventions.cancelActiveBreak(),
    resumeFromAfk: (awaySec) => resumeFromAfk(awaySec),
  });

  if (desktopTauri) {
    listenBridgeEvent('breakmark://tray-action', async (action) => {
      if (action === 'break-now') {
        if (state.status === 'break' && !state.isBreakPreview) return;
        interventions.triggerBreakSession(state.tier, { isPreview: false });
      } else if (action === 'pause-30m') {
        state.isBreakPreview = false;
        state.preBreakSnapshot = null;
        await interventions.cancelActiveBreak();
        if (state.currentWorkRemaining <= 0) state.currentWorkRemaining = state.workDurationSec;
        pauseForDuration(30 * 60 * 1000, '30-minute pause ended — work session resumed.');
      } else if (action === 'pause-1h') {
        state.isBreakPreview = false;
        state.preBreakSnapshot = null;
        await interventions.cancelActiveBreak();
        if (state.currentWorkRemaining <= 0) state.currentWorkRemaining = state.workDurationSec;
        pauseForDuration(60 * 60 * 1000, '1-hour pause ended — work session resumed.');
      } else if (action === 'pause-tomorrow') {
        state.isBreakPreview = false;
        state.preBreakSnapshot = null;
        await interventions.cancelActiveBreak();
        if (state.currentWorkRemaining <= 0) state.currentWorkRemaining = state.workDurationSec;
        const now = new Date();
        const tomorrow9am = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9, 0, 0, 0);
        const msUntilTomorrow = Math.max(60 * 1000, tomorrow9am.getTime() - now.getTime());
        pauseForDuration(msUntilTomorrow, 'Good morning! BreakMark work session resumed.');
      }
    });

    listenBridgeEvent('breakmark://request-tray-status', () => {
      updateStatusDisplay();
    });

    listenBridgeEvent('breakmark://toast-ready', async () => {
      const pending = getLastDesktopToastPayload();
      if (pending) {
        await emitToWindow('toast-popup', 'breakmark://toast-payload', pending);
      }
    });
  } else {
    initTaskbar({
      toggleHubWindow,
      triggerBreak: interventions.triggerBreakSession,
      updateStatusDisplay,
      pauseForDuration,
      clearPauseAutoResume,
      cancelBreak: () => interventions.cancelActiveBreak(),
    });
  }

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
    if (e.code !== 'Space' || e.ctrlKey || e.metaKey || e.altKey) return;

    const active = document.activeElement;
    const interactiveSelector =
      'button, a[href], input, textarea, select, label, [role="button"], [role="tab"], [role="option"], [role="menuitem"], [contenteditable="true"]';
    if (
      (active && typeof active.closest === 'function' && active.closest(interactiveSelector)) ||
      (e.target && typeof e.target.closest === 'function' && e.target.closest(interactiveSelector))
    ) {
      return;
    }

    if (document.querySelector('.bm-custom-select.is-open')) return;

    const modalIds = [
      'modalEditPhrase',
      'modalMitLicense',
      'tier2PopupModal',
      'tier3TimedModal',
      'tier4StrictOverlay',
      'trayContextMenu',
    ];
    const anyModalOrMenuOpen = modalIds.some((id) => {
      const el = document.getElementById(id);
      return el && !el.classList.contains('hidden');
    });
    if (anyModalOrMenuOpen || state.status === 'break') return;

    e.preventDefault();
    const btnStartStop = document.getElementById('btnStartStop');
    const btnPauseResume = document.getElementById('btnPauseResume');
    if (state.status === 'running' || state.status === 'paused') {
      if (btnPauseResume && !btnPauseResume.disabled) btnPauseResume.click();
    } else if (state.status === 'stopped') {
      if (btnStartStop && !btnStartStop.disabled) btnStartStop.click();
    }
  });

  // Activity & Auto-Pause Inactivity Monitor
  let isPollingIdle = false;
  let lastIdlePollAt = 0;
  let afkNaturalBreakNotified = false;

  function resumeFromAfk(awayDurationSec) {
    const wasNaturalBreak = afkNaturalBreakNotified || (awayDurationSec >= state.breakDurationSec);
    state.status = 'running';
    state.afkAwaySeconds = 0;
    lastObservedOsIdle = 0;
    afkStartedAt = null;
    afkNaturalBreakNotified = false;

    // Natural Break Rule: If away for >= break duration, refresh session to default
    if (wasNaturalBreak) {
      state.currentWorkRemaining = state.workDurationSec;
      startWorkClock({ resetRemaining: false });
      showToast("Welcome back! Natural break credited — focus timer reset and started.", "play", "default", { nativeOnly: true });
    } else {
      startWorkClock({ resetRemaining: false });
      showToast("Welcome back! Focus session resumed.", "play", "default", { nativeOnly: true });
    }
  }

  function markUserActive() {
    const now = Date.now();
    const wallSinceLast = Math.floor((now - lastActiveTimestamp) / 1000);
    lastActiveTimestamp = now;
    if (state.status === 'afk') {
      const elapsedWallAfk = afkStartedAt ? Math.floor((now - afkStartedAt) / 1000) : wallSinceLast;
      resumeFromAfk(Math.max(state.afkAwaySeconds, elapsedWallAfk));
    }
  }

  if (!desktopTauri) {
    ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'].forEach(eventName => {
      window.addEventListener(eventName, markUserActive, { passive: true });
    });
  }

  async function checkBackgroundSecond() {
    checkTimedPauseExpiry();
    if (!state.afkDetection) return;
    if (desktopTauri) {
      if (state.status !== 'running' && state.status !== 'afk') return;
      const now = Date.now();
      if (isPollingIdle || now - lastIdlePollAt < 850) return;
      isPollingIdle = true;
      lastIdlePollAt = now;
      try {
        const osIdle = await getSystemIdleSeconds();
        if (osIdle === null || !state.afkDetection) return;

        if (state.status === 'running') {
          const thresholdSeconds = (state.afkThresholdMins || 3) * 60;
          if (osIdle >= thresholdSeconds) {
            state.status = 'afk';
            state.afkAwaySeconds = osIdle;
            lastObservedOsIdle = osIdle;
            afkStartedAt = Date.now() - osIdle * 1000;
            afkNaturalBreakNotified = false;
            if (state.workTimerId) {
              clearInterval(state.workTimerId);
              state.workTimerId = null;
            }
            state.workEndTimestamp = null;
            updateStatusDisplay();
            showToast(`Inactivity detected (${state.afkThresholdMins}m). Session auto-paused.`, "coffee", "default", { nativeOnly: true });
          }
        } else if (state.status === 'afk') {
          const elapsedWallAfk = afkStartedAt ? Math.floor((Date.now() - afkStartedAt) / 1000) : osIdle;
          const awaySec = Math.max(state.afkAwaySeconds, osIdle, elapsedWallAfk);
          state.afkAwaySeconds = awaySec;

          // While user is away: If idle duration reaches/exceeds break duration, reset timer and notify via OS toast
          if (awaySec >= state.breakDurationSec && !afkNaturalBreakNotified) {
            afkNaturalBreakNotified = true;
            state.currentWorkRemaining = state.workDurationSec;
            updateStatusDisplay();
            showToast("Natural break completed. Focus timer has been reset.", "check-circle", "default", { nativeOnly: true });
          }

          const userReturned = osIdle < 3 || (lastObservedOsIdle > 0 && osIdle < lastObservedOsIdle);
          if (userReturned) {
            const awayDurationSec = Math.max(awaySec, lastObservedOsIdle);
            resumeFromAfk(awayDurationSec);
          } else {
            const prevAfkMins = Math.floor(lastObservedOsIdle / 60);
            const nextAfkMins = Math.floor(awaySec / 60);
            lastObservedOsIdle = osIdle;
            if (nextAfkMins !== prevAfkMins || !document.body.classList.contains('is-window-hidden')) {
              updateStatusDisplay();
            }
          }
        }
      } finally {
        isPollingIdle = false;
      }
      return;
    }

    if (state.status === 'running') {
      const idleSeconds = Math.floor((Date.now() - lastActiveTimestamp) / 1000);
      const thresholdSeconds = (state.afkThresholdMins || 3) * 60;

      if (idleSeconds >= thresholdSeconds) {
        state.status = 'afk';
        state.afkAwaySeconds = idleSeconds;
        afkStartedAt = Date.now() - idleSeconds * 1000;
        afkNaturalBreakNotified = false;
        if (state.workTimerId) {
          clearInterval(state.workTimerId);
          state.workTimerId = null;
        }
        state.workEndTimestamp = null;
        updateStatusDisplay();
        showToast(`Inactivity detected (${state.afkThresholdMins}m). Session auto-paused.`, "coffee", "default", { nativeOnly: true });
      }
    } else if (state.status === 'afk') {
      const idleSeconds = Math.floor((Date.now() - lastActiveTimestamp) / 1000);
      state.afkAwaySeconds = idleSeconds;
      if (idleSeconds >= state.breakDurationSec && !afkNaturalBreakNotified) {
        afkNaturalBreakNotified = true;
        state.currentWorkRemaining = state.workDurationSec;
        showToast("Natural break completed. Focus timer has been reset.", "check-circle", "default", { nativeOnly: true });
      }
      updateStatusDisplay();
    }
  }

  if (desktopTauri) {
    listenBridgeEvent('breakmark://bg-tick', () => {
      tickWorkClock();
      interventions.tickActiveBreak?.();
      checkBackgroundSecond();
    });
  } else {
    // Check every second for timed-pause expiry and idle threshold in browser mode
    setInterval(checkBackgroundSecond, 1000);
  }

  // Initial State: Start in Ready/Stopped state so timer never auto-starts without user intent
  state.status = 'stopped';
  state.currentWorkRemaining = state.workDurationSec;
  updateStatusDisplay();

  const mainHub = document.getElementById('mainControlHub');
  if (mainHub && !desktopTauri) {
    mainHub.classList.add('hub-animate-in');
  }

  const syncWindowVisibilityClass = (hiddenOverride = null) => {
    const isHidden = typeof hiddenOverride === 'boolean' ? hiddenOverride : document.hidden;
    document.body.classList.toggle('is-window-hidden', isHidden);
    if (desktopTauri) {
      if (isHidden) {
        if (state.workTimerId) {
          clearInterval(state.workTimerId);
          state.workTimerId = null;
        }
        if (state.status !== 'break') {
          suspendAudioContext();
        }
        updateStatusDisplay();
      } else {
        if (state.status === 'running' && !state.workTimerId) {
          state.workTimerId = setInterval(tickWorkClock, 250);
        }
        updateStatusDisplay();
      }
    }
  };
  document.addEventListener('visibilitychange', () => syncWindowVisibilityClass());
  window.addEventListener('focus', () => syncWindowVisibilityClass(false));
  syncWindowVisibilityClass();

  if (desktopTauri) {
    window.addEventListener('breakmark://hub-hidden-local', () => {
      syncWindowVisibilityClass(true);
    });
    listenBridgeEvent('breakmark://hub-visibility', (visible) => {
      syncWindowVisibilityClass(!visible);
    });
    requestAnimationFrame(() => {
      revealMainWindow();
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapApp);
} else {
  bootstrapApp();
}
