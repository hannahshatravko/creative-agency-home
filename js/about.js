/* About page: hero beams, the team block, the principles ray and the client logo swap. Everything else runs from main.js. */
(() => {
  const still = /[?&]static/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Hero prism: the ray fades in from the lower left, breaks in the prism into three beams,
     then a thin light keeps running inside the ray and out along the three beams.
     Only transforms and opacity change while it plays, so nothing big is repainted. */
  const prism = document.querySelector('[data-prism]');
  if (prism && window.gsap && !still) {
    prism.classList.add('is-animated');
    // Everything that moves is drawn into one canvas the size of the hero: no huge masked layers,
    // so the browser never has to repaint or re-rasterise big images while the light runs.
    const stage = prism.querySelector('.prism__stage'), hero = prism.closest('section') || prism.parentElement;
    const atmo = prism.querySelector('.prism__atmo'), junction = prism.querySelector('.prism__junction');
    const layer = { in: prism.querySelector('[data-layer="in"]'), out: prism.querySelector('[data-layer="out"]') };
    const hi = { in: prism.querySelector('[data-hi="in"]'), out: prism.querySelector('[data-hi="out"]') };
    const cv = prism.querySelector('.prism__canvas'), ctx = cv.getContext('2d');
    const off = document.createElement('canvas'), octx = off.getContext('2d');   // full-size scratch for the reveal
    const acc = document.createElement('canvas'), actx = acc.getContext('2d');      // both reveals together, half size,
    acc.className = 'prism__canvas'; cv.before(acc);                              // stretched by the browser, not by us
    const spot = document.createElement('canvas'), sctx = spot.getContext('2d'); // small scratch for a light window
    // Figma units: the frame is 421x444, the stage starts at (-600,-560) and is 1300x1260
    const X0 = -600, Y0 = -560, SW = 1300, J = [195, 232], R = 1600, WW = 150, WH = 34;
    const along = (e, len) => { const dx = e[0] - J[0], dy = e[1] - J[1], l = Math.hypot(dx, dy); return [J[0] + dx / l * len, J[1] + dy / l * len]; };
    const paths = { in: [along([-55, 367], 420), J], up: [J, along([332, -50], 560)], diag: [J, along([475, 78], 560)], right: [J, along([478, 256], 560)] };
    const origin = { in: [-60, 368], out: J };
    const state = { in: 0, out: 0, fade: 1, revealing: true };
    const RS = .5;                                                // the soft reveal is drawn at half size, it is blurred anyway
    const wins = { in: { t: 0, o: 0 }, up: { t: 0, o: 0 }, diag: { t: 0, o: 0 }, right: { t: 0, o: 0 } };
    let dpr = 1, u = 1, sx = 0, sy = 0, sw = 0, sh = 0, cw = 0, ch = 0;   // stage box in canvas px
    const P = ([x, y]) => [sx + (x - X0) * u, sy + (y - Y0) * u];
    const ready = img => img.complete && img.naturalWidth > 0;

    // On phones the prism turns and moves so that the ray comes in from the bottom left corner of the screen
    const phone = matchMedia('(max-width: 767px)');
    let bottomFor = 0, bottom = 0;                                // kept per width: the mobile bar must not move the ray
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      const W = hero.offsetWidth, Hh = hero.offsetHeight;
      const L = prism.offsetLeft, T = prism.offsetTop, ox = prism.offsetWidth * .4632, oy = prism.offsetHeight * .5225;
      let th = 0, dx = 0, dy = 0;
      if (phone.matches) {
        if (bottomFor !== W) { bottomFor = W; bottom = Math.min(Hh, innerHeight); }
        // the junction stays where it is in the layout above the heading, the ray is turned to reach the corner
        const jx = W * .62, jy = bottom * .3;
        th = Math.atan2(jy - bottom, jx) - Math.atan2(J[1] - 367, J[0] + 55);
        dx = jx - (L + ox); dy = jy - (T + oy);
        prism.style.transformOrigin = `${ox}px ${oy}px`;
        prism.style.transform = `translate(${dx}px,${dy}px) rotate(${th}rad)`;
      } else prism.style.transform = '';
      // the hero's corners in the prism's own (turned) coordinates give the canvas box
      const c = Math.cos(-th), s = Math.sin(-th);
      const pts = [[0, 0], [W, 0], [0, Hh], [W, Hh]].map(([x, y]) => { const a = x - L - ox - dx, b = y - T - oy - dy; return [ox + a * c - b * s, oy + a * s + b * c]; });
      const cl = Math.min(...pts.map(p => p[0])), ct = Math.min(...pts.map(p => p[1]));
      const cwi = Math.max(...pts.map(p => p[0])) - cl, chi = Math.max(...pts.map(p => p[1])) - ct;
      [cv, acc].forEach(el => Object.assign(el.style, { left: cl + 'px', top: ct + 'px', width: cwi + 'px', height: chi + 'px' }));
      cw = cv.width = Math.round(cwi * dpr); ch = cv.height = Math.round(chi * dpr);
      acc.width = off.width = Math.round(cwi * RS); acc.height = off.height = Math.round(chi * RS);
      u = stage.offsetWidth / SW * dpr; sx = (stage.offsetLeft - cl) * dpr; sy = (stage.offsetTop - ct) * dpr;
      sw = stage.offsetWidth * dpr; sh = stage.offsetHeight * dpr;
      spot.width = Math.ceil(WW * u); spot.height = Math.ceil(WH * u);
      draw();
    };
    // the layers are copied once at the reveal's own scale, so each frame is a plain 1:1 copy
    const small = {};
    const smallOf = k => {
      const w = Math.round(sw * RS / dpr), h = Math.round(sh * RS / dpr);
      let c = small[k];
      if (c && c.width === w && c.height === h) return c;
      c = small[k] = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(layer[k], 0, 0, w, h); return c;
    };
    const reveal = k => {
      const r = state[k] * R * u; if (r < 2 || !ready(layer[k])) return;
      const [ox, oy] = P(origin[k]);
      const q = RS / dpr;
      octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalCompositeOperation = 'source-over'; octx.clearRect(0, 0, off.width, off.height);
      octx.drawImage(smallOf(k), Math.round(sx * q), Math.round(sy * q));
      octx.setTransform(q, 0, 0, q, 0, 0);
      octx.globalCompositeOperation = 'destination-in';
      const g = octx.createRadialGradient(ox, oy, 0, ox, oy, r); g.addColorStop(0, '#000'); g.addColorStop(.55, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
      octx.fillStyle = g; octx.fillRect(0, 0, cw, ch);
      actx.drawImage(off, 0, 0);
    };
    const light = key => {
      const w = wins[key], img = hi[key === 'in' ? 'in' : 'out']; if (w.o <= .01 || !ready(img)) return;
      const [[x1, y1], [x2, y2]] = paths[key], a = Math.atan2(y2 - y1, x2 - x1);
      const [cx, cy] = P([x1 + (x2 - x1) * w.t, y1 + (y2 - y1) * w.t]), W = spot.width, Hh = spot.height;
      sctx.globalCompositeOperation = 'source-over'; sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.clearRect(0, 0, W, Hh);
      sctx.translate(W / 2, Hh / 2); sctx.rotate(-a); sctx.translate(-cx, -cy);
      // copy only the part of the picture around the window
      const rad = Math.hypot(W, Hh) / 2 + 2, fx = img.naturalWidth / sw, fy = img.naturalHeight / sh;
      const l = Math.max(0, cx - rad - sx), t = Math.max(0, cy - rad - sy), r = Math.min(sw, cx + rad - sx), btm = Math.min(sh, cy + rad - sy);
      if (r > l && btm > t) sctx.drawImage(img, l * fx, t * fy, (r - l) * fx, (btm - t) * fy, sx + l, sy + t, r - l, btm - t);
      sctx.setTransform(W / 2, 0, 0, Hh / 2, W / 2, Hh / 2); sctx.globalCompositeOperation = 'destination-in';
      const g = sctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, '#000'); g.addColorStop(.45, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      sctx.fillStyle = g; sctx.fillRect(-1, -1, 2, 2);
      ctx.save(); ctx.globalAlpha = w.o; ctx.translate(cx, cy); ctx.rotate(a); ctx.drawImage(spot, -W / 2, -Hh / 2); ctx.restore();
    };
    function draw() {
      ctx.clearRect(0, 0, cw, ch);
      if (state.revealing) {
        actx.clearRect(0, 0, acc.width, acc.height); reveal('in'); reveal('out');
        acc.style.opacity = state.fade;
      }
      Object.keys(wins).forEach(light);
    }
    size();
    addEventListener('resize', size);
    [layer.in, layer.out, hi.in, hi.out].forEach(img => img.addEventListener('load', draw));

    const run = (keys, dur, ease) => {
      const ws = keys.map(k => wins[k]);
      return gsap.timeline({ onUpdate: draw })
        .fromTo(ws, { t: 0 }, { t: 1.1, duration: dur, ease }, 0)
        .fromTo(ws, { o: 0 }, { o: 1, duration: .35, ease: 'sine.out' }, 0)
        .to(ws, { o: 0, duration: .45, ease: 'sine.in' }, dur - .45);
    };
    const intro = gsap.timeline({ delay: .2, onUpdate: draw })
      .to(atmo, { opacity: 1, duration: 2.6, ease: 'sine.inOut' }, 0)
      .to(state, { in: 620 / R, duration: 1.8, ease: 'sine.inOut' }, 0)
      .fromTo(junction, { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, duration: 1, ease: 'sine.out' }, .9)
      .to(state, { out: 1.4, duration: 2.8, ease: 'sine.out' }, .95)
      .to(state, { in: 1.45, duration: 1, ease: 'none' }, 1.8)
      // the reveal is done: hand over to the plain images and keep the canvas for the light only
      .to([layer.in, layer.out], { opacity: 1, duration: .6, ease: 'none' }, 3.3)
      .to(state, { fade: 0, duration: .6, ease: 'none' }, 3.3)
      .add(() => { state.revealing = false; acc.remove(); draw(); }, 3.9);
    const loop = gsap.timeline({ repeat: -1, repeatDelay: .3, paused: true })
      .add(run(['in'], 1.5, 'sine.in'))
      .add(run(['up', 'diag', 'right'], 2.1, 'sine.out'), '-=0.25');
    intro.add(() => loop.play(), 2.4);                            // the light starts up the ray as soon as it is there
    // sleep while the hero is out of sight
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { intro.resume(); if (intro.progress() === 1) loop.resume(); }
      else { intro.pause(); loop.pause(); }
    }).observe(prism);
  }

  /* Who you work with: once, when the block comes into view, the curve is drawn,
     the team's cursors gather around the goal and the role visuals build up */
  const work = document.querySelector('.team-work');
  if (work && window.gsap && !still) {
    const lines = work.querySelectorAll('.team-goal__lines path');
    const goal = work.querySelectorAll('.team-goal__area,.team-goal__point');
    const cursors = work.querySelectorAll('.team-cursor');
    const bars = work.querySelectorAll('.team-bars i');
    const code = work.querySelectorAll('.team-code i');
    const steps = work.querySelectorAll('.team-path span');
    gsap.set(lines, { strokeDasharray: '1 1', strokeDashoffset: 1 });
    gsap.set(goal, { opacity: 0 });
    gsap.set(cursors, { opacity: 0, x: i => [90, -90, -80, 30, 90][i], y: i => [70, -60, 40, 80, -70][i] });
    gsap.set(bars, { scaleY: 0, transformOrigin: '50% 100%' });
    gsap.set(code, { scaleX: 0, transformOrigin: '0 50%' });
    gsap.set(steps, { scale: 0 });
    const play = (tile, run) => { if (!tile) return;
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); run(); } }, { rootMargin: '0px 0px -15% 0px' });
      io.observe(tile); };
    play(work.querySelector('.team-tile--main'), () => gsap.timeline({ delay: .5 })
      .to(lines, { strokeDashoffset: 0, duration: 1.6, ease: 'expo.inOut', onComplete: () => gsap.set(lines, { clearProps: 'strokeDasharray,strokeDashoffset' }) }, 0)
      .to(goal, { opacity: 1, duration: 1, ease: 'expo.out' }, 1)
      .to(cursors, { opacity: 1, x: 0, y: 0, duration: 1.4, stagger: .08, ease: 'expo.out' }, .9));
    play(bars[0].parentElement, () => gsap.to(bars, { scaleY: 1, duration: 1.2, delay: .7, stagger: .08, ease: 'expo.out' }));
    play(code[0].closest('.team-code'), () => gsap.to(code, { scaleX: 1, duration: 1, delay: .7, stagger: .08, ease: 'expo.out' }));
    play(steps[0].parentElement, () => gsap.to(steps, { scale: 1, duration: 1, delay: .7, stagger: .08, ease: 'expo.out' }));
  }

  /* About us: the statement lights up word by word as it scrolls through the window. */
  const statement = document.querySelector('[data-words]');
  if (statement) {
    statement.innerHTML = statement.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
    const words = [...statement.querySelectorAll('.w')];
    let busy = false;
    const paint = () => {
      busy = false;
      const r = statement.getBoundingClientRect(), vh = innerHeight;
      const p = still ? 1 : Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
      const lit = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('is-on', i < lit));
    };
    addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(paint); } }, { passive: true });
    paint();
  }

  /* How we work: the ray runs through the principles with the scroll and lights each one it reaches.
     Plain scroll position, so it also works inside the sticky stack. */
  const principles = document.querySelector('[data-principles]');
  if (principles) {
    const items = [...principles.querySelectorAll('.principle')];
    const vertical = matchMedia('(max-width: 1023px)');
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = principles.getBoundingClientRect(), vh = innerHeight;
      // starts when the block enters the lower part of the window, ends before it reaches the top third
      // starts only once the principle texts are on screen: desktop when the whole row is visible,
      // mobile when the first principle is visible, then follows the text down
      const first = items[0].getBoundingClientRect();
      const start = vertical.matches ? first.bottom + 24 - r.top : r.height + 24;
      const span = vertical.matches ? r.height - start + vh * .45 : vh * .45;
      const p = still ? 1 : Math.min(1, Math.max(0, (vh - r.top - start) / span));
      principles.style.setProperty('--p', p.toFixed(4));
      items.forEach((item, i) => {
        const at = vertical.matches ? (item.offsetTop + 8) / principles.offsetHeight : i / items.length + .02;
        item.classList.toggle('is-on', p >= at);
      });
    };
    const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', request, { passive: true });
    addEventListener('resize', request);
    update();
  }

  /* Brands we work with: every couple of seconds one random logo fades out and a logo
     that is not on screen takes its place. Stops off screen, in a hidden tab and with reduced motion. */
  const grid = document.querySelector('[data-client-grid]');
  const pool = document.querySelector('[data-client-pool]');
  if (grid && pool && !still) {
    const spare = [...pool.content.querySelectorAll('img')];
    let timer = null, last = null, visible = false;
    const swap = () => {
      const cells = [...grid.children].filter(c => c.offsetParent && c !== last);
      if (!cells.length || !spare.length) return;
      const cell = cells[Math.floor(Math.random() * cells.length)];
      const old = cell.querySelector('img');
      const next = spare.shift(); // queue, so every logo gets its turn
      last = cell;
      old.classList.add('is-out');
      setTimeout(() => {
        next.classList.add('is-out');
        next.loading = 'eager';
        cell.replaceChild(next, old);
        spare.push(old);
        old.classList.remove('is-out');
        requestAnimationFrame(() => requestAnimationFrame(() => next.classList.remove('is-out')));
      }, 600);
    };
    const run = () => { clearInterval(timer); timer = visible && !document.hidden ? setInterval(swap, 2200) : null; };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(grid);
    document.addEventListener('visibilitychange', run);
  }
})();
