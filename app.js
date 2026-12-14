/* ============ EDIT EVERYTHING HERE ============ */
const CONFIG = {
  intro: "I have something special for you, my love...",
  hint: "This little heart is waiting for you. Tap it to fill it with love. ❤️",
  step: 5, // % added per tap (5 = 20 taps)
  milestones: {
    10: "Every little thing about you makes me smile.",
    25: "You’re becoming my favorite part of every day.",
    50: "If I could choose again, I’d still choose you.",
    75: "My heart feels at home with you.",
    100: "And this is still not enough to show you how much I love you."
  },
  done: "You did it, baby... but the truth is, my heart has been yours all along. ❤️",
  floating: [
    "You’re my favorite notification.",
    "I wish I could hug you right now.",
    "My favorite place is wherever you are.",
    "You make my world softer."
  ],
  // Each string is a paragraph. Use \n for line breaks.
  letter: [
    "Ya rouhi ya a7la 7aja saretli fi 7yeti N7ebek ta3rf elli enti mouch juste we7da n7ebha enti insanet n7eb n3ich m3aha kol chay N7ebek fi ayemek el behin w fi ayemek el s3ab ki tkoun far7ana w ki tkoun te3ba ki tkoun ta7ki barcha w ki tkoun ma3andekch 7atta kelma t9oulha",
    "N7ebek ta3ref elli ma fama 7atta version mennek lezemha tetbadel bech n7ebha Tnajem tkoun enti b kol tafasilik b kol 3youbek b kol khoufek w 9la9ek 3omrek ma t7ess rou7ek lezemek todhher 9weya m3aya Ken nharek s3ib iji 3andi Ken t7eb tebki abki fi 7odhni Ken t7eb teskot noskotou ma baadhna I want you to feel that you never have to face everything alone",
    "W rani proud bik barcha akther melli tnajjem tetkhayel Nchouf 9addeh ta3ti men rou7ek 9addeh te7awel 9addeh tet3eb bech tousel l eli t7eb 3lih W hata ki enti ma tchoufich rou7ek b 3iniya ena nchouf fik ensena 3andha 9ima kbira barcha Ma n7ebekch ken ki tkoun nej7a w far7ana n7ebek hata ki teda3ther ki tet3eb ki ma ta3refch chnowa ta3mel You don’t have to earn my love by being perfect",
    "W fama 7aja n7ebek tfhemha ena ma n7ebch nkoun juste sabab fi dho7ka mte3k n7eb zeda nkoun el blassa eli terte7 feha The person you can run to without being afraid of being judged The arms you can fall into when the world gets too heavy N7ebek t7es m3aya bel emen bel ra7a w bel 7ob eli ma ykhalikch tkhaf men ghodwa",
    "Sometimes n7ess elli el kelmet “n7ebek” sghira barcha 9odem eli fi 9albi Kifeh najjem nfasserlek elli existence mte3ek wa7adha wallat ta3mel far9 fi ayamety Kifeh n9ollek elli dho7ka mte3k tnajem tbaddelli nhar kemel W elli hata asghar details fik wallit n7ebhom 5aterhom enti",
    "I don’t promise you a perfect love story ama nou3dek b 7aja bech dima n7awel nkoun rajel yestehel 9albek bch nesm3k nefhemek na7tarmk n9adderek w ma nkhalich ay disagreement yensa el 7ob w el respect eli binetna And if one day you forget how beautiful precious and special you are please come back to me I’ll remind you a thousand times if I have to",
    "I wish you could see yourself through my eyes just for a minute Maybe then you’d understand why my heart feels so lucky to have you",
    "N7ebek ya rou7 9albi mouch ken lyoum mouch ken ki kol chay behi n7ebek fi kol el versions mte3ek fi kol mar7la men 7yetek w fi kol nhar jdid mazelt ma 3rafnehech , Ure my favorite person my safest feeling and one of the most beautiful things life has ever given me",
    "Ya rabi ykhalik leya ,Nhebk more than I’ll ever be able to explain"
  ],
  signature: "Forever yours,\nWith all my heart ♡",
  secret: "One more thing... If I had to live this life a thousand times, I’d search for you in every single one.",
  // Optional: add `img: "path/to/photo.jpg"` or a data URI to each moment.
  moments: [
    { date: "Our first date", text: "Write a memory here." },
    { date: "An inside joke", text: "Something only we understand." },
    { date: "My favorite day", text: "The day I’ll never forget." }
  ],
  final: "Thank you for being my favorite part of this life. I love you, endlessly. ❤️",
  finalSub: "Always, and in every little lifetime"
};
/* ================================================ */

(() => {
  'use strict';

  const $ = s => document.querySelector(s);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let isReducedMotion = motionQuery.matches;
  motionQuery.addEventListener?.('change', e => { isReducedMotion = e.matches; });

  let stage = 'heart';

  /* ---------- Audio Engine (Synthesized Felt Piano + Soft SFX) ---------- */
  const AudioEngine = (() => {
    let AC = null;
    let master = null;
    let mus = null;
    let sfx = null;
    let musicOn = true;
    let volumeLevel = 0.65;
    let step = 0;
    let nextT = 0;
    let timer = null;

    // Warm romantic progression: Am9 -> Fmaj7 -> Cmaj7 -> G6
    const CHORDS = [
      [220.00, 261.63, 329.63, 493.88],
      [174.61, 220.00, 261.63, 329.63],
      [261.63, 329.63, 392.00, 493.88],
      [196.00, 246.94, 293.66, 329.63]
    ];
    const SCALE = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];

    const gainCurve = v => Math.pow(Math.max(0, Math.min(1, v)), 1.6);

    function init() {
      if (AC) {
        if (AC.state === 'suspended') AC.resume();
        return;
      }
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;

      AC = new Ctx();
      master = AC.createGain();
      master.gain.value = gainCurve(volumeLevel);

      // Gentle warm low-pass + delay reverb for felt-piano atmosphere
      const warmth = AC.createBiquadFilter();
      warmth.type = 'lowpass';
      warmth.frequency.value = 2100;
      warmth.Q.value = 0.6;

      const delay = AC.createDelay();
      delay.delayTime.value = 0.36;
      const fb = AC.createGain();
      fb.gain.value = 0.28;
      const wet = AC.createGain();
      wet.gain.value = 0.32;

      delay.connect(fb);
      fb.connect(delay);
      delay.connect(wet);
      wet.connect(warmth);
      warmth.connect(master);
      master.connect(AC.destination);

      mus = AC.createGain();
      mus.gain.value = musicOn ? 0.52 : 0;

      sfx = AC.createGain();
      sfx.gain.value = 0.85;

      mus.connect(warmth);
      mus.connect(delay);
      sfx.connect(warmth);
      sfx.connect(delay);

      nextT = AC.currentTime + 0.15;
      timer = setInterval(scheduleNotes, 240);
    }

    function playTone(freq, time, dur, vol, dest, type = 'sine') {
      const osc = AC.createOscillator();
      const g = AC.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, time);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(vol, time + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      osc.connect(g);
      g.connect(dest);
      osc.start(time);
      osc.stop(time + dur + 0.06);
    }

    function playFeltKey(freq, time, dur, vol, dest) {
      playTone(freq, time, dur, vol, dest, 'sine');
      playTone(freq * 2, time, dur * 0.45, vol * 0.2, dest, 'triangle');
    }

    function scheduleNotes() {
      if (!AC || AC.state !== 'running' || !musicOn || document.hidden) return;
      if (nextT < AC.currentTime) nextT = AC.currentTime + 0.08;
      const pattern = [0, 1, 2, 1, 3, 2, 1, 2];

      while (nextT < AC.currentTime + 1.0) {
        const bar = Math.floor(step / 8) % CHORDS.length;
        const beat = step % 8;
        const chord = CHORDS[bar];

        if (beat === 0) {
          playFeltKey(chord[0] * 0.5, nextT, 3.2, 0.11, mus);
        }
        const note = chord[pattern[beat]];
        playFeltKey(note * 1.5, nextT, 1.8, 0.055, mus);

        if (beat === 4 && Math.floor(step / 8) % 2 === 1) {
          playFeltKey(chord[3] * 2, nextT, 2.3, 0.038, mus);
        }
        nextT += 0.54;
        step++;
      }
    }

    function thump(time, vol) {
      const osc = AC.createOscillator();
      const g = AC.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125, time);
      osc.frequency.exponentialRampToValueAtTime(48, time + 0.15);
      g.gain.setValueAtTime(0.45 * vol, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.26);
      osc.connect(g);
      g.connect(sfx);
      osc.start(time);
      osc.stop(time + 0.3);
    }

    function paperWhisper(time) {
      const len = Math.floor(AC.sampleRate * 0.28);
      const buf = AC.createBuffer(1, len, AC.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.35;

      const src = AC.createBufferSource();
      src.buffer = buf;
      const bp = AC.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1600, time);
      bp.Q.value = 1.2;

      const g = AC.createGain();
      g.gain.setValueAtTime(0.001, time);
      g.gain.linearRampToValueAtTime(0.06, time + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, time + 0.28);

      src.connect(bp);
      bp.connect(g);
      g.connect(sfx);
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
      if (AC && mus) {
        mus.gain.setTargetAtTime(musicOn ? 0.52 : 0, AC.currentTime, 0.25);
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
      playHeartTap: progress => withAudio(t => {
        thump(t, 0.95);
        thump(t + 0.16, 0.65);
        const idx = Math.min(SCALE.length - 1, Math.floor(progress * SCALE.length));
        playFeltKey(SCALE[idx], t + 0.04, 0.95, 0.085, sfx);
      }),
      playMilestone: () => withAudio(t => {
        playFeltKey(783.99, t + 0.05, 1.3, 0.075, sfx);
        playFeltKey(1046.5, t + 0.19, 1.6, 0.07, sfx);
      }),
      playSealOpen: () => withAudio(t => {
        paperWhisper(t);
        playFeltKey(659.25, t, 1.4, 0.085, sfx);
        playFeltKey(987.77, t + 0.18, 1.7, 0.075, sfx);
        playFeltKey(1318.51, t + 0.38, 2.1, 0.065, sfx);
      }),
      playSecret: () => withAudio(t => {
        [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
          playFeltKey(f, t + i * 0.1, 1.6, 0.07, sfx);
        });
      }),
      playCelebrate: () => withAudio(t => {
        thump(t, 1.25);
        thump(t + 0.18, 0.95);
        [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
          playFeltKey(f, t + 0.25 + i * 0.11, 2.2, 0.085, sfx);
        });
      })
    };
  })();

  /* ---------- Particle System (Pre-rendered Sprites for 60fps Mobile) ---------- */
  const Particles = (() => {
    const cv = $('#fx');
    const cx = cv.getContext('2d');
    const COLORS = ['#ff6b87', '#e0264a', '#ffb3c0', '#f7cfd3', '#e9c993'];
    const PETAL_COLORS = ['#c2304f', '#e8465f', '#a3173a'];

    let W = 0, H = 0, DPR = 1;
    let items = [];
    let rafId = null;

    // Pre-render crisp offscreen sprites so animation loop avoids shadowBlur/fillText
    const sprites = new Map();

    function makeSprite(key, size, drawFn) {
      if (sprites.has(key)) return sprites.get(key);
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const g = c.getContext('2d');
      drawFn(g, size);
      sprites.set(key, c);
      return c;
    }

    function heartSprite(col) {
      return makeSprite('h:' + col, 48, (g, s) => {
        g.translate(s / 2, s / 2 + 2);
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(0, 12);
        g.bezierCurveTo(-18, 0, -20, -14, -9, -16);
        g.bezierCurveTo(-3, -17, 0, -10, 0, -7);
        g.bezierCurveTo(0, -10, 3, -17, 9, -16);
        g.bezierCurveTo(20, -14, 18, 0, 0, 12);
        g.fill();
      });
    }

    function petalSprite(col) {
      return makeSprite('p:' + col, 44, (g, s) => {
        g.translate(s / 2, s / 2);
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(0, -14);
        g.bezierCurveTo(11, -10, 12, 8, 0, 14);
        g.bezierCurveTo(-12, 8, -11, -10, 0, -14);
        g.fill();
      });
    }

    function glowSprite(col) {
      return makeSprite('d:' + col, 32, (g, s) => {
        const r = s / 2;
        const grad = g.createRadialGradient(r, r, 1, r, r, r);
        grad.addColorStop(0, col);
        grad.addColorStop(0.45, col);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grad;
        g.fillRect(0, 0, s, s);
      });
    }

    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = W * DPR;
      cv.height = H * DPR;
      cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    window.addEventListener('resize', resize);
    resize();

    function spawn(o) {
      if (items.length > 220) items.shift();
      items.push(Object.assign({
        rot: 0,
        vr: 0,
        g: 0,
        sway: 0,
        phase: rnd(0, Math.PI * 2),
        life: 0,
        max: 140,
        a: 1
      }, o));
    }

    function burst(x, y, count) {
      if (isReducedMotion) return;
      for (let i = 0; i < count; i++) {
        const angle = rnd(0, Math.PI * 2);
        const speed = rnd(1.4, 4.8);
        const kind = Math.random() < 0.56 ? 'heart' : 'dot';
        const col = COLORS[Math.floor(rnd(0, COLORS.length))];
        spawn({
          type: kind,
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.8,
          g: 0.055,
          r: kind === 'heart' ? rnd(12, 24) : rnd(8, 16),
          col,
          rot: rnd(-0.4, 0.4),
          vr: rnd(-0.02, 0.02),
          max: rnd(65, 115)
        });
      }
    }

    function shower(count) {
      if (isReducedMotion) return;
      for (let i = 0; i < count; i++) {
        setTimeout(() => {
          if (document.hidden) return;
          const isPetal = Math.random() < 0.54;
          const type = isPetal ? 'petal' : (Math.random() < 0.5 ? 'heart' : 'dot');
          const col = isPetal
            ? PETAL_COLORS[i % PETAL_COLORS.length]
            : COLORS[i % COLORS.length];
          spawn({
            type,
            x: rnd(0, W),
            y: -24,
            vx: rnd(-0.5, 0.5),
            vy: rnd(1.1, 2.7),
            sway: isPetal ? rnd(0.35, 0.75) : 0,
            r: isPetal ? rnd(14, 24) : (type === 'heart' ? rnd(12, 22) : rnd(8, 14)),
            col,
            rot: rnd(0, Math.PI * 2),
            vr: rnd(-0.035, 0.035),
            max: 420
          });
        }, i * 24);
      }
    }

    function tick() {
      cx.clearRect(0, 0, W, H);

      if (!isReducedMotion && !document.hidden) {
        if (Math.random() < 0.045) {
          spawn({
            type: 'heart',
            x: rnd(0, W),
            y: H + 20,
            vx: rnd(-0.25, 0.25),
            vy: rnd(-1.05, -0.45),
            r: rnd(12, 22),
            col: COLORS[Math.floor(rnd(0, COLORS.length))],
            max: 720,
            a: 0.34
          });
        }
        if (Math.random() < 0.09) {
          spawn({
            type: 'dot',
            x: rnd(0, W),
            y: H + 10,
            vx: rnd(-0.18, 0.18),
            vy: rnd(-0.65, -0.2),
            r: rnd(5, 11),
            col: Math.random() < 0.5 ? '#f5dca8' : '#ffd0db',
            max: 820,
            a: 0.55
          });
        }
        if (Math.random() < 0.014) {
          spawn({
            type: 'petal',
            x: rnd(0, W),
            y: -20,
            vx: rnd(-0.25, 0.3),
            vy: rnd(0.85, 1.55),
            sway: rnd(0.3, 0.65),
            r: rnd(14, 22),
            col: PETAL_COLORS[Math.floor(rnd(0, PETAL_COLORS.length))],
            rot: rnd(0, Math.PI * 2),
            vr: rnd(-0.025, 0.025),
            max: 680,
            a: 0.55
          });
        }
      }

      items = items.filter(p => {
        p.life++;
        p.x += p.vx + (p.sway ? Math.sin(p.life * 0.035 + p.phase) * p.sway : 0);
        p.y += p.vy;
        p.vy += p.g;
        p.rot += p.vr;

        const frac = p.life / p.max;
        if (frac >= 1 || p.y > H + 50 || p.y < -60) return false;

        const alpha = p.a * Math.min(1, (1 - frac) * 3, p.life / 22);
        cx.globalAlpha = alpha;

        const sprite = p.type === 'heart'
          ? heartSprite(p.col)
          : (p.type === 'petal' ? petalSprite(p.col) : glowSprite(p.col));

        if (p.rot !== 0) {
          cx.save();
          cx.translate(p.x, p.y);
          cx.rotate(p.rot);
          cx.drawImage(sprite, -p.r / 2, -p.r / 2, p.r, p.r);
          cx.restore();
        } else {
          cx.drawImage(sprite, p.x - p.r / 2, p.y - p.r / 2, p.r, p.r);
        }
        return true;
      });

      cx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    }

    tick();
    return { burst, shower };
  })();

  /* ---------- Audio UI Wiring ---------- */
  const musicBtn = $('#music');
  const volToggle = $('#volToggle');
  const volDrawer = $('#volDrawer');
  const volSlider = $('#volume');

  musicBtn.addEventListener('click', () => {
    const on = AudioEngine.toggleMusic();
    musicBtn.classList.toggle('off', !on);
    musicBtn.setAttribute('aria-pressed', String(on));
    musicBtn.setAttribute('aria-label', on ? 'Turn background music off' : 'Turn background music on');
  });

  volToggle.addEventListener('click', () => {
    AudioEngine.init();
    const isHidden = volDrawer.hasAttribute('hidden');
    if (isHidden) {
      volDrawer.removeAttribute('hidden');
      volToggle.setAttribute('aria-expanded', 'true');
    } else {
      volDrawer.setAttribute('hidden', '');
      volToggle.setAttribute('aria-expanded', 'false');
    }
  });

  volSlider.addEventListener('input', e => {
    AudioEngine.init();
    AudioEngine.setVolume(Number(e.target.value));
  });

  /* ---------- Stage Management ---------- */
  function showStage(id) {
    document.querySelectorAll('.stage').forEach(s => s.classList.remove('on'));
    $('#' + id).classList.add('on');
  }

  /* ---------- Floating Whispers ---------- */
  let whisperIndex = 0;
  setInterval(() => {
    if (isReducedMotion || document.hidden) return;
    if (!['heart', 'letter'].includes(stage)) return;
    const d = document.createElement('div');
    d.className = 'float';
    d.textContent = CONFIG.floating[whisperIndex++ % CONFIG.floating.length];
    d.style.left = rnd(8, 54) + '%';
    d.style.top = (Math.random() < 0.5 ? rnd(12, 20) : rnd(76, 86)) + '%';
    document.body.append(d);
    setTimeout(() => d.remove(), 7500);
  }, 9000);

  /* ---------- Stage 1: Interactive Heart ---------- */
  $('#intro').textContent = CONFIG.intro;
  $('#hint').textContent = CONFIG.hint;

  const heartBtn = $('#heartBtn');
  const heartWrap = $('#heartWrap');
  const fillG = $('#fillG');
  const barFill = $('#barfill');
  const progressEl = $('.bar');
  const pctLabel = $('#pct');
  const hintEl = $('#hint');
  const openBtn = $('#openBtn');
  const pips = Array.from(document.querySelectorAll('#pips span'));

  let pct = 0;
  let displayPct = 0;
  let shownMilestones = {};
  let locked = false;
  let hintTimer = null;
  let pctRaf = null;
  let pctLastTime = 0;

  function setHint(text) {
    clearTimeout(hintTimer);
    hintEl.classList.add('fading');
    hintTimer = setTimeout(() => {
      hintEl.textContent = text;
      hintEl.classList.remove('fading');
    }, isReducedMotion ? 10 : 260);
  }

  function renderProgress(val) {
    const clamped = Math.max(0, Math.min(100, val));
    fillG.style.transform = `translateY(${92 - 86 * (clamped / 100)}px)`;
    barFill.style.width = clamped + '%';
    progressEl.setAttribute('aria-valuenow', String(Math.round(clamped)));
    pctLabel.textContent = `love poured in: ${Math.round(clamped)}%`;
    heartBtn.style.setProperty('--p', (clamped / 100).toFixed(3));
    heartWrap.style.setProperty('--p', (clamped / 100).toFixed(3));
  }

  function animatePct(now = performance.now()) {
    if (isReducedMotion) {
      displayPct = pct;
      renderProgress(displayPct);
      pctRaf = null;
      pctLastTime = 0;
      return;
    }
    const dt = pctLastTime ? Math.min(0.1, (now - pctLastTime) / 1000) : 0.016;
    pctLastTime = now;
    const diff = pct - displayPct;
    if (Math.abs(diff) < 0.25) {
      displayPct = pct;
      renderProgress(displayPct);
      pctRaf = null;
      pctLastTime = 0;
      return;
    }
    const factor = 1 - Math.exp(-9 * dt);
    displayPct += diff * factor;
    renderProgress(displayPct);
    pctRaf = requestAnimationFrame(animatePct);
  }

  function updatePips(currentPct) {
    pips.forEach(pip => {
      const m = Number(pip.dataset.m);
      pip.classList.toggle('reached', currentPct >= m);
    });
  }

  function spawnPulseRing() {
    if (isReducedMotion) return;
    const ring = document.createElement('span');
    ring.className = 'ring-pulse';
    ring.setAttribute('aria-hidden', 'true');
    ring.addEventListener('animationend', () => ring.remove(), { once: true });
    heartWrap.append(ring);
  }

  function resetHeart() {
    if (pctRaf) {
      cancelAnimationFrame(pctRaf);
      pctRaf = null;
      pctLastTime = 0;
    }
    locked = false;
    pct = 0;
    displayPct = 0;
    shownMilestones = {};
    renderProgress(0);
    updatePips(0);
    document.body.classList.remove('warm');
    openBtn.classList.add('hide');
    heartBtn.classList.remove('beat', 'fin');
    heartBtn.classList.add('idle');
    setHint(CONFIG.hint);
    stage = 'heart';
    showStage('heartStage');
  }

  heartBtn.addEventListener('click', () => {
    if (locked) return;
    AudioEngine.init();

    pct = Math.min(100, pct + CONFIG.step);
    AudioEngine.playHeartTap(pct / 100);
    if (!pctRaf) pctRaf = requestAnimationFrame(animatePct);
    updatePips(pct);

    const rect = heartBtn.getBoundingClientRect();
    Particles.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 11);
    spawnPulseRing();

    heartBtn.classList.remove('idle', 'beat');
    void heartBtn.offsetWidth;
    heartBtn.classList.add('beat');

    const reached = Object.keys(CONFIG.milestones)
      .map(Number)
      .filter(k => k <= pct && !shownMilestones[k]);

    if (reached.length) {
      const top = Math.max(...reached);
      reached.forEach(k => { shownMilestones[k] = true; });
      setHint(CONFIG.milestones[top]);
      if (top < 100) AudioEngine.playMilestone();
    }

    if (pct >= 100) finishHeart();
  });

  async function finishHeart() {
    locked = true;
    await sleep(isReducedMotion ? 100 : 850);

    heartBtn.classList.remove('beat', 'idle');
    void heartBtn.offsetWidth;
    heartBtn.classList.add('fin');

    AudioEngine.playCelebrate();
    document.body.classList.add('warm');

    const rect = heartBtn.getBoundingClientRect();
    Particles.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 54);
    Particles.shower(95);

    await sleep(isReducedMotion ? 150 : 2400);
    setHint(CONFIG.done);
    await sleep(isReducedMotion ? 150 : 1600);
    openBtn.classList.remove('hide');
  }

  openBtn.addEventListener('click', () => {
    AudioEngine.init();
    AudioEngine.playSealOpen();
    stage = 'letter';
    showStage('letterStage');
    resetLetter();
  });

  /* ---------- Stage 2: Envelope, Wax Seal & Letter ---------- */
  const envStage = $('#envStage');
  const env = $('#env');
  const sealBtn = $('#seal');
  const tapMe = $('#tapme');
  const paper = $('#paper');
  const ltBox = $('#lt');
  const paperSig = $('#paperSig');
  const paperControls = $('#paperControls');
  const skipBtn = $('#skipBtn');
  const afterBox = $('#after');
  const giftBtn = $('#gift');
  const secretCard = $('#secretCard');
  const secretText = $('#secret');
  const letterStageEl = $('#letterStage');

  let letterRun = 0;
  let skipTyping = false;
  let sealLocked = false;

  function resetLetter() {
    letterRun++;
    skipTyping = isReducedMotion;
    sealLocked = false;

    envStage.classList.remove('gone', 'hide');
    env.classList.remove('open');
    tapMe.classList.remove('hide');

    paper.classList.add('hide');
    ltBox.innerHTML = '';
    paperSig.classList.add('hide');
    paperSig.textContent = CONFIG.signature || '';
    paperControls.classList.remove('hide');

    afterBox.classList.add('hide');
    secretCard.classList.add('hide');
    giftBtn.classList.remove('hide');

    letterStageEl.scrollTop = 0;
  }

  sealBtn.addEventListener('click', async () => {
    if (sealLocked) return;
    sealLocked = true;

    AudioEngine.init();
    AudioEngine.playSealOpen();
    env.classList.add('open');
    tapMe.classList.add('hide');

    const rect = sealBtn.getBoundingClientRect();
    Particles.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
    Particles.shower(34);

    await sleep(isReducedMotion ? 100 : 2100);
    envStage.classList.add('gone');
    await sleep(isReducedMotion ? 80 : 780);
    envStage.classList.add('hide');

    paper.classList.remove('hide');
    writeLetter();
  });

  function finishTypingImmediately() {
    skipTyping = true;
  }

  skipBtn.addEventListener('click', e => {
    e.stopPropagation();
    finishTypingImmediately();
  });

  paper.addEventListener('click', () => {
    const sel = window.getSelection?.()?.toString();
    if (!sel) finishTypingImmediately();
  });

  function smartScrollIntoView(el) {
    const nearBottom =
      letterStageEl.scrollHeight - letterStageEl.scrollTop - letterStageEl.clientHeight < 150;
    if (nearBottom) {
      el.scrollIntoView({ block: 'nearest', behavior: isReducedMotion ? 'auto' : 'smooth' });
    }
  }

  async function writeLetter() {
    const runId = letterRun;
    ltBox.innerHTML = '';

    for (let i = 0; i < CONFIG.letter.length; i++) {
      const p = document.createElement('p');
      ltBox.append(p);
      let charCount = 0;

      for (const ch of CONFIG.letter[i]) {
        if (runId !== letterRun) return;
        p.textContent += ch;
        if (!skipTyping) {
          const delay = '.!?'.includes(ch) ? 230 : ch === ',' ? 120 : 28;
          await sleep(delay);
          if (++charCount % 22 === 0) smartScrollIntoView(p);
        }
      }
      if (!skipTyping) await sleep(420);
    }

    if (runId !== letterRun) return;

    paperControls.classList.add('hide');
    if (CONFIG.signature) {
      paperSig.textContent = CONFIG.signature;
      paperSig.classList.remove('hide');
    }

    afterBox.classList.remove('hide');
    if (!skipTyping) {
      afterBox.scrollIntoView({ behavior: isReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    }
  }

  giftBtn.addEventListener('click', () => {
    AudioEngine.init();
    AudioEngine.playSecret();
    secretText.textContent = CONFIG.secret;
    secretCard.classList.remove('hide');
    giftBtn.classList.add('hide');

    const rect = giftBtn.getBoundingClientRect();
    Particles.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);
  });

  /* ---------- Moments Polaroid Gallery & Lightbox ---------- */
  const cardsEl = $('#cards');
  const lightbox = $('#lightbox');
  const lbImg = $('#lbImg');
  const lbCap = $('#lbCap');
  const lbClose = $('#lbClose');

  const ART_SVGS = [
    `<svg class="card-art" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="22" fill="none" stroke="rgba(233,201,147,0.35)" stroke-width="1"/>
      <path d="M36 18a14 14 0 1 0 12 20 11 11 0 1 1-12-20z" fill="rgba(247,207,211,0.55)"/>
      <circle cx="44" cy="20" r="1.6" fill="#e9c993"/><circle cx="22" cy="22" r="1.2" fill="#e9c993"/>
    </svg>`,
    `<svg class="card-art" viewBox="0 0 64 64" aria-hidden="true">
      <path d="M26 44C15 35 12 27 17 21c4-4 9-1 9 3 0-4 5-7 9-3 5 6 2 14-9 23z" fill="rgba(224,38,74,0.45)" stroke="#f7cfd3" stroke-width="1.2"/>
      <path d="M38 46C29 39 27 32 31 27c3-3 7-1 7 2 0-3 4-5 7-2 4 5 2 12-7 19z" fill="rgba(233,201,147,0.28)" stroke="#e9c993" stroke-width="1.2"/>
    </svg>`,
    `<svg class="card-art" viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 14l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="rgba(233,201,147,0.55)"/>
      <circle cx="32" cy="32" r="20" fill="none" stroke="rgba(247,207,211,0.3)" stroke-dasharray="2 4"/>
    </svg>`
  ];

  function openLightbox(src, caption) {
    lbImg.src = src;
    lbImg.alt = caption || 'Memory photo';
    lbCap.textContent = caption || '';
    lightbox.classList.remove('hide');
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.add('hide');
    lbImg.removeAttribute('src');
  }

  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !lightbox.classList.contains('hide')) closeLightbox();
  });

  function renderMoments() {
    cardsEl.innerHTML = '';
    CONFIG.moments.forEach((m, idx) => {
      const card = document.createElement('article');
      card.className = 'card';

      const media = document.createElement('div');
      media.className = 'card-media';
      if (m.img) {
        const img = document.createElement('img');
        img.src = m.img;
        img.alt = m.date || 'Memory';
        img.loading = 'lazy';
        media.append(img);
        media.classList.add('clickable');
        media.setAttribute('role', 'button');
        media.setAttribute('tabindex', '0');
        media.setAttribute('aria-label', `View photo: ${m.date || 'Memory'}`);
        const caption = [m.date, m.text].filter(Boolean).join(' — ');
        media.addEventListener('click', () => openLightbox(m.img, caption));
        media.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openLightbox(m.img, caption);
          }
        });
      } else {
        media.innerHTML = ART_SVGS[idx % ART_SVGS.length];
      }

      const title = document.createElement('b');
      title.textContent = m.date || '';

      const desc = document.createElement('span');
      desc.textContent = m.text || '';

      card.append(media, title, desc);
      cardsEl.append(card);
    });
  }

  renderMoments();

  /* ---------- Stage 3: Constellation Finale ---------- */
  const finalEl = $('#final');
  $('#finalMsg').textContent = CONFIG.final;
  $('#finalSub').textContent = CONFIG.finalSub || '';

  $('#contBtn').addEventListener('click', () => {
    AudioEngine.init();
    AudioEngine.playCelebrate();
    stage = 'final';
    finalEl.classList.add('on');
    Particles.shower(80);
  });

  $('#again').addEventListener('click', () => {
    finalEl.classList.remove('on');
    stage = 'letter';
    resetLetter();
  });

  $('#replayHeart').addEventListener('click', () => {
    finalEl.classList.remove('on');
    resetHeart();
  });
})();
