/* Mobile and tablet menu, shared by every page with <body class="fluid">.
   Adds the menu button to the existing header, so the header markup stays the same on all pages. */
(() => {
  const root = document.documentElement;
  const header = document.querySelector('.fluid .site-header');
  const nav = header && header.querySelector('.site-header__menu');
  const right = header && header.querySelector('.site-header__right');
  if (!nav || !right) return;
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

  const behind = [...document.body.children].filter(el => el !== header && el.tagName !== 'SCRIPT');
  function set(open) {
    root.classList.toggle('menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    behind.forEach(el => { el.inert = open; });
  }
  set(false);

  button.addEventListener('click', () => set(!root.classList.contains('menu-open')));
  // runs before the page's own anchor scrolling
  nav.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (a && a.getAttribute('href') !== '#') set(false);
  });
  header.querySelector('.site-header__logo').addEventListener('click', () => set(false));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) { set(false); button.focus(); }
  });
  matchMedia('(min-width: 1024px)').addEventListener('change', e => { if (e.matches) set(false); });
})();
