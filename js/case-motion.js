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
    // Opening a detail, switching a Lexus tab or reflowing text can change chapter heights.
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
