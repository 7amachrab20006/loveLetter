/* ==========================================================================
   LOVE LETTER 2.0 — CHAPTER ORCHESTRATION & INTERACTIONS
   Progression: CURIOSITY -> AFFECTION -> MAGIC -> SURPRISE -> NOSTALGIA -> REASSURANCE -> LOVE
   ========================================================================== */

(() => {
  'use strict';

  const C = window.LOVE_CONFIG;
  const Audio = window.AudioEngine;
  const Particles = window.ParticleEngine;

  const $ = s => document.querySelector(s);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionQuery.matches;
  motionQuery.addEventListener?.('change', e => { reducedMotion = e.matches; });

  /* ---------- Chapter Registry & Navigation ---------- */
  const CHAPTERS = [
    { id: 'heartStage', badge: 'Chapter I', title: 'I. The Heart', mode: 'ambient' },
    { id: 'skyStage', badge: 'Chapter II', title: 'II. Shooting Stars', mode: 'sky' },
    { id: 'letterStage', badge: 'Chapter III', title: 'III. The Love Letter', mode: 'petals' },
    { id: 'memoriesStage', badge: 'Chapter IV', title: 'IV. Our Moments', mode: 'ambient' },
    { id: 'openWhenStage', badge: 'Chapter V', title: 'V. Open When...', mode: 'ambient' },
    { id: 'jarStage', badge: 'Chapter VI', title: 'VI. Jar of Love', mode: 'ambient' },
    { id: 'futureStage', badge: 'Chapter VII', title: 'VII. Our Future', mode: 'ambient' },
    { id: 'finalStage', badge: 'Chapter VIII', title: 'VIII. Forever', mode: 'petals' }
  ];

  let currentChapterIndex = 0;
  let maxUnlockedIndex = 0;

  const chapterToggle = $('#chapterToggle');
  const chapterBadge = $('#chapterBadge');
  const chapterMenu = $('#chapterMenu');
  const chapterList = $('#chapterList');

  function renderChapterMenu() {
    chapterList.innerHTML = '';
    CHAPTERS.forEach((ch, idx) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chapter-item' + (idx === currentChapterIndex ? ' active' : '');
      btn.disabled = idx > maxUnlockedIndex;
      btn.innerHTML = `<span>${ch.title}</span><span>${idx <= maxUnlockedIndex ? '✦' : '🔒'}</span>`;
      btn.addEventListener('click', () => {
        Audio.init();
        Audio.click();
        chapterMenu.setAttribute('hidden', '');
        chapterToggle.setAttribute('aria-expanded', 'false');
        goToChapter(idx);
      });
      li.append(btn);
      chapterList.append(li);
    });
  }

  function goToChapter(index) {
    currentChapterIndex = index;
    if (index > maxUnlockedIndex) maxUnlockedIndex = index;

    const ch = CHAPTERS[index];
    document.querySelectorAll('.stage').forEach(s => s.classList.remove('on'));
    const target = $('#' + ch.id);
    target.classList.add('on');
    target.scrollTop = 0;

    chapterBadge.textContent = ch.badge;
    document.body.classList.toggle('mode-sky', ch.mode === 'sky');
    Particles.setMode(ch.mode);
    renderChapterMenu();

    if (ch.id === 'letterStage') resetLetter();
    if (ch.id === 'futureStage') observeTimeline();
    if (ch.id === 'finalStage') startInfinityLoop();
    else stopInfinityLoop();
  }

  chapterToggle.addEventListener('click', () => {
    Audio.init();
    Audio.click();
    const isHidden = chapterMenu.hasAttribute('hidden');
    if (isHidden) {
      renderChapterMenu();
      chapterMenu.removeAttribute('hidden');
      chapterToggle.setAttribute('aria-expanded', 'true');
    } else {
      chapterMenu.setAttribute('hidden', '');
      chapterToggle.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('click', e => {
    if (!chapterMenu.hasAttribute('hidden') && !e.target.closest('.chapter-pill-wrap')) {
      chapterMenu.setAttribute('hidden', '');
      chapterToggle.setAttribute('aria-expanded', 'false');
    }
  });

  renderChapterMenu();

  /* ---------- Audio Controls ---------- */
  const musicBtn = $('#music');
  const volToggle = $('#volToggle');
  const volDrawer = $('#volDrawer');
  const volSlider = $('#volume');
  const songLabel = $('#songLabel');
  if (songLabel && Audio.getSongTitle) {
    songLabel.textContent = Audio.getSongTitle();
    musicBtn.title = Audio.getSongTitle() || 'Music on/off';
  }

  musicBtn.addEventListener('click', () => {
    const on = Audio.toggleMusic();
    musicBtn.classList.toggle('off', !on);
    musicBtn.setAttribute('aria-pressed', String(on));
    musicBtn.setAttribute('aria-label', on ? 'Turn background music off' : 'Turn background music on');
  });

  volToggle.addEventListener('click', () => {
    Audio.init();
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
    Audio.init();
    Audio.setVolume(Number(e.target.value));
  });

  /* ---------- Floating Whispers (Heart & Letter Chapters) ---------- */
  let whisperIdx = 0;
  setInterval(() => {
    if (reducedMotion || document.hidden) return;
    if (![0, 2].includes(currentChapterIndex)) return;
    const d = document.createElement('div');
    d.className = 'float';
    d.textContent = C.heart.floating[whisperIdx++ % C.heart.floating.length];
    d.style.left = rnd(8, 54) + '%';
    d.style.top = (Math.random() < 0.5 ? rnd(14, 21) : rnd(76, 86)) + '%';
    document.body.append(d);
    setTimeout(() => d.remove(), 7500);
  }, 9000);

  /* ==========================================================================
     CHAPTER I: THE HEART EXPERIENCE
     ========================================================================== */
  const introEl = $('#intro');
  const particlePhraseEl = $('#particlePhrase');
  const heartWrap = $('#heartWrap');
  const heartBtn = $('#heartBtn');
  const fillG = $('#fillG');
  const barFill = $('#barfill');
  const progressBar = $('.bar');
  const pctLabel = $('#pct');
  const hintEl = $('#hint');
  const toSkyBtn = $('#toSkyBtn');
  const pips = Array.from(document.querySelectorAll('#pips span'));

  introEl.textContent = C.heart.intro;
  hintEl.textContent = C.heart.hint;

  let pct = 0;
  let displayPct = 0;
  let shownMilestones = {};
  let heartLocked = false;
  let hintTimer = null;
  let pctRaf = null;
  let pctLastTime = 0;

  function setHint(text) {
    clearTimeout(hintTimer);
    hintEl.classList.add('fading');
    hintTimer = setTimeout(() => {
      hintEl.textContent = text;
      hintEl.classList.remove('fading');
    }, reducedMotion ? 10 : 250);
  }

  function renderProgress(val) {
    const clamped = Math.max(0, Math.min(100, val));
    fillG.style.transform = `translateY(${92 - 86 * (clamped / 100)}px)`;
    barFill.style.width = clamped + '%';
    progressBar.setAttribute('aria-valuenow', String(Math.round(clamped)));
    pctLabel.textContent = `love poured in: ${Math.round(clamped)}%`;
    heartBtn.style.setProperty('--p', (clamped / 100).toFixed(3));
    heartWrap.style.setProperty('--p', (clamped / 100).toFixed(3));
  }

  function animatePct(now = performance.now()) {
    if (reducedMotion) {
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
    displayPct += diff * (1 - Math.exp(-9 * dt));
    renderProgress(displayPct);
    pctRaf = requestAnimationFrame(animatePct);
  }

  function updatePips(val) {
    pips.forEach(p => p.classList.toggle('reached', val >= Number(p.dataset.m)));
  }

  function spawnPulseRing() {
    if (reducedMotion) return;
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
    heartLocked = false;
    pct = 0;
    displayPct = 0;
    shownMilestones = {};
    renderProgress(0);
    updatePips(0);
    document.body.classList.remove('warm');
    introEl.style.opacity = '1';
    particlePhraseEl.classList.add('hide');
    toSkyBtn.classList.add('hide');
    heartBtn.classList.remove('beat', 'fin');
    heartBtn.classList.add('idle');
    setHint(C.heart.hint);
    Particles.clearGathered();
  }

  heartBtn.addEventListener('click', () => {
    if (heartLocked) return;
    Audio.init();

    pct = Math.min(100, pct + C.heart.step);
    Audio.heartbeat(pct / 100);
    if (!pctRaf) pctRaf = requestAnimationFrame(animatePct);
    updatePips(pct);

    const rect = heartBtn.getBoundingClientRect();
    Particles.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 13);
    spawnPulseRing();

    heartBtn.classList.remove('idle', 'beat');
    void heartBtn.offsetWidth;
    heartBtn.classList.add('beat');

    const reached = Object.keys(C.heart.milestones)
      .map(Number)
      .filter(k => k <= pct && !shownMilestones[k]);

    if (reached.length) {
      const top = Math.max(...reached);
      reached.forEach(k => { shownMilestones[k] = true; });
      setHint(C.heart.milestones[top]);
      if (top < 100) Audio.chime(top / 25);
    }

    if (pct >= 100) finishHeart();
  });

  async function finishHeart() {
    heartLocked = true;
    await sleep(reducedMotion ? 80 : 750);

    heartBtn.classList.remove('beat', 'idle');
    void heartBtn.offsetWidth;
    heartBtn.classList.add('fin');

    Audio.celebrate();
    document.body.classList.add('warm');

    const rect = heartBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    introEl.style.opacity = '0';
    Particles.gatherText(C.heart.particlePhrase, cx, cy);
    Particles.shower(85);

    await sleep(reducedMotion ? 120 : 1850);
    particlePhraseEl.textContent = C.heart.particlePhrase;
    particlePhraseEl.classList.remove('hide');
    setHint(C.heart.doneSub);

    await sleep(reducedMotion ? 120 : 1200);
    toSkyBtn.classList.remove('hide');
  }

  toSkyBtn.addEventListener('click', () => {
    Audio.init();
    Audio.chime(2);
    Particles.clearGathered();
    goToChapter(1);
  });

  /* ==========================================================================
     CHAPTER II: THE MAGICAL UNIVERSE (SHOOTING STARS)
     ========================================================================== */
  $('#skyEyebrow').textContent = C.sky.eyebrow;
  $('#skyTitle').textContent = C.sky.title;
  $('#skyHint').textContent = C.sky.hint;
  $('#skyFinalWish').textContent = C.sky.finalWish;

  const starNodes = $('#starNodes');
  const constLines = $('#constLines');
  const starCardTag = $('#starCardTag');
  const starCardMsg = $('#starCardMsg');
  const starProgress = $('#starProgress');
  const skyWishBox = $('#skyWishBox');

  const litStars = new Set();
  const starOrder = [];

  function drawConstellationLines() {
    constLines.innerHTML = '';
    for (let i = 1; i < starOrder.length; i++) {
      const a = starOrder[i - 1];
      const b = starOrder[i];
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', a.x);
      line.setAttribute('y1', a.y);
      line.setAttribute('x2', b.x);
      line.setAttribute('y2', b.y);
      constLines.append(line);
    }
  }

  C.sky.stars.forEach((star, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'star-btn';
    btn.style.left = star.x + '%';
    btn.style.top = star.y + '%';
    btn.setAttribute('aria-label', `${star.label}: reveal romantic message`);
    btn.innerHTML = '<span class="star-core" aria-hidden="true"></span>';

    btn.addEventListener('click', () => {
      Audio.init();
      Audio.chime(idx * 0.5);

      document.querySelectorAll('.star-btn').forEach(el => el.classList.remove('active'));
      btn.classList.add('lit', 'active');

      if (!litStars.has(star.id)) {
        litStars.add(star.id);
        starOrder.push(star);
        drawConstellationLines();
      }

      const rect = btn.getBoundingClientRect();
      Particles.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);

      starCardTag.textContent = star.label;
      starCardMsg.textContent = star.message;
      starProgress.textContent = `${litStars.size} of ${C.sky.stars.length} stars lit`;

      if (litStars.size === C.sky.stars.length) {
        skyWishBox.classList.remove('hide');
        Audio.sparkle();
      }
    });

    starNodes.append(btn);
  });

  starProgress.textContent = `0 of ${C.sky.stars.length} stars lit`;

  $('#toLetterBtn').addEventListener('click', () => {
    Audio.init();
    Audio.envelopeOpen();
    goToChapter(2);
  });

  /* ==========================================================================
     CHAPTER III: THE CINEMATIC LOVE LETTER
     ========================================================================== */
  $('#letterEyebrow').textContent = C.letter.eyebrow;
  $('#tapme').textContent = C.letter.sealHint;

  const letterStageEl = $('#letterStage');
  const envStage = $('#envStage');
  const env = $('#env');
  const sealBtn = $('#seal');
  const tapMe = $('#tapme');
  const paper = $('#paper');
  const ltBox = $('#lt');
  const paperSig = $('#paperSig');
  const paperControls = $('#paperControls');
  const skipBtn = $('#skipBtn');
  const letterAfter = $('#letterAfter');
  const giftBtn = $('#gift');
  const secretCard = $('#secretCard');
  const secretText = $('#secret');

  let letterRun = 0;
  let skipTyping = false;
  let sealLocked = false;

  function resetLetter() {
    letterRun++;
    skipTyping = reducedMotion;
    sealLocked = false;

    envStage.classList.remove('gone', 'hide');
    env.classList.remove('open');
    tapMe.classList.remove('hide');

    paper.classList.add('hide');
    ltBox.innerHTML = '';
    paperSig.classList.add('hide');
    paperSig.textContent = C.letter.signature;
    paperControls.classList.remove('hide');

    letterAfter.classList.add('hide');
    secretCard.classList.add('hide');
    giftBtn.classList.remove('hide');
    letterStageEl.scrollTop = 0;
  }

  sealBtn.addEventListener('click', async () => {
    if (sealLocked) return;
    sealLocked = true;

    Audio.init();
    Audio.envelopeOpen();
    env.classList.add('open');
    tapMe.classList.add('hide');

    const rect = sealBtn.getBoundingClientRect();
    Particles.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 20);
    Particles.shower(36);

    await sleep(reducedMotion ? 90 : 1950);
    Audio.paperUnfold();
    envStage.classList.add('gone');

    await sleep(reducedMotion ? 70 : 720);
    envStage.classList.add('hide');

    paper.classList.remove('hide');
    writeLetter();
  });

  skipBtn.addEventListener('click', e => {
    e.stopPropagation();
    skipTyping = true;
  });

  paper.addEventListener('click', () => {
    const sel = window.getSelection?.()?.toString();
    if (!sel) skipTyping = true;
  });

  function smartScrollIntoView(el) {
    const nearBottom =
      letterStageEl.scrollHeight - letterStageEl.scrollTop - letterStageEl.clientHeight < 160;
    if (nearBottom) {
      el.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }

  async function writeLetter() {
    const runId = letterRun;
    ltBox.innerHTML = '';

    for (let i = 0; i < C.letter.paragraphs.length; i++) {
      const p = document.createElement('p');
      ltBox.append(p);
      let count = 0;

      for (const ch of C.letter.paragraphs[i]) {
        if (runId !== letterRun) return;
        p.textContent += ch;
        if (!skipTyping) {
          const delay = '.!?'.includes(ch) ? 210 : ch === ',' ? 110 : 25;
          await sleep(delay);
          if (++count % 24 === 0) smartScrollIntoView(p);
        }
      }
      if (!skipTyping) await sleep(360);
    }

    if (runId !== letterRun) return;

    paperControls.classList.add('hide');
    paperSig.textContent = C.letter.signature;
    paperSig.classList.remove('hide');
    letterAfter.classList.remove('hide');
  }

  giftBtn.addEventListener('click', () => {
    Audio.init();
    Audio.sparkle();
    secretText.textContent = C.letter.secret;
    secretCard.classList.remove('hide');
    giftBtn.classList.add('hide');
    const rect = giftBtn.getBoundingClientRect();
    Particles.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
  });

  $('#toMemoriesBtn').addEventListener('click', () => {
    Audio.init();
    Audio.click();
    goToChapter(3);
  });

  /* ==========================================================================
     CHAPTER IV: THE MEMORY UNIVERSE (POLAROIDS + LIGHTBOX)
     ========================================================================== */
  $('#memEyebrow').textContent = C.memories.eyebrow;
  $('#memTitle').textContent = C.memories.title;
  $('#memSubtitle').textContent = C.memories.subtitle;

  const memoryGrid = $('#memoryGrid');
  const lightbox = $('#lightbox');
  const lbMedia = $('#lbMedia');
  const lbDate = $('#lbDate');
  const lbTitle = $('#lbTitle');
  const lbCap = $('#lbCap');
  const lbClose = $('#lbClose');

  function buildMemoryVisual(item) {
    if (item.img) {
      const img = document.createElement('img');
      img.src = item.img;
      img.alt = item.title || item.date || 'Memory';
      img.loading = 'lazy';
      if (item.fit === 'contain') img.classList.add('fit-contain');
      return img;
    }
    if (item.chatPreview && item.chatPreview.length) {
      const chat = document.createElement('div');
      chat.className = 'chat-mini';
      item.chatPreview.forEach(msg => {
        const b = document.createElement('div');
        b.className = `chat-bubble ${msg.from === 'me' ? 'me' : 'her'}`;
        b.textContent = msg.text;
        chat.append(b);
      });
      return chat;
    }
    const ph = document.createElement('div');
    ph.className = 'polaroid-placeholder';
    ph.innerHTML = `
      <svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true">
        <rect x="10" y="14" width="44" height="36" rx="5" fill="none" stroke="#D9B77E" stroke-width="1.5"/>
        <circle cx="24" cy="28" r="4" fill="rgba(248,220,229,0.55)"/>
        <path d="M14 44l12-11 9 8 7-6 8 9" fill="none" stroke="#E8A1B5" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <span>${item.tag || 'Memory'}</span>
    `;
    return ph;
  }

  function openLightbox(item) {
    Audio.init();
    Audio.click();
    lbMedia.innerHTML = '';
    lbMedia.append(buildMemoryVisual(item));
    lbDate.textContent = item.date || '';
    lbTitle.textContent = item.title || '';
    lbCap.textContent = item.caption || '';
    lightbox.classList.remove('hide');
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.add('hide');
    lbMedia.innerHTML = '';
  }

  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });

  const TILTS = ['-1.6deg', '1.4deg', '-1.1deg', '1.7deg'];
  C.memories.items.forEach((item, idx) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'polaroid';
    card.style.setProperty('--tilt', TILTS[idx % TILTS.length]);
    card.setAttribute('aria-label', `View memory: ${item.title || item.date}`);

    const frame = document.createElement('div');
    frame.className = 'polaroid-frame';
    frame.append(buildMemoryVisual(item));

    const dateEl = document.createElement('span');
    dateEl.className = 'polaroid-date';
    dateEl.textContent = item.date || '';

    const titleEl = document.createElement('h3');
    titleEl.className = 'polaroid-title';
    titleEl.textContent = item.title || '';

    const capEl = document.createElement('p');
    capEl.className = 'polaroid-cap';
    capEl.textContent = item.caption || '';

    card.append(frame, dateEl, titleEl, capEl);
    card.addEventListener('click', () => openLightbox(item));
    memoryGrid.append(card);
  });

  $('#toOpenWhenBtn').addEventListener('click', () => {
    Audio.init();
    Audio.click();
    goToChapter(4);
  });

  /* ==========================================================================
     CHAPTER V: OPEN WHEN... SECRET LETTERS
     ========================================================================== */
  $('#owEyebrow').textContent = C.openWhen.eyebrow;
  $('#owTitle').textContent = C.openWhen.title;
  $('#owSubtitle').textContent = C.openWhen.subtitle;

  const owGrid = $('#owGrid');
  const owModal = $('#openWhenModal');
  const owClose = $('#owClose');
  const owModalTitle = $('#owModalTitle');
  const owSalutation = $('#owSalutation');
  const owBody = $('#owBody');
  const owClosing = $('#owClosing');
  const owSheet = $('#owSheet');

  function openWhenLetter(envData, cardEl) {
    Audio.init();
    Audio.envelopeOpen();
    cardEl.classList.add('opened');
    const status = cardEl.querySelector('.ow-status');
    if (status) status.textContent = 'Opened ♡';

    owModalTitle.textContent = envData.prompt;
    owSalutation.textContent = envData.salutation;
    owBody.textContent = envData.body;
    owClosing.textContent = envData.closing;

    // Restart unfold animation cleanly
    owSheet.style.animation = 'none';
    void owSheet.offsetWidth;
    owSheet.style.animation = '';

    owModal.classList.remove('hide');
    owClose.focus();
  }

  function closeOpenWhenModal() {
    owModal.classList.add('hide');
  }

  owClose.addEventListener('click', closeOpenWhenModal);
  owModal.addEventListener('click', e => {
    if (e.target === owModal) closeOpenWhenModal();
  });

  C.openWhen.envelopes.forEach(item => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'ow-card';
    card.innerHTML = `
      <span class="ow-wax" aria-hidden="true">♥</span>
      <span class="ow-prompt">${item.prompt}</span>
      <span class="ow-status">Tap to open</span>
    `;
    card.addEventListener('click', () => openWhenLetter(item, card));
    owGrid.append(card);
  });

  $('#toJarBtn').addEventListener('click', () => {
    Audio.init();
    Audio.click();
    goToChapter(5);
  });

  /* ==========================================================================
     CHAPTER VI: THE JAR FULL OF LOVE
     ========================================================================== */
  $('#jarEyebrow').textContent = C.jar.eyebrow;
  $('#jarTitle').textContent = C.jar.title;
  $('#jarSubtitle').textContent = C.jar.subtitle;

  const jarContents = $('#jarContents');
  const jarBtn = $('#jarBtn');
  const pickNoteBtn = $('#pickNoteBtn');
  const jarNoteCard = $('#jarNoteCard');
  const jarCounter = $('#jarCounter');
  const jarNoteText = $('#jarNoteText');

  const totalNotes = C.jar.notes.length;
  let remainingIndices = C.jar.notes.map((_, i) => i);
  const readIndices = new Set();

  function populateJarSvg() {
    jarContents.innerHTML = '';
    const ns = 'http://www.w3.org/2000/svg';
    const noteColors = ['#FFF5EB', '#F8DCE5', '#f3dfc1', '#f9e7ed'];

    for (let i = 0; i < 16; i++) {
      const g = document.createElementNS(ns, 'g');
      g.setAttribute('class', 'jar-float-note');
      const x = 56 + (i % 4) * 28 + ((i * 7) % 10);
      const y = 112 + Math.floor(i / 4) * 30 + ((i * 5) % 9);
      const r0 = ((i % 2 === 0 ? -1 : 1) * (5 + (i % 9))) + 'deg';
      const r1 = ((i % 2 === 0 ? 1 : -1) * (4 + (i % 7))) + 'deg';
      g.style.setProperty('--dur', (3.6 + (i % 5) * 0.55) + 's');
      g.style.setProperty('--r0', r0);
      g.style.setProperty('--r1', r1);

      const rect = document.createElementNS(ns, 'rect');
      rect.setAttribute('x', x);
      rect.setAttribute('y', y);
      rect.setAttribute('width', '24');
      rect.setAttribute('height', '14');
      rect.setAttribute('rx', '2.5');
      rect.setAttribute('fill', noteColors[i % noteColors.length]);
      rect.setAttribute('stroke', 'rgba(138, 30, 61, 0.25)');
      rect.setAttribute('stroke-width', '0.8');

      g.append(rect);
      jarContents.append(g);
    }

    // Small glowing hearts nestled among the notes
    [[74, 152], [136, 134], [108, 186], [142, 206], [82, 214]].forEach(([hx, hy]) => {
      const txt = document.createElementNS(ns, 'text');
      txt.setAttribute('x', hx);
      txt.setAttribute('y', hy);
      txt.setAttribute('font-size', '13');
      txt.setAttribute('fill', '#E8A1B5');
      txt.textContent = '♥';
      jarContents.append(txt);
    });
  }

  populateJarSvg();
  jarCounter.textContent = `0 of ${totalNotes} notes opened`;

  function drawLoveNote() {
    Audio.init();
    Audio.paperUnfold();

    if (remainingIndices.length === 0) {
      remainingIndices = C.jar.notes.map((_, i) => i);
    }
    const pickPos = Math.floor(Math.random() * remainingIndices.length);
    const noteIndex = remainingIndices.splice(pickPos, 1)[0];
    readIndices.add(noteIndex);

    jarBtn.classList.remove('shake');
    void jarBtn.offsetWidth;
    jarBtn.classList.add('shake');

    jarNoteCard.classList.remove('unfold');
    void jarNoteCard.offsetWidth;
    jarNoteCard.classList.add('unfold');

    jarCounter.textContent = `${readIndices.size} of ${totalNotes} notes opened`;
    jarNoteText.textContent = C.jar.notes[noteIndex];

    const rect = jarBtn.getBoundingClientRect();
    Particles.burst(rect.left + rect.width / 2, rect.top + rect.height * 0.3, 10);
  }

  jarBtn.addEventListener('click', drawLoveNote);
  pickNoteBtn.addEventListener('click', drawLoveNote);

  $('#toFutureBtn').addEventListener('click', () => {
    Audio.init();
    Audio.click();
    goToChapter(6);
  });

  /* ==========================================================================
     CHAPTER VII: OUR FUTURE TOGETHER (TIMELINE)
     ========================================================================== */
  $('#futureEyebrow').textContent = C.future.eyebrow;
  $('#futureTitle').textContent = C.future.title;
  $('#futureSubtitle').textContent = C.future.subtitle;

  const futureTimeline = $('#futureTimeline');
  const FUTURE_ICONS = {
    sunset: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 17h18M5 17a7 7 0 0 1 14 0M12 4v3M5.6 7.6l2.1 2.1M18.4 7.6l-2.1 2.1"/></svg>`,
    travel: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><polygon points="10,10 16,8 14,14 8,16"/></svg>`,
    memories: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="12" cy="12" r="3"/></svg>`,
    laugh: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 20s-7-4.5-7-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.5C19 15.5 12 20 12 20z"/></svg>`,
    dreams: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3l2.2 5.4L20 9.2l-4.2 3.8 1.2 5.8L12 15.8 7 18.8l1.2-5.8L4 9.2l5.8-.8z"/></svg>`,
    grow: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 20V9M12 13c-3.5 0-6-2-6-5 3.5 0 6 2 6 5zm0-2c3.5 0 6-2 6-5-3.5 0-6 2-6 5z"/></svg>`
  };

  C.future.milestones.forEach((m, idx) => {
    const item = document.createElement('div');
    item.className = 'tl-item';
    item.style.transitionDelay = (idx * 90) + 'ms';
    item.innerHTML = `
      <span class="tl-dot" aria-hidden="true"></span>
      <div class="tl-icon" aria-hidden="true">${FUTURE_ICONS[m.icon] || FUTURE_ICONS.dreams}</div>
      <div class="tl-copy">
        <h3>${m.title}</h3>
        <p>${m.text}</p>
      </div>
    `;
    futureTimeline.append(item);
  });

  let tlObserver = null;
  function observeTimeline() {
    const items = Array.from(document.querySelectorAll('.tl-item'));
    if (reducedMotion || !('IntersectionObserver' in window)) {
      items.forEach(el => el.classList.add('visible'));
      return;
    }
    if (tlObserver) tlObserver.disconnect();
    tlObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          tlObserver.unobserve(entry.target);
        }
      });
    }, { root: $('#futureStage'), threshold: 0.12 });

    items.forEach(el => tlObserver.observe(el));
  }

  $('#toFinalBtn').addEventListener('click', () => {
    Audio.init();
    Audio.celebrate();
    goToChapter(7);
  });

  /* ==========================================================================
     CHAPTER VIII: THE FINAL SURPRISE (INFINITY LOOP & SECRET ENDING)
     ========================================================================== */
  $('#finalEyebrow').textContent = C.final.eyebrow;
  $('#finalLoopLine').textContent = C.final.loopLine;
  const finalRevealBtn = $('#finalRevealBtn');
  finalRevealBtn.textContent = C.final.buttonText;

  const infinityPath = $('#infinityPath');
  const infHeartsGroup = $('#infHearts');
  const finalSecretBox = $('#finalSecretBox');
  const finalSecretMsg = $('#finalSecretMsg');
  const finalClosing = $('#finalClosing');
  const finalHeart = $('#finalHeart');
  const finalActions = $('#finalActions');

  let infRaf = null;
  let infRun = 0;

  function setupInfinityHearts() {
    infHeartsGroup.innerHTML = '';
    const ns = 'http://www.w3.org/2000/svg';
    const colors = ['#FFF5EB', '#E8A1B5', '#D9B77E', '#F8DCE5', '#ff8aa1'];
    return colors.map((col, idx) => {
      const txt = document.createElementNS(ns, 'text');
      txt.setAttribute('text-anchor', 'middle');
      txt.setAttribute('dominant-baseline', 'central');
      txt.setAttribute('font-size', idx === 0 ? '15' : '11');
      txt.setAttribute('fill', col);
      txt.textContent = '♥';
      infHeartsGroup.append(txt);
      return { el: txt, offset: idx / colors.length };
    });
  }

  const infFollowers = setupInfinityHearts();
  const infTotalLen = infinityPath.getTotalLength();

  function startInfinityLoop() {
    stopInfinityLoop();
    Particles.shower(45);

    if (reducedMotion) {
      infFollowers.forEach(f => {
        const pt = infinityPath.getPointAtLength(f.offset * infTotalLen);
        f.el.setAttribute('x', pt.x);
        f.el.setAttribute('y', pt.y);
      });
      return;
    }

    const start = performance.now();
    function stepInf(now) {
      if (currentChapterIndex !== 7) return;
      const t = ((now - start) / 7000) % 1;
      infFollowers.forEach(f => {
        const u = (t + f.offset) % 1;
        const pt = infinityPath.getPointAtLength(u * infTotalLen);
        f.el.setAttribute('x', pt.x.toFixed(1));
        f.el.setAttribute('y', pt.y.toFixed(1));
      });
      infRaf = requestAnimationFrame(stepInf);
    }
    infRaf = requestAnimationFrame(stepInf);
  }

  function stopInfinityLoop() {
    if (infRaf) {
      cancelAnimationFrame(infRaf);
      infRaf = null;
    }
  }

  finalRevealBtn.addEventListener('click', async () => {
    Audio.init();
    Audio.chime(1);
    finalRevealBtn.classList.add('hide');
    finalSecretBox.classList.remove('hide');

    const myRun = ++infRun;
    finalSecretMsg.textContent = '';
    finalClosing.classList.add('hide');
    finalHeart.classList.add('hide');
    finalActions.classList.add('hide');

    if (reducedMotion) {
      finalSecretMsg.textContent = C.final.secretMessage;
    } else {
      for (const ch of C.final.secretMessage) {
        if (myRun !== infRun) return;
        finalSecretMsg.textContent += ch;
        await sleep('.!?'.includes(ch) ? 180 : ch === ',' ? 90 : 24);
      }
    }

    if (myRun !== infRun) return;
    finalClosing.textContent = C.final.closing;
    finalClosing.classList.remove('hide');
    await sleep(reducedMotion ? 50 : 450);

    finalHeart.classList.remove('hide');
    finalActions.classList.remove('hide');
    Audio.celebrate();
    Particles.shower(65);
  });

  function resetFinal() {
    infRun++;
    finalRevealBtn.classList.remove('hide');
    finalSecretBox.classList.add('hide');
    finalSecretMsg.textContent = '';
    finalClosing.classList.add('hide');
    finalHeart.classList.add('hide');
    finalActions.classList.add('hide');
  }

  $('#againLetterBtn').addEventListener('click', () => {
    Audio.init();
    Audio.click();
    goToChapter(2);
  });

  $('#replayAllBtn').addEventListener('click', () => {
    Audio.init();
    Audio.click();
    resetFinal();
    resetHeart();
    goToChapter(0);
  });

  /* ---------- Global Escape Key for Modals ---------- */
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!lightbox.classList.contains('hide')) closeLightbox();
    if (!owModal.classList.contains('hide')) closeOpenWhenModal();
    if (!chapterMenu.hasAttribute('hidden')) {
      chapterMenu.setAttribute('hidden', '');
      chapterToggle.setAttribute('aria-expanded', 'false');
    }
  });
})();
