// =========================================================================
// APPLICATION GLOBAL STATE STORE & EVENT SYSTEM
// =========================================================================

export const state = {
  tier: 3, // 1: Ambient, 2: Popup, 3: Timed (Default), 4: Strict
  workDurationSec: 30 * 60, // 30 minutes (Default)
  breakDurationSec: 5 * 60,  // 5 minutes (Default)
  
  currentWorkRemaining: 30 * 60,
  currentBreakRemaining: 5 * 60,
  
  status: 'running', // 'running' | 'paused' | 'stopped' | 'break' | 'afk'
  isWindowOpen: true,
  
  // Sounds
  startSound: 'bell',
  endSound: 'zen',
  startVolume: 0.7,
  endVolume: 0.85,

  // Rest Prompts
  promptSource: 'curated', // 'curated' | 'custom'
  customPrompts: '"Hydrate", "Look out window", "Stretch shoulders"',
  
  // System Harmony / Advanced
  preBreakHeadsUp: true,
  afkDetection: true,
  afkThresholdMins: 3,
  presentationShield: true,
  startupLaunch: true,
  
  // Break session runtime
  activeBreakTier: null,
  breakTimerId: null,
  workTimerId: null,
  isCheatingTriggered: false,
  escHoldStartTime: null,
  escHoldTimerId: null,
  afkAwaySeconds: 0,
  isAfkSimulated: false,
  speedMultiplier: 1,
};

export const ergonomicTips = [
  "Look at an object 20 feet away to relax your ocular ciliary muscles.",
  "Roll your shoulders backwards 5 times and release lower jaw tension.",
  "Take 3 deep belly breaths: inhale 4s, hold 2s, exhale 6s.",
  "Stand up, stretch your hamstrings, and drink a sip of water.",
  "Blink intentionally 10 times to naturally re-lubricate your corneas.",
  "Drop your hands to your sides and shake out wrist strain."
];

export function getActivePrompt() {
  if (state.promptSource === 'custom' && state.customPrompts && state.customPrompts.trim()) {
    const phrases = state.customPrompts
      .split(',')
      .map(p => p.trim().replace(/^["']|["']$/g, ''))
      .filter(p => p.length > 0);
    if (phrases.length > 0) {
      return phrases[Math.floor(Math.random() * phrases.length)];
    }
  }
  return ergonomicTips[Math.floor(Math.random() * ergonomicTips.length)];
}

export function formatTimeDigital(totalSec) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatHeroCountdown(totalSec) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')} : ${String(s).padStart(2, '0')}`;
}

export function formatStatusDisplay(totalSec) {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;

  if (h > 0) {
    return `${h}h ${m}m left`;
  } else if (m > 0) {
    return `${m}m ${s > 0 ? s + 's' : ''} left`;
  } else {
    return `${s}s left`;
  }
}
