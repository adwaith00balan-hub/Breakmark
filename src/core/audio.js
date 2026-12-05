// =========================================================================
// AUDIO ENGINE (Option B Drop-In Custom Sounds + Web Audio API Synthesizer)
// =========================================================================
import customSoundMap from 'virtual:custom-sounds';

let audioCtx = null;
let unlockListenersAttached = false;
let activeCustomAudio = null;
let activeCustomAudioTimer = null;
let idleSuspendTimer = null;

function clearIdleSuspendTimer() {
  if (idleSuspendTimer) {
    clearTimeout(idleSuspendTimer);
    idleSuspendTimer = null;
  }
}

export function suspendAudioContext() {
  clearIdleSuspendTimer();
  if (audioCtx && audioCtx.state === 'running') {
    audioCtx.suspend().catch(() => {});
  }
}

function scheduleIdleSuspend(delayMs = 3600) {
  clearIdleSuspendTimer();
  idleSuspendTimer = setTimeout(() => {
    idleSuspendTimer = null;
    if (audioCtx && audioCtx.state === 'running') {
      audioCtx.suspend().catch(() => {});
    }
  }, delayMs);
}

function stopActiveCustomAudio() {
  if (activeCustomAudioTimer) {
    clearTimeout(activeCustomAudioTimer);
    activeCustomAudioTimer = null;
  }
  if (activeCustomAudio) {
    try {
      activeCustomAudio.pause();
      activeCustomAudio.currentTime = 0;
    } catch (_) {}
    activeCustomAudio = null;
  }
}

export function getAudioContext() {
  if (!audioCtx && typeof window !== 'undefined') {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
}

export function attachAudioUnlockers() {
  if (unlockListenersAttached || typeof window === 'undefined') return;
  unlockListenersAttached = true;

  const unlock = () => {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        scheduleIdleSuspend(1500);
      }).catch(() => {});
    } else if (ctx.state === 'running') {
      scheduleIdleSuspend(1500);
    }
    if (ctx.state === 'running') {
      cleanup();
    }
  };

  const cleanup = () => {
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('keydown', unlock, true);
    window.removeEventListener('touchstart', unlock, true);
  };

  window.addEventListener('pointerdown', unlock, { passive: true, capture: true });
  window.addEventListener('keydown', unlock, { passive: true, capture: true });
  window.addEventListener('touchstart', unlock, { passive: true, capture: true });
}

attachAudioUnlockers();

async function playSynthTone(type, volume) {
  const ctx = getAudioContext();
  if (!ctx) return;

  clearIdleSuspendTimer();
  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch (_) {
      // Autoplay blocked cleanly until first interaction
    }
  }
  if (ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(volume * 0.4, now);
  masterGain.connect(ctx.destination);
  setTimeout(() => {
    try {
      masterGain.disconnect();
    } catch (_) {}
  }, 3400);
  scheduleIdleSuspend(3600);

  if (type === 'bell') {
    // Subtle Bell: Warm dual-harmonic sine bell
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(880, now);
    osc1.frequency.exponentialRampToValueAtTime(440, now + 1.2);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1320, now);
    osc2.frequency.exponentialRampToValueAtTime(880, now + 0.8);

    gainNode.gain.setValueAtTime(1, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.5);
    osc2.stop(now + 1.5);

  } else if (type === 'gong') {
    // Gentle Gong: Crystal 432Hz with gentle beating and shimmer
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(432, now);
    osc.frequency.exponentialRampToValueAtTime(216, now + 2.2);

    gain.gain.setValueAtTime(1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);

    osc.connect(gain);
    gain.connect(masterGain);

    osc.start(now);
    osc.stop(now + 2.5);

  } else if (type === 'pip') {
    // Digital Pip: Crisp UI acoustic pulse
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1200, now);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(masterGain);

    osc.start(now);
    osc.stop(now + 0.09);

  } else if (type === 'zen') {
    // Zen Chime: Calming three-note ascending triad
    const notes = [528, 660, 792];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      const noteStart = now + (idx * 0.14);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, noteStart);

      gain.gain.setValueAtTime(0.8, noteStart);
      gain.gain.exponentialRampToValueAtTime(0.001, noteStart + 1.4);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(noteStart);
      osc.stop(noteStart + 1.5);
    });

  } else if (type === 'ping') {
    // Double Ping: Double tactile click
    [0, 0.09].forEach(delay => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      const pingStart = now + delay;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, pingStart);

      gain.gain.setValueAtTime(0.7, pingStart);
      gain.gain.exponentialRampToValueAtTime(0.001, pingStart + 0.07);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(pingStart);
      osc.stop(pingStart + 0.08);
    });

  } else if (type === 'resonance') {
    // Resonance: Deep singing bowl drone
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);

    gain.gain.setValueAtTime(1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 2.8);

    osc.connect(gain);
    gain.connect(masterGain);

    osc.start(now);
    osc.stop(now + 3.0);
  }
}

export async function playTone(type, volume) {
  const safeVolume = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0;
  if (safeVolume <= 0) return;

  const customUrl = customSoundMap?.[type];
  if (customUrl && typeof Audio !== 'undefined') {
    try {
      stopActiveCustomAudio();
      const clip = new Audio(customUrl);
      clip.volume = safeVolume;
      activeCustomAudio = clip;
      activeCustomAudioTimer = setTimeout(() => {
        if (activeCustomAudio === clip) {
          stopActiveCustomAudio();
        }
      }, 3000);
      clip.addEventListener(
        'ended',
        () => {
          if (activeCustomAudio === clip) stopActiveCustomAudio();
        },
        { once: true }
      );
      await clip.play();
      return;
    } catch (_) {
      stopActiveCustomAudio();
    }
  }

  await playSynthTone(type, safeVolume);
}
