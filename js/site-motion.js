/* Homepage and case studies share their type, image and scroll motion. */
window.AgencyMotion = (() => {
  // Use each page's existing frame loop, including the easing at the end of a Lenis scroll.
  function trackHeader(header) {
    if (new URLSearchParams(location.search).has('static')) return () => {};
    const root = document.documentElement;
    const position = () => Math.max(0, Math.min(scrollY, root.scrollHeight - root.clientHeight));
    let anchor = position();
    function show() {
      root.classList.remove('nav-hidden');
      anchor = position();
    }
    header.addEventListener('focusin', show);
    addEventListener('pageshow', show);
    addEventListener('resize', () => { anchor = position(); });

    return () => {
      const y = position();
      // Scrolling behind the mobile menu should not hide its toggle on arrival.
      if (root.classList.contains('menu-open')) { anchor = y; return; }
      // Measure from the last turning point so trackpad jitter doesn't toggle the header.
      if (root.classList.contains('nav-hidden')) {
        anchor = Math.max(anchor, y);
        if (y <= 64 || anchor - y >= 12) show();
      } else {
        anchor = Math.min(anchor, y);
        if (y < 88 || y - anchor < 32) return;
        anchor = y;
        if (!header.querySelector(':focus-visible, .nav-dropdown:focus-within, .nav-dropdown:hover')) {
          root.classList.add('nav-hidden');
        }
      }
    };
  }

  let activeLenis;
  function startSmoothScroll() {
    if (!window.Lenis) return null;
    const lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    activeLenis = lenis;
    const tick = seconds => lenis.raf(seconds * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return {
      lenis,
      destroy() {
        gsap.ticker.remove(tick);
        activeLenis = null;
        lenis.destroy();
      }
    };
  }

  function scrollToAnchor(link, y) {
    if (activeLenis) {
      activeLenis.scrollTo(y, { duration: link.hash === '#top' ? 1.6 : 1.2 });
    } else {
      window.scrollTo(0, y);
    }
  }

  function prepareText(scope, { reflow = false } = {}) {
    scope.querySelectorAll('[data-reveal="lines"]').forEach(el => {
      if (reflow) el.innerHTML = el.innerHTML.replace(/(\.)?\s*<br\s*\/?>\s*/gi, (br, end) => end ? '.<br>' : ' ');
      el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map(h => `<span class="line"><span class="line__inner">${h}</span></span>`).join('');
    });
    scope.querySelectorAll('[data-reveal="chars"]').forEach(el => {
      const txt = el.textContent; el.setAttribute('aria-label', txt);
      el.innerHTML = `<span class="char-mask" aria-hidden="true">${[...txt].map(c => `<span>${c}</span>`).join('')}</span>`;
    });
  }

  // revealed lines no longer need their own GPU layer
  function dropWillChange() { this.targets().forEach(t => { t.style.willChange = 'auto'; }); }
  const reveal = {
    lines: els => gsap.to(els.flatMap(el => [...el.querySelectorAll('.line__inner')]),
      { yPercent: 0, duration: 1.15, stagger: .075, ease: 'expo.out', onComplete: dropWillChange }),
    chars: els => gsap.to(els.flatMap(el => [...el.querySelectorAll('.char-mask > span')]),
      { yPercent: 0, duration: .95, stagger: .016, ease: 'expo.out' }),
    clip: els => gsap.to(els, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', stagger: .08 }),
    fade: els => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: .08 }),
    draw: els => gsap.to(els, { scaleX: 1, duration: 1.6, ease: 'expo.inOut' })
  };
  const START = { lines: '-10%', chars: '-10%', clip: '-10%', fade: '-6%', draw: '-10%' };   // top 90%, small ones top 94%

  function setInitial(all) {
    all.forEach(el => {
      const k = el.dataset.reveal;
      if (k === 'lines') gsap.set(el.querySelectorAll('.line__inner'), { yPercent: 115 });
      if (k === 'chars') gsap.set(el.querySelectorAll('.char-mask > span'), { yPercent: 120 });
      if (k === 'clip') gsap.set(el, { clipPath: 'inset(100% 0% 0% 0%)' });
      if (k === 'fade') gsap.set(el, { opacity: 0, y: 22 });
      if (k === 'draw') gsap.set(el, { scaleX: 0, transformOrigin: '0% 50%' });
    });
  }

  function observe(elements) {
    const observers = [];
    const playback = gsap.context(() => {});
    const groups = {};
    elements.forEach(el => (groups[el.dataset.reveal] = groups[el.dataset.reveal] || []).push(el));
    Object.entries(groups).forEach(([k, els]) => {
      const io = new IntersectionObserver(entries => {
        const inView = entries.filter(e => e.isIntersecting).map(e => e.target);
        if (!inView.length) return;
        inView.forEach(el => io.unobserve(el));
        inView.sort((a, b) => { const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return ra.top - rb.top || ra.left - rb.left; });
        playback.add(() => reveal[k](inView));
      }, { rootMargin: `0px 0px ${START[k]} 0px` });
      els.forEach(el => io.observe(el));
      observers.push(io);
    });
    return () => {
      observers.forEach(observer => observer.disconnect());
      playback.revert();
    };
  }

  return { trackHeader, startSmoothScroll, scrollToAnchor, prepareText, setInitial, observe, dropWillChange };
})();
