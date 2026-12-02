// =========================================================================
// INTERVENTIONS CONTROLLER (Tier 1 Ambient, Tier 2 Popup, Tier 3 Timed, Tier 4 Strict)
// =========================================================================
import './interventions.css';
import { state, getActivePrompt, formatTimeDigital } from '../../core/state.js';
import { playTone } from '../../core/audio.js';
import { showToast } from '../../core/toast.js';
import { renderIcons } from '../../core/icons.js';
import {
  isTauri,
  getCurrentWindowLabel,
  openBreakOverlay,
  showOverlayWindow,
  toggleMediaPlayback,
  syncOverlayMonitors,
  focusBreakOverlay,
  closeBreakOverlay,
  emitToWindow,
  listenBridgeEvent,
} from '../../core/tauri-bridge.js';

function getInterventionElements() {
  return {
    ambientEdgeOverlay: document.getElementById('ambientEdgeOverlay'),
    tier2PopupModal: document.getElementById('tier2PopupModal'),
    tier2TipTitle: document.getElementById('tier2TipTitle'),
    btnTier2GotIt: document.getElementById('btnTier2GotIt'),
    tier3TimedModal: document.getElementById('tier3TimedModal'),
    tier3Card: document.getElementById('tier3Card'),
    tier3TimeLeft: document.getElementById('tier3TimeLeft'),
    tier3ProgressBar: document.getElementById('tier3ProgressBar'),
    tier3TipText: document.getElementById('tier3TipText'),
    btnTier3Skip: document.getElementById('btnTier3Skip'),
    tier4StrictOverlay: document.getElementById('tier4StrictOverlay'),
    tier4Card: document.getElementById('tier4Card'),
    tier4BorderOverlay: document.getElementById('tier4BorderOverlay'),
    tier4Headline: document.getElementById('tier4Headline'),
    tier4TimeLeft: document.getElementById('tier4TimeLeft'),
    tier4EscRing: document.getElementById('tier4EscRing'),
    tier4KeyWrap: document.getElementById('tier4KeyWrap'),
    backdropScrimOverlay: document.getElementById('backdropScrimOverlay'),
  };
}

function handleTabFocusTrap(e, activeModal) {
  if (!activeModal || e.key !== 'Tab') return;
  const focusables = Array.from(
    activeModal.querySelectorAll(
      'button:not([disabled]), [tabindex]:not([tabindex="-1"]), a[href], input:not([disabled])'
    )
  );
  if (focusables.length === 0) {
    e.preventDefault();
    return;
  }

  const first = focusables[0];
  const last = focusables[focusables.length - 1];

  if (e.shiftKey) {
    if (document.activeElement === first || !activeModal.contains(document.activeElement)) {
      e.preventDefault();
      last.focus();
    }
  } else if (document.activeElement === last || !activeModal.contains(document.activeElement)) {
    e.preventDefault();
    first.focus();
  }
}

const REST_EYES_MARKUP =
  '<span class="bm-rest-eyes-content"><i data-lucide="eye" class="w-6 h-6 shrink-0"></i><span>Rest your eyes</span></span>';

function showRestEyesTitle(titleEl) {
  if (!titleEl) return;
  if (!titleEl.classList.contains('bm-rest-eyes-active')) {
    const lockedHeight = titleEl.offsetHeight;
    if (lockedHeight > 0) {
      titleEl.style.minHeight = `${lockedHeight}px`;
    }
    titleEl.classList.add('bm-rest-eyes-active');
  }
  titleEl.innerHTML = REST_EYES_MARKUP;
  renderIcons(titleEl);
}

function restoreRestEyesTitle(titleEl, originalText) {
  if (!titleEl) return;
  titleEl.classList.remove('bm-rest-eyes-active');
  titleEl.style.minHeight = '';
  if (typeof originalText === 'string') {
    titleEl.textContent = originalText;
  }
}

function createTier3CheatingDetector({ getModal, getCard, getTip, getProgressBar, getSkipButton, isCompleting }) {
  let cheatingTimer = null;
  let cheatingActive = false;
  let isHoveringSkip = false;
  let originalPrompt = '';
  let lastPointerX = null;
  let lastPointerY = null;
  let openedAt = 0;
  let suppressMoveUntil = 0;

  function revertNow(fallbackPrompt = '') {
    if (cheatingTimer) {
      clearTimeout(cheatingTimer);
      cheatingTimer = null;
    }
    cheatingActive = false;
    const cardEl = getCard?.();
    if (cardEl) cardEl.classList.remove('is-skip-hover');
    const barEl = getProgressBar();
    if (barEl) barEl.classList.remove('progress-cheating-pulse');
    const tipEl = getTip();
    if (tipEl) {
      restoreRestEyesTitle(tipEl, originalPrompt || fallbackPrompt || '');
    }
  }

  function activateVisual(fallbackPrompt = '', { useAmberPulse = true } = {}) {
    const tipEl = getTip();
    const barEl = getProgressBar();
    if (!tipEl || !barEl || isCompleting()) return false;
    if (!cheatingActive) {
      cheatingActive = true;
      if (!originalPrompt) {
        originalPrompt = tipEl.textContent?.trim() || fallbackPrompt || '';
      }
      showRestEyesTitle(tipEl);
    }
    if (useAmberPulse) {
      barEl.classList.add('progress-cheating-pulse');
    } else {
      barEl.classList.remove('progress-cheating-pulse');
    }
    return true;
  }

  function trigger(fallbackPrompt = '') {
    if (!activateVisual(fallbackPrompt, { useAmberPulse: !isHoveringSkip })) return;
    if (cheatingTimer) {
      clearTimeout(cheatingTimer);
      cheatingTimer = null;
    }
    // Keep active while hovering Skip Break; otherwise revert after 1.5s of calm
    if (!isHoveringSkip) {
      cheatingTimer = setTimeout(() => {
        if (!isHoveringSkip) {
          revertNow(fallbackPrompt);
        }
      }, 1500);
    }
  }

  function onSkipEnter() {
    const modal = getModal();
    if (!modal || modal.classList.contains('hidden') || isCompleting()) return;
    isHoveringSkip = true;
    if (cheatingTimer) {
      clearTimeout(cheatingTimer);
      cheatingTimer = null;
    }
    const cardEl = getCard?.();
    if (cardEl) cardEl.classList.add('is-skip-hover');
    activateVisual(originalPrompt, { useAmberPulse: false });
  }

  function onSkipLeave() {
    isHoveringSkip = false;
    lastPointerX = null;
    lastPointerY = null;
    suppressMoveUntil = Date.now() + 1200;
    revertNow(originalPrompt);
  }

  function onPointerMove(e) {
    const modal = getModal();
    if (!modal || modal.classList.contains('hidden') || isCompleting()) return;
    if (isHoveringSkip) return;
    const now = Date.now();
    if (now - openedAt < 600 || now < suppressMoveUntil) {
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      return;
    }

    if (lastPointerX === null || lastPointerY === null) {
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      return;
    }

    const dx = Math.abs(e.clientX - lastPointerX);
    const dy = Math.abs(e.clientY - lastPointerY);
    if (dx >= 14 || dy >= 14) {
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      trigger(originalPrompt);
    }
  }

  function onKeyDown(e) {
    const modal = getModal();
    if (!modal || modal.classList.contains('hidden') || isCompleting()) return;
    if (Date.now() - openedAt < 600) return;

    const ignoredKeys = ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab', 'Escape'];
    if (ignoredKeys.includes(e.key)) return;

    trigger(originalPrompt);
  }

  function start(promptText) {
    clear();
    openedAt = Date.now();
    originalPrompt = promptText || '';
    lastPointerX = null;
    lastPointerY = null;
    isHoveringSkip = false;
    suppressMoveUntil = 0;
    window.addEventListener('mousemove', onPointerMove, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    const skipBtn = getSkipButton?.();
    if (skipBtn) {
      skipBtn.addEventListener('mouseenter', onSkipEnter);
      skipBtn.addEventListener('mouseleave', onSkipLeave);
    }
  }

  function clear() {
    if (cheatingTimer) {
      clearTimeout(cheatingTimer);
      cheatingTimer = null;
    }
    window.removeEventListener('mousemove', onPointerMove);
    window.removeEventListener('keydown', onKeyDown);
    const skipBtn = getSkipButton?.();
    if (skipBtn) {
      skipBtn.removeEventListener('mouseenter', onSkipEnter);
      skipBtn.removeEventListener('mouseleave', onSkipLeave);
    }
    cheatingActive = false;
    isHoveringSkip = false;
    lastPointerX = null;
    lastPointerY = null;
    openedAt = 0;
    suppressMoveUntil = 0;
    const cardEl = getCard?.();
    if (cardEl) cardEl.classList.remove('is-skip-hover');
    const barEl = getProgressBar();
    if (barEl) barEl.classList.remove('progress-cheating-pulse');
    const tipEl = getTip();
    if (tipEl) {
      restoreRestEyesTitle(tipEl, originalPrompt || undefined);
    }
    originalPrompt = '';
  }

  return {
    start,
    clear,
    trigger,
  };
}

function createTier4RestEyesController({ getHeadline }) {
  let originalPrompt = '';
  let isActive = false;

  function setPrompt(promptText) {
    clear({ restore: false });
    originalPrompt = promptText || '';
  }

  function activate() {
    const el = getHeadline();
    if (!el || isActive) return;
    if (!originalPrompt) {
      originalPrompt = el.textContent?.trim() || '';
    }
    isActive = true;
    showRestEyesTitle(el);
  }

  function deactivate() {
    if (!isActive) return;
    isActive = false;
    restoreRestEyesTitle(getHeadline(), originalPrompt);
  }

  function clear({ restore = true } = {}) {
    const el = getHeadline();
    if (el) {
      if (restore && originalPrompt) {
        restoreRestEyesTitle(el, originalPrompt);
      } else {
        el.classList.remove('bm-rest-eyes-active');
        el.style.minHeight = '';
      }
    }
    isActive = false;
    if (restore) {
      originalPrompt = '';
    }
  }

  return {
    setPrompt,
    activate,
    deactivate,
    clear,
  };
}

export function initInterventions({
  onBreakComplete,
  onPreviewComplete,
  updateStatusDisplay,
  pauseForDuration,
  clearPauseAutoResume,
}) {
  const desktopTauri = isTauri();
  const elements = getInterventionElements();

  let tier3Completing = false;

  const tier3CheatingDetector = createTier3CheatingDetector({
    getModal: () => elements.tier3TimedModal,
    getCard: () => elements.tier3Card,
    getTip: () => elements.tier3TipText,
    getProgressBar: () => elements.tier3ProgressBar,
    getSkipButton: () => elements.btnTier3Skip,
    isCompleting: () => tier3Completing || state.status !== 'break' || state.activeBreakTier !== 3,
  });

  const tier4RestEyes = createTier4RestEyesController({
    getHeadline: () => elements.tier4Headline,
  });
  let lastFocusedElement = null;
  let focusDelayTimerId = null;
  let tier1Timeout = null;
  let tier2AbandonTimer = null;
  let tier3FinishTimeout = null;
  let tier2GuardTimeout = null;
  let monitorSyncTimer = null;
  let overlayRunSeq = 0;
  let activeOverlayPayload = null;
  let activeOverlayLabel = null;
  let activeBreakTicker = null;
  let isSettlingBreak = false;
  let mediaWasPausedForBreak = false;
  const readyOverlayLabels = new Set();
  let pendingReadyResolvers = [];

  function resolveOverlayReady(label) {
    if (label) readyOverlayLabels.add(label);
    const remaining = [];
    const waiters = pendingReadyResolvers.splice(0, pendingReadyResolvers.length);
    waiters.forEach((waiter) => {
      if (!waiter.targetLabel || !label || waiter.targetLabel === label) {
        waiter.resolve();
      } else {
        remaining.push(waiter);
      }
    });
    pendingReadyResolvers.push(...remaining);
  }

  function waitForOverlayReady(targetLabel, timeoutMs = 3000) {
    if (targetLabel && readyOverlayLabels.has(targetLabel)) {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(done, timeoutMs);
      pendingReadyResolvers.push({ targetLabel, resolve: done });
    });
  }

  function trapFocusInModal(modalElement, initialFocusElement) {
    lastFocusedElement = document.activeElement;
    if (focusDelayTimerId) {
      clearTimeout(focusDelayTimerId);
      focusDelayTimerId = null;
    }
    const target = initialFocusElement || modalElement;
    if (target && typeof target.focus === 'function') {
      focusDelayTimerId = setTimeout(() => {
        focusDelayTimerId = null;
        try {
          target.focus();
        } catch (_) {}
      }, 350);
    }
  }

  function releaseFocusFromModal() {
    if (focusDelayTimerId) {
      clearTimeout(focusDelayTimerId);
      focusDelayTimerId = null;
    }
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      try {
        lastFocusedElement.focus();
      } catch (_) {}
      lastFocusedElement = null;
    }
  }

  function resetTier4CardVisuals() {
    if (elements.tier4EscRing) {
      elements.tier4EscRing.style.strokeDashoffset = '188.5';
    }
    if (elements.tier4Card) {
      elements.tier4Card.style.background = 'var(--bm-tier-card-glow)';
      elements.tier4Card.classList.remove('is-holding-esc');
    }
    if (elements.tier4BorderOverlay) {
      elements.tier4BorderOverlay.style.background = 'var(--bm-modal-border)';
    }
    if (elements.tier4KeyWrap) {
      elements.tier4KeyWrap.classList.remove('is-holding-esc');
    }
  }

  function clearBreakTimers({ keepSettling = false } = {}) {
    if (tier1Timeout) {
      clearTimeout(tier1Timeout);
      tier1Timeout = null;
    }
    if (tier2AbandonTimer) {
      clearTimeout(tier2AbandonTimer);
      tier2AbandonTimer = null;
    }
    if (tier3FinishTimeout) {
      clearTimeout(tier3FinishTimeout);
      tier3FinishTimeout = null;
    }
    if (tier2GuardTimeout) {
      clearTimeout(tier2GuardTimeout);
      tier2GuardTimeout = null;
    }
    if (focusDelayTimerId) {
      clearTimeout(focusDelayTimerId);
      focusDelayTimerId = null;
    }
    if (monitorSyncTimer) {
      clearInterval(monitorSyncTimer);
      monitorSyncTimer = null;
    }
    if (state.breakTimerId) {
      clearInterval(state.breakTimerId);
      state.breakTimerId = null;
    }
    if (state.escHoldTimerId) {
      clearInterval(state.escHoldTimerId);
      state.escHoldTimerId = null;
    }
    tier3Completing = false;
    tier3CheatingDetector.clear();
    tier4RestEyes.clear();
    if (!keepSettling) {
      isSettlingBreak = false;
    }
    activeBreakTicker = null;
  }

  function finishBreakOutcome({
    outcome = 'complete',
    toastMsg = null,
    toastIcon = 'check-circle',
    toastType = 'default',
  } = {}) {
    isSettlingBreak = false;
    state.activeBreakTier = null;
    if (mediaWasPausedForBreak) {
      toggleMediaPlayback();
      mediaWasPausedForBreak = false;
    }
    if (state.isBreakPreview) {
      const snap = state.preBreakSnapshot;
      state.isBreakPreview = false;
      state.preBreakSnapshot = null;

      if (typeof onPreviewComplete === 'function') {
        onPreviewComplete(snap, outcome);
      }
      return;
    }

    if (outcome === 'emergency-exit') {
      state.currentWorkRemaining = state.workDurationSec;
      if (pauseForDuration) {
        pauseForDuration(10 * 60 * 1000, '10-minute grace period ended — focus session resumed.');
      } else {
        state.status = 'paused';
        if (updateStatusDisplay) updateStatusDisplay();
      }
      showToast("Emergency unlock: Break skipped. Timer paused for 10m.", "alert-triangle", "amber");
      return;
    }

    state.currentWorkRemaining = state.workDurationSec;
    if (onBreakComplete) onBreakComplete();

    if (outcome === 'complete' && toastMsg) {
      showToast(toastMsg, toastIcon, toastType, { osNotify: true });
    }
  }

  function openModalAnimated(modalEl, initialFocusEl) {
    if (!modalEl) return;
    modalEl.classList.remove('hidden', 'modal-exit');
    modalEl.classList.add('flex', 'modal-enter');
    renderIcons(modalEl);
    if (initialFocusEl) {
      trapFocusInModal(modalEl, initialFocusEl);
    }
  }

  function closeModalAnimated(modalEl, onClosed) {
    if (!modalEl || modalEl.classList.contains('hidden')) {
      if (onClosed) onClosed();
      return;
    }
    modalEl.classList.remove('modal-enter');
    modalEl.classList.add('modal-exit');
    setTimeout(() => {
      modalEl.classList.add('hidden');
      modalEl.classList.remove('flex', 'modal-exit');
      releaseFocusFromModal();
      if (onClosed) onClosed();
    }, 320);
  }

  async function closeDesktopOverlay(runId = null) {
    const targetLabel = activeOverlayLabel;
    activeOverlayLabel = null;
    if (targetLabel) {
      readyOverlayLabels.delete(targetLabel);
      await emitToWindow(
        targetLabel,
        'breakmark://hide-overlay',
        runId !== null ? { runId } : {}
      );
      // Wait for exit animation to play out smoothly (320ms matches .modal-exit)
      await new Promise((r) => setTimeout(r, 320));
    }
    await closeBreakOverlay();
  }

  async function cancelActiveBreak() {
    overlayRunSeq++;
    clearBreakTimers();
    state.activeBreakTier = null;
    activeOverlayPayload = null;
    resolveOverlayReady(null);

    if (mediaWasPausedForBreak) {
      toggleMediaPlayback();
      mediaWasPausedForBreak = false;
    }

    if (desktopTauri) {
      await closeDesktopOverlay();
      return;
    }

    if (elements.ambientEdgeOverlay) {
      elements.ambientEdgeOverlay.classList.remove('opacity-100', 'ambient-screen-pulse');
      elements.ambientEdgeOverlay.classList.add('opacity-0');
    }
    closeModalAnimated(elements.tier2PopupModal);
    closeModalAnimated(elements.tier3TimedModal);
    closeModalAnimated(elements.tier4StrictOverlay);
    resetTier4CardVisuals();
    releaseFocusFromModal();
  }

  async function triggerBreakSession(tier, { isPreview = false } = {}) {
    if (state.status === 'break' && !state.isBreakPreview) {
      return;
    }

    clearBreakTimers();

    if (state.status !== 'break') {
      let capturedRemaining = state.currentWorkRemaining;
      if (state.status === 'running' && state.workEndTimestamp) {
        capturedRemaining = Math.max(
          1,
          Math.ceil((state.workEndTimestamp - Date.now()) / 1000)
        );
      }

      if (isPreview) {
        state.preBreakSnapshot = {
          status: state.status,
          remaining: capturedRemaining,
          pauseEndTimestamp: state.pauseEndTimestamp,
        };
      }
    }

    if (!isPreview) {
      state.preBreakSnapshot = null;
      if (clearPauseAutoResume) clearPauseAutoResume();
    }

    if (state.workTimerId) {
      clearInterval(state.workTimerId);
      state.workTimerId = null;
    }
    state.workEndTimestamp = null;
    state.isBreakPreview = Boolean(isPreview);

    const runId = ++overlayRunSeq;

    state.status = 'break';
    state.activeBreakTier = tier;
    if (updateStatusDisplay) updateStatusDisplay();

    if (state.pauseMediaOnBreak && (tier === 4 || state.tier === 4)) {
      toggleMediaPlayback();
      mediaWasPausedForBreak = true;
    }

    // 1. Play Start Alert chime
    playTone(state.startSound, state.startVolume);

    const currentPrompt = getActivePrompt();

    if (desktopTauri) {
      const coverAllMonitors = tier === 4;
      const ignoreCursor = tier === 1;
      const focusable = tier !== 1;

      activeOverlayPayload = {
        runId,
        tier,
        prompt: currentPrompt,
        timeLeftSec: state.breakDurationSec,
        totalDurationSec: state.breakDurationSec,
      };

      const { label, alreadyExisted } = await openBreakOverlay({
        ignoreCursor,
        focusable,
        coverAllMonitors,
      });

      if (overlayRunSeq !== runId || state.status !== 'break') {
        if (label && !alreadyExisted) await closeBreakOverlay();
        return;
      }

      if (!label) {
        clearBreakTimers();
        activeOverlayPayload = null;
        await closeBreakOverlay();
        if (overlayRunSeq !== runId || state.status !== 'break') return;
        finishBreakOutcome({ outcome: state.isBreakPreview ? 'skip' : 'complete' });
        showToast('Could not open break overlay window.', 'alert-triangle', 'amber');
        return;
      }

      activeOverlayLabel = label;

      if (!alreadyExisted) {
        await waitForOverlayReady(label, 3000);
      }

      if (state.status !== 'break' || !activeOverlayPayload || activeOverlayPayload.runId !== runId) {
        return;
      }

      await emitToWindow(label, 'breakmark://show-overlay', activeOverlayPayload);
      if (overlayRunSeq !== runId || state.status !== 'break' || !activeOverlayPayload || activeOverlayPayload.runId !== runId) {
        return;
      }

      let lastMonitorSyncAt = Date.now();
      const maybeSyncMonitors = () => {
        if (tier < 2 || state.status !== 'break' || overlayRunSeq !== runId) return;
        const now = Date.now();
        if (now - lastMonitorSyncAt >= 2000) {
          lastMonitorSyncAt = now;
          syncOverlayMonitors({ ignoreCursor, focusable, coverAllMonitors });
        }
      };

      if (tier >= 2) {
        monitorSyncTimer = setInterval(() => {
          if (state.status !== 'break' || overlayRunSeq !== runId) {
            clearInterval(monitorSyncTimer);
            monitorSyncTimer = null;
            return;
          }
          maybeSyncMonitors();
        }, 2000);
      }

      if (tier === 1) {
        if (!isPreview) {
          showToast("Time for a micro-break! Look 20ft away for 20 seconds.", "coffee", "default", { osNotify: true });
        }
        const tier1EndAt = Date.now() + 1850;
        const completeTier1 = async () => {
          if (isSettlingBreak || state.status !== 'break' || overlayRunSeq !== runId) return;
          isSettlingBreak = true;
          clearBreakTimers({ keepSettling: true });
          activeOverlayPayload = null;
          await closeDesktopOverlay(runId);
          if (overlayRunSeq !== runId || state.status !== 'break') {
            return;
          }
          finishBreakOutcome({
            outcome: 'complete',
            toastMsg: "Session refreshed. Ambient flow unbroken.",
            toastIcon: "sparkles",
          });
        };
        activeBreakTicker = () => {
          if (Date.now() >= tier1EndAt) {
            completeTier1();
          }
        };
        tier1Timeout = setTimeout(completeTier1, 1850);
      } else if (tier === 2) {
        const tier2AbandonAt = Date.now() + 60000;
        const abandonTier2 = async () => {
          if (isSettlingBreak || state.status !== 'break' || state.activeBreakTier !== 2 || overlayRunSeq !== runId) {
            return;
          }
          isSettlingBreak = true;
          clearBreakTimers({ keepSettling: true });
          activeOverlayPayload = null;
          await closeDesktopOverlay(runId);
          if (overlayRunSeq !== runId || state.status !== 'break') {
            return;
          }
          finishBreakOutcome({
            outcome: 'abandon',
            toastMsg: "Break modal dismissed after 60s inactivity (Burn-in prevention)",
            toastIcon: "info",
          });
        };
        activeBreakTicker = () => {
          maybeSyncMonitors();
          if (Date.now() >= tier2AbandonAt) {
            abandonTier2();
          }
        };
        tier2AbandonTimer = setTimeout(abandonTier2, 60000);
      } else if (tier === 3 || tier === 4) {
        const totalDuration = state.breakDurationSec;
        state.currentBreakRemaining = totalDuration;
        const durationMs = totalDuration * 1000;
        const breakEndAt = Date.now() + durationMs;
        let lastBreakTickAt = Date.now();
        let tier3CompleteAt = null;
        const tickMs = 250;

        const completeTier3Desktop = async () => {
          if (isSettlingBreak || overlayRunSeq !== runId || state.status !== 'break') return;
          isSettlingBreak = true;
          clearBreakTimers({ keepSettling: true });
          activeOverlayPayload = null;
          await closeDesktopOverlay(runId);
          if (overlayRunSeq !== runId || state.status !== 'break') {
            return;
          }
          finishBreakOutcome({ outcome: 'complete' });
        };

        const tickTimedBreakDesktop = async () => {
          if (state.status !== 'break' || overlayRunSeq !== runId) {
            clearBreakTimers();
            return;
          }
          if (isSettlingBreak) return;

          maybeSyncMonitors();

          if (tier3Completing && tier3CompleteAt !== null) {
            if (Date.now() >= tier3CompleteAt) {
              await completeTier3Desktop();
            }
            return;
          }

          const now = Date.now();
          const tickDelta = now - lastBreakTickAt;
          lastBreakTickAt = now;

          // Sleep / lid-close mid-break safeguard (90s avoids false triggers from Chromium throttling)
          if (tickDelta > 90000) {
            isSettlingBreak = true;
            clearBreakTimers({ keepSettling: true });
            activeOverlayPayload = null;
            await closeDesktopOverlay(runId);
            if (overlayRunSeq !== runId || state.status !== 'break') {
              return;
            }
            finishBreakOutcome({ outcome: 'sleep' });
            return;
          }

          const nextRemaining = Math.max(
            0,
            Math.ceil((breakEndAt - now) / 1000)
          );

          if (nextRemaining !== state.currentBreakRemaining) {
            state.currentBreakRemaining = nextRemaining;
            if (activeOverlayPayload && activeOverlayPayload.runId === runId) {
              activeOverlayPayload.timeLeftSec = nextRemaining;
            }
            if (activeOverlayLabel) {
              emitToWindow(activeOverlayLabel, 'breakmark://break-tick', {
                runId,
                tier,
                remaining: nextRemaining,
                totalDuration,
              });
            }
          }

          if (nextRemaining === 0) {
            if (state.breakTimerId) {
              clearInterval(state.breakTimerId);
              state.breakTimerId = null;
            }
            playTone(state.endSound, state.endVolume);

            if (tier === 3) {
              tier3Completing = true;
              tier3CompleteAt = Date.now() + 600;
              if (!state.isBreakPreview) {
                showToast("Break complete! Ready to refocus.", "check-circle", "default", { osNotify: true });
              }
              tier3FinishTimeout = setTimeout(completeTier3Desktop, 600);
            } else {
              isSettlingBreak = true;
              clearBreakTimers({ keepSettling: true });
              activeOverlayPayload = null;
              await closeDesktopOverlay(runId);
              if (overlayRunSeq !== runId || state.status !== 'break') {
                return;
              }
              finishBreakOutcome({
                outcome: 'complete',
                toastMsg: "Strict break elapsed. Display unlocked.",
                toastIcon: "shield-check",
              });
            }
          }
        };

        activeBreakTicker = tickTimedBreakDesktop;
        state.breakTimerId = setInterval(tickTimedBreakDesktop, tickMs);
      }
      return;
    }

    if (tier === 1) {
      if (!isPreview) {
        showToast("Time for a micro-break! Look 20ft away for 20 seconds.", "coffee", "default", { osNotify: true });
      }
      // TIER 1: AMBIENT NUDGE (1.8s Realme-Style Center-Out Organic Edge Breath)
      elements.ambientEdgeOverlay.classList.remove('opacity-0');
      elements.ambientEdgeOverlay.classList.add('opacity-100', 'ambient-screen-pulse');

      tier1Timeout = setTimeout(() => {
        tier1Timeout = null;
        if (state.status !== 'break' || overlayRunSeq !== runId) return;
        elements.ambientEdgeOverlay.classList.remove('opacity-100', 'ambient-screen-pulse');
        elements.ambientEdgeOverlay.classList.add('opacity-0');

        finishBreakOutcome({
          outcome: 'complete',
          toastMsg: "Session refreshed. Ambient flow unbroken.",
          toastIcon: "sparkles",
        });
      }, 1850);

    } else if (tier === 2) {
      // TIER 2: POPUP MODAL (300ms Anti-Twitch Guard & 60s Abandonment Burn-In Guard)
      elements.tier2TipTitle.textContent = currentPrompt;
      openModalAnimated(elements.tier2PopupModal, elements.btnTier2GotIt);

      elements.btnTier2GotIt.disabled = true;
      elements.btnTier2GotIt.classList.add('opacity-50', 'cursor-not-allowed');

      tier2GuardTimeout = setTimeout(() => {
        tier2GuardTimeout = null;
        if (state.status !== 'break' || overlayRunSeq !== runId) return;
        elements.btnTier2GotIt.disabled = false;
        elements.btnTier2GotIt.classList.remove('opacity-50', 'cursor-not-allowed');
        elements.btnTier2GotIt.focus();
      }, 300);

      // Flow 4 Safeguard: Abandoned Mid-Break - auto close card after 60s of zero input
      tier2AbandonTimer = setTimeout(() => {
        tier2AbandonTimer = null;
        if (state.status === 'break' && overlayRunSeq === runId && !elements.tier2PopupModal.classList.contains('hidden')) {
          dismissTier2Popup({ outcome: 'abandon' });
        }
      }, 60000);

    } else if (tier === 3) {
      // TIER 3: TIMED BREAK CARD
      const totalDuration = state.breakDurationSec;
      state.currentBreakRemaining = totalDuration;
      tier3Completing = false;

      elements.tier3TipText.textContent = currentPrompt;
      elements.tier3TimeLeft.textContent = formatTimeDigital(totalDuration);
      elements.tier3ProgressBar.style.width = '0%';

      openModalAnimated(elements.tier3TimedModal, elements.btnTier3Skip);
      tier3CheatingDetector.start(currentPrompt);

      const durationMs = totalDuration * 1000;
      const breakEndAt = Date.now() + durationMs;
      let lastBreakTickAt = Date.now();
      const tickMs = 250;

      state.breakTimerId = setInterval(() => {
        if (state.status !== 'break' || overlayRunSeq !== runId) {
          clearBreakTimers();
          return;
        }

        const now = Date.now();
        const tickDelta = now - lastBreakTickAt;
        lastBreakTickAt = now;

        if (tickDelta > 90000) {
          clearBreakTimers();
          elements.tier3TimedModal.classList.add('hidden');
          elements.tier3TimedModal.classList.remove('flex');
          releaseFocusFromModal();
          finishBreakOutcome({ outcome: 'sleep' });
          return;
        }

        const nextRemaining = Math.max(
          0,
          Math.ceil((breakEndAt - now) / 1000)
        );

        if (nextRemaining !== state.currentBreakRemaining) {
          state.currentBreakRemaining = nextRemaining;
          elements.tier3TimeLeft.textContent = formatTimeDigital(nextRemaining);

          const elapsed = totalDuration - nextRemaining;
          const pct = Math.min(100, (elapsed / Math.max(1, totalDuration)) * 100);
          elements.tier3ProgressBar.style.width = `${pct}%`;
        }

        if (nextRemaining === 0) {
          clearBreakTimers();
          tier3Completing = true;
          playTone(state.endSound, state.endVolume);
          if (!state.isBreakPreview) {
            showToast("Break complete! Ready to refocus.", "check-circle", "default", { osNotify: true });
          }

          tier3FinishTimeout = setTimeout(() => {
            tier3FinishTimeout = null;
            tier3Completing = false;
    tier3CheatingDetector.clear();
            if (state.status !== 'break' || overlayRunSeq !== runId) return;
            closeModalAnimated(elements.tier3TimedModal, () => {
              finishBreakOutcome({ outcome: 'complete' });
            });
          }, 600);
        }
      }, tickMs);

    } else if (tier === 4) {
      // TIER 4: STRICT LOCKOUT OVERLAY
      const totalDuration = state.breakDurationSec;
      state.currentBreakRemaining = totalDuration;
      tier4RestEyes.setPrompt(currentPrompt);
      if (elements.tier4Headline) elements.tier4Headline.textContent = currentPrompt;
      elements.tier4TimeLeft.textContent = formatTimeDigital(totalDuration);
      elements.tier4EscRing.style.strokeDashoffset = '188.5';

      openModalAnimated(elements.tier4StrictOverlay);

      const durationMs = totalDuration * 1000;
      const breakEndAt = Date.now() + durationMs;
      let lastBreakTickAt = Date.now();
      const tickMs = 250;

      state.breakTimerId = setInterval(() => {
        if (state.status !== 'break' || overlayRunSeq !== runId) {
          clearBreakTimers();
          return;
        }

        const now = Date.now();
        const tickDelta = now - lastBreakTickAt;
        lastBreakTickAt = now;

        if (tickDelta > 90000) {
          clearBreakTimers();
          closeModalAnimated(elements.tier4StrictOverlay, () => {
            resetTier4CardVisuals();
            finishBreakOutcome({ outcome: 'sleep' });
          });
          return;
        }

        const nextRemaining = Math.max(
          0,
          Math.ceil((breakEndAt - now) / 1000)
        );

        if (nextRemaining !== state.currentBreakRemaining) {
          state.currentBreakRemaining = nextRemaining;
          elements.tier4TimeLeft.textContent = formatTimeDigital(nextRemaining);
        }

        if (nextRemaining === 0) {
          clearBreakTimers();
          playTone(state.endSound, state.endVolume);
          closeModalAnimated(elements.tier4StrictOverlay, () => {
            resetTier4CardVisuals();
            finishBreakOutcome({
              outcome: 'complete',
              toastMsg: "Strict break elapsed. Display unlocked.",
              toastIcon: "shield-check",
            });
          });
        }
      }, tickMs);
    }
  }

  async function dismissTier2Popup({ outcome = 'dismiss' } = {}) {
    if (desktopTauri) {
      if (isSettlingBreak || state.status !== 'break' || state.activeBreakTier !== 2) return;
      const expectedRunId = overlayRunSeq;
      isSettlingBreak = true;
      clearBreakTimers({ keepSettling: true });
      activeOverlayPayload = null;
      await closeDesktopOverlay(expectedRunId);
      if (overlayRunSeq !== expectedRunId || state.status !== 'break') return;
      finishBreakOutcome({
        outcome,
        toastMsg:
          outcome === 'abandon'
            ? "Break modal dismissed after 60s inactivity (Burn-in prevention)"
            : "Session refreshed: Focusing started",
        toastIcon: outcome === 'abandon' ? "info" : "clock",
      });
      return;
    }

    if (outcome !== 'abandon' && elements.btnTier2GotIt.disabled) return;
    clearBreakTimers();
    closeModalAnimated(elements.tier2PopupModal, () => {
      finishBreakOutcome({
        outcome,
        toastMsg:
          outcome === 'abandon'
            ? "Break modal dismissed after 60s inactivity (Burn-in prevention)"
            : "Session refreshed: Focusing started",
        toastIcon: outcome === 'abandon' ? "info" : "clock",
      });
    });
  }

  async function skipTier3Break() {
    if (desktopTauri) {
      if (isSettlingBreak || state.status !== 'break' || state.activeBreakTier !== 3 || tier3Completing) return;
      const expectedRunId = overlayRunSeq;
      isSettlingBreak = true;
      clearBreakTimers({ keepSettling: true });
      activeOverlayPayload = null;
      await closeDesktopOverlay(expectedRunId);
      if (overlayRunSeq !== expectedRunId || state.status !== 'break') return;
      finishBreakOutcome({
        outcome: 'skip',
        toastMsg: "Break skipped: Work timer reset",
        toastIcon: "skip-forward",
        toastType: "amber",
      });
      return;
    }

    if (state.status !== 'break' || state.activeBreakTier !== 3 || tier3Completing) return;
    clearBreakTimers();
    closeModalAnimated(elements.tier3TimedModal, () => {
      finishBreakOutcome({
        outcome: 'skip',
        toastMsg: "Break skipped: Work timer reset",
        toastIcon: "skip-forward",
        toastType: "amber",
      });
    });
  }

  async function emergencyExitTier4() {
    if (isSettlingBreak || state.status !== 'break' || state.activeBreakTier !== 4) return;
    const expectedRunId = overlayRunSeq;
    isSettlingBreak = true;
    clearBreakTimers({ keepSettling: true });
    activeOverlayPayload = null;
    await closeDesktopOverlay(expectedRunId);
    if (overlayRunSeq !== expectedRunId || state.status !== 'break') return;
    finishBreakOutcome({ outcome: 'emergency-exit' });
  }

  if (desktopTauri) {
    listenBridgeEvent('breakmark://overlay-ready', (payload) => {
      const label = payload?.label || null;
      resolveOverlayReady(label);
      if (
        state.status === 'break' &&
        activeOverlayPayload &&
        activeOverlayLabel &&
        (!label || label === activeOverlayLabel)
      ) {
        emitToWindow(activeOverlayLabel, 'breakmark://show-overlay', {
          ...activeOverlayPayload,
          timeLeftSec:
            state.activeBreakTier >= 3
              ? state.currentBreakRemaining
              : activeOverlayPayload.timeLeftSec,
        });
      }
    });

    listenBridgeEvent('breakmark://overlay-action', (payload) => {
      const action = payload?.action;
      if (action === 'dismiss-tier2') {
        dismissTier2Popup({ outcome: 'dismiss' });
      } else if (action === 'skip-tier3') {
        skipTier3Break();
      } else if (action === 'emergency-exit-tier4') {
        if (state.status === 'break' && state.activeBreakTier === 4) {
          emergencyExitTier4();
        }
      }
    });
  } else {
    function startEscHold() {
      if (state.escHoldTimerId) return;
      state.escHoldStartTime = Date.now();
      const duration = 10000; // Penpot Specification: 10s emergency hold

      tier4RestEyes.activate();

      if (elements.tier4Card) {
        elements.tier4Card.style.background = 'var(--bm-tier-card-danger-glow)';
        elements.tier4Card.classList.add('is-holding-esc');
      }
      if (elements.tier4BorderOverlay) {
        elements.tier4BorderOverlay.style.background = 'var(--bm-hero-danger-border)';
      }
      if (elements.tier4KeyWrap) {
        elements.tier4KeyWrap.classList.add('is-holding-esc');
      }

      state.escHoldTimerId = setInterval(() => {
        const elapsed = Date.now() - state.escHoldStartTime;
        const progress = Math.min(1, elapsed / duration);
        const circumference = 188.5;
        elements.tier4EscRing.style.strokeDashoffset = String(circumference * (1 - progress));

        if (progress >= 1) {
          clearBreakTimers();
          elements.tier4StrictOverlay.classList.add('hidden');
          elements.tier4StrictOverlay.classList.remove('flex');
          releaseFocusFromModal();
          resetTier4CardVisuals();
          finishBreakOutcome({ outcome: 'emergency-exit' });
        }
      }, 50);
    }

    function cancelEscHold() {
      if (state.escHoldTimerId) {
        clearInterval(state.escHoldTimerId);
        state.escHoldTimerId = null;
        resetTier4CardVisuals();
        tier4RestEyes.deactivate();
      }
    }

    // Keyboard and Accessibility Focus Trapping (Browser Preview Mode)
    window.addEventListener('keydown', (e) => {
      let activeModal = null;
      if (!elements.tier2PopupModal.classList.contains('hidden')) {
        activeModal = elements.tier2PopupModal;
      } else if (!elements.tier3TimedModal.classList.contains('hidden')) {
        activeModal = elements.tier3TimedModal;
      } else if (!elements.tier4StrictOverlay.classList.contains('hidden')) {
        activeModal = elements.tier4StrictOverlay;
      }

      handleTabFocusTrap(e, activeModal);

      if (state.status === 'break' && state.activeBreakTier === 4 && e.key === 'Escape') {
        e.preventDefault();
        startEscHold();
      }

      if (!elements.tier3TimedModal.classList.contains('hidden')) {
        if (e.key === 'Escape') {
          e.preventDefault();
          skipTier3Break();
          return;
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.key === 'Escape') cancelEscHold();
    });

    window.addEventListener('blur', cancelEscHold);

    if (elements.btnTier2GotIt) {
      elements.btnTier2GotIt.addEventListener('click', () => dismissTier2Popup({ outcome: 'dismiss' }));
    }
    if (elements.btnTier3Skip) elements.btnTier3Skip.addEventListener('click', skipTier3Break);
  }

  return {
    triggerBreakSession,
    dismissTier2Popup,
    skipTier3Break,
    cancelActiveBreak,
    tickActiveBreak: () => activeBreakTicker?.(),
  };
}

export async function initOverlayMode() {
  const elements = getInterventionElements();
  let activeTier = null;
  let renderedRunId = null;
  let focusDelayTimerId = null;
  let tier3Completing = false;
  let escHoldTimerId = null;
  let escHoldStartTime = null;
  let escSource = null;
  let tier2GuardTimerId = null;

  const tier3CheatingDetector = createTier3CheatingDetector({
    getModal: () => elements.tier3TimedModal,
    getCard: () => elements.tier3Card,
    getTip: () => elements.tier3TipText,
    getProgressBar: () => elements.tier3ProgressBar,
    getSkipButton: () => elements.btnTier3Skip,
    isCompleting: () => tier3Completing || activeTier !== 3,
  });

  const tier4RestEyes = createTier4RestEyesController({
    getHeadline: () => elements.tier4Headline,
  });

  function resetTier4Visuals() {
    if (elements.tier4EscRing) elements.tier4EscRing.style.strokeDashoffset = '188.5';
    if (elements.tier4Card) {
      elements.tier4Card.style.background = 'var(--bm-tier-card-glow)';
      elements.tier4Card.classList.remove('is-holding-esc');
    }
    if (elements.tier4BorderOverlay) elements.tier4BorderOverlay.style.background = 'var(--bm-modal-border)';
    if (elements.tier4KeyWrap) elements.tier4KeyWrap.classList.remove('is-holding-esc');
  }

  function cancelEscHold(source = null) {
    if (source && escSource && source !== escSource) return;
    const wasHolding = Boolean(escHoldTimerId);
    if (escHoldTimerId) {
      clearInterval(escHoldTimerId);
      escHoldTimerId = null;
    }
    escSource = null;
    resetTier4Visuals();
    if (wasHolding) {
      tier4RestEyes.deactivate();
    }
  }

  function openOverlayModalAnimated(modalEl, initialFocusEl) {
    if (!modalEl) return;
    modalEl.classList.remove('hidden', 'modal-exit');
    modalEl.classList.add('flex', 'modal-enter');
    renderIcons(modalEl);
    if (initialFocusEl) {
      focusDelayTimerId = setTimeout(() => {
        focusDelayTimerId = null;
        try { initialFocusEl.focus(); } catch (_) {}
      }, 150);
    }
  }

  function closeOverlayModalAnimated(modalEl, onClosed) {
    if (!modalEl || modalEl.classList.contains('hidden')) {
      if (onClosed) onClosed();
      return;
    }
    modalEl.classList.remove('modal-enter');
    modalEl.classList.add('modal-exit');
    setTimeout(() => {
      modalEl.classList.add('hidden');
      modalEl.classList.remove('flex', 'modal-exit');
      if (onClosed) onClosed();
    }, 320);
  }

  function hideAllSurfaces(onDone) {
    cancelEscHold();
    if (tier2GuardTimerId) {
      clearTimeout(tier2GuardTimerId);
      tier2GuardTimerId = null;
    }
    if (focusDelayTimerId) {
      clearTimeout(focusDelayTimerId);
      focusDelayTimerId = null;
    }
    tier3Completing = false;
    tier3CheatingDetector.clear();
    tier4RestEyes.clear();
    if (elements.ambientEdgeOverlay) {
      elements.ambientEdgeOverlay.classList.remove('opacity-100', 'ambient-screen-pulse');
      elements.ambientEdgeOverlay.classList.add('opacity-0');
    }

    const openModals = [
      elements.tier2PopupModal,
      elements.tier3TimedModal,
      elements.tier4StrictOverlay,
    ].filter((m) => m && !m.classList.contains('hidden'));

    if (openModals.length > 0) {
      let pending = openModals.length;
      openModals.forEach((m) => {
        closeOverlayModalAnimated(m, () => {
          pending -= 1;
          if (pending <= 0) {
            resetTier4Visuals();
            if (typeof onDone === 'function') onDone();
          }
        });
      });
    } else {
      resetTier4Visuals();
      if (typeof onDone === 'function') onDone();
    }
  }

  async function sendOverlayAction(action) {
    activeTier = null;
    hideAllSurfaces(async () => {
      await emitToWindow('main', 'breakmark://overlay-action', { action });
    });
  }

  function startEscHold(source = 'local') {
    if (escHoldTimerId) return;
    escSource = source;
    escHoldStartTime = Date.now();
    const duration = 10000;

    tier4RestEyes.activate();

    if (elements.tier4Card) {
      elements.tier4Card.style.background = 'var(--bm-tier-card-danger-glow)';
      elements.tier4Card.classList.add('is-holding-esc');
    }
    if (elements.tier4BorderOverlay) {
      elements.tier4BorderOverlay.style.background = 'var(--bm-hero-danger-border)';
    }
    if (elements.tier4KeyWrap) {
      elements.tier4KeyWrap.classList.add('is-holding-esc');
    }

    escHoldTimerId = setInterval(() => {
      const elapsed = Date.now() - escHoldStartTime;
      const progress = Math.min(1, elapsed / duration);
      if (elements.tier4EscRing) {
        elements.tier4EscRing.style.strokeDashoffset = String(188.5 * (1 - progress));
      }
      if (progress >= 1) {
        clearInterval(escHoldTimerId);
        escHoldTimerId = null;
        escSource = null;
        sendOverlayAction('emergency-exit-tier4');
      }
    }, 50);
  }

  await listenBridgeEvent('breakmark://show-overlay', (payload) => {
    if (!payload || payload.runId === renderedRunId) return;
    renderedRunId = payload.runId;
    hideAllSurfaces();
    activeTier = payload.tier;

    if (payload.tier === 1) {
      if (elements.ambientEdgeOverlay) {
        elements.ambientEdgeOverlay.classList.remove('opacity-0');
        elements.ambientEdgeOverlay.classList.add('opacity-100', 'ambient-screen-pulse');
      }
    } else if (payload.tier === 2) {
      if (elements.tier2TipTitle) elements.tier2TipTitle.textContent = payload.prompt || '';
      if (elements.tier2PopupModal) {
        openOverlayModalAnimated(elements.tier2PopupModal, elements.btnTier2GotIt);
      }

      if (elements.btnTier2GotIt) {
        elements.btnTier2GotIt.disabled = true;
        elements.btnTier2GotIt.classList.add('opacity-50', 'cursor-not-allowed');
        tier2GuardTimerId = setTimeout(() => {
          tier2GuardTimerId = null;
          elements.btnTier2GotIt.disabled = false;
          elements.btnTier2GotIt.classList.remove('opacity-50', 'cursor-not-allowed');
          elements.btnTier2GotIt.focus();
        }, 300);
      }
    } else if (payload.tier === 3) {
      tier3Completing = false;
      if (elements.tier3TipText) elements.tier3TipText.textContent = payload.prompt || '';
      if (elements.tier3TimeLeft) {
        elements.tier3TimeLeft.textContent = formatTimeDigital(payload.timeLeftSec || 0);
      }
      if (elements.tier3ProgressBar) {
        elements.tier3ProgressBar.style.width = '0%';
      }
      if (elements.tier3TimedModal) {
        openOverlayModalAnimated(elements.tier3TimedModal, elements.btnTier3Skip);
        tier3CheatingDetector.start(payload.prompt || '');
      }
    } else if (payload.tier === 4) {
      tier4RestEyes.setPrompt(payload.prompt || '');
      if (elements.tier4Headline) elements.tier4Headline.textContent = payload.prompt || '';
      if (elements.tier4TimeLeft) {
        elements.tier4TimeLeft.textContent = formatTimeDigital(payload.timeLeftSec || 0);
      }
      if (elements.tier4EscRing) {
        elements.tier4EscRing.style.strokeDashoffset = '188.5';
      }
      if (elements.tier4StrictOverlay) {
        openOverlayModalAnimated(elements.tier4StrictOverlay);
      }
      try {
        window.focus();
        elements.tier4StrictOverlay?.focus();
      } catch (_) {}
    }

    // Zero-Flicker Handshake: reveal the window only after DOM has finished rendering and layout
    requestAnimationFrame(async () => {
      await showOverlayWindow({ label: getCurrentWindowLabel(), focus: activeTier >= 2 });
    });
  });

  await listenBridgeEvent('breakmark://break-tick', (payload) => {
    if (!payload) return;
    if (renderedRunId !== null && payload.runId !== undefined && payload.runId !== renderedRunId) {
      return;
    }
    if (payload.tier === 3 && activeTier === 3) {
      if (elements.tier3TimeLeft) {
        elements.tier3TimeLeft.textContent = formatTimeDigital(payload.remaining);
      }
      const total = Math.max(1, payload.totalDuration || 1);
      const pct = Math.min(100, ((total - payload.remaining) / total) * 100);
      if (elements.tier3ProgressBar) {
        elements.tier3ProgressBar.style.width = `${pct}%`;
      }
      if (payload.remaining === 0) {
        tier3Completing = true;
        tier3CheatingDetector.clear();
      }
    } else if (payload.tier === 4 && activeTier === 4) {
      if (elements.tier4TimeLeft) {
        elements.tier4TimeLeft.textContent = formatTimeDigital(payload.remaining);
      }
    }
  });

  await listenBridgeEvent('breakmark://hide-overlay', (payload) => {
    if (
      payload?.runId !== undefined &&
      renderedRunId !== null &&
      payload.runId !== renderedRunId
    ) {
      return;
    }
    activeTier = null;
    hideAllSurfaces();
  });

  await listenBridgeEvent('breakmark://remote-esc', (payload) => {
    if (activeTier !== 4) return;
    if (payload?.pressed) {
      startEscHold('remote');
    } else {
      cancelEscHold('remote');
    }
  });

  if (elements.btnTier2GotIt) {
    elements.btnTier2GotIt.addEventListener('click', () => {
      if (elements.btnTier2GotIt.disabled) return;
      sendOverlayAction('dismiss-tier2');
    });
  }

  if (elements.btnTier3Skip) {
    elements.btnTier3Skip.addEventListener('click', () => {
      if (tier3Completing) return;
      tier3CheatingDetector.clear();
      sendOverlayAction('skip-tier3');
    });
  }

  window.addEventListener('keydown', (e) => {
    let activeModal = null;
    if (activeTier === 2) activeModal = elements.tier2PopupModal;
    else if (activeTier === 3) activeModal = elements.tier3TimedModal;
    else if (activeTier === 4) activeModal = elements.tier4StrictOverlay;

    handleTabFocusTrap(e, activeModal);

    if (activeTier === 4 && e.key === 'Escape') {
      e.preventDefault();
      startEscHold('local');
    }

    if (activeTier === 3 && elements.tier3TimedModal && !elements.tier3TimedModal.classList.contains('hidden')) {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (tier3Completing) return;
        tier3CheatingDetector.clear();
        sendOverlayAction('skip-tier3');
        return;
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.key === 'Escape') cancelEscHold('local');
  });

  window.addEventListener('blur', () => {
    cancelEscHold('local');
  });

  await emitToWindow('main', 'breakmark://overlay-ready', {
    ready: true,
    label: getCurrentWindowLabel(),
  });
}

export async function initBackdropMode() {
  const { backdropScrimOverlay } = getInterventionElements();
  const params = new URLSearchParams(window.location.search);
  const targetOverlayLabel = params.get('target') || 'overlay';

  if (backdropScrimOverlay) {
    backdropScrimOverlay.classList.remove('hidden');
  }

  window.addEventListener('mousedown', () => {
    focusBreakOverlay();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (!e.repeat) {
        emitToWindow(targetOverlayLabel, 'breakmark://remote-esc', { pressed: true });
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.key === 'Escape') {
      emitToWindow(targetOverlayLabel, 'breakmark://remote-esc', { pressed: false });
    }
  });

  window.addEventListener('blur', () => {
    emitToWindow(targetOverlayLabel, 'breakmark://remote-esc', { pressed: false });
  });
}
