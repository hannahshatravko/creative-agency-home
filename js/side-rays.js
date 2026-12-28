/* Hero: sun rays that shine from the top-right corner and lean towards the cursor.
   Side Rays by React Bits (https://reactbits.dev/c/backgrounds/side-rays), rewritten without React.
   The shaders and the motion are the original ones. Colours come from css/styles.css, and the brightest light is warm, not white.
   Copyright (c) 2026 David Haz. MIT + Commons Clause: free to use as part of this website,
   not to be sold or shared as a separate component. https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md */
(() => {
  const box = document.querySelector('[data-side-rays]');
  if (!box) return;

  // The same names and values as in the React Bits panel, to try new ones there first
  const settings = {
    rayColor1: '--color-ember-500', rayColor2: '--color-ray-500', blend: .6,
    speed: 3.5, intensity: 2.95, spread: 2.3, density: 5, sharpness: .25,
    falloff: 1.6, glow: 1.35, saturation: 1, dust: 0, mouseInfluence: .5, opacity: 1
  };

const VERTEX = `#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uBlend;
uniform float uIntensity;
uniform float uSpread;
uniform float uDensity;
uniform float uSharpness;
uniform float uFalloff;
uniform float uGlow;
uniform float uSaturation;
uniform float uDust;
uniform float uOpacity;
uniform float uReveal;
uniform float uLight;
uniform vec3 uFrame;
uniform float uAim;
uniform vec3 uFocus;
uniform float uSway;
out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, w.x), mix(c, d, w.x), w.y);
}

float shafts(float u, float t, float seed, float aa) {
  float sway = (0.4 * sin(t * 0.31 + seed) + 0.24 * sin(t * 0.17 + seed * 2.3)) * uSway;
  float n = 0.7 * noise(vec2(u + sway + seed, t * 0.3)) + 0.3 * noise(vec2(u * 2.4 + sway * 1.5 + seed * 1.7, t * 0.45 + 3.0));
  float width = mix(0.5, 0.1, uSharpness);
  float s = mix(smoothstep(0.5 - width, 0.5 + width, n), 0.5, aa);
  return mix(0.05, 1.0, s);
}

float motes(vec2 p, float cell, float t, float seed) {
  p += vec2(t * 0.021, -t * 0.013) + seed * 7.31;
  vec2 grid = p / cell;
  vec2 id = floor(grid);
  vec2 f = grid - id;
  float h = hash(id + seed);
  if (h > 0.5) return 0.0;
  vec2 center = 0.25 + 0.5 * vec2(hash(id + 1.7 + seed), hash(id + 3.1 + seed));
  center += 0.1 * vec2(sin(t * 0.7 + h * 31.0), cos(t * 0.6 + h * 23.0));
  float size = mix(0.035, 0.09, hash(id + 5.3 + seed));
  float edge = length(fwidth(grid)) * 0.7;
  float twinkle = 0.55 + 0.45 * sin(t * 1.9 + h * 41.0);
  return (1.0 - smoothstep(size - edge, size + edge, length(f - center))) * twinkle;
}

void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 q = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  if (uFrame.x > 0.5) q.x = -q.x;
  if (uFrame.y > 0.5) q.y = -q.y;
  vec2 source = uFrame.z > 0.5 ? vec2(aspect * 0.5 + 0.42, 0.3) : vec2(aspect * 0.5 + 0.1, 0.62);
  float heading = (uFrame.z > 0.5 ? 3.42 : -2.48) + uAim + 0.035 * sin(uTime * 0.21) * uSway;
  vec2 v = q - source;
  float r = length(v);
  float angle = mod(atan(v.y, v.x) - heading + 3.14159265, 6.28318531) - 3.14159265;
  float t = uTime;
  float u = angle * uDensity;
  float aa = smoothstep(0.12, 0.45, fwidth(u));
  float offset = uSpread * 0.22;
  float fanA = exp(-pow((angle + offset) / uSpread, 2.0) * 1.4);
  float fanB = exp(-pow((angle - offset) / (uSpread * 1.15), 2.0) * 1.4);
  float focus = 1.0 + uFocus.z * exp(-pow((angle - uFocus.x) / uFocus.y, 2.0));
  float lightA = fanA * shafts(u, t, 0.0, aa) * focus;
  float lightB = fanB * shafts(u * 0.83, t * 0.6, 17.0, aa) * focus;
  float reach = 1.0 / (1.0 + pow(r / 0.4, uFalloff));
  vec3 glowColor = mix(uColorA, uColorB, uBlend);
  vec3 light = (uColorA * lightA * (1.0 - uBlend) + uColorB * lightB * uBlend) * 2.0 * reach;
  light += glowColor * uGlow * exp(-pow(r / 0.4, 2.0));
  if (uDust > 0.0) {
    float sparkle = motes(q, 0.06, t, 0.0) + 0.7 * motes(q, 0.038, t * 0.8, 9.0);
    light += mix(glowColor, vec3(1.0), 0.6) * sparkle * (lightA + lightB) * reach * uDust * 2.5;
  }
  light *= uIntensity * (1.0 - smoothstep(uReveal * 2.6 - 0.45, uReveal * 2.6, r)) * smoothstep(0.0, 0.35, uReveal);
  float gray = dot(light, vec3(0.2126, 0.7152, 0.0722));
  light = max(mix(vec3(gray), light, uSaturation), 0.0);
  float peak = max(light.r, max(light.g, light.b));
  float grain = (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  if (uLight > 0.5) {
    vec3 ink = pow(light / max(peak, 1e-4), vec3(2.0)) * 0.75;
    float alpha = clamp(pow(1.0 - exp(-peak * 2.6), 2.5) * 0.9 * uOpacity + grain, 0.0, 1.0);
    fragColor = vec4(pow(ink, vec3(1.0 / 2.2)) * alpha, alpha);
    return;
  }
  float mapped = 1.0 - exp(-peak);
  vec3 tone = light * (mapped / max(peak, 1e-4));
  tone = mix(tone, vec3(1.0, 0.77, 0.6) * mapped, smoothstep(0.7, 1.0, mapped) * 0.55);  // warm light instead of white, as in js/ray-cursor.js
  vec3 shown = clamp(tone * uOpacity, 0.0, 1.0);
  float alpha = max(shown.r, max(shown.g, shown.b));
  vec3 color = clamp(shown * alpha + grain, 0.0, 1.0);
  fragColor = vec4(min(color, vec3(alpha)), alpha);
}`;

  const still = /[?&]static/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const wrapAngle = angle => ((angle + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  const color = name => { const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255); };

  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return;                                        // the CSS glow in home.css stays

  let u;                                                  // uniform locations
  const setup = () => {
    const program = gl.createProgram();
    [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
      const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader); });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program); gl.bindVertexArray(gl.createVertexArray());
    u = new Proxy({}, { get: (seen, name) => seen[name] ??= gl.getUniformLocation(program, name) });
    const s = settings;
    gl.uniform3fv(u.uColorA, color(s.rayColor1)); gl.uniform3fv(u.uColorB, color(s.rayColor2));
    Object.entries({ uBlend: s.blend, uIntensity: s.intensity * .75, uSpread: spread, uDensity: s.density, uSharpness: s.sharpness,
      uFalloff: s.falloff, uGlow: s.glow * 1.2, uSaturation: s.saturation, uDust: s.dust, uOpacity: s.opacity, uLight: 0, uSway: still ? 0 : 1
    }).forEach(([name, value]) => gl.uniform1f(u[name], value));
    gl.uniform3f(u.uFrame, 0, 0, 0);                      // light from the top-right corner
    return true;
  };
  const spread = settings.spread * .225;
  if (!setup()) return;
  box.append(canvas); box.classList.add('is-on');

  const size = { width: 1, height: 1 }, pointer = { x: 0, y: 0, inside: false };
  const aim = { value: 0, velocity: 0 }, focus = { angle: 0, strength: 0 };
  const next = box.closest('section').nextElementSibling;
  let time = still ? 12 : Math.random() * 100, reveal = still ? 1 : 0, raf = 0, last = 0, seen = true, resized = true, lost = false;
  // the hero is sticky: once the next block has covered it, nothing needs drawing
  const awake = () => !lost && seen && !document.hidden && !(next && next.getBoundingClientRect().top <= 0);

  const fit = () => {
    const r = box.getBoundingClientRect(); size.width = Math.max(1, r.width); size.height = Math.max(1, r.height);
    const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.4e6 / (size.width * size.height)));
    canvas.width = Math.round(size.width * ratio); canvas.height = Math.round(size.height * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(u.uResolution, canvas.width, canvas.height);
  };
  const pointerAngle = () => Math.atan2((size.height / 2 - pointer.y) / size.height - .62,
    (pointer.x - size.width / 2) / size.height - (size.width / size.height * .5 + .1));

  const frame = now => {
    raf = 0;
    if (!awake()) return;
    if (resized) { resized = false; fit(); }
    const dt = clamp((now - last) / 1000 || 0, 0, .05); last = now;
    if (!still) time += dt * settings.speed * .4;
    reveal = Math.min(1, reveal + dt / 1.6);

    const tracking = pointer.inside && !still, pull = settings.mouseInfluence;
    const pointed = tracking ? wrapAngle(pointerAngle() + 2.48) : 0;
    const target = tracking ? clamp(pointed, -spread, spread) * pull : 0;
    const ease = 1 - Math.exp(-dt * 6);
    if (tracking) focus.angle += (clamp(pointed - aim.value, -spread * 1.5, spread * 1.5) - focus.angle) * ease;
    focus.strength += ((tracking ? pull : 0) - focus.strength) * ease;
    aim.velocity += ((target - aim.value) * 18 - aim.velocity * 2 * Math.sqrt(18)) * dt;
    aim.value += aim.velocity * dt;

    gl.uniform1f(u.uTime, time); gl.uniform1f(u.uReveal, 1 - (1 - reveal) ** 3); gl.uniform1f(u.uAim, aim.value);
    gl.uniform3f(u.uFocus, focus.angle, Math.max(.06, spread * .25), focus.strength * 1.4);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!still) raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf && awake()) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  if (!still) {
    addEventListener('pointermove', e => {
      const r = box.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
      pointer.inside = pointer.x >= 0 && pointer.x <= r.width && pointer.y >= 0 && pointer.y <= r.height;
    }, { passive: true });
    const leave = () => { pointer.inside = false; };
    const lift = e => { if (e.pointerType !== 'mouse') leave(); };
    addEventListener('pointerup', lift, { passive: true }); addEventListener('pointercancel', lift, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    addEventListener('scroll', wake, { passive: true });
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; if (setup()) { resized = true; wake(); } });
  new ResizeObserver(() => { resized = true; wake(); }).observe(box);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(box);
  document.addEventListener('visibilitychange', wake);
  wake();
})();
