/* Fixed header, link effects and Back to top on every page. */
(() => {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const chapters = document.querySelector('.chapter-nav');
  const blur = document.querySelector('.progressive-blur');
  const toTop = document.querySelector('.to-top');
  const hero = document.querySelector('main > section');
  const heroCta = hero?.querySelector('.buttons .btn');
  const next = hero?.nextElementSibling;
  const zones = [...document.querySelectorAll('main [data-theme], main [data-theme-zone], .site-footer')];

  // Only handle shared anchors. Sticky sections and case chapters know their own positions.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href="#top"], a[href="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (!link.hash) return;
    if (link === toTop && event.detail === 0) {
      header.querySelector('.site-header__logo').focus({ preventScroll: true });
    }
    // A reload should not jump back to a previously selected chapter.
    if (location.hash) history.replaceState(history.state, '', location.href.split('#')[0]);
    AgencyMotion.scrollToAnchor(link, 0);
  });

  function themeAt(y) {
    for (let i = zones.length - 1; i >= 0; i--) {                     // later in DOM = on top
      const r = zones[i].getBoundingClientRect();
      if (r.top <= y && r.bottom >= y) return zones[i].dataset.themeZone || zones[i].dataset.theme;
    }
    return 'dark';
  }

  function update() {
    const probe = header.offsetTop + header.offsetHeight;
    const nextTop = next?.getBoundingClientRect().top ?? Infinity;
    const ctaBottom = heroCta?.getBoundingClientRect().bottom;
    // At the end of a case the footer pushes the sticky chapter links under the header.
    if (chapters) {
      const stickyTop = parseFloat(getComputedStyle(chapters).top);
      chapters.classList.toggle('is-covered', Math.round(chapters.getBoundingClientRect().top) < stickyTop);
    }
    blur.classList.toggle('is-hidden', scrollY < 8);
    root.classList.toggle('strip-hidden', scrollY > 8 && (!heroCta || nextTop < innerHeight));
    const theme = themeAt(probe);
    if (header.dataset.headerTheme !== theme) header.dataset.headerTheme = theme;

    // The next section can cover the sticky hero before its button scrolls out.
    const visible = heroCta
      ? ctaBottom < probe || nextTop < ctaBottom
      : scrollY > innerHeight / 2;
    toTop.classList.toggle('is-visible', visible);
    toTop.classList.toggle('is-raised', scrollY + innerHeight > root.scrollHeight - 90);
    if (visible) {
      const at = toTop.getBoundingClientRect();
      const background = themeAt(at.top + at.height / 2);
      if (toTop.dataset.theme !== background) toTop.dataset.theme = background;
    }
  }

  /* ---------- Letter roll on menu and footer links (Huge) ---------- */
  document.querySelectorAll('[data-roll]').forEach(el => {
    const a = el.closest('a'), txt = el.textContent;
    a.setAttribute('aria-label', a.textContent.trim());
    el.classList.add('chars');
    el.innerHTML = [...txt].map((c, i) => `<span aria-hidden="true" style="--i:${i}">${c}</span>`).join('');
  });

  /* ---------- Button hover (Huge): a circle grows from the centre ---------- */
  document.querySelectorAll('.btn').forEach(b => {
    if (b.classList.contains('btn--text')) return;
    b.insertAdjacentHTML('afterbegin', '<span class="btn__circle-wrap" aria-hidden="true"><span class="btn__circle"></span></span>');
  });

  let queued = false;
  function queueUpdate() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      update();
    });
  }
  addEventListener('scroll', queueUpdate, { passive: true });
  addEventListener('resize', queueUpdate);
  addEventListener('pageshow', queueUpdate);
  document.fonts?.ready.then(queueUpdate);
  update();
})();
