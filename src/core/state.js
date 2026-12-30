// =========================================================================
// APPLICATION GLOBAL STATE STORE & EVENT SYSTEM
// =========================================================================

export const state = {
  tier: 2, // 1: Ambient, 2: Popup (Default), 3: Timed, 4: Strict
  workDurationSec: 45 * 60, // 45 minutes (Default)
  breakDurationSec: 3 * 60,  // 3 minutes (Default for timed tiers)

  currentWorkRemaining: 45 * 60,
  currentBreakRemaining: 3 * 60,

  status: 'stopped', // 'running' | 'paused' | 'stopped' | 'break' | 'afk'
  isWindowOpen: true,

  // Sounds
  startSound: 'zen',
  endSound: 'zen',
  startVolume: 0.7,
  endVolume: 0.7,

  // Rest Prompts
  promptSource: 'curated', // 'curated' | 'custom'
  customPrompts: [],
  customPromptIndex: 0,

  // System Harmony / Advanced
  preBreakHeadsUp: true,
  headsUpFired: false,
  afkDetection: true,
  afkThresholdMins: 3,
  pauseMediaOnBreak: false,
  closeToTray: true,
  startupLaunch: true,
  checkForUpdates: true,

  // Break session runtime
  activeBreakTier: null,
  isBreakPreview: false,
  preBreakSnapshot: null,
  breakTimerId: null,
  workTimerId: null,
  workEndTimestamp: null,
  pauseEndTimestamp: null,
  pauseAutoResumeTimerId: null,
  escHoldStartTime: null,
  escHoldTimerId: null,
  afkAwaySeconds: 0,
};

const SETTINGS_STORAGE_KEY = 'breakmark_settings_v1';
const VALID_SOUNDS = ['zen', 'bell', 'gong', 'pip', 'ping', 'resonance'];

export function loadSettings() {
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') return;

    if ([1, 2, 3, 4].includes(saved.tier)) state.tier = saved.tier;
    if (typeof saved.workDurationSec === 'number' && Number.isFinite(saved.workDurationSec) && saved.workDurationSec >= 60) {
      state.workDurationSec = Math.min(12 * 3600 + 59 * 60, Math.floor(saved.workDurationSec));
    }
    if (typeof saved.breakDurationSec === 'number' && Number.isFinite(saved.breakDurationSec) && saved.breakDurationSec > 0) {
      state.breakDurationSec = Math.min(59 * 60 + 59, Math.floor(saved.breakDurationSec));
    }
    if (VALID_SOUNDS.includes(saved.startSound)) state.startSound = saved.startSound;
    if (VALID_SOUNDS.includes(saved.endSound)) state.endSound = saved.endSound;
    if (typeof saved.startVolume === 'number' && Number.isFinite(saved.startVolume)) {
      state.startVolume = Math.min(1, Math.max(0, saved.startVolume));
    }
    if (typeof saved.endVolume === 'number' && Number.isFinite(saved.endVolume)) {
      state.endVolume = Math.min(1, Math.max(0, saved.endVolume));
    }
    if (saved.promptSource === 'curated' || saved.promptSource === 'custom') {
      state.promptSource = saved.promptSource;
    }
    if (Array.isArray(saved.customPrompts)) {
      state.customPrompts = saved.customPrompts
        .filter((p) => typeof p === 'string' && p.trim().length > 0)
        .map((p) => p.trim().slice(0, 60))
        .slice(0, 8);
    }
    if (typeof saved.preBreakHeadsUp === 'boolean') state.preBreakHeadsUp = saved.preBreakHeadsUp;
    if (typeof saved.afkDetection === 'boolean') state.afkDetection = saved.afkDetection;
    if (typeof saved.afkThresholdMins === 'number' && Number.isFinite(saved.afkThresholdMins)) {
      state.afkThresholdMins = Math.min(15, Math.max(1, Math.round(saved.afkThresholdMins)));
    }
    if (typeof saved.pauseMediaOnBreak === 'boolean') state.pauseMediaOnBreak = saved.pauseMediaOnBreak;
    if (typeof saved.closeToTray === 'boolean') state.closeToTray = saved.closeToTray;
    if (typeof saved.startupLaunch === 'boolean') state.startupLaunch = saved.startupLaunch;
    if (typeof saved.checkForUpdates === 'boolean') state.checkForUpdates = saved.checkForUpdates;
  } catch (_) {
    // Ignore storage read/parse errors
  }

  state.currentWorkRemaining = state.workDurationSec;
  state.currentBreakRemaining = state.breakDurationSec;
}

export const DEFAULT_SETTINGS = Object.freeze({
  tier: 2,
  workDurationSec: 45 * 60,
  breakDurationSec: 3 * 60,
  startSound: 'zen',
  endSound: 'zen',
  startVolume: 0.7,
  endVolume: 0.7,
  promptSource: 'curated',
  customPrompts: [],
  preBreakHeadsUp: true,
  afkDetection: true,
  afkThresholdMins: 3,
  pauseMediaOnBreak: false,
  closeToTray: true,
  startupLaunch: true,
  checkForUpdates: true,
});

export function resetToDefaults() {
  state.tier = DEFAULT_SETTINGS.tier;
  state.workDurationSec = DEFAULT_SETTINGS.workDurationSec;
  state.breakDurationSec = DEFAULT_SETTINGS.breakDurationSec;
  state.currentWorkRemaining = DEFAULT_SETTINGS.workDurationSec;
  state.currentBreakRemaining = DEFAULT_SETTINGS.breakDurationSec;
  state.startSound = DEFAULT_SETTINGS.startSound;
  state.endSound = DEFAULT_SETTINGS.endSound;
  state.startVolume = DEFAULT_SETTINGS.startVolume;
  state.endVolume = DEFAULT_SETTINGS.endVolume;
  state.promptSource = DEFAULT_SETTINGS.promptSource;
  state.customPrompts = [];
  state.customPromptIndex = 0;
  state.preBreakHeadsUp = DEFAULT_SETTINGS.preBreakHeadsUp;
  state.headsUpFired = false;
  state.afkDetection = DEFAULT_SETTINGS.afkDetection;
  state.afkThresholdMins = DEFAULT_SETTINGS.afkThresholdMins;
  state.pauseMediaOnBreak = DEFAULT_SETTINGS.pauseMediaOnBreak;
  state.closeToTray = DEFAULT_SETTINGS.closeToTray;
  state.startupLaunch = DEFAULT_SETTINGS.startupLaunch;
  state.checkForUpdates = DEFAULT_SETTINGS.checkForUpdates;
  saveSettings();
}

export function saveSettings() {
  try {
    if (typeof localStorage === 'undefined') return;
    const payload = {
      tier: state.tier,
      workDurationSec: state.workDurationSec,
      breakDurationSec: state.breakDurationSec,
      startSound: state.startSound,
      endSound: state.endSound,
      startVolume: state.startVolume,
      endVolume: state.endVolume,
      promptSource: state.promptSource,
      customPrompts: Array.isArray(state.customPrompts) ? state.customPrompts.slice(0, 8) : [],
      preBreakHeadsUp: state.preBreakHeadsUp,
      afkDetection: state.afkDetection,
      afkThresholdMins: state.afkThresholdMins,
      pauseMediaOnBreak: state.pauseMediaOnBreak,
      closeToTray: state.closeToTray,
      startupLaunch: state.startupLaunch,
      checkForUpdates: state.checkForUpdates,
    };
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(payload));
  } catch (_) {
    // Ignore storage write errors
  }
}

loadSettings();

export const ergonomicTips = [
  "Look at an object 20 feet away to relax your eyes.",
  "Roll your shoulders backwards 5 times and release tension.",
  "Stand up, stretch your hamstrings, and drink a sip of water.",
  "Blink intentionally 10 times to re-lubricate your corneas.",
  "Drop your hands to your sides and shake out wrist strain."
];

export function getActivePrompt() {
  if (state.promptSource === 'custom' && Array.isArray(state.customPrompts) && state.customPrompts.length > 0) {
    const prompt = state.customPrompts[state.customPromptIndex % state.customPrompts.length];
    state.customPromptIndex = (state.customPromptIndex + 1) % state.customPrompts.length;
    return prompt;
  }
  return ergonomicTips[Math.floor(Math.random() * ergonomicTips.length)];
}

export function formatTimeDigital(totalSec) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatHeroCountdown(totalSec) {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSec) ? totalSec : 0));
  if (safe >= 3600) {
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = safe % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatStatusDisplay(totalSec, { withSuffix = false } = {}) {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSec) ? totalSec : 0));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;

  let timePart;
  if (h > 0) {
    timePart = `${h}h ${m}m`;
  } else if (m > 0) {
    timePart = `${m}m${s > 0 ? ' ' + s + 's' : ''}`;
  } else {
    timePart = `${s}s`;
  }
  return withSuffix ? `${timePart} left` : timePart;
}
