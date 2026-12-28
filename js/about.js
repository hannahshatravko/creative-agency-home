/* About page: hero beams, the team block, the principles ray and the client logo swap. Everything else runs from main.js. */
(() => {
  const still = /[?&]static/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Hero prism: the ray comes in from the lower left, breaks in the prism into three beams,
     then a soft light keeps running up the ray at an even pace, splits in three and runs out along each beam. */
  const prism = document.querySelector('[data-prism]');
  if (prism && window.gsap && !still) {
    prism.classList.add('is-animated');
    const $ = s => prism.querySelector(s);
    const inner = $('.prism__in'), outer = $('.prism__out'), atmo = $('.prism__atmo'), junction = $('.prism__junction');
    const hiIn = $('.prism__hi--in'), hiOut = $('.prism__hi--out');
    // positions in Figma units of the 421x444 frame; the wide layers start at (-800,-850) and are 2100x1650
    const J = [195, 232], REACH = 1100;
    const dir = ([x, y]) => { const dx = x - J[0], dy = y - J[1], l = Math.hypot(dx, dy); return [dx / l, dy / l]; };
    const ends = { in: [-55, 367], up: [332, -50], diag: [475, 78], right: [478, 256] };
    const paths = {};
    Object.entries(ends).forEach(([k, e]) => { const [ux, uy] = dir(e); const far = [J[0] + ux * REACH, J[1] + uy * REACH]; paths[k] = k === 'in' ? [far, J] : [J, far]; });
    const at = (x, y) => `${(x + 800) / 21}% ${(y + 850) / 16.5}%`;
    const none = 'linear-gradient(transparent,transparent)';
    const setMask = (el, m) => { el.style.webkitMaskImage = el.style.maskImage = m; };
    const unit = () => prism.offsetWidth / 421;
    const show = { a: 0, b: 0 };
    const paintReveal = () => {
      const k = unit(), soft = 120 * k;
      setMask(inner, `radial-gradient(circle at ${at(...paths.in[0])}, #000 ${Math.max(0, show.a * k - soft)}px, transparent ${show.a * k}px)`);
      setMask(outer, `radial-gradient(circle at ${at(...J)}, #000 ${Math.max(0, show.b * k - soft)}px, transparent ${show.b * k}px)`);
    };
    paintReveal();
    const spots = {};
    const paintSpots = () => {
      const r = 110 * unit();
      const m = keys => keys.map(n => spots[n]).filter(Boolean)
        .map(([x, y]) => `radial-gradient(circle at ${at(x, y)}, #000 0, rgba(0,0,0,.7) ${r * .35}px, rgba(0,0,0,.25) ${r * .7}px, transparent ${r}px)`).join(',') || none;
      setMask(hiIn, m(['in'])); setMask(hiOut, m(['up', 'diag', 'right']));
    };
    const move = (key, t) => {
      const [[x1, y1], [x2, y2]] = paths[key];
      spots[key] = t >= 0 && t <= 1 ? [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t] : null;
    };
    // one even speed for the whole trip: no easing, no flashes
    const run = (keys, dur) => { const o = { t: 0 }; return gsap.to(o, { t: 1, duration: dur, ease: 'none', onUpdate: () => { keys.forEach(k => move(k, o.t)); paintSpots(); } }); };
    const intro = gsap.timeline({ delay: .2 })
      .to(atmo, { opacity: 1, duration: 1.4, ease: 'power1.out' }, 0)
      .to(show, { a: REACH + 60, duration: 1.3, ease: 'power2.in', onUpdate: paintReveal }, 0)
      .fromTo(junction, { opacity: 0, scale: .6 }, { opacity: 1, scale: 1, duration: .6, ease: 'power2.out' }, 1.15)
      .to(show, { b: REACH + 60, duration: 1.6, ease: 'power2.out', onUpdate: paintReveal,
        onComplete: () => { setMask(inner, 'none'); setMask(outer, 'none'); } }, 1.2);
    const loop = gsap.timeline({ repeat: -1, repeatDelay: .4, paused: true })
      .add(run(['in'], 2.6))
      .add(run(['up', 'diag', 'right'], 2.6))
      .call(() => { Object.keys(spots).forEach(k => { spots[k] = null; }); paintSpots(); });
    intro.add(() => loop.play(), 2.8);
    // sleep while the hero is out of sight
    new IntersectionObserver(([e]) => { if (intro.progress() === 1) e.isIntersecting ? loop.resume() : loop.pause(); }).observe(prism);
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
      const span = vertical.matches ? r.height + vh * .2 : vh * .55;
      const p = still ? 1 : Math.min(1, Math.max(0, (vh * .85 - r.top) / span));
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
