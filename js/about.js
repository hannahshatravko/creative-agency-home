/* About page: hero beams and the client filter. Everything else runs from main.js. */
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
