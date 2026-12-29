/**
 * Scroll scenes. A scene is a tall element with a sticky stage inside it; the
 * loop below tells each one how far through it the reader is, from 0 to 1.
 * The value trails the scroll by a few frames, which is what makes the
 * movement feel weighted rather than wired to the wheel.
 */
export type Scene = { el: HTMLElement; top: number; span: number; p: number; last: number; draw: (p: number) => void };

const scenes = new Set<Scene>();
let raf = 0, watch: ResizeObserver | null = null, then = 0;

function tick(now: number) {
  const dt = Math.min(0.05, (now - then) / 1000) || 0.016, ease = calm() ? 1 : 1 - Math.exp(-dt * 11);
  then = now;
  let busy = false;
  for (const s of scenes) {
    const to = clamp((window.scrollY - s.top) / s.span);
    s.p = s.last < 0 ? to : s.p + (to - s.p) * ease;
    if (Math.abs(to - s.p) < 0.0004) s.p = to; else busy = true;
    if (s.p !== s.last) { s.last = s.p; s.draw(s.p); }
  }
  raf = busy ? requestAnimationFrame(tick) : 0;
}
const wake = () => { if (!raf) { then = performance.now(); raf = requestAnimationFrame(tick); } };

function measure(s: Scene) {
  const box = s.el.getBoundingClientRect();
  // `data-under`: the next section slides over the last screen of this one, so be finished by then.
  s.top = box.top + window.scrollY; s.span = Math.max(1, box.height - window.innerHeight * ('under' in s.el.dataset ? 2 : 1)); s.last = -1;
}
const measureAll = () => { scenes.forEach(measure); wake(); };

export function addScene(el: HTMLElement, draw: Scene['draw']) {
  const scene: Scene = { el, top: 0, span: 1, p: 0, last: -1, draw };
  if (!scenes.size) {
    window.addEventListener('scroll', wake, { passive: true }); window.addEventListener('resize', measureAll);
    watch = new ResizeObserver(measureAll); watch.observe(document.body);
  }
  scenes.add(scene); measure(scene); wake();
  return () => {
    scenes.delete(scene);
    if (!scenes.size) { window.removeEventListener('scroll', wake); window.removeEventListener('resize', measureAll); watch?.disconnect(); cancelAnimationFrame(raf); raf = 0; }
  };
}

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => { const c = clamp(t); return c * c * (3 - 2 * c); };
/** How far `p` is between `a` and `b`, eased. */
export const between = (p: number, a: number, b: number) => smooth((p - a) / (b - a));
export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A diamond, the shape of the logo, opening from the middle of its element. */
export function diamond(el: HTMLElement, open: number, at = 50) {
  if (open >= 1) { el.style.clipPath = 'none'; return; }
  const r = open * (window.innerWidth + window.innerHeight) * 0.62;
  const x = el.clientWidth / 2, y = (el.clientHeight * at) / 100;
  el.style.clipPath = `polygon(${x}px ${y - r}px, ${x + r}px ${y}px, ${x}px ${y + r}px, ${x - r}px ${y}px)`;
}
