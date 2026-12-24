/* About page: hero beams, the team block and the client filter. Everything else runs from main.js. */
(() => {
  const still = /[?&]static/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Hero: the beams light up one after another around the point where they meet.
     Same timing and easing as the homepage ray. */
  const beams = document.querySelector('.hero-beams__image');
  if (beams && window.gsap && !still) {
    const sweep = { a: -40 };
    const setMask = () => {
      beams.style.webkitMaskImage = beams.style.maskImage =
        `conic-gradient(from 225deg at 45% 52%, #000 0deg, #000 ${sweep.a}deg, transparent ${sweep.a + 40}deg)`;
    };
    setMask();
    gsap.to(sweep, { a: 360, duration: 2.6, delay: .15, ease: 'power2.inOut', onUpdate: setMask,
      onComplete: () => { beams.style.webkitMaskImage = beams.style.maskImage = 'none'; } });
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

  /* Award cards: spotlight follows the pointer, as on the homepage badges */
  document.querySelectorAll('.award-card').forEach(card => {
    const badge = card.querySelector('.award-card__badge');
    card.addEventListener('pointermove', e => {
      const r = badge.getBoundingClientRect();
      badge.style.setProperty('--x', e.clientX - r.left + 'px');
      badge.style.setProperty('--y', e.clientY - r.top + 'px');
    }, { passive: true });
  });

  /* Clients: logos keep their place, the ones outside the chosen group fade back */
  const grid = document.querySelector('.client-grid');
  const status = document.querySelector('[data-filter-status]');
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const cells = [...document.querySelectorAll('.client-cell')];
  buttons.forEach(button => button.addEventListener('click', () => {
    const group = button.dataset.filter;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    grid.classList.toggle('is-filtered', group !== 'all');
    let shown = 0;
    cells.forEach(cell => {
      const on = group === 'all' || cell.dataset.size === group;
      cell.classList.toggle('is-off', !on);
      cell.toggleAttribute('aria-hidden', false);
      if (on) shown++; else cell.setAttribute('aria-hidden', 'true');
    });
    status.textContent = `${button.textContent}: ${shown} shown`;
  }));
})();
