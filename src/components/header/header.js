// =========================================================================
// HEADER & WINDOW CONTROLS COMPONENT
// =========================================================================
import './header.css';
import { state } from '../../core/state.js';
import { showToast } from '../../core/toast.js';

export function initHeader() {
  const mainHub = document.getElementById('mainControlHub');
  const taskbarActiveLine = document.getElementById('taskbarActiveLine');
  const btnWinMinimize = document.getElementById('btnWinMinimize');
  const btnWinMaximize = document.getElementById('btnWinMaximize');
  const btnWinClose = document.getElementById('btnWinClose');

  function toggleHubWindow(forceOpen) {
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
        mainHub.classList.add('hidden');
        mainHub.classList.remove('flex');
      }, 150);
      if (taskbarActiveLine) taskbarActiveLine.classList.add('hidden');
    }
  }

  if (btnWinMinimize) {
    btnWinMinimize.addEventListener('click', () => {
      toggleHubWindow(false);
      showToast("FocusUtility minimized to system tray", "minimize-2");
    });
  }

  if (btnWinMaximize) {
    btnWinMaximize.addEventListener('click', () => {
      showToast("Window locked at native 520px adaptive utility geometry", "square");
    });
  }

  if (btnWinClose) {
    btnWinClose.addEventListener('click', () => {
      toggleHubWindow(false);
      showToast("Running quietly in background", "info");
    });
  }

  return { toggleHubWindow };
}
