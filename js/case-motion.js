// Cases opened from the clients strip return there instead of the Work grid.
if (new URLSearchParams(location.search).get('from') === 'clients') {
  const back = document.querySelector('.case-back');
  if (back) back.hash = 'clients';
}

/* Play each silent case film while visible, respecting a visitor's pause. */
(() => {
  const film = document.querySelector('.case-film video');
  if (!film || !window.IntersectionObserver) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const manual = navigator.connection?.saveData || new URLSearchParams(location.search).has('static');
  let requested = !manual && !reduced.matches;
  let visible = false;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'play-btn';
  button.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path class="play-btn__play" d="M4 2L18 10L4 18Z"/>
      <path class="play-btn__pause" d="M4 2H8V18H4ZM12 2H16V18H12Z"/>
    </svg>`;
  function syncButton() {
    button.setAttribute('aria-label', film.paused ? 'Play film' : 'Pause film');
    button.setAttribute('aria-pressed', String(!film.paused));
  }
  function update() {
    if (requested && visible && !document.hidden) {
      film.play().catch(syncButton);
    } else {
      film.pause();
    }
  }
  film.addEventListener('play', syncButton);
  film.addEventListener('pause', syncButton);
  film.addEventListener('error', () => {
    requested = false;
    button.remove();
  });
  button.addEventListener('click', () => {
    requested = film.paused;
    update();
  });
  syncButton();
  film.controls = false;
  film.after(button);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(film);
  document.addEventListener('visibilitychange', update);
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      requested = false;
      update();
    }
  });
})();

/* Keep chapter anchors in normal flow while their surfaces slide over one another. */
(() => {
  if (!window.gsap || !window.ScrollTrigger || new URLSearchParams(location.search).has('static')) return;
  gsap.registerPlugin(ScrollTrigger);
  AgencyMotion.prepareText(document);

  gsap.matchMedia().add('screen and (prefers-reduced-motion: no-preference)', () => {
    const main = document.querySelector('main');
    const chapters = [...main.querySelectorAll('.chapter')];
    const hero = main.querySelector('.case-hero');
    const elements = [...document.querySelectorAll('[data-reveal]')];
    const scroll = AgencyMotion.startSmoothScroll();

    AgencyMotion.setInitial(elements);
    const title = hero.querySelectorAll('h1 .line__inner');
    gsap.timeline({ delay: .15, defaults: { ease: 'expo.out' } })
      .to(title, { yPercent: 0, duration: 1.2, stagger: .085, onComplete: AgencyMotion.dropWillChange }, .1)
      .to(hero.querySelectorAll('.case-client, .hero-intro'), { opacity: 1, y: 0, duration: 1 }, .4)
      .to(hero.querySelector('.case-back'), { opacity: 1, y: 0, duration: .8 }, .6);
    const stopReveals = AgencyMotion.observe(elements.filter(el => !hero.contains(el) || el.matches('.case-cover')));

    main.classList.add('case-stack');
    const surfaces = chapters.slice(0, -1).map(chapter => chapter.querySelector('.chapter-surface'));
    function measure() {
      for (const surface of surfaces) {
        const top = Math.min(0, innerHeight * .5 - surface.offsetHeight);
        surface.style.setProperty('--chapter-stick-top', top + 'px');
      }
    }
    measure();
    const shades = surfaces.map((surface, index) => {
      const shade = document.createElement('div');
      shade.className = 'stack-dim';
      shade.setAttribute('aria-hidden', 'true');
      surface.append(shade);
      gsap.to(shade, {
        opacity: .5, ease: 'none',
        scrollTrigger: {
          trigger: chapters[index + 1],
          start: () => 'top ' + (Math.min(innerHeight * .5, surface.offsetHeight) - 32) + 'px',
          end: 'top top', scrub: .5, invalidateOnRefresh: true
        }
      });
      return shade;
    });
    // Tab changes and text reflow can change chapter heights.
    const observer = new ResizeObserver(() => ScrollTrigger.refresh());
    chapters.forEach(chapter => observer.observe(chapter.querySelector('.chapter-surface')));
    ScrollTrigger.addEventListener('refreshInit', measure);

    const nav = main.querySelector('.chapter-nav');
    function goToChapter(event) {
      const link = event.target.closest('a');
      if (!scroll || !link || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const chapter = document.getElementById(link.hash.slice(1));
      if (!chapter) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      const top = window.scrollY + chapter.getBoundingClientRect().top;
      scroll.lenis.scrollTo(top, {
        duration: 1.2, offset: -parseFloat(getComputedStyle(chapter).scrollMarginTop),
        onComplete: () => chapter.focus({ preventScroll: true })
      });
    }
    nav.addEventListener('click', goToChapter);

    return () => {
      nav.removeEventListener('click', goToChapter);
      observer.disconnect();
      ScrollTrigger.removeEventListener('refreshInit', measure);
      shades.forEach(shade => shade.remove());
      surfaces.forEach(surface => surface.style.removeProperty('--chapter-stick-top'));
      main.classList.remove('case-stack');
      stopReveals();
      scroll?.destroy();
    };
  });
})();
