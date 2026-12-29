/**
 * Scroll scenes. A scene is a tall element with a sticky stage inside it; the
 * journey loop tells each one how far through it the reader is, from 0 to 1.
 */
export type Scene = { el: HTMLElement; top: number; span: number; last: number; draw: (p: number, now: number) => void };

export const scenes = new Set<Scene>();

export function addScene(el: HTMLElement, draw: Scene['draw']) {
  const scene: Scene = { el, top: 0, span: 1, last: -1, draw };
  scenes.add(scene);
  measureScene(scene);
  return () => { scenes.delete(scene); };
}

export function measureScene(scene: Scene) {
  const box = scene.el.getBoundingClientRect();
  scene.top = box.top + window.scrollY;
  scene.span = Math.max(1, box.height - window.innerHeight);
  scene.last = -1;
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
