/* ==========================================================================
   LOVE LETTER 2.0 — AUDIO ENGINE
   Supports:
     1. Local audio file (`LOVE_CONFIG.music.audioFile`)
     2. YouTube IFrame Player API (`LOVE_CONFIG.music.youtubeId`, e.g. LF13_TQUxLU)
     3. Automatic warm felt-piano fallback if YouTube is unavailable/blocked
   Plus non-overlapping Web Audio interaction SFX (never autoplays before gesture).
   ========================================================================== */

window.AudioEngine = (() => {
  'use strict';

  const musicCfg = (window.LOVE_CONFIG && window.LOVE_CONFIG.music) || {};
  const YOUTUBE_ID = (musicCfg.youtubeId || '').trim();
  const AUDIO_FILE = (musicCfg.audioFile || '').trim();
  const ALLOW_PIANO_FALLBACK = musicCfg.fallbackToPiano !== false;

  let AC = null;
  let master = null;
  let musGain = null;
  let padGain = null;
  let sfxGain = null;
  let warmth = null;
  let delay = null;

  let userInteracted = false;
  let musicOn = true;
  let volumeLevel = 0.65;
  let step = 0;
  let nextT = 0;
  let timer = null;
  let pianoActive = false;

  // HTML5 Audio File mode
  let htmlAudio = null;
  let htmlAudioFade = null;

  // YouTube IFrame API mode
  let ytPlayer = null;
  let ytReady = false;
  let ytFailed = false;
  let ytPlaying = false;
  let ytFadeTimer = null;
  let ytCurrentVol = 0;
  let ytFallbackTimer = null;

  const lastPlayed = Object.create(null);

  // Fallback romantic progression: Am9 -> Fmaj7 -> Cmaj7 -> G6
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

  /* ---------- Fallback Synthesized Piano ---------- */
  function setPianoState(enable) {
    pianoActive = enable;
    if (!AC || !musGain || !padGain) return;
    const active = enable && musicOn;
    musGain.gain.setTargetAtTime(active ? 0.5 : 0, AC.currentTime, 0.45);
    padGain.gain.setTargetAtTime(active ? 0.18 : 0, AC.currentTime, 0.55);
    if (active) nextT = AC.currentTime + 0.12;
  }

  /* ---------- HTML5 Audio File Mode ---------- */
  function setupHtmlAudio() {
    if (!AUDIO_FILE || htmlAudio) return;
    htmlAudio = new Audio(AUDIO_FILE);
    htmlAudio.loop = true;
    htmlAudio.preload = 'auto';
    htmlAudio.volume = 0;
  }

  function fadeHtmlAudio(targetVol, pauseAfter = false) {
    if (!htmlAudio) return;
    clearInterval(htmlAudioFade);
    htmlAudioFade = setInterval(() => {
      const diff = targetVol - htmlAudio.volume;
      if (Math.abs(diff) < 0.02) {
        htmlAudio.volume = targetVol;
        clearInterval(htmlAudioFade);
        if (pauseAfter && targetVol === 0) htmlAudio.pause();
        return;
      }
      htmlAudio.volume = Math.max(0, Math.min(1, htmlAudio.volume + diff * 0.22));
    }, 35);
  }

  /* ---------- YouTube IFrame Player API ---------- */
  function preloadYouTubeApi() {
    if (AUDIO_FILE || !YOUTUBE_ID) return;
    const host = document.getElementById('ytPlayerHost');
    if (!host) {
      ytFailed = true;
      return;
    }

    const createPlayer = () => {
      if (ytPlayer || !window.YT || !window.YT.Player) return;
      try {
        ytPlayer = new window.YT.Player('ytPlayerHost', {
          width: '200',
          height: '200',
          videoId: YOUTUBE_ID,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            loop: 1,
            modestbranding: 1,
            playlist: YOUTUBE_ID,
            playsinline: 1,
            rel: 0
          },
          events: {
            onReady: () => {
              ytReady = true;
              ytPlayer.setVolume(0);
              if (userInteracted && musicOn && !document.hidden) {
                startYouTubePlayback();
              }
            },
            onStateChange: e => {
              if (!window.YT || !window.YT.PlayerState) return;
              if (e.data === window.YT.PlayerState.PLAYING) {
                ytPlaying = true;
                clearTimeout(ytFallbackTimer);
                setPianoState(false);
              } else if (e.data === window.YT.PlayerState.ENDED && musicOn) {
                ytPlayer.seekTo(0);
                ytPlayer.playVideo();
              }
            },
            onError: () => {
              ytFailed = true;
              ytPlaying = false;
              clearTimeout(ytFallbackTimer);
              if (userInteracted && ALLOW_PIANO_FALLBACK) setPianoState(true);
            }
          }
        });
      } catch {
        ytFailed = true;
        if (userInteracted && ALLOW_PIANO_FALLBACK) setPianoState(true);
      }
    };

    if (window.YT && window.YT.Player) {
      createPlayer();
      return;
    }

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') prevReady();
      createPlayer();
    };

    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => {
        ytFailed = true;
        if (userInteracted && ALLOW_PIANO_FALLBACK) setPianoState(true);
      };
      document.head.append(tag);
    }
  }

  function fadeYouTubeVolume(targetPercent, pauseAfter = false) {
    if (!ytPlayer || !ytReady || typeof ytPlayer.setVolume !== 'function') return;
    clearInterval(ytFadeTimer);
    ytFadeTimer = setInterval(() => {
      const diff = targetPercent - ytCurrentVol;
      if (Math.abs(diff) < 2) {
        ytCurrentVol = targetPercent;
        ytPlayer.setVolume(Math.round(ytCurrentVol));
        clearInterval(ytFadeTimer);
        if (pauseAfter && targetPercent === 0 && typeof ytPlayer.pauseVideo === 'function') {
          ytPlayer.pauseVideo();
        }
        return;
      }
      ytCurrentVol += diff * 0.22;
      ytPlayer.setVolume(Math.round(ytCurrentVol));
    }, 40);
  }

  function startYouTubePlayback() {
    if (!ytPlayer || !ytReady || ytFailed || !musicOn) return;
    try {
      if (typeof ytPlayer.unMute === 'function') ytPlayer.unMute();
      ytPlayer.playVideo();
      fadeYouTubeVolume(Math.round(volumeLevel * 100), false);
    } catch {
      ytFailed = true;
      if (ALLOW_PIANO_FALLBACK) setPianoState(true);
    }
  }

  preloadYouTubeApi();
  setupHtmlAudio();

  /* ---------- Web Audio Context Initialization (User Gesture Only) ---------- */
  function init() {
    userInteracted = true;

    if (!AC) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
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

        padGain = AC.createGain();
        padGain.gain.setValueAtTime(0.0001, AC.currentTime);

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
    } else if (AC.state === 'suspended' && !document.hidden) {
      AC.resume();
    }

    // Start background music from highest priority available source
    if (musicOn) {
      if (htmlAudio) {
        htmlAudio.play().then(() => fadeHtmlAudio(volumeLevel, false)).catch(() => {
          if (ALLOW_PIANO_FALLBACK) setPianoState(true);
        });
      } else if (YOUTUBE_ID && !ytFailed) {
        if (ytReady) {
          startYouTubePlayback();
        } else if (ALLOW_PIANO_FALLBACK && !ytFallbackTimer) {
          // If YouTube takes >3.5s or is blocked, gracefully start felt piano until YT plays
          ytFallbackTimer = setTimeout(() => {
            if (!ytPlaying && musicOn && ALLOW_PIANO_FALLBACK) setPianoState(true);
          }, 3500);
        }
      } else if (ALLOW_PIANO_FALLBACK) {
        setPianoState(true);
      }
    }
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
    if (!AC || AC.state !== 'running' || !musicOn || !pianoActive || document.hidden) return;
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
    if (htmlAudio && musicOn) {
      fadeHtmlAudio(volumeLevel, false);
    }
    if (ytReady && !ytFailed && musicOn) {
      ytCurrentVol = Math.round(volumeLevel * 100);
      ytPlayer.setVolume(ytCurrentVol);
    }
  }

  function toggleMusic() {
    musicOn = !musicOn;
    init();

    if (htmlAudio) {
      if (musicOn) {
        htmlAudio.play().then(() => fadeHtmlAudio(volumeLevel, false)).catch(() => {});
      } else {
        fadeHtmlAudio(0, true);
      }
    }

    if (ytReady && !ytFailed) {
      if (musicOn) {
        startYouTubePlayback();
      } else {
        fadeYouTubeVolume(0, true);
      }
    }

    if (pianoActive) {
      setPianoState(true);
    }
    return musicOn;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (AC && AC.state === 'running') AC.suspend();
      if (htmlAudio && !htmlAudio.paused) htmlAudio.pause();
      if (ytReady && ytPlayer && typeof ytPlayer.pauseVideo === 'function') ytPlayer.pauseVideo();
    } else if (musicOn && userInteracted) {
      if (AC && AC.state === 'suspended') {
        AC.resume();
        nextT = AC.currentTime + 0.15;
      }
      if (htmlAudio) htmlAudio.play().catch(() => {});
      if (ytReady && !ytFailed && ytPlayer && typeof ytPlayer.playVideo === 'function') {
        ytPlayer.playVideo();
      }
    }
  });

  return {
    init,
    setVolume,
    toggleMusic,
    isMusicOn: () => musicOn,
    getSongTitle: () => musicCfg.title || '',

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
