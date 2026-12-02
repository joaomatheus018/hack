/* =========================================================
   GHOST // Audio Synthesizer (Web Audio API)
   Gera efeitos sonoros leves sem arquivos externos.
   ========================================================= */

const GhostAudio = (() => {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration = 0.08, type = 'sine', volume = 0.06, delay = 0) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    setEnabled(val) {
      enabled = Boolean(val);
    },
    isEnabled() {
      return enabled;
    },
    click() {
      playTone(680, 0.04, 'triangle', 0.035);
    },
    key() {
      playTone(440 + Math.random() * 140, 0.028, 'square', 0.018);
    },
    notify() {
      playTone(580, 0.09, 'sine', 0.05, 0);
      playTone(860, 0.12, 'sine', 0.05, 0.07);
    },
    success() {
      playTone(523.25, 0.1, 'triangle', 0.06, 0);
      playTone(659.25, 0.1, 'triangle', 0.06, 0.09);
      playTone(783.99, 0.18, 'triangle', 0.07, 0.18);
    },
    error() {
      playTone(210, 0.12, 'sawtooth', 0.05, 0);
      playTone(165, 0.16, 'sawtooth', 0.05, 0.1);
    },
    boot() {
      playTone(320, 0.08, 'sine', 0.04, 0);
      playTone(480, 0.08, 'sine', 0.04, 0.08);
      playTone(720, 0.16, 'sine', 0.05, 0.16);
    }
  };
})();
