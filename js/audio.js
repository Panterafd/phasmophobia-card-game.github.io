/* Phasmophobia: Card Game — Web Audio API Synthesizer (window.PhasmoAudio) */
(function (global) {
  'use strict';

  const MUTE_KEY = 'phasmo_card_muted';
  let ctx = null;
  let masterGain = null;
  let muted = false;

  try {
    muted = global.localStorage.getItem(MUTE_KEY) === '1';
  } catch (e) {
    muted = false;
  }

  function ensureContext() {
    if (muted) return null;
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.35;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function createNoiseBuffer(audioCtx, duration) {
    const sampleRate = audioCtx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = audioCtx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  function playTone(freq, duration, type, volume, startOffset, endFreq) {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime + (startOffset || 0);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume || 0.25, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoise(duration, filterType, filterFreq, volume, startOffset) {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime + (startOffset || 0);
    const src = audioCtx.createBufferSource();
    src.buffer = createNoiseBuffer(audioCtx, duration);
    const filter = audioCtx.createBiquadFilter();
    filter.type = filterType || 'bandpass';
    filter.frequency.setValueAtTime(filterFreq || 1000, now);
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume || 0.2, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  const PhasmoAudio = {
    isMuted: function () {
      return muted;
    },

    toggleMute: function () {
      muted = !muted;
      try {
        global.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
      } catch (e) {}
      if (!muted) {
        this.click();
      }
      return muted;
    },

    click: function () {
      playTone(620, 0.05, 'triangle', 0.12, 0, 420);
    },

    cardFlip: function () {
      playNoise(0.11, 'bandpass', 1400, 0.18, 0);
      playTone(260, 0.07, 'sine', 0.08, 0.02, 390);
    },

    evidence: function (isEmf5) {
      if (isEmf5) {
        playTone(1760, 0.09, 'square', 0.14, 0);
        playTone(1760, 0.09, 'square', 0.14, 0.11);
        playTone(1860, 0.14, 'square', 0.16, 0.22);
      } else {
        playTone(523.25, 0.22, 'sine', 0.2, 0);
        playTone(783.99, 0.34, 'triangle', 0.18, 0.08);
      }
    },

    event: function () {
      playTone(95, 0.38, 'sine', 0.3, 0, 48);
      playTone(218, 0.32, 'triangle', 0.12, 0.05, 195);
    },

    powerOut: function () {
      playTone(440, 0.35, 'sawtooth', 0.14, 0, 65);
      playNoise(0.08, 'highpass', 2200, 0.15, 0);
    },

    powerOn: function () {
      playTone(220, 0.06, 'square', 0.12, 0, 320);
      playTone(140, 0.25, 'sine', 0.14, 0.05, 280);
    },

    hunt: function () {
      playTone(70, 0.22, 'sine', 0.42, 0, 40);
      playTone(74, 0.22, 'sine', 0.4, 0.26, 42);
      playNoise(0.32, 'bandpass', 1850, 0.22, 0.06);
      playTone(490, 0.28, 'sawtooth', 0.1, 0.08, 310);
    },

    crucifix: function () {
      playTone(880, 0.32, 'triangle', 0.2, 0, 660);
      playNoise(0.28, 'highpass', 2800, 0.18, 0.04);
    },

    smudge: function () {
      playNoise(0.45, 'lowpass', 950, 0.22, 0);
      playTone(320, 0.38, 'sine', 0.12, 0.05, 240);
    },

    pills: function () {
      playTone(440, 0.14, 'sine', 0.16, 0);
      playTone(554.37, 0.14, 'sine', 0.16, 0.09);
      playTone(659.25, 0.24, 'sine', 0.18, 0.18);
    },

    cursed: function () {
      playTone(293.66, 0.35, 'triangle', 0.16, 0);
      playTone(349.23, 0.35, 'sine', 0.14, 0.06);
      playTone(440, 0.42, 'sine', 0.12, 0.12);
    },

    win: function () {
      playTone(392.0, 0.22, 'triangle', 0.18, 0);
      playTone(493.88, 0.22, 'triangle', 0.18, 0.12);
      playTone(587.33, 0.26, 'triangle', 0.2, 0.24);
      playTone(783.99, 0.45, 'sine', 0.22, 0.36);
    },

    lose: function () {
      playTone(130.81, 0.5, 'sawtooth', 0.14, 0, 72);
      playTone(98.0, 0.65, 'sine', 0.3, 0.12, 55);
    }
  };

  global.PhasmoAudio = PhasmoAudio;
})(window);
