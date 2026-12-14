/* ==========================================================================
   LOVE LETTER 2.0 — WEB AUDIO ENGINE
   Soft felt-piano + warm ambient pad + non-overlapping interaction SFX.
   Never initializes or autoplays before explicit user interaction.
   ========================================================================== */

window.AudioEngine = (() => {
  'use strict';

  let AC = null;
  let master = null;
  let musGain = null;
  let padGain = null;
  let sfxGain = null;
  let warmth = null;
  let delay = null;

  let musicOn = true;
  let volumeLevel = 0.65;
  let step = 0;
  let nextT = 0;
  let timer = null;

  // Cooldown map to prevent overlapping sound effects
  const lastPlayed = Object.create(null);

  // Romantic progression: Am9 -> Fmaj7 -> Cmaj7 -> G6
  const CHORDS = [
    [220.00, 261.63, 329.63, 493.88],
    [174.61, 220.00, 261.63, 329.63],
    [261.63, 329.63, 392.00, 493.88],
    [196.00, 246.94, 293.66, 329.63]
  ];
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];

  const gainCurve = v => Math.pow(Math.max(0, Math.min(1, v)), 1.65);

  function canPlay(name, cooldownMs) {
    const now = performance.now();
    if (lastPlayed[name] && now - lastPlayed[name] < cooldownMs) return false;
    lastPlayed[name] = now;
    return true;
  }

  function init() {
    if (AC) {
      if (AC.state === 'suspended' && !document.hidden) AC.resume();
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;

    AC = new Ctx();
    master = AC.createGain();
    master.gain.setValueAtTime(0.0001, AC.currentTime);
    master.gain.setTargetAtTime(gainCurve(volumeLevel), AC.currentTime, 0.35);

    warmth = AC.createBiquadFilter();
    warmth.type = 'lowpass';
    warmth.frequency.value = 2050;
    warmth.Q.value = 0.55;

    delay = AC.createDelay();
    delay.delayTime.value = 0.38;
    const fb = AC.createGain();
    fb.gain.value = 0.28;
    const wet = AC.createGain();
    wet.gain.value = 0.34;

    delay.connect(fb);
    fb.connect(delay);
    delay.connect(wet);
    wet.connect(warmth);
    warmth.connect(master);
    master.connect(AC.destination);

    musGain = AC.createGain();
    musGain.gain.setValueAtTime(0.0001, AC.currentTime);
    if (musicOn) musGain.gain.setTargetAtTime(0.5, AC.currentTime, 0.65);

    padGain = AC.createGain();
    padGain.gain.setValueAtTime(0.0001, AC.currentTime);
    if (musicOn) padGain.gain.setTargetAtTime(0.18, AC.currentTime, 0.9);

    sfxGain = AC.createGain();
    sfxGain.gain.value = 0.85;

    musGain.connect(warmth);
    musGain.connect(delay);
    padGain.connect(warmth);
    sfxGain.connect(warmth);
    sfxGain.connect(delay);

    nextT = AC.currentTime + 0.16;
    timer = setInterval(scheduleLoop, 240);
  }

  function playTone(freq, time, dur, vol, dest, type = 'sine') {
    const osc = AC.createOscillator();
    const g = AC.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.024);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(time);
    osc.stop(time + dur + 0.06);
  }

  function playFeltKey(freq, time, dur, vol, dest) {
    playTone(freq, time, dur, vol, dest, 'sine');
    playTone(freq * 2, time, dur * 0.42, vol * 0.18, dest, 'triangle');
  }

  function playWarmPad(freq, time, dur) {
    const osc = AC.createOscillator();
    const g = AC.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.09, time + 1.1);
    g.gain.linearRampToValueAtTime(0.06, time + dur - 0.9);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(g);
    g.connect(padGain);
    osc.start(time);
    osc.stop(time + dur + 0.1);
  }

  function scheduleLoop() {
    if (!AC || AC.state !== 'running' || !musicOn || document.hidden) return;
    if (nextT < AC.currentTime) nextT = AC.currentTime + 0.08;

    const pattern = [0, 1, 2, 1, 3, 2, 1, 2];
    while (nextT < AC.currentTime + 1.0) {
      const bar = Math.floor(step / 8) % CHORDS.length;
      const beat = step % 8;
      const chord = CHORDS[bar];

      if (beat === 0) {
        playFeltKey(chord[0] * 0.5, nextT, 3.4, 0.105, musGain);
        playWarmPad(chord[0], nextT, 4.4);
      }

      const note = chord[pattern[beat]];
      playFeltKey(note * 1.5, nextT, 1.85, 0.052, musGain);

      if (beat === 4 && Math.floor(step / 8) % 2 === 1) {
        playFeltKey(chord[3] * 2, nextT, 2.3, 0.034, musGain);
      }

      nextT += 0.56;
      step++;
    }
  }

  function thump(time, vol) {
    const osc = AC.createOscillator();
    const g = AC.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(124, time);
    osc.frequency.exponentialRampToValueAtTime(46, time + 0.15);
    g.gain.setValueAtTime(0.42 * vol, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.25);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(time);
    osc.stop(time + 0.28);
  }

  function noiseSweep(time, freqStart, freqEnd, dur, vol) {
    const len = Math.floor(AC.sampleRate * dur);
    const buf = AC.createBuffer(1, len, AC.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.3;

    const src = AC.createBufferSource();
    src.buffer = buf;

    const bp = AC.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(freqStart, time);
    bp.frequency.exponentialRampToValueAtTime(freqEnd, time + dur);
    bp.Q.value = 1.4;

    const g = AC.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + dur * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(sfxGain);
    src.start(time);
  }

  const withAudio = fn => {
    if (AC && AC.state === 'running') fn(AC.currentTime);
  };

  function setVolume(percent) {
    volumeLevel = Math.max(0, Math.min(100, percent)) / 100;
    if (AC && master) {
      master.gain.setTargetAtTime(gainCurve(volumeLevel), AC.currentTime, 0.08);
    }
  }

  function toggleMusic() {
    musicOn = !musicOn;
    init();
    if (AC && musGain && padGain) {
      musGain.gain.setTargetAtTime(musicOn ? 0.5 : 0, AC.currentTime, 0.28);
      padGain.gain.setTargetAtTime(musicOn ? 0.18 : 0, AC.currentTime, 0.28);
      if (musicOn) nextT = AC.currentTime + 0.1;
    }
    return musicOn;
  }

  document.addEventListener('visibilitychange', () => {
    if (!AC) return;
    if (document.hidden && AC.state === 'running') {
      AC.suspend();
    } else if (!document.hidden && musicOn && AC.state === 'suspended') {
      AC.resume();
      nextT = AC.currentTime + 0.15;
    }
  });

  return {
    init,
    setVolume,
    toggleMusic,
    isMusicOn: () => musicOn,

    heartbeat: progress => {
      if (!canPlay('heartbeat', 90)) return;
      withAudio(t => {
        thump(t, 0.92);
        thump(t + 0.15, 0.62);
        const idx = Math.min(SCALE.length - 1, Math.floor(progress * SCALE.length));
        playFeltKey(SCALE[idx], t + 0.04, 0.95, 0.08, sfxGain);
      });
    },

    click: () => {
      if (!canPlay('click', 110)) return;
      withAudio(t => {
        playTone(880, t, 0.14, 0.035, sfxGain, 'sine');
      });
    },

    chime: (pitchBoost = 0) => {
      if (!canPlay('chime', 180)) return;
      withAudio(t => {
        const base = 783.99 * Math.pow(1.06, pitchBoost);
        playFeltKey(base, t, 1.3, 0.075, sfxGain);
        playFeltKey(base * 1.334, t + 0.14, 1.6, 0.065, sfxGain);
      });
    },

    sparkle: () => {
      if (!canPlay('sparkle', 240)) return;
      withAudio(t => {
        [1046.5, 1318.51, 1567.98].forEach((f, i) => {
          playTone(f, t + i * 0.07, 0.85, 0.045, sfxGain, 'sine');
        });
      });
    },

    envelopeOpen: () => {
      if (!canPlay('envelopeOpen', 320)) return;
      withAudio(t => {
        noiseSweep(t, 1200, 2400, 0.3, 0.055);
        playFeltKey(659.25, t + 0.04, 1.4, 0.08, sfxGain);
        playFeltKey(987.77, t + 0.2, 1.7, 0.07, sfxGain);
        playFeltKey(1318.51, t + 0.38, 2.1, 0.06, sfxGain);
      });
    },

    paperUnfold: () => {
      if (!canPlay('paperUnfold', 260)) return;
      withAudio(t => {
        noiseSweep(t, 900, 1900, 0.34, 0.05);
        playFeltKey(783.99, t + 0.06, 1.2, 0.06, sfxGain);
      });
    },

    celebrate: () => {
      if (!canPlay('celebrate', 600)) return;
      withAudio(t => {
        thump(t, 1.2);
        thump(t + 0.18, 0.9);
        [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
          playFeltKey(f, t + 0.22 + i * 0.1, 2.3, 0.082, sfxGain);
        });
      });
    }
  };
})();
