// =========================================================================
// HEADER & WINDOW CONTROLS COMPONENT
// =========================================================================
import './header.css';
import { state } from '../../core/state.js';
import { showToast } from '../../core/toast.js';
import {
  isTauri,
  startDraggingHub,
  hideHubToTray,
  exitDesktopApp,
} from '../../core/tauri-bridge.js';

export function initHeader(callbacks = {}) {
  const { onStopSession } = callbacks;
  const desktopTauri = isTauri();
  const mainHub = document.getElementById('mainControlHub');
  const taskbarActiveLine = document.getElementById('taskbarActiveLine');
  const btnWinMinimize = document.getElementById('btnWinMinimize');
  const btnWinMaximize = document.getElementById('btnWinMaximize');
  const btnWinClose = document.getElementById('btnWinClose');
  const windowTitleBar = document.getElementById('windowTitleBar');
  const desktopCanvas = document.getElementById('desktopCanvas');

  // Initial Window Positioning: Center horizontally, align nicely vertically (Browser Preview Mode)
  function initWindowPosition() {
    if (desktopTauri || !mainHub || !desktopCanvas) return;
    const canvasRect = desktopCanvas.getBoundingClientRect();
    const hubWidth = 520;
    const hubHeight = 669;
    const initialLeft = Math.max(16, (canvasRect.width - hubWidth) / 2);
    const initialTop = Math.max(16, (canvasRect.height - hubHeight) / 2);

    mainHub.style.left = `${initialLeft}px`;
    mainHub.style.top = `${initialTop}px`;
  }

  // Draggable / Pannable Window Logic via TitleBar
  let isDragging = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;

  if (windowTitleBar && mainHub) {
    if (desktopTauri) {
      windowTitleBar.addEventListener('mousedown', (e) => {
        if (e.button !== 0 || e.target.closest('button')) return;
        e.preventDefault();
        startDraggingHub();
      });
    } else if (desktopCanvas) {
      windowTitleBar.addEventListener('mousedown', (e) => {
        // Don't drag if clicking buttons inside titlebar
        if (e.target.closest('button')) return;

        isDragging = true;
        const rect = mainHub.getBoundingClientRect();
        dragOffsetX = e.clientX - rect.left;
        dragOffsetY = e.clientY - rect.top;

        windowTitleBar.style.cursor = 'grabbing';
        document.body.style.userSelect = 'none';
      });

      window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;

        const canvasRect = desktopCanvas.getBoundingClientRect();
        let newLeft = e.clientX - canvasRect.left - dragOffsetX;
        let newTop = e.clientY - canvasRect.top - dragOffsetY;

        // Bound within desktop canvas
        const maxLeft = canvasRect.width - mainHub.offsetWidth;
        const maxTop = canvasRect.height - 50; // allow bottom to dock above taskbar

        newLeft = Math.max(0, Math.min(newLeft, maxLeft));
        newTop = Math.max(0, Math.min(newTop, maxTop));

        mainHub.style.left = `${newLeft}px`;
        mainHub.style.top = `${newTop}px`;
      });

      window.addEventListener('mouseup', () => {
        if (isDragging) {
          isDragging = false;
          if (windowTitleBar) windowTitleBar.style.cursor = 'move';
          document.body.style.userSelect = '';
        }
      });

      initWindowPosition();
      window.addEventListener('resize', () => {
        if (!isDragging && !mainHub.dataset.hasUserMoved) {
          initWindowPosition();
        }
      });
    }
  }

  function toggleHubWindow(forceOpen) {
    if (desktopTauri) return;

    if (forceOpen === undefined) {
      state.isWindowOpen = !state.isWindowOpen;
    } else {
      state.isWindowOpen = forceOpen;
    }

    if (state.isWindowOpen) {
      mainHub.classList.remove('hidden', 'scale-95', 'opacity-0');
      mainHub.classList.add('flex', 'scale-100', 'opacity-100');
      if (taskbarActiveLine) taskbarActiveLine.classList.remove('hidden');
    } else {
      mainHub.classList.add('scale-95', 'opacity-0');
      setTimeout(() => {
        if (!state.isWindowOpen) {
          mainHub.classList.add('hidden');
          mainHub.classList.remove('flex');
        }
      }, 150);
      if (taskbarActiveLine) taskbarActiveLine.classList.add('hidden');
    }
  }

  if (btnWinMinimize) {
    btnWinMinimize.addEventListener('click', () => {
      if (desktopTauri) {
        hideHubToTray();
        return;
      }
      toggleHubWindow(false);
      showToast("BreakMark minimized to system tray", "minimize-2");
    });
  }

  if (btnWinMaximize) {
    btnWinMaximize.addEventListener('click', () => {
      showToast("Window locked at native 520px adaptive utility geometry", "square");
    });
  }

  if (btnWinClose) {
    btnWinClose.addEventListener('click', async () => {
      if (desktopTauri) {
        if (state.closeToTray) {
          await hideHubToTray();
        } else {
          if (typeof onStopSession === 'function') {
            await onStopSession();
          }
          await exitDesktopApp();
        }
        return;
      }

      toggleHubWindow(false);
      if (state.closeToTray) {
        showToast("BreakMark minimized to tray", "info");
      } else {
        if (typeof onStopSession === 'function') {
          onStopSession();
        }
        showToast("Session stopped. App closed.", "power", "red");
      }
    });
  }

  return { toggleHubWindow };
}
