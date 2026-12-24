/* Shared header and footer behaviour for inner pages (case studies).
   The homepage has its own, richer version of this in main.js. */
(() => {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  if (!header) return;
  const blur = document.querySelector('.progressive-blur');
  const footer = document.querySelector('.site-footer');
  const DESIGN_W = 1440;
  const updateVisibility = AgencyMotion.trackHeader(header);
  let zoom = 1;

  // Only the case header still uses the 1440px layout.
  function fit() {
    zoom = matchMedia('(max-width: 740px)').matches ? 1 : Math.min(1, root.clientWidth / DESIGN_W);
    header.style.zoom = zoom === 1 ? '' : zoom;
  }

  // Match the homepage: placeholder links should not jump to the top.
  footer?.addEventListener('click', event => {
    if (event.target.closest('a[href="#"]')) event.preventDefault();
  });

  // letter roll on menu and footer links
  document.querySelectorAll('[data-roll]').forEach(el => {
    const a = el.closest('a'), txt = el.textContent;
    if (a) a.setAttribute('aria-label', a.textContent.trim());
    el.classList.add('chars');
    el.innerHTML = [...txt].map((c, i) => `<span aria-hidden="true" style="--i:${i}">${c}</span>`).join('');
  });
  // button hover: a circle grows from the centre
  document.querySelectorAll('.site-header .btn, .site-footer .btn').forEach(b => {
    b.insertAdjacentHTML('afterbegin', '<span class="btn__circle-wrap" aria-hidden="true"><span class="btn__circle"></span></span>');
  });

  // header colours follow the block under its bottom edge; Andersen strip slides up once the page scrolls
  const zones = [...document.querySelectorAll('[data-theme]')].filter(el => el !== header);
  function update() {
    updateVisibility();
    root.classList.toggle('strip-hidden', scrollY > 8);
    if (blur) blur.classList.toggle('is-hidden', scrollY < 8);
    // Sample where the header will reappear, independent of its slide transform.
    const probe = (header.offsetTop + header.offsetHeight) * zoom;
    let theme = 'dark';
    for (let i = zones.length - 1; i >= 0; i--) {
      const r = zones[i].getBoundingClientRect();
      if (r.top <= probe && r.bottom >= probe) { theme = zones[i].dataset.theme; break; }
    }
    if (header.dataset.headerTheme !== theme) header.dataset.headerTheme = theme;
  }
  let queued = false;
  addEventListener('scroll', () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; update(); }); }, { passive: true });
  addEventListener('resize', () => { fit(); update(); });

  // mega menu: keep aria-expanded in step with hover / focus
  document.querySelectorAll('.nav-dropdown').forEach(dd => {
    const trigger = dd.querySelector('.nav-item');
    const set = v => trigger.setAttribute('aria-expanded', String(v));
    dd.addEventListener('mouseenter', () => set(true)); dd.addEventListener('mouseleave', () => set(false));
    dd.addEventListener('focusin', () => set(true)); dd.addEventListener('focusout', e => { if (!dd.contains(e.relatedTarget)) set(false); });
  });

  fit(); update();
})();
