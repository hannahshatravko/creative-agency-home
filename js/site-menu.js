/* Mobile and tablet menu, shared by every page with <body class="fluid">.
   Adds the menu button to the existing header, so the header markup stays the same on all pages. */
(() => {
  const root = document.documentElement;
  const header = document.querySelector('.fluid .site-header');
  const nav = header && header.querySelector('.site-header__menu');
  const right = header && header.querySelector('.site-header__right');
  if (!nav || !right) return;
  root.classList.add('js');
  nav.id = nav.id || 'site-menu';
  nav.setAttribute('data-lenis-prevent', '');

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'menu-toggle';
  button.setAttribute('aria-controls', nav.id);
  button.innerHTML = '<span class="menu-toggle__bars" aria-hidden="true"></span>';
  // before the menu in the DOM, so Tab goes from the button into the menu
  header.insertBefore(button, nav);
  button.style.order = 3;
  right.style.order = 2;

  // the main action is also offered inside the menu
  const cta = right.querySelector('.site-header__cta');
  if (cta) {
    const copy = cta.cloneNode(true);
    copy.className = 'btn btn--primary btn--l menu-cta';
    copy.removeAttribute('tabindex');
    nav.append(copy);
  }

  /* ---------- Mega menu: keep aria-expanded in step with hover / focus ---------- */
  document.querySelectorAll('.nav-dropdown').forEach(dd => {
    const trigger = dd.querySelector('.nav-item');
    const set = v => trigger.setAttribute('aria-expanded', String(v));
    dd.addEventListener('mouseenter', () => set(true)); dd.addEventListener('mouseleave', () => set(false));
    dd.addEventListener('focusin', () => set(true)); dd.addEventListener('focusout', e => { if (!dd.contains(e.relatedTarget)) set(false); });
    // large touch screens have no hover: the first tap opens the list, the second one follows the link
    let opened = false;
    dd.addEventListener('focusout', e => { if (!dd.contains(e.relatedTarget)) opened = false; });
    trigger.addEventListener('click', e => {
      if (opened || !matchMedia('(min-width: 1024px) and (hover: none)').matches) return;
      e.preventDefault(); opened = true; trigger.focus();
    });
    dd.addEventListener('keydown', e => { if (e.key === 'Escape') { trigger.focus(); dd.querySelector('.mega-menu').style.visibility = 'hidden'; setTimeout(() => dd.querySelector('.mega-menu').style.visibility = '', 400); } });
  });

  // phones: services are folded away until asked for (shown by CSS only where space is short)
  const group = nav.querySelector('.nav-dropdown');
  const services = group && group.querySelector('.mega-menu');
  let fold = () => {};
  if (services) {
    services.id = services.id || 'site-menu-services';
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'services-toggle';
    more.setAttribute('aria-controls', services.id);
    more.innerHTML = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4.500 7.500 10 13l5.500-5.500" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    services.before(more);
    fold = open => {
      group.classList.toggle('is-open', open);
      more.setAttribute('aria-expanded', String(open));
      more.setAttribute('aria-label', open ? 'Hide services' : 'Show services');
    };
    fold(false);
    more.addEventListener('click', () => fold(!group.classList.contains('is-open')));
  }

  const behind = [...document.body.children].filter(el => el !== header && el.tagName !== 'SCRIPT');
  function set(open) {
    root.classList.toggle('menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    behind.forEach(el => { el.inert = open; });
    if (!open) fold(false);
  }
  set(false);

  button.addEventListener('click', () => set(!root.classList.contains('menu-open')));
  // Unlock the page before the document handles the link and starts scrolling.
  header.addEventListener('click', e => {
    if (!root.classList.contains('menu-open')) return;
    const href = e.target.closest('a[href]')?.getAttribute('href');
    if (href && href !== '#') set(false);
  });
  addEventListener('hashchange', () => {
    if (root.classList.contains('menu-open')) set(false);
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) { set(false); button.focus(); }
  });
  matchMedia('(min-width: 1024px)').addEventListener('change', e => { if (e.matches) set(false); });
})();
