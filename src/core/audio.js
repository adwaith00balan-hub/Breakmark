// =========================================================================
// WEB AUDIO API SYNTHESIZER ENGINE
// =========================================================================

let audioCtx = null;

export function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playTone(type, volume) {
  if (volume <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(volume * 0.4, now);
  masterGain.connect(ctx.destination);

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
