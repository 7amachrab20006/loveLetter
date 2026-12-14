/* ==========================================================================
   LOVE LETTER 2.0 — CANVAS PARTICLE, SKY & CONVERGENCE ENGINE
   Pre-rendered sprites, shooting stars, cursor sparkles, and 100% particle-text.
   ========================================================================== */

window.ParticleEngine = (() => {
  'use strict';

  const cv = document.getElementById('fx');
  const cx = cv.getContext('2d');

  const COLORS = ['#E8A1B5', '#e0264a', '#F8DCE5', '#FFF5EB', '#D9B77E'];
  const PETAL_COLORS = ['#b52a4a', '#d8506a', '#8c1736'];
  const STAR_COLORS = ['#FFF5EB', '#F8DCE5', '#D9B77E'];

  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionQuery.matches;
  motionQuery.addEventListener?.('change', e => { reducedMotion = e.matches; });

  const finePointer = matchMedia('(pointer: fine)').matches;

  let W = 0, H = 0, DPR = 1;
  let mode = 'ambient'; // 'ambient' | 'sky' | 'petals'
  let particles = [];
  let bgStars = [];
  let shootingStars = [];
  let gathered = [];
  let gatherStart = 0;
  let gatherActive = false;
  let gatherFading = false;
  let gatherAlpha = 1;

  const sprites = new Map();
  const rnd = (a, b) => a + Math.random() * (b - a);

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

  function initBgStars() {
    const count = Math.min(95, Math.max(45, Math.floor((W * H) / 14000)));
    bgStars = Array.from({ length: count }, () => ({
      x: rnd(0, W),
      y: rnd(0, H),
      r: rnd(0.8, 2.2),
      baseAlpha: rnd(0.25, 0.85),
      speed: rnd(0.015, 0.045),
      phase: rnd(0, Math.PI * 2),
      col: STAR_COLORS[Math.floor(rnd(0, STAR_COLORS.length))]
    }));
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    cv.width = W * DPR;
    cv.height = H * DPR;
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    initBgStars();
  }

  window.addEventListener('resize', resize);
  resize();

  function spawn(o) {
    if (particles.length > 260) particles.shift();
    particles.push(Object.assign({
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

  function burst(x, y, count = 12) {
    if (reducedMotion) return;
    for (let i = 0; i < count; i++) {
      const angle = rnd(0, Math.PI * 2);
      const speed = rnd(1.3, 4.9);
      const kind = Math.random() < 0.56 ? 'heart' : 'dot';
      const col = COLORS[Math.floor(rnd(0, COLORS.length))];
      spawn({
        type: kind,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.6,
        g: 0.055,
        r: kind === 'heart' ? rnd(12, 23) : rnd(8, 16),
        col,
        rot: rnd(-0.4, 0.4),
        vr: rnd(-0.025, 0.025),
        max: rnd(65, 115)
      });
    }
  }

  function shower(count = 60) {
    if (reducedMotion) return;
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        if (document.hidden) return;
        const isPetal = Math.random() < 0.58;
        const type = isPetal ? 'petal' : (Math.random() < 0.5 ? 'heart' : 'dot');
        const col = isPetal
          ? PETAL_COLORS[i % PETAL_COLORS.length]
          : COLORS[i % COLORS.length];
        spawn({
          type,
          x: rnd(0, W),
          y: -24,
          vx: rnd(-0.45, 0.45),
          vy: rnd(1.0, 2.5),
          sway: isPetal ? rnd(0.35, 0.78) : 0,
          r: isPetal ? rnd(14, 24) : (type === 'heart' ? rnd(12, 22) : rnd(8, 14)),
          col,
          rot: rnd(0, Math.PI * 2),
          vr: rnd(-0.035, 0.035),
          max: 430
        });
      }, i * 24);
    }
  }

  function spawnShootingStar() {
    if (reducedMotion || document.hidden) return;
    const startX = rnd(W * 0.12, W * 0.88);
    const startY = rnd(H * 0.05, H * 0.36);
    const angle = rnd(0.38, 0.68);
    const dir = Math.random() < 0.5 ? 1 : -1;
    const speed = rnd(11, 16);
    shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed * dir,
      vy: Math.sin(angle) * speed,
      len: rnd(70, 125),
      life: 0,
      max: rnd(32, 48)
    });
  }

  /* Gather hundreds of particles into a readable glowing phrase at 100% */
  function gatherText(phrase, originX, originY) {
    if (reducedMotion) return Promise.resolve();

    // Also launch an immediate celebration explosion
    burst(originX, originY, 64);

    const off = document.createElement('canvas');
    off.width = W;
    off.height = H;
    const og = off.getContext('2d');

    const fontSize = Math.max(22, Math.min(44, Math.floor(W * 0.055)));
    og.font = `italic 500 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
    og.textAlign = 'center';
    og.textBaseline = 'middle';
    og.fillStyle = '#ffffff';

    // Split cleanly into 2 balanced lines if long
    const words = phrase.split(' ');
    const mid = Math.ceil(words.length / 2);
    const lines = W < 760
      ? [words.slice(0, mid).join(' '), words.slice(mid).join(' ')]
      : [phrase];

    const centerY = Math.max(H * 0.2, Math.min(H * 0.25, 190));
    const lineGap = fontSize * 1.25;
    lines.forEach((line, idx) => {
      const y = centerY + (idx - (lines.length - 1) / 2) * lineGap;
      og.fillText(line, W / 2, y);
    });

    const img = og.getImageData(0, 0, W, H).data;
    const step = W < 540 ? 4 : 5;
    const points = [];
    for (let y = 0; y < H; y += step) {
      for (let x = 0; x < W; x += step) {
        if (img[(y * W + x) * 4 + 3] > 140) {
          points.push({ x, y });
        }
      }
    }

    // Cap particle count for silky mobile performance while preserving legibility
    const maxPts = W < 540 ? 280 : 420;
    const stride = Math.max(1, Math.floor(points.length / maxPts));
    gathered = [];
    for (let i = 0; i < points.length; i += stride) {
      const pt = points[i];
      const angle = rnd(0, Math.PI * 2);
      const speed = rnd(3.5, 11);
      gathered.push({
        x: originX + rnd(-16, 16),
        y: originY + rnd(-16, 16),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        tx: pt.x,
        ty: pt.y,
        r: W < 540 ? rnd(4.2, 6.4) : rnd(5.0, 7.6),
        col: i % 4 === 0 ? '#D9B77E' : (i % 3 === 0 ? '#E8A1B5' : '#FFF5EB'),
        phase: rnd(0, Math.PI * 2)
      });
    }

    gatherStart = performance.now();
    gatherActive = true;
    gatherFading = false;
    gatherAlpha = 1;
    return Promise.resolve();
  }

  function clearGathered() {
    gatherFading = true;
  }

  // Subtle desktop cursor-following sparkles
  if (finePointer) {
    let lastSparkle = 0;
    window.addEventListener('pointermove', e => {
      if (reducedMotion || document.hidden || e.pointerType !== 'mouse') return;
      const now = performance.now();
      if (now - lastSparkle < 52) return;
      lastSparkle = now;
      spawn({
        type: 'dot',
        x: e.clientX + rnd(-5, 5),
        y: e.clientY + rnd(-5, 5),
        vx: rnd(-0.25, 0.25),
        vy: rnd(-0.55, -0.15),
        r: rnd(5, 9),
        col: Math.random() < 0.55 ? '#D9B77E' : '#F8DCE5',
        max: 48,
        a: 0.65
      });
    }, { passive: true });
  }

  function setMode(nextMode) {
    mode = nextMode;
    if (mode !== 'ambient' && gatherActive) clearGathered();
  }

  function tick(now) {
    cx.clearRect(0, 0, W, H);

    if (!document.hidden) {
      // Night sky twinkling stars & shooting stars
      if (mode === 'sky') {
        for (let i = 0; i < bgStars.length; i++) {
          const s = bgStars[i];
          const tw = reducedMotion ? 1 : (0.55 + 0.45 * Math.sin(now * 0.002 + s.phase + i));
          cx.globalAlpha = s.baseAlpha * tw;
          cx.fillStyle = s.col;
          cx.beginPath();
          cx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          cx.fill();
        }
        if (!reducedMotion && Math.random() < 0.022) spawnShootingStar();

        shootingStars = shootingStars.filter(st => {
          st.life++;
          st.x += st.vx;
          st.y += st.vy;
          const f = st.life / st.max;
          if (f >= 1) return false;

          const alpha = Math.sin(f * Math.PI);
          const mag = Math.hypot(st.vx, st.vy) || 1;
          const tx = st.x - (st.vx / mag) * st.len;
          const ty = st.y - (st.vy / mag) * st.len;

          const grad = cx.createLinearGradient(st.x, st.y, tx, ty);
          grad.addColorStop(0, `rgba(255, 245, 235, ${alpha})`);
          grad.addColorStop(0.45, `rgba(217, 183, 126, ${alpha * 0.6})`);
          grad.addColorStop(1, 'rgba(217, 183, 126, 0)');

          cx.globalAlpha = 1;
          cx.strokeStyle = grad;
          cx.lineWidth = 1.8;
          cx.beginPath();
          cx.moveTo(st.x, st.y);
          cx.lineTo(tx, ty);
          cx.stroke();
          return true;
        });
      }

      // Ambient particles (floating mini-hearts, sparkles, falling rose petals)
      if (!reducedMotion) {
        const heartChance = mode === 'sky' ? 0.015 : 0.045;
        const petalChance = mode === 'petals' ? 0.045 : (mode === 'sky' ? 0.006 : 0.018);

        if (Math.random() < heartChance) {
          spawn({
            type: 'heart',
            x: rnd(0, W),
            y: H + 20,
            vx: rnd(-0.24, 0.24),
            vy: rnd(-1.05, -0.45),
            r: rnd(12, 21),
            col: COLORS[Math.floor(rnd(0, COLORS.length))],
            max: 700,
            a: 0.34
          });
        }
        if (Math.random() < 0.085) {
          spawn({
            type: 'dot',
            x: rnd(0, W),
            y: H + 10,
            vx: rnd(-0.18, 0.18),
            vy: rnd(-0.65, -0.2),
            r: rnd(5, 10),
            col: Math.random() < 0.5 ? '#D9B77E' : '#F8DCE5',
            max: 780,
            a: 0.52
          });
        }
        if (Math.random() < petalChance) {
          spawn({
            type: 'petal',
            x: rnd(0, W),
            y: -20,
            vx: rnd(-0.22, 0.28),
            vy: rnd(0.85, 1.55),
            sway: rnd(0.32, 0.7),
            r: rnd(14, 22),
            col: PETAL_COLORS[Math.floor(rnd(0, PETAL_COLORS.length))],
            rot: rnd(0, Math.PI * 2),
            vr: rnd(-0.025, 0.025),
            max: 680,
            a: 0.56
          });
        }
      }

      particles = particles.filter(p => {
        p.life++;
        p.x += p.vx + (p.sway ? Math.sin(p.life * 0.035 + p.phase) * p.sway : 0);
        p.y += p.vy;
        p.vy += p.g;
        p.rot += p.vr;

        const frac = p.life / p.max;
        if (frac >= 1 || p.y > H + 55 || p.y < -65) return false;

        cx.globalAlpha = p.a * Math.min(1, (1 - frac) * 3, p.life / 20);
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

      // Gathered 100% particle-text formation
      if (gatherActive && gathered.length) {
        const elapsed = now - gatherStart;
        if (gatherFading) {
          gatherAlpha = Math.max(0, gatherAlpha - 0.045);
          if (gatherAlpha <= 0) {
            gatherActive = false;
            gathered = [];
          }
        }
        for (let i = 0; i < gathered.length; i++) {
          const gp = gathered[i];
          if (elapsed < 720) {
            // Explosive outward scatter phase
            gp.x += gp.vx;
            gp.y += gp.vy;
            gp.vx *= 0.96;
            gp.vy *= 0.96;
          } else {
            // Converge smoothly toward letter targets
            const shimmerX = Math.sin(now * 0.002 + gp.phase) * 0.5;
            const shimmerY = Math.cos(now * 0.002 + gp.phase) * 0.5;
            gp.x += (gp.tx + shimmerX - gp.x) * 0.075;
            gp.y += (gp.ty + shimmerY - gp.y) * 0.075;
          }
          cx.globalAlpha = 0.92 * gatherAlpha;
          const sprite = glowSprite(gp.col);
          cx.drawImage(sprite, gp.x - gp.r / 2, gp.y - gp.r / 2, gp.r, gp.r);
        }
      }
    }

    cx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);

  return {
    burst,
    shower,
    gatherText,
    clearGathered,
    setMode
  };
})();
