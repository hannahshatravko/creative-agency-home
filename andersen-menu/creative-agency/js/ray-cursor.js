/* RAY CURSOR: glowing sphere (DOM) + meteor trail (canvas 2D). No libraries. */
{
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ray = { life: 550, width: 11 };   // how long (ms) the path stays lit, glow size
  let on = false;

  if (fine && !still) {
    const cv = document.createElement('canvas'); cv.className = 'ray-canvas';
    const orb = document.createElement('div'); orb.className = 'ray-orb';
    const dot = document.createElement('div'); dot.className = 'ray-dot';
    document.body.append(cv, orb, dot);
    const ctx = cv.getContext('2d');
    let dpr = 1, W = 0, H = 0;
    const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = document.documentElement.clientWidth; H = innerHeight;   // clientWidth excludes the scrollbar
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);

    const m = { x: -100, y: -100 }, h = { x: -100, y: -100 };
    let pts = [], raf = 0, seen = false;

    addEventListener('pointermove', e => {
      m.x = e.clientX; m.y = e.clientY;
      pts.unshift({ x: m.x, y: m.y, t: performance.now() }); if (pts.length > 80) pts.length = 80;
      dot.style.transform = orb.style.transform = `translate(${m.x}px,${m.y}px)`;   // orb sits exactly on the pointer
      if (!seen) { seen = true; h.x = m.x; h.y = m.y; }
      if (on) { orb.style.opacity = dot.style.opacity = 1; wake(); }
    }, { passive: true });
    document.addEventListener('pointerleave', () => { orb.style.opacity = dot.style.opacity = 0; });
    addEventListener('pointerdown', () => orb.classList.add('is-down'));
    addEventListener('pointerup', () => orb.classList.remove('is-down'));
    document.addEventListener('pointerover', e => {
      const t = e.target.closest('a,button,[data-ray-hover]');
      orb.classList.toggle('is-hover', !!t);
      const txt = e.target.closest('input,textarea,[contenteditable]');
      orb.style.visibility = dot.style.visibility = txt ? 'hidden' : '';
    });

    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };

    function tick() {
      raf = 0;
      const now = performance.now();
      while (pts.length && now - pts[pts.length - 1].t > ray.life) pts.pop();   // trail = path of the last `life` ms
      draw(now);
      if (pts.length > 1) wake(); else ctx.clearRect(0, 0, W, H);              // trail gone: stop rendering
    }

    // Same 3 layers as the Figma hero ray: wide halo, orange body, light core. Each layer is
    // stamped from a soft radial sprite, so the trail has no hard edges (no canvas blur needed).
    const sprite = (r, g, b) => {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, `rgba(${r},${g},${b},1)`); gr.addColorStop(.4, `rgba(${r},${g},${b},.45)`);
      gr.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c;
    };
    const mix = (s, t) => { // colour along the trail: t = 1 at the head, 0 at the tail
      const i = Math.min(s.length - 2, Math.floor((1 - t) * (s.length - 1))), u = (1 - t) * (s.length - 1) - i;
      return s[i].map((v, j) => Math.round(v + (s[i + 1][j] - v) * u));
    };
    const ramp = (stops, n = 12) => Array.from({ length: n }, (_, i) => sprite(...mix(stops, i / (n - 1))));
    const layers = [   // size = radius × ray.width, alpha per stamp, colour ramp head → tail
      { size: 5.5, alpha: .18, pow: 1, gap: .35,  spr: ramp([[255,138,61],[255,74,43],[255,74,43]]) },                 // halo
      { size: 2.8, alpha: .3, pow: 1.1, gap: .3, spr: ramp([[255,197,154],[255,138,61],[255,74,43],[255,74,43]]) },   // body
      { size: .8, alpha: .5, pow: 1.6, gap: .15, spr: ramp([[255,246,238],[255,210,176],[255,138,61]]) }              // core
    ];

    function draw(now) {
      ctx.clearRect(0, 0, W, H);
      const n = pts.length; if (n < 2) return;
      // 1) relax the path so sharp turns become rounded (head stays on the orb)
      let p = pts.map(q => ({ x: q.x, y: q.y, k: Math.max(0, 1 - (now - q.t) / ray.life) }));
      for (let pass = 0; pass < 3; pass++)
        p = p.map((q, i) => i === 0 || i === n - 1 ? q : {
          x: (p[i - 1].x + 2 * q.x + p[i + 1].x) / 4, y: (p[i - 1].y + 2 * q.y + p[i + 1].y) / 4, k: q.k });
      // 2) sample quadratic curves through the midpoints every ~2px, from tail to head
      const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, k: (a.k + b.k) / 2 });
      const line = [];
      for (let i = n - 1; i > 0; i--) {
        const a = i === n - 1 ? p[i] : mid(p[i], p[i + 1]), c = p[i], b = i === 1 ? p[0] : mid(p[i], p[i - 1]);
        const steps = Math.max(1, Math.ceil((Math.hypot(c.x - a.x, c.y - a.y) + Math.hypot(b.x - c.x, b.y - c.y)) / 2));
        for (let j = 0; j < steps; j++) {
          const t = j / steps, u = 1 - t;
          line.push({ x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y, k: a.k + (b.k - a.k) * t });
        }
      }
      // taper by position too, so even a fast swipe fades from head to tail like a meteor
      line.forEach((q, i) => q.k *= (i / Math.max(1, line.length - 1)) ** .9);
      // 3) stamp each layer along the line; spacing follows the layer's radius
      for (const L of layers) {
        let gap = 0;
        for (const q of line) {
          if (q.k <= 0) continue;
          const r = ray.width * L.size * (.15 + .85 * q.k ** .8);
          if ((gap -= 2) > 0) continue; gap = r * L.gap;
          ctx.globalAlpha = L.alpha * q.k ** L.pow;
          ctx.drawImage(L.spr[Math.round(q.k * (L.spr.length - 1))], q.x - r, q.y - r, r * 2, r * 2);
        }
      }
      ctx.globalAlpha = 1;
    }

    window.rayCursor = {
      enable(v) { on = v; document.documentElement.classList.toggle('ray-on', v);
        orb.style.opacity = dot.style.opacity = v && seen ? 1 : 0; if (!v) { pts = []; ctx.clearRect(0, 0, W, H); } },
      set(p) { Object.assign(ray, p); }
    };
    rayCursor.enable(true);
  }
}
