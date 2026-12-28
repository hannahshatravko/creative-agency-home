/* About page: hero beams, the team block, the principles ray and the client logo swap. Everything else runs from main.js. */
(() => {
  const still = /[?&]static/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Hero prism: the ray fades in from the lower left, breaks in the prism into three beams,
     then a thin light keeps running inside the ray and out along the three beams.
     Only transforms and opacity change while it plays, so nothing big is repainted. */
  const prism = document.querySelector('[data-prism]');
  if (prism && window.gsap && !still) {
    prism.classList.add('is-animated');
    const stage = prism.querySelector('.prism__stage');
    const atmo = prism.querySelector('.prism__atmo'), junction = prism.querySelector('.prism__junction');
    // Figma units: the frame is 421x444, the stage starts at (-600,-560) and is 1300x1260
    const X0 = -600, Y0 = -560, SW = 1300, J = [195, 232];
    let u = 1;                                                    // stage px per unit
    const px = ([x, y]) => [(x - X0) * u, (y - Y0) * u];
    const along = (e, len) => { const dx = e[0] - J[0], dy = e[1] - J[1], l = Math.hypot(dx, dy); return [J[0] + dx / l * len, J[1] + dy / l * len]; };
    const paths = { in: [along([-55, 367], 420), J], up: [J, along([332, -50], 560)], diag: [J, along([475, 78], 560)], right: [J, along([478, 256], 560)] };

    // a window that shows part of a stage-sized image: the box moves, the image inside moves back,
    // so the picture stays put and only the visible part travels
    const windowOf = el => ({ el, img: el.firstElementChild, w: 0, h: 0 });
    const place = (win, [cx, cy], angle = 0, scale = 1) => {
      const x = cx - win.w / 2, y = cy - win.h / 2;
      win.el.style.transform = `translate(${x}px,${y}px) rotate(${angle}rad) scale(${scale})`;
      win.img.style.transformOrigin = `${win.w / 2}px ${win.h / 2}px`;
      win.img.style.transform = `scale(${1 / scale}) rotate(${-angle}rad) translate(${-x}px,${-y}px)`;
    };
    const reveals = { in: windowOf(prism.querySelector('[data-reveal="in"]')), out: windowOf(prism.querySelector('[data-reveal="out"]')) };
    const wins = {}; prism.querySelectorAll('[data-win]').forEach(el => { wins[el.dataset.win] = windowOf(el); });
    const origin = { in: [-60, 368], out: J };
    const show = { in: .001, out: .001 };
    const R = 1600;                                               // reveal radius in units, covers the whole stage
    const paintReveal = () => ['in', 'out'].forEach(k => { reveals[k].el.style.opacity = show[k] < .012 ? 0 : 1; place(reveals[k], px(origin[k]), 0, Math.max(.001, show[k])); });
    const sizeAll = () => {
      u = stage.offsetWidth / SW;
      stage.style.setProperty('--sw', stage.offsetWidth + 'px'); stage.style.setProperty('--sh', stage.offsetHeight + 'px');
      Object.values(reveals).forEach(r => { r.w = r.h = 2 * R * u; r.el.style.width = r.el.style.height = r.w + 'px'; });
      Object.values(wins).forEach(w => { w.w = 150 * u; w.h = 34 * u; w.el.style.width = w.w + 'px'; w.el.style.height = w.h + 'px'; });
      paintReveal();
    };
    sizeAll();
    addEventListener('resize', sizeAll);

    const move = (key, t) => {
      const [[x1, y1], [x2, y2]] = paths[key];
      place(wins[key], px([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]), Math.atan2(y2 - y1, x2 - x1));
    };
    const run = (keys, dur, ease) => {
      const o = { t: 0 };
      return gsap.timeline()
        .to(keys.map(k => wins[k].el), { opacity: 1, duration: .35, ease: 'sine.out' }, 0)
        .to(o, { t: 1.1, duration: dur, ease, onUpdate: () => keys.forEach(k => move(k, o.t)) }, 0)
        .to(keys.map(k => wins[k].el), { opacity: 0, duration: .45, ease: 'sine.in' }, dur - .45);
    };
    const intro = gsap.timeline({ delay: .2 })
      .to(atmo, { opacity: 1, duration: 2.6, ease: 'sine.inOut' }, 0)
      .to(show, { in: 620 / R, duration: 1.8, ease: 'sine.inOut', onUpdate: paintReveal }, 0)
      .fromTo(junction, { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, duration: 1, ease: 'sine.out' }, .9)
      .to(show, { out: 1, duration: 2.8, ease: 'sine.out', onUpdate: paintReveal }, .95)
      .to(show, { in: 1, duration: 1, ease: 'none', onUpdate: paintReveal }, 1.8);
    const loop = gsap.timeline({ repeat: -1, repeatDelay: .3, paused: true })
      .add(run(['in'], 1.5, 'sine.in'))
      .add(run(['up', 'diag', 'right'], 2.1, 'sine.out'), '-=0.25');
    intro.add(() => loop.play(), 4.4);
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
