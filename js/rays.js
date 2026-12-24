/* Rayform: the logo is a sun, and light runs along its rays.
   Looping background motion for the homepage. Soft gradients move with CSS (css/rays.css);
   this file draws the light that travels along a ray and pauses everything that is off screen.
   Nothing runs with ?static or when a visitor prefers reduced motion: the original pictures stay. */
(() => {
  const still = /[?&]static/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) return;

  /* ---------- Only what is on screen moves ---------- */
  // Sections are sticky: a section fully covered by the next one is still "in view", so that is checked too.
  const watched = [];
  function whileSeen(el, change) {
    const next = el.closest('section,footer').nextElementSibling;
    const item = { inView: false, on: false, update() {
      const on = item.inView && !(next && next.getBoundingClientRect().top <= 0);
      if (on !== item.on) { item.on = on; change(on); }
    } };
    watched.push(item);
    new IntersectionObserver(([e]) => { item.inView = e.isIntersecting; item.update(); }, { rootMargin: '80px' }).observe(el);
  }
  let queued = false;
  addEventListener('scroll', () => {
    if (queued) return; queued = true;
    requestAnimationFrame(() => { queued = false; watched.forEach(w => w.update()); });
  }, { passive: true });
  document.querySelectorAll('[data-rays]').forEach(el => whileSeen(el, on => el.classList.toggle('rays-on', on)));

  if (!('createConicGradient' in CanvasRenderingContext2D.prototype)) return;

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const part = (t, a, b) => clamp((t - a) / (b - a));
  const inOut = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const out = x => 1 - Math.pow(1 - x, 3);
  const RAD = Math.PI / 180;
  const layer = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d'); };
  // gradient stops must stay in order and inside 0..1
  const stops = (g, list) => { let last = 0; list.forEach(([p, a]) => { last = Math.max(last, clamp(p)); g.addColorStop(last, `rgba(255,255,255,${clamp(a)})`); }); return g; };

  /* Runs draw(seconds) while the element is on screen */
  function play(el, draw) {
    let raf = 0, last = 0, time = 0;
    const frame = now => { time += Math.min(.05, (now - last) / 1000); last = now; draw(time); raf = requestAnimationFrame(frame); };
    whileSeen(el, on => {
      if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
      if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
    });
  }
  const ready = img => img.complete && img.naturalWidth ? Promise.resolve() : new Promise(ok => { img.loading = 'eager'; img.addEventListener('load', ok, { once: true }); });

  /* ---------- 1. One ray splits into three: our three directions ----------
     Loop, seconds: the ray comes in, meets the point, three rays open one after another,
     light keeps flowing through them, then the ray passes on and the loop starts again. */
  const card = document.querySelector('[data-ray-split]');
  if (card) {
    const img = card.querySelector('img');
    const LOOP = 10;
    // measured on the picture (842 x 888): the meeting point, where the ray enters, borders between the three rays
    const FX = 377, FY = 468, SX = 0, SY = 675, AXIS = -28.8;
    const SECTORS = [[AXIS - 90, -45], [-45, -12], [-12, AXIS + 90]];
    // the same picture without the rays: the room the light comes into
    const room = new Image(); room.src = card.dataset.raySplit;
    Promise.all([ready(img), ready(room)]).then(() => {
      const canvas = document.createElement('canvas');
      canvas.className = 'ray-split'; canvas.setAttribute('aria-hidden', 'true');
      img.after(canvas);
      const ctx = canvas.getContext('2d');
      const PAD = 24;                                                    // spare edge, so swaying never shows a border
      let W = 0, H = 0, BW = 0, BH = 0, light, mask, beam;
      const size = () => {
        const q = Math.min(1.5, devicePixelRatio || 1);
        W = Math.round(card.clientWidth * q); H = Math.round(card.clientHeight * q);
        if (!W || !H) return;
        canvas.width = W; canvas.height = H; BW = W + 2 * PAD; BH = H + 2 * PAD; light = layer(BW, BH); mask = layer(BW, BH); beam = layer(BW, BH);
      };
      size(); new ResizeObserver(size).observe(card);

      // light between "tail" and "head" along the way: 0 to 1 is the incoming ray, 1 to 2 the three rays
      function shape(tail, heads, soft, k, x, y) {
        mask.globalCompositeOperation = 'source-over'; mask.clearRect(0, 0, BW, BH);
        const fx = x + FX * k, fy = y + FY * k, dx = (FX - SX) * k, dy = (FY - SY) * k;
        const span = 1.25, g = mask.createLinearGradient(fx - dx * span, fy - dy * span, fx + dx * .12, fy + dy * .12);
        const at = p => (p - 1 + span) / (span + .12), head = Math.min(1, heads[0]);
        const edge = heads[0] >= 1 ? 1 : 0;
        stops(g, [[at(tail - soft), 0], [at(tail), 1], [at(Math.max(tail, head - soft * (1 - edge))), tail < 1 ? 1 : 0], [at(head + .1 * edge), 0]]);
        if (heads[0] > -soft && tail < 1 + soft) { mask.fillStyle = g; mask.fillRect(0, 0, BW, BH); }
        const R = 760 * k;
        SECTORS.forEach(([a, b], i) => {
          const h = heads[i] - 1, t = tail - 1;
          if (h <= 0 || t >= 1.2) return;
          beam.globalCompositeOperation = 'source-over'; beam.clearRect(0, 0, BW, BH);
          const r = beam.createRadialGradient(fx, fy, 0, fx, fy, R * 1.2);
          stops(r, t <= 0 ? [[0, 1], [(h - soft) / 1.2, 1], [h / 1.2, 0]] : [[(t - soft) / 1.2, 0], [t / 1.2, 1], [Math.max(t, h - soft) / 1.2, 1], [h / 1.2, 0]]);
          beam.fillStyle = r; beam.fillRect(0, 0, BW, BH);
          beam.globalCompositeOperation = 'destination-in';
          const from = a - 14, c = beam.createConicGradient(from * RAD, fx, fy), s = d => (d - from) / 360;
          stops(c, [[s(a - 7), 0], [s(a + 7), 1], [s(b - 7), 1], [s(b + 7), 0], [1, 0]]);
          beam.fillStyle = c; beam.fillRect(0, 0, BW, BH);
          mask.globalCompositeOperation = 'lighter'; mask.drawImage(beam.canvas, 0, 0);
        });
      }
      function through(blend, alpha, k, x, y) {                        // the picture, seen only where the light is
        light.globalCompositeOperation = 'source-over'; light.clearRect(0, 0, BW, BH);
        light.drawImage(img, x, y, img.naturalWidth * k, img.naturalHeight * k);
        // added light only brightens the rays themselves, not the dark around them
        if (blend === 'lighter') { light.globalCompositeOperation = 'multiply'; light.drawImage(img, x, y, img.naturalWidth * k, img.naturalHeight * k); }
        light.globalCompositeOperation = 'destination-in'; light.drawImage(mask.canvas, 0, 0);
        ctx.globalCompositeOperation = blend; ctx.globalAlpha = alpha; ctx.drawImage(light.canvas, -PAD, -PAD); ctx.globalAlpha = 1;
      }
      let shown = false;
      play(card, time => {
        if (!W || !H) return;
        const t = time % LOOP;
        // same framing as object-fit: cover, slightly larger so the rays can sway around the meeting point
        const sway = Math.sin(time * Math.PI * 2 / LOOP), grow = 1.08 + .015 * Math.sin(time * Math.PI * 2 / LOOP + 1.2);
        const k0 = Math.max(W / img.naturalWidth, H / img.naturalHeight), k = k0 * grow;
        const x0 = (W - img.naturalWidth * k0) / 2, y0 = (H - img.naturalHeight * k0) / 2;
        const fx = x0 + FX * k0, fy = y0 + FY * k0, x = fx - FX * k, y = fy - FY * k;

        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over';
        ctx.translate(fx, fy); ctx.rotate(sway * 1.3 * RAD); ctx.translate(-fx, -fy);
        ctx.drawImage(room, x, y, img.naturalWidth * k, img.naturalHeight * k);
        ctx.globalAlpha = .13; ctx.drawImage(img, x, y, img.naturalWidth * k, img.naturalHeight * k); ctx.globalAlpha = 1;

        const enter = inOut(part(t, .1, 1.6)) * 1.0;
        const heads = [0, 1, 2].map(i => enter < 1 ? enter : 1 + out(part(t, 1.6 + [.22, 0, .44][i], 3.6 + [.22, 0, .44][i])) * 1.45);
        const tail = -.4 + inOut(part(t, 7.9, 10)) * 2.9;
        shape(tail, heads, .3, k, x + PAD, y + PAD); through('source-over', 1, k, x + PAD, y + PAD);

        // light flowing from the source through the split
        for (let i = 0; i < 3; i++) {
          const p = part(t, 2.9 + i * 1.55, 5.5 + i * 1.55); if (p <= 0 || p >= 1) continue;
          const at = -.3 + p * 2.6;
          shape(at - .12, [at + .3, at + .3, at + .3], .3, k, x + PAD, y + PAD); through('lighter', .62 * Math.sin(p * Math.PI), k, x + PAD, y + PAD);
        }
        // the meeting point flashes when the ray arrives and answers every wave of light
        let flash = Math.exp(-Math.pow((t - 1.75) / .35, 2)) * .9 + part(t, 1.7, 2.4) * (1 - part(t, 8.6, 9.3)) * .22;
        for (let i = 0; i < 3; i++) flash += Math.exp(-Math.pow((t - (4.2 + i * 1.55)) / .4, 2)) * .22;
        const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, 150 * k);
        g.addColorStop(0, `rgba(255,214,184,${clamp(flash) * .8})`); g.addColorStop(.25, `rgba(255,106,61,${clamp(flash) * .38})`); g.addColorStop(1, 'rgba(255,74,43,0)');
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        if (!shown) { shown = true; canvas.classList.add('is-on'); }
      });
    });
  }

  /* ---------- 2. Light that runs along a ray ----------
     A copy of the ray picture, visible only inside a moving band, is added on top of the original.
     The rays are soft, so a small canvas is enough. */
  function run(img, scale, band, power = 1) {
    return ready(img).then(() => {
      const canvas = document.createElement('canvas');
      canvas.className = img.className + ' ray-light'; canvas.setAttribute('aria-hidden', 'true');
      canvas.width = Math.round(img.naturalWidth * scale); canvas.height = Math.round(img.naturalHeight * scale);
      img.after(canvas);
      const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
      const draw = (...args) => {
        c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h);
        const fills = [].concat(band(c, w, h, ...args) || []); if (!fills.length) return;
        c.globalCompositeOperation = 'lighter'; fills.forEach(fill => { c.fillStyle = fill; c.fillRect(0, 0, w, h); });
        c.globalCompositeOperation = 'source-in'; c.drawImage(img, 0, 0, w, h);
        c.globalCompositeOperation = 'lighter'; for (let i = 1; i < power; i++) c.drawImage(canvas, 0, 0);        // very faint rays need more
      };
      // the ray and the light on it always move together
      draw.move = transform => { img.style.transform = canvas.style.transform = transform; };
      draw.glow = value => { img.style.opacity = value; };
      return draw;
    });
  }
  const wave = (p, half) => [[p - half, 0], [p - half * .35, .75], [p, 1], [p + half * .5, 0], [1, 0]];

  // Hero, all the time: the ray drifts and breathes around the centre of its arc,
  // and waves of light follow each other from the sun in the corner down to the tail.
  // Starts from rest, while the ray is still drawing itself, so there is no jump.
  const heroRay = document.querySelector('.hero-meteor-ray');
  if (heroRay) run(heroRay, .36, (c, w, h, time) => {
    const fills = [], EVERY = 3.6, TRAVEL = 6, t = time - 2.2;
    for (let n = Math.max(0, Math.floor((t - TRAVEL) / EVERY)); n * EVERY < t; n++) {
      const p = (t - n * EVERY) / TRAVEL; if (p <= 0 || p >= 1) continue;
      const fade = Math.sin(p * Math.PI) ** .6;
      fills.push(stops(c.createConicGradient(-60 * RAD, w * .2304, h * .1784), wave((-8 + p * 190) / 360, .085).map(([at, light]) => [at, light * fade])));
    }
    return fills;
  }).then(draw => play(heroRay.closest('section'), time => {
    const turn = Math.sin(time * Math.PI * 2 / 13), breath = (1 - Math.cos(time * Math.PI * 2 / 9)) / 2;
    draw.move(`rotate(${(turn * 1.7).toFixed(3)}deg) scale(${(1 + breath * .028).toFixed(4)})`);
    draw.glow((1 - breath * .2).toFixed(3));
    draw(time);
  }));

  // Pieces don't work alone: rays gather light and bring it to the sun, the sun answers
  const rays = document.querySelector('.pain-rays'), sun = document.querySelector('.one-team-glow');
  if (rays && sun) run(rays, .6, (c, w, h, p) => p <= 0 || p >= 1 ? null : stops(c.createLinearGradient(0, 0, w, 0), wave(-.1 + p * 1.3, .34)), 2)
    .then(draw => play(rays.closest('section'), time => {
      const t = time % 7;
      draw(part(t, .2, 4));
      const flare = t < 3.4 ? 0 : t < 4.4 ? inOut(part(t, 3.4, 4.4)) : 1 - inOut(part(t, 4.4, 7));
      const breath = Math.sin(time * Math.PI * 2 / 7) * .02;
      sun.style.transform = `scale(${(.97 + breath + flare * .17).toFixed(4)})`;
      sun.style.opacity = (.82 + flare * .18).toFixed(3);
    }));

  // See how your business can grow: light climbs the ray, left to right
  const climb = document.querySelector('.cta-banner-ray');
  if (climb) run(climb, 1, (c, w, h, p) => p <= 0 || p >= 1 ? null : stops(c.createLinearGradient(0, 0, w, 0), wave(-.1 + p * 1.3, .3)))
    .then(draw => play(climb.closest('.cta-banner'), time => {
      const drift = -Math.cos(time * Math.PI * 2 / 18);
      draw.move(`translate(-50%,-50%) translate3d(${(100 + drift * 50).toFixed(1)}px,${(-drift * 14).toFixed(1)}px,0) rotate(${(drift * 1.6).toFixed(3)}deg)`);
      draw(part(time % 6, .3, 4));
    }));
})();
