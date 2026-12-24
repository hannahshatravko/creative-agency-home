/* Andersen Creative Agency homepage: behaviour and motion.
   GSAP + ScrollTrigger + Lenis, following the motion spec built from sparkpark.digital and hugeinc.com. */
(() => {
  const root = document.documentElement;
  const isStatic = /[?&]static/.test(location.search);              // ?static: no motion, no stacking (pixel checks)
  const still = isStatic || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const motion = !still && hasGsap;
  const page = document.querySelector('.page');
  const header = document.querySelector('.site-header');
  const blur = document.querySelector('.progressive-blur');
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Sections and their natural positions ----------
     Sections are sticky, so getBoundingClientRect lies once they stick.
     Natural document positions are counted from heights (40px overlap between sections). */
  const stack = [...page.children].filter(el => el.matches('section,footer'));
  const OVERLAP = 40;
  let natTop = [];
  function measure() {
    let y = 0;
    natTop = stack.map(el => { const t = y; y += el.offsetHeight - OVERLAP; return t; });
  }
  // natural scroll position of any element's top
  function docTop(el) {
    const sec = el.closest('section,footer');
    const i = stack.indexOf(sec);
    return natTop[i] + (el.getBoundingClientRect().top - sec.getBoundingClientRect().top);
  }

  /* ---------- 1. Blocks slide over each other (Huge "Our work" stack) ----------
     Every section is sticky. It scrolls normally until its last content reaches the middle of the
     window (STICK_AT), then stops; the next block rolls over it and the covered one dims (scrub .5). */
  const STICK_AT = .5;
  const stickTop = el => Math.min(0, innerHeight * STICK_AT - el.offsetHeight);
  function layoutStack() {
    if (isStatic) return;
    stack.forEach((el, i) => {
      el.style.zIndex = i + 1;
      if (i === stack.length - 1) return;
      el.style.position = 'sticky';
      el.style.top = stickTop(el) + 'px';
    });
  }
  const DIM_MAX = .5;
  function setupDim() {
    if (!motion) return;
    stack.slice(0, -1).forEach((prev, i) => {
      const dim = document.createElement('div'); dim.className = 'stack-dim'; prev.append(dim);
      gsap.fromTo(dim, { opacity: 0 }, {
        opacity: DIM_MAX, ease: 'none',
        scrollTrigger: {
          start: () => natTop[i] - stickTop(prev),           // block stops, the next starts covering it
          end: () => natTop[i + 1],                            // next block's top at the top: covered
          scrub: .5, invalidateOnRefresh: true
        }
      });
    });
  }

  /* ---------- 2. Smooth scroll (Lenis, Sparkpark settings) ---------- */
  let lenis = null;
  if (motion && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  // anchor links go to the natural position, because sticky sections move
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    if (!id) { e.preventDefault(); return; }                         // placeholder links
    const t = id === 'top' ? null : document.getElementById(id);
    if (id !== 'top' && !t) return;
    e.preventDefault();
    const y = t ? docTop(t) : 0;
    if (lenis) lenis.scrollTo(y, { duration: id === 'top' ? 1.6 : 1.2 });
    else scrollTo(0, y);
  });

  /* ---------- 3. Header: scroll direction, progressive blur,
     colours follow the section under its bottom edge (0.5s), CTA after the hero ---------- */
  const hero = stack[0];
  const zones = [...document.querySelectorAll('[data-theme],[data-theme-zone]')].filter(el => el !== header);
  const cta = header.querySelector('.site-header__cta');
  const heroCta = hero.querySelector('.buttons .btn');
  const updateVisibility = AgencyMotion.trackHeader(header);
  const toTop = document.querySelector('.to-top');
  // keyboard: the button hides at the top, so focus moves on to the logo
  if (toTop) toTop.addEventListener('click', e => { if (e.detail === 0) header.querySelector('.site-header__logo').focus({ preventScroll: true }); });
  function themeAt(y) {
    for (let i = zones.length - 1; i >= 0; i--) {                     // later in DOM = on top
      const r = zones[i].getBoundingClientRect();
      if (r.top <= y && r.bottom >= y) return zones[i].dataset.themeZone || zones[i].dataset.theme;
    }
    return 'dark';
  }
  function updateHeader() {
    updateVisibility();
    const probe = header.offsetTop + header.offsetHeight;                                          // bottom edge of the header
    // the header CTA appears once the hero CTA is out of sight: under the header or covered by the next block
    const b = heroCta.getBoundingClientRect();
    const pastHero = b.bottom < probe || stack[1].getBoundingClientRect().top < b.bottom;
    header.classList.toggle('has-cta', pastHero);
    cta.tabIndex = pastHero ? 0 : -1;
    if (blur) blur.classList.toggle('is-hidden', scrollY < 8);
    // Andersen strip slides up as soon as the next block starts to show at the bottom of the window
    root.classList.toggle('strip-hidden', scrollY > 8 && stack[1].getBoundingClientRect().top < innerHeight);
    const theme = themeAt(probe);
    if (header.dataset.headerTheme !== theme) header.dataset.headerTheme = theme;
    // back to top: appears with the header CTA, takes its colour from the block behind it, clears the last footer row
    if (toTop) {
      toTop.classList.toggle('is-visible', pastHero);
      toTop.classList.toggle('is-raised', scrollY + innerHeight > root.scrollHeight - 90);
      const at = toTop.getBoundingClientRect();
      toTop.dataset.theme = themeAt(at.top + at.height / 2);
    }
  }

  /* ---------- 4. Letter roll on menu and footer links (Huge) ---------- */
  document.querySelectorAll('[data-roll]').forEach(el => {
    const a = el.closest('a'), txt = el.textContent;
    a.setAttribute('aria-label', a.textContent.trim());
    el.classList.add('chars');
    el.innerHTML = [...txt].map((c, i) => `<span aria-hidden="true" style="--i:${i}">${c}</span>`).join('');
  });

  /* ---------- 5. Button hover (Huge): a circle grows from the centre ---------- */
  document.querySelectorAll('.btn').forEach(b => {
    if (b.classList.contains('btn--text')) return;
    b.insertAdjacentHTML('afterbegin', '<span class="btn__circle-wrap" aria-hidden="true"><span class="btn__circle"></span></span>');
  });

  /* ---------- 6. Showreel grows to full size (Sparkpark): scrub, scale 4/6 to 1 from the centre ---------- */
  function setupReel() {
    const reel = document.querySelector('[data-showreel]');
    if (!reel || !motion) return;
    const box = reel.parentElement;
    gsap.fromTo(reel, { scale: 4 / 6, transformOrigin: '50% 50%' }, {
      scale: 1, ease: 'none',
      scrollTrigger: {
        start: () => docTop(box) - innerHeight * .92,                                  // top 92%
        end: () => docTop(box) + box.offsetHeight / 2 - innerHeight * .55,      // center 55%
        scrub: true, invalidateOnRefresh: true
      }
    });
  }

  /* ---------- 7. Reveals (Sparkpark) ---------- */
  // on phones only the breaks between sentences stay, so headings wrap to the screen
  const phone = matchMedia('(max-width: 767px)').matches;
  document.querySelectorAll('[data-reveal="lines"]').forEach(el => {
    if (phone) el.innerHTML = el.innerHTML.replace(/(\.)?\s*<br\s*\/?>\s*/gi, (br, end) => end ? '.<br>' : ' ');
    el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map(h => `<span class="line"><span class="line__inner">${h}</span></span>`).join('');
  });
  document.querySelectorAll('[data-reveal="chars"]').forEach(el => {
    const txt = el.textContent; el.setAttribute('aria-label', txt);
    el.innerHTML = `<span class="char-mask" aria-hidden="true">${[...txt].map(c => `<span>${c}</span>`).join('')}</span>`;
  });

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

  function setupReveals() {
    if (!motion) return;
    const all = [...document.querySelectorAll('[data-reveal]')];
    const heroEls = [...hero.querySelectorAll('[data-reveal]')];
    all.forEach(el => {
      const k = el.dataset.reveal;
      if (k === 'lines') gsap.set(el.querySelectorAll('.line__inner'), { yPercent: 115 });
      if (k === 'chars') gsap.set(el.querySelectorAll('.char-mask > span'), { yPercent: 120 });
      if (k === 'clip') gsap.set(el, { clipPath: 'inset(100% 0% 0% 0%)' });
      if (k === 'fade') gsap.set(el, { opacity: 0, y: 22 });
      if (k === 'draw') gsap.set(el, { scaleX: 0, transformOrigin: '0% 50%' });
    });
    // hero on load: H1 lines, intro after 0.4s, buttons after 0.6s
    const h1 = hero.querySelector('h1'), sub = hero.querySelector('.sub'), row = hero.querySelector('.buttons');
    const btns = row.querySelectorAll('.btn');
    gsap.set(row, { opacity: 1, y: 0 });
    gsap.set(btns, { opacity: 0, y: 10 });
    // the hero ray draws itself from the top-right corner down the arc to the button:
    // a conic mask centred on the arc's centre (516.7, 291 in the SVG) sweeps open; the blur itself is never recomputed
    const ray = hero.querySelector('.hero-meteor-ray');
    const sweep = { a: -28 };                                       // fully hidden until it starts
    const setMask = () => { if (!ray) return; const m = `conic-gradient(from 55deg at 23.04% 17.84%, #000 0deg, #000 ${sweep.a}deg, transparent ${sweep.a + 28}deg)`;
      ray.style.webkitMaskImage = ray.style.maskImage = m; };
    setMask();
    gsap.timeline({ delay: .15 })
      .to(sweep, { a: 175, duration: 2.6, ease: 'power2.inOut', onUpdate: setMask,                 // together with the text
        onComplete: () => { if (ray) ray.style.webkitMaskImage = ray.style.maskImage = 'none'; } }, 0)
      .to(h1.querySelectorAll('.line__inner'), { yPercent: 0, duration: 1.2, stagger: .085, ease: 'expo.out', onComplete: dropWillChange }, .1)
      .to(sub, { opacity: 1, y: 0, duration: 1, ease: 'expo.out' }, .4)
      .to(btns, { opacity: 1, y: 0, duration: .8, stagger: .04, ease: 'expo.out' }, .6);
    // everything else once
    const groups = {};
    all.filter(el => !heroEls.includes(el)).forEach(el => (groups[el.dataset.reveal] = groups[el.dataset.reveal] || []).push(el));
    Object.entries(groups).forEach(([k, els]) => {
      const io = new IntersectionObserver(entries => {
        const inView = entries.filter(e => e.isIntersecting).map(e => e.target);
        if (!inView.length) return;
        inView.forEach(el => io.unobserve(el));
        inView.sort((a, b) => { const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return ra.top - rb.top || ra.left - rb.left; });
        reveal[k](inView);
      }, { rootMargin: `0px 0px ${START[k]} 0px` });
      els.forEach(el => io.observe(el));
    });
  }

  /* ---------- Soft glows without live blur ----------
     filter: blur() on circles inside clipped, scrolling cards re-rasterises and flickers in Chrome.
     Each blurred circle is redrawn once as a radial gradient with the same Gaussian falloff. */
  const erf = x => { const t = 1 / (1 + .3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
  function softenGlows() {
    document.querySelectorAll('.light-leak,.ph__leak,.stat__halo,.direction-card__glow').forEach(el => {
      const cs = getComputedStyle(el);
      const m = /blur\(([\d.]+)px\)/.exec(cs.filter); if (!m) return;
      const B = +m[1], w = el.offsetWidth, h = el.offsetHeight, x = el.offsetLeft, y = el.offsetTop;
      const c = cs.backgroundColor.match(/[\d.]+/g).map(Number); const a = c[3] ?? 1;
      const r = w / 2, R = r + 2.5 * B, stops = [];
      for (let k = 0; k <= 16; k++) {
        const d = R * k / 16, al = a * .5 * (1 - erf((d - r) / (B * Math.SQRT2)));
        stops.push(`rgba(${c[0]},${c[1]},${c[2]},${al.toFixed(3)}) ${(k / 16 * 100).toFixed(1)}%`);
      }
      const ex = R - r, ey = ex * h / w;
      Object.assign(el.style, { left: x - ex + 'px', top: y - ey + 'px', width: w + 2 * ex + 'px', height: h + 2 * ey + 'px',
        right: 'auto', bottom: 'auto', filter: 'none', borderRadius: '0', background: `radial-gradient(closest-side,${stops.join(',')})` });
    });
  }
  softenGlows();

  /* ---------- 8. Clients marquee (slows down and stops on hover, sleeps off screen) ---------- */
  const track = document.querySelector('[data-marquee]');
  if (track) {
    [...track.children].forEach(n => { const c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; track.append(c); });
    let x = 0, v = .45, want = .45, last = performance.now(), raf = 0, visible = false;
    const slow = () => want = 0, go = () => want = .45;
    track.addEventListener('mouseenter', slow); track.addEventListener('mouseleave', go);
    track.addEventListener('focusin', slow); track.addEventListener('focusout', go);
    const loop = now => {
      const dt = Math.min(64, now - last); last = now;
      v += (want - v) * .08;
      const w = track.scrollWidth / 2;
      x -= v * dt / 16.67; if (-x >= w) x += w;
      track.style.transform = `translate3d(${x}px,0,0)`;
      raf = requestAnimationFrame(loopGuard);
    };
    function loopGuard(now) { if (!visible) { raf = 0; return; } loop(now); }
    if (!still) new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(loopGuard); } }).observe(track.parentElement);
  }


  /* Proof tiles: spotlight follows the pointer */
  document.querySelectorAll('.proof-tile').forEach(t => t.addEventListener('pointermove', e => { const r = t.getBoundingClientRect(); t.style.setProperty('--x', e.clientX - r.left + 'px'); t.style.setProperty('--y', e.clientY - r.top + 'px'); }, { passive: true }));

  /* ---------- 9. Form: floating labels are CSS; validation and textarea growth here ---------- */
  const form = document.querySelector('.form-card');
  if (form) {
    const helper = (box, text) => {
      let h = box.querySelector('.field__helper,.checkbox__helper');
      box.querySelector('input,textarea').setAttribute('aria-invalid', String(!!text));
      if (!text) { if (h) h.remove(); box.classList.remove('is-error'); return; }
      if (!h) { h = document.createElement('span'); h.className = box.classList.contains('checkbox') ? 'checkbox__helper' : 'field__helper'; box.append(h); }
      h.textContent = text; box.classList.add('is-error');
    };
    const check = input => {
      const box = input.closest('.field,.checkbox');
      if (input.type === 'checkbox') { if (!input.required) return true; return helper(box, input.checked ? '' : 'Please accept the Privacy Policy to send the form.'), input.checked; }
      const v = input.value.trim();
      if (input.required && !v) return helper(box, 'Please fill in this field'), false;
      if (input.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return helper(box, 'Please enter a valid email'), false;
      if (input.type === 'tel' && v && !/^\+?[\d\s()\-]{7,}$/.test(v)) return helper(box, 'Please enter a valid phone number'), false;
      helper(box, ''); return true;
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      const ok = [...form.querySelectorAll('input,textarea')].map(check).every(Boolean);
      if (ok) form.querySelector('button[type=submit] .btn__label').textContent = 'Thank you, we’ll reply within one business day';
      refresh();
    });
    form.addEventListener('input', e => {
      const t = e.target;
      if (t.tagName === 'TEXTAREA') { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; t.style.overflow = t.scrollHeight > 220 ? 'auto' : 'hidden'; }
      if (t.closest('.is-error')) check(t);
    });
    form.addEventListener('change', e => { if (e.target.type === 'checkbox') check(e.target); });
  }

  /* ---------- 10. Showreel: preload on desktop, tap to load on small screens,
     with Save-Data, or when reduced motion is preferred. ---------- */
  (() => {
    const reel = document.querySelector('[data-showreel]');
    const video = reel && reel.querySelector('[data-showreel-video]');
    const btn = reel && reel.querySelector('[data-play]');
    if (!video || !btn) return;
    const webm = video.dataset.srcWebm, mp4 = video.dataset.srcMp4;
    if (!webm && !mp4) return;
    const saveData = navigator.connection && navigator.connection.saveData;
    const autoplay = matchMedia('(min-width: 768px)').matches && !saveData && !still;
    let loaded = false, inView = false, userPaused = !autoplay;
    const updateButton = () => {
      btn.setAttribute('aria-pressed', String(!userPaused));
      btn.setAttribute('aria-label', userPaused ? 'Play the showreel' : 'Pause the showreel');
    };
    const sync = () => {
      video.classList.toggle('is-on', inView);
      updateButton();
      if (!loaded) return;
      if (!inView || userPaused) return video.pause();
      video.play().catch(error => {
        if (error.name === 'AbortError') return;
        userPaused = true;
        updateButton();
        reel.classList.add('is-ready');
      });
    };
    const load = () => {
      if (loaded) return; loaded = true;
      [[webm, 'video/webm'], [mp4, 'video/mp4']].forEach(([src, type]) => {
        if (!src) return; const s = document.createElement('source'); s.src = src; s.type = type; video.append(s);
      });
      video.preload = 'auto'; video.load();
      reel.classList.add('has-video');
    };
    video.addEventListener('canplay', sync, { once: true });
    video.addEventListener('playing', () => reel.classList.add('is-ready'), { once: true });
    // start downloading one screen before the block, and only after the page itself has loaded
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { const go = () => load(); document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); near.disconnect(); } }, { rootMargin: '100% 0px' });
    if (autoplay) near.observe(reel);
    else {
      updateButton();
      reel.classList.add('is-ready');
    }
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }, { threshold: .25 }).observe(reel);
    btn.addEventListener('click', () => { userPaused = !userPaused; load(); sync(); });

    // Full screen on phones. The whole block goes full screen, so the pause and close buttons stay on the video.
    // iPhone allows full screen only for the video itself: it opens in the system player with its own Done button.
    const full = reel.querySelector('[data-fullscreen]');
    if (!full) return;
    const request = reel.requestFullscreen || reel.webkitRequestFullscreen;
    const current = () => document.fullscreenElement || document.webkitFullscreenElement;
    if (!request && !video.webkitEnterFullscreen) { full.hidden = true; return; }
    let backTo = 0;
    const openNative = () => { try { video.webkitEnterFullscreen(); } catch (error) { /* keeps playing in the page */ } };
    full.addEventListener('click', () => {
      if (current()) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      backTo = scrollY;
      userPaused = false; load(); sync();
      if (request) Promise.resolve(request.call(reel)).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => {});
      else if (video.readyState >= 1) openNative();
      else video.addEventListener('loadedmetadata', openNative, { once: true });
    });
    const onChange = () => {
      const open = current() === reel;
      reel.classList.toggle('is-fullscreen', open);
      full.setAttribute('aria-label', open ? 'Close full screen' : 'Open the showreel full screen');
      if (open) return;
      // back to the same place on the page once the phone has turned back
      setTimeout(() => { lenis ? lenis.scrollTo(backTo, { immediate: true, force: true }) : scrollTo(0, backTo); sync(); }, 180);
    };
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    video.addEventListener('webkitendfullscreen', () => setTimeout(sync, 180));
  })();

  /* ---------- 11. Mega menu: keep aria-expanded in step with hover / focus ---------- */
  document.querySelectorAll('.nav-dropdown').forEach(dd => {
    const trigger = dd.querySelector('.nav-item');
    const set = v => trigger.setAttribute('aria-expanded', String(v));
    dd.addEventListener('mouseenter', () => set(true)); dd.addEventListener('mouseleave', () => set(false));
    dd.addEventListener('focusin', () => set(true)); dd.addEventListener('focusout', e => { if (!dd.contains(e.relatedTarget)) set(false); });
    dd.addEventListener('keydown', e => { if (e.key === 'Escape') { trigger.focus(); dd.querySelector('.mega-menu').style.visibility = 'hidden'; setTimeout(() => dd.querySelector('.mega-menu').style.visibility = '', 400); } });
  });

  /* ---------- Warm up images below the fold ----------
     Case photos, portraits and badges are lazy, so they would load and decode right when they scroll in
     (a visible hitch). Once the page has loaded and the browser is idle, fetch and decode them one by one. */
  addEventListener('load', () => {
    const idle = window.requestIdleCallback || (f => setTimeout(f, 300));
    idle(() => [...document.querySelectorAll('img[loading="lazy"]')].forEach((img, i) => setTimeout(() => {
      img.loading = 'eager'; if (img.decode) img.decode().catch(() => {});
    }, i * 80)), { timeout: 2000 });
  }, { once: true });

  /* ---------- Run ---------- */
  function refresh() { measure(); layoutStack(); updateHeader(); if (hasGsap) ScrollTrigger.refresh(); }
  measure(); layoutStack();
  setupDim(); setupReel(); setupReveals();
  updateHeader();
  // one header update per frame at most (scroll and Lenis both fire on every frame)
  let headerQueued = false;
  const queueHeader = () => { if (headerQueued) return; headerQueued = true; requestAnimationFrame(() => { headerQueued = false; updateHeader(); }); };
  addEventListener('scroll', queueHeader, { passive: true });
  if (lenis) lenis.on('scroll', queueHeader);
  let rt, lastW = innerWidth, lastH = innerHeight;
  addEventListener('resize', () => {
    if (document.fullscreenElement || document.webkitFullscreenElement) return;      // the page keeps its layout behind the video
    // a phone's address bar sliding in and out is not a layout change
    if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 150 && matchMedia('(hover: none)').matches) return;
    lastW = innerWidth; lastH = innerHeight;
    clearTimeout(rt); rt = setTimeout(refresh, 120);
  });
  if (document.fonts) document.fonts.ready.then(refresh);
  addEventListener('load', refresh);
})();
