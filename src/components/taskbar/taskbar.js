// =========================================================================
// WINDOWS 11 TASKBAR, SYSTEM TRAY & CLOCK COMPONENT
// =========================================================================
import './taskbar.css';
import { state } from '../../core/state.js';
import { showToast } from '../../core/toast.js';

export function initTaskbar({ toggleHubWindow, triggerBreak, updateStatusDisplay, pauseForDuration, clearPauseAutoResume, cancelBreak }) {
  const elements = {
    desktopTaskbar: document.getElementById('desktopTaskbar'),
    taskbarAppPill: document.getElementById('taskbarAppPill'),
    taskbarActiveLine: document.getElementById('taskbarActiveLine'),
    previewTileTime: document.getElementById('previewTileTime'),
    previewTileLabel: document.getElementById('previewTileLabel'),
    taskbarStartBtn: document.getElementById('taskbarStartBtn'),
    taskbarWeatherWidget: document.getElementById('taskbarWeatherWidget'),
    systemTrayIcon: document.getElementById('systemTrayIcon'),
    trayStatusDot: document.getElementById('trayStatusDot'),
    trayTooltip: document.getElementById('trayTooltip'),
    trayContextMenu: document.getElementById('trayContextMenu'),
    trayMenuStatusPill: document.getElementById('trayMenuStatusPill'),
    menuItemBreakNow: document.getElementById('menuItemBreakNow'),
    menuPause30m: document.getElementById('menuPause30m'),
    menuPause1h: document.getElementById('menuPause1h'),
    menuPauseTomorrow: document.getElementById('menuPauseTomorrow'),
    menuItemSettings: document.getElementById('menuItemSettings'),
    menuItemQuit: document.getElementById('menuItemQuit'),
    osClockTime: document.getElementById('osClockTime'),
    osClockDate: document.getElementById('osClockDate'),
    osClock: document.getElementById('osClock'),
  };

  // OS Clock ticker
  function updateOSClock() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true });
    const dateStr = now.toLocaleDateString([], { month: '2-digit', day: '2-digit', year: 'numeric' });
    
    if (elements.osClockTime) elements.osClockTime.textContent = timeStr;
    if (elements.osClockDate) elements.osClockDate.textContent = dateStr;
    if (elements.osClock) elements.osClock.textContent = timeStr;
  }
  setInterval(updateOSClock, 1000);
  updateOSClock();

  // App pill click
  if (elements.taskbarAppPill) {
    elements.taskbarAppPill.addEventListener('click', () => {
      toggleHubWindow();
    });
  }

  function updateTrayMenuStatus() {
    if (!elements.trayMenuStatusPill) return;
    const minsLeft = Math.ceil(state.currentWorkRemaining / 60);
    if (state.status === 'running') {
      elements.trayMenuStatusPill.className = "text-[#22c55e] font-medium";
      elements.trayMenuStatusPill.textContent = `● ${minsLeft}m left (Focusing)`;
    } else if (state.status === 'paused') {
      elements.trayMenuStatusPill.className = "text-[#feb635] font-medium";
      elements.trayMenuStatusPill.textContent = `● Paused`;
    } else if (state.status === 'break') {
      elements.trayMenuStatusPill.className = "text-[#38bdf8] font-medium";
      elements.trayMenuStatusPill.textContent = `● Break in progress`;
    } else if (state.status === 'afk') {
      elements.trayMenuStatusPill.className = "text-[#a1a1aa] font-medium";
      elements.trayMenuStatusPill.textContent = `● Idle / Away`;
    } else {
      elements.trayMenuStatusPill.className = "text-[#808080] font-medium";
      elements.trayMenuStatusPill.textContent = `● Ready to focus`;
    }
  }

  // System Tray click: Left-click and Right-click both toggle the quick tray flyout menu
  if (elements.systemTrayIcon) {
    elements.systemTrayIcon.addEventListener('click', (e) => {
      e.stopPropagation();
      updateTrayMenuStatus();
      elements.trayContextMenu.classList.toggle('hidden');
      if (window.lucide) window.lucide.createIcons();
    });

    elements.systemTrayIcon.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      updateTrayMenuStatus();
      elements.trayContextMenu.classList.toggle('hidden');
      if (window.lucide) window.lucide.createIcons();
    });
  }

  // Dismiss context menu on click outside
  window.addEventListener('click', (e) => {
    if (!elements.trayContextMenu.contains(e.target) && e.target !== elements.systemTrayIcon) {
      elements.trayContextMenu.classList.add('hidden');
    }
  });

  // Tray menu items
  if (elements.menuItemBreakNow) {
    elements.menuItemBreakNow.addEventListener('click', () => {
      elements.trayContextMenu.classList.add('hidden');
      triggerBreak(state.tier);
    });
  }

  if (elements.menuPause30m) {
    elements.menuPause30m.addEventListener('click', async () => {
      elements.trayContextMenu.classList.add('hidden');
      state.isBreakPreview = false;
      state.preBreakSnapshot = null;
      if (cancelBreak) await cancelBreak();
      if (state.currentWorkRemaining <= 0) state.currentWorkRemaining = state.workDurationSec;
      if (pauseForDuration) {
        pauseForDuration(30 * 60 * 1000, '30-minute pause ended — work session resumed.');
      } else {
        state.status = 'paused';
        updateStatusDisplay();
      }
      showToast("Timer paused for 30 minutes", "pause", "amber");
    });
  }

  if (elements.menuPause1h) {
    elements.menuPause1h.addEventListener('click', async () => {
      elements.trayContextMenu.classList.add('hidden');
      state.isBreakPreview = false;
      state.preBreakSnapshot = null;
      if (cancelBreak) await cancelBreak();
      if (state.currentWorkRemaining <= 0) state.currentWorkRemaining = state.workDurationSec;
      if (pauseForDuration) {
        pauseForDuration(60 * 60 * 1000, '1-hour pause ended — work session resumed.');
      } else {
        state.status = 'paused';
        updateStatusDisplay();
      }
      showToast("Timer paused for 1 hour", "pause", "amber");
    });
  }

  if (elements.menuPauseTomorrow) {
    elements.menuPauseTomorrow.addEventListener('click', async () => {
      elements.trayContextMenu.classList.add('hidden');
      state.isBreakPreview = false;
      state.preBreakSnapshot = null;
      if (cancelBreak) await cancelBreak();
      if (state.currentWorkRemaining <= 0) state.currentWorkRemaining = state.workDurationSec;
      const now = new Date();
      const tomorrow9am = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9, 0, 0, 0);
      const msUntilTomorrow = Math.max(60 * 1000, tomorrow9am.getTime() - now.getTime());
      if (pauseForDuration) {
        pauseForDuration(msUntilTomorrow, 'Good morning! BreakMark work session resumed.');
      } else {
        state.status = 'paused';
        updateStatusDisplay();
      }
      showToast("Timer paused until tomorrow morning", "moon", "amber");
    });
  }

  if (elements.menuItemSettings) {
    elements.menuItemSettings.addEventListener('click', () => {
      elements.trayContextMenu.classList.add('hidden');
      toggleHubWindow(true);
    });
  }

  if (elements.menuItemQuit) {
    elements.menuItemQuit.addEventListener('click', async () => {
      elements.trayContextMenu.classList.add('hidden');
      toggleHubWindow(false);
      if (clearPauseAutoResume) clearPauseAutoResume();
      if (state.workTimerId) {
        clearInterval(state.workTimerId);
        state.workTimerId = null;
      }
      state.workEndTimestamp = null;
      state.isBreakPreview = false;
      state.preBreakSnapshot = null;
      if (cancelBreak) await cancelBreak();
      if (state.breakTimerId) {
        clearInterval(state.breakTimerId);
        state.breakTimerId = null;
      }
      state.status = 'stopped';
      state.currentWorkRemaining = state.workDurationSec;
      updateStatusDisplay();
      showToast("BreakMark suspended. Click tray to restart.", "power", "red");
    });
  }

  // Taskbar Start & Widgets simulation feedback
  if (elements.taskbarStartBtn) {
    elements.taskbarStartBtn.addEventListener('click', () => {
      showToast("Windows 11 Start Menu simulation", "layout-grid");
    });
  }
  if (elements.taskbarWeatherWidget) {
    elements.taskbarWeatherWidget.addEventListener('click', () => {
      showToast("Windows 11 Widgets: 24°C Partly Cloudy", "cloud-sun");
    });
  }
}
