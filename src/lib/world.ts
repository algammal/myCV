/**
 * The road behind the page.
 *
 * The world is as tall as the document and scrolls with it. Sections say where
 * the road should be beside them, what time of day it is and what is built
 * there, through data attributes; everything else is worked out from those:
 *
 *   data-road="0.7"     where the road runs, as a share of the width
 *   data-road-m="0.5"   the same on a narrow screen
 *   data-time="2"       0 dawn, 1 noon, 2 sunset, 3 night, 4 the next dawn
 *   data-sea="0.8"      where the shore is; past 1 it is out of sight
 *   data-biome="city"   city, office, desert, coast or yard
 *   data-coins="A,B"    skills to lay on the road along this element
 *   data-cover          a stage that can hide the whole world while it is up
 */
import { calm, clamp, lerp, measureScene, scenes, smooth } from './scenes';

type RGB = [number, number, number];
type Stop = { y: number; v: number };
type Coin = { name: string; y: number; lane: number; taken: number };
type Prop = { x: number; y: number; w: number; d: number; h: number; kind: 'block' | 'palm' | 'rock' | 'box'; tone: number; seed: number };
type Biome = 'city' | 'office' | 'desert' | 'coast' | 'yard';

export type Dash = { speed: number; coins: number; auto: boolean; start: boolean };
export type World = { drive: (on: boolean) => void; reset: () => void; stop: () => void };

const hex = (s: string): RGB => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as RGB;
const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

const GROUND = ['#b7a2b6', '#dbb574', '#cb6a42', '#1c2446', '#eda287'].map(hex);
const ROAD = ['#565469', '#53565f', '#46384c', '#12172f', '#5d536a'].map(hex);
const SEA = ['#5f8fae', '#2aa6b0', '#1f6f8f', '#0d1b3d', '#6fa3b8'].map(hex);
const NIGHT = [0.12, 0, 0.16, 1, 0.06];
const SUN = [0.75, 0.35, 0.95, 0.15, 0.8];
const TONES = ['#d9c9b4', '#c4785a', '#8a94a8', '#e8ded0', '#6f8f94'].map(hex);
const WHITE: RGB = [255, 255, 255], BLACK: RGB = [12, 12, 28], LAMP: RGB = [255, 206, 120];
const CAR = { cols: 8, turns: 32, cell: 216 };

const pick = (list: RGB[], t: number) => { const i = clamp(Math.floor(t), 0, list.length - 2); return mix(list[i], list[i + 1], t - i); };
const pickN = (list: number[], t: number) => { const i = clamp(Math.floor(t), 0, list.length - 2); return lerp(list[i], list[i + 1], t - i); };

function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function along(stops: Stop[], y: number) {
  if (!stops.length) return 0;
  if (y <= stops[0].y) return stops[0].v;
  for (let i = 1; i < stops.length; i++) {
    if (y < stops[i].y) { const a = stops[i - 1], b = stops[i]; return lerp(a.v, b.v, smooth((y - a.y) / (b.y - a.y))); }
  }
  return stops[stops.length - 1].v;
}

const load = (src: string) => { const im = new Image(); im.src = src; return im; };

function palmSprite() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!; g.translate(64, 64);
  for (let i = 0; i < 9; i++) {
    g.save(); g.rotate((i / 9) * Math.PI * 2 + (i % 2) * 0.12);
    const len = 50 + (i % 3) * 6;
    g.fillStyle = i % 2 ? '#3d7a4e' : '#2f6644';
    g.beginPath(); g.moveTo(0, -3); g.quadraticCurveTo(len * 0.5, -13, len, 0); g.quadraticCurveTo(len * 0.5, 9, 0, 3); g.fill();
    g.strokeStyle = 'rgba(210,235,170,.45)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.5, -3, len - 5, 0); g.stroke();
    g.restore();
  }
  g.fillStyle = '#8a5a34'; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill();
  return c;
}

function grainTile() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d')!, r = rng(7);
  for (let i = 0; i < 420; i++) {
    g.fillStyle = r() > 0.5 ? `rgba(255,255,255,${0.05 + r() * 0.1})` : `rgba(20,10,40,${0.05 + r() * 0.1})`;
    const s = 0.8 + r() * 2.2; g.beginPath(); g.ellipse(r() * 256, r() * 256, s * 1.6, s, r() * 3, 0, 7); g.fill();
  }
  return c;
}

export function startWorld(canvas: HTMLCanvasElement, onDash: (d: Dash) => void, onCoins: (names: string[]) => void): World {
  const ctx = canvas.getContext('2d')!;
  const dark = document.createElement('canvas'), dctx = dark.getContext('2d')!;
  const car = load('/journey/car-top.webp'), coinArt = load('/journey/coin.webp');
  const palm = palmSprite(), grain = grainTile();
  // The car's shadow is the car itself, filled in.
  const under = document.createElement('canvas');
  car.onload = () => {
    under.width = car.naturalWidth / 3; under.height = car.naturalHeight / 3;
    const g = under.getContext('2d')!; g.drawImage(car, 0, 0, under.width, under.height);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0c0620'; g.fillRect(0, 0, under.width, under.height);
  };

  let W = 0, H = 0, dpr = 1, docH = 1, narrow = false, roadW = 200, scale = 1;
  let road: Stop[] = [], time: Stop[] = [], sea: Stop[] = [], biomes: { y: number; end: number; v: Biome }[] = [];
  let coins: Coin[] = [], covers: HTMLElement[] = [], finish = Infinity;
  const taken = new Set<string>();
  const cells = new Map<number, Prop[]>();
  let lane = 0, laneTo = 0, laneV = 0, steered = 0, key = 0;
  let speed = 0, lastS = window.scrollY, last = performance.now(), auto = false, autoY = 0, raf = 0, sent = '';
  let pops: { name: string; x: number; y: number; at: number }[] = [];
  let marks: { x: number; y: number; a: number }[] = [];

  const roadX = (y: number) => along(road, y) * W;
  const shore = (y: number) => along(sea, y) * W + Math.sin(y / 170) * 26 + Math.sin(y / 61) * 9;
  const biomeAt = (y: number): Biome => { for (const b of biomes) if (y >= b.y && y < b.end) return b.v; return 'desert'; };

  function measure() {
    const s = window.scrollY;
    W = canvas.clientWidth; H = canvas.clientHeight; narrow = W < 820;
    dpr = Math.min(window.devicePixelRatio || 1, narrow ? 2 : 1.5);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    dark.width = Math.ceil(W / 3); dark.height = Math.ceil(H / 3);
    docH = document.documentElement.scrollHeight;
    roadW = narrow ? 150 : clamp(W * 0.15, 180, 250); scale = roadW / 215;
    const stops = (name: string, wide?: string) => [...document.querySelectorAll<HTMLElement>(`[data-${name}]`)].map((el) => {
      const b = el.getBoundingClientRect();
      return { y: b.top + s + b.height / 2, v: Number((wide && narrow && el.getAttribute(`data-${wide}`)) || el.getAttribute(`data-${name}`)) };
    }).sort((a, b) => a.y - b.y);
    road = stops('road', 'road-m'); time = stops('time'); sea = stops('sea');
    biomes = [...document.querySelectorAll<HTMLElement>('[data-biome]')].map((el) => { const b = el.getBoundingClientRect(); return { y: b.top + s, end: b.bottom + s, v: el.dataset.biome as Biome }; });
    covers = [...document.querySelectorAll<HTMLElement>('[data-cover]')];
    const line = document.querySelector<HTMLElement>('[data-finish]');
    finish = line ? line.getBoundingClientRect().top + s : Infinity;
    coins = [];
    document.querySelectorAll<HTMLElement>('[data-coins]').forEach((el) => {
      const names = el.dataset.coins!.split(','), b = el.getBoundingClientRect();
      names.forEach((name, i) => coins.push({ name, y: b.top + s + (b.height * (i + 0.6)) / (names.length + 0.2), lane: i % 2 ? 0.8 : -0.8, taken: taken.has(name) ? 1 : 0 }));
    });
    cells.clear(); marks = [];
    scenes.forEach(measureScene);
  }

  /** What stands beside one stretch of road. The same every visit. */
  const CELL = 170;
  function cell(i: number): Prop[] {
    let list = cells.get(i);
    if (list) return list;
    list = [];
    const r = rng(i + 11), y0 = i * CELL, kind = biomeAt(y0 + CELL / 2), step = narrow ? 104 : 150;
    for (let x = -30; x < W + 60; x += step) {
      const px = x + r() * step * 0.35, py = y0 + r() * CELL * 0.4, roll = r(), seed = r(), tone = Math.floor(r() * TONES.length);
      const gap = Math.min(...[py - 40, py + 70, py + 170].map((q) => Math.abs(px + 45 - roadX(q))));
      if (gap < roadW * 0.5 + (narrow ? 58 : 92) || px + 110 > shore(py)) continue;
      const k = narrow ? 0.72 : 1;
      if (kind === 'city' && roll < 0.72) list.push({ x: px, y: py, w: (74 + r() * 44) * k, d: (70 + r() * 50) * k, h: 40 + r() * 110, kind: 'block', tone, seed });
      else if (kind === 'office' && roll < 0.62) list.push({ x: px, y: py, w: (84 + r() * 36) * k, d: (84 + r() * 40) * k, h: 120 + r() * 210, kind: 'block', tone: r() > 0.4 ? 2 : 4, seed });
      else if (kind === 'yard' && roll < 0.5) list.push({ x: px, y: py, w: (r() > 0.5 ? 110 : 46) * k, d: (r() > 0.5 ? 46 : 100) * k, h: 34 + Math.floor(r() * 3) * 30, kind: 'box', tone, seed });
      else if (roll < (kind === 'coast' ? 0.5 : kind === 'desert' ? 0.24 : 0.9) && kind !== 'yard') list.push({ x: px + 30, y: py + 30, w: 74 * k, d: 0, h: 80 + r() * 50, kind: 'palm', tone, seed });
      else if (roll < 0.62 && kind !== 'office') list.push({ x: px + 20, y: py + 20, w: 10 + r() * 22, d: 0, h: 0, kind: 'rock', tone, seed });
    }
    cells.set(i, list);
    return list;
  }

  const poly = (g: CanvasRenderingContext2D, pts: number[]) => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); };

  function block(p: Prop, top: number, ground: RGB, night: number, sun: number) {
    const y = p.y - top, cx = W / 2, cy = H / 2, k = 1 + p.h / 850;
    const x0 = p.x, x1 = p.x + p.w, y0 = y, y1 = y + p.d;
    const X = (x: number) => cx + (x - cx) * k, Y = (v: number) => cy + (v - cy) * k;
    const base = mix(TONES[p.tone], ground, p.kind === 'box' ? 0.18 : 0.42);
    const wall = mix(base, BLACK, 0.34 + night * 0.38), roof = mix(base, night > 0.5 ? BLACK : WHITE, night > 0.5 ? 0.5 * night : 0.16);
    const faces = [[x0, y0, x1, y0, 0.16], [x0, y1, x1, y1, 0], [x0, y0, x0, y1, 0.08], [x1, y0, x1, y1, 0.22]];
    const seen = [Y(y0) > y0, Y(y1) < y1, X(x0) > x0, X(x1) < x1];
    faces.forEach(([ax, ay, bx, by, shade], f) => {
      if (!seen[f]) return;
      ctx.fillStyle = css(mix(wall, BLACK, shade * (0.5 + sun)));
      poly(ctx, [ax, ay, bx, by, X(bx), Y(by), X(ax), Y(ay)]); ctx.fill();
      if (p.kind === 'box') return;
      // Windows: rows up the wall, a few of them lit after dark.
      const floors = Math.min(7, Math.floor(p.h / 26)), across = 4, r = rng(Math.floor(p.seed * 1e6) + f);
      for (let i = 0; i < floors; i++) for (let j = 0; j < across; j++) {
        const lit = r() < 0.5, u0 = (j + 0.25) / across, u1 = (j + 0.75) / across, v0 = (i + 0.3) / floors, v1 = (i + 0.72) / floors;
        const at = (u: number, v: number) => { const gx = lerp(ax, bx, u), gy = lerp(ay, by, u), s = 1 + (k - 1) * v; return [cx + (gx - cx) * s, cy + (gy - cy) * s]; };
        ctx.fillStyle = lit && night > 0.25 ? css(LAMP, 0.25 + night * 0.7) : css(mix(wall, WHITE, 0.16), 0.55);
        poly(ctx, [...at(u0, v0), ...at(u1, v0), ...at(u1, v1), ...at(u0, v1)]); ctx.fill();
      }
    });
    const rx = X(x0), ry = Y(y0), rw = X(x1) - rx, rd = Y(y1) - ry;
    ctx.fillStyle = css(roof); ctx.fillRect(rx, ry, rw, rd);
    ctx.strokeStyle = css(mix(roof, night > 0.5 ? WHITE : BLACK, 0.16)); ctx.lineWidth = 2;
    ctx.strokeRect(rx + 5, ry + 5, rw - 10, rd - 10);
    if (p.kind === 'box') { ctx.beginPath(); for (let i = 1; i < 6; i++) { if (rw > rd) { ctx.moveTo(rx + (rw * i) / 6, ry + 5); ctx.lineTo(rx + (rw * i) / 6, ry + rd - 5); } else { ctx.moveTo(rx + 5, ry + (rd * i) / 6); ctx.lineTo(rx + rw - 5, ry + (rd * i) / 6); } } ctx.stroke(); }
    else { ctx.fillStyle = css(mix(roof, BLACK, 0.22)); ctx.fillRect(rx + rw * (0.2 + p.seed * 0.3), ry + rd * 0.24, rw * 0.24, rd * 0.2); }
  }

  /** Where down the page the car is, given how far it is scrolled. */
  function carAt(s: number) {
    const start = narrow ? 0.86 : 0.83, mid = narrow ? 0.36 : 0.42, end = Math.max(1, docH - window.innerHeight);
    const inn = smooth(s / (H * 0.9)), out = smooth((s - (end - H * 0.8)) / (H * 0.8));
    const parked = finish < Infinity ? finish + 70 * scale - end : H * mid;
    return s + lerp(lerp(H * start, H * mid, inn), clamp(parked, H * 0.08, H * 0.9), out);
  }

  function hidden() {
    const vh = window.innerHeight;
    return covers.some((el) => { if (el.style.clipPath !== 'none') return false; const b = el.getBoundingClientRect(); return b.top <= 0 && b.bottom >= vh; });
  }

  function tick(now: number) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000) || 0.016; last = now;
    if (auto) {
      autoY += dt * Math.max(380, window.innerHeight * 0.62);
      window.scrollTo(0, autoY);
      if (autoY >= docH - window.innerHeight - 2) auto = false;
    }
    const s = window.scrollY, moved = s - lastS; lastS = s;
    speed += (Math.min(Math.abs(moved) / dt, 4200) - speed) * Math.min(1, dt * 7);
    if (speed < 2) speed = 0;

    for (const scene of scenes) {
      const p = clamp((s - scene.top) / scene.span), near = s > scene.top - window.innerHeight * 1.2 && s < scene.top + scene.span + window.innerHeight * 1.2;
      if (near || p !== scene.last) { scene.draw(p, now); scene.last = p; }
    }

    // Steering: the pointer or finger, the arrow keys, or the autopilot's eye for a coin.
    const wy = carAt(s), cx0 = roadX(wy);
    if (key) laneTo = clamp(laneTo + key * dt * 3.4, -1, 1);
    else if (auto || now - steered > 2600) {
      const next = coins.find((c) => !c.taken && c.y > wy - 10 && c.y < wy + 620);
      laneTo = next ? next.lane : 0;
    }
    const before = lane; lane += (laneTo - lane) * Math.min(1, dt * 6.5); laneV = (lane - before) / dt;
    const reach = roadW * 0.3, carX = cx0 + lane * reach;

    let fresh = false;
    // A jump down the page, from a link, is not driving and picks nothing up.
    const jumped = Math.abs(moved) > H * 0.6;
    for (const c of coins) {
      if (jumped || c.taken || Math.abs(c.y - wy) > Math.max(46 * scale, Math.abs(moved)) || Math.abs(c.lane - lane) > 0.95) continue;
      c.taken = now; taken.add(c.name); fresh = true;
      pops.push({ name: c.name, x: roadX(c.y) + c.lane * reach, y: c.y, at: now });
    }
    if (fresh) onCoins([...taken]);
    const start = s < H * 0.35, dash = `${Math.round(speed / 14)}|${taken.size}|${auto}|${start}`;
    if (dash !== sent) { sent = dash; onDash({ speed: Math.round(speed / 14), coins: taken.size, auto, start }); }

    if (hidden()) return;
    draw(s, now, wy, carX, reach);
  }

  function draw(s: number, now: number, wy: number, carX: number, reach: number) {
    const t = along(time, s + H * 0.5), ground = pick(GROUND, t), tar = pick(ROAD, t), night = pickN(NIGHT, t), sun = pickN(SUN, t);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = css(ground); ctx.fillRect(0, 0, W, H);
    ctx.save(); const off = -(s % 256); ctx.translate(0, off); ctx.fillStyle = ctx.createPattern(grain, 'repeat')!; ctx.fillRect(0, 0, W, H + 256); ctx.restore();

    // The sea, with the surf creeping in and out.
    if (Math.min(along(sea, s), along(sea, s + H)) < 1.08) {
      const edge = (d: number) => { ctx.beginPath(); ctx.moveTo(W + 40, -20); for (let y = -20; y <= H + 20; y += 16) ctx.lineTo(shore(y + s) + d, y); ctx.lineTo(W + 40, H + 20); ctx.closePath(); };
      const surf = Math.sin(now / 1400) * 6, c = pick(SEA, t);
      edge(-26 + surf); ctx.fillStyle = css(mix(ground, BLACK, 0.12)); ctx.fill();
      edge(-6 + surf); ctx.fillStyle = css(mix(c, WHITE, 0.75 * (1 - night * 0.7))); ctx.fill();
      edge(8); ctx.fillStyle = css(mix(c, WHITE, 0.2)); ctx.fill();
      edge(70); ctx.fillStyle = css(c); ctx.fill();
    }

    // The road.
    const line = (dx: number) => { ctx.beginPath(); for (let y = -40; y <= H + 40; y += 14) ctx.lineTo(roadX(y + s) + dx, y); };
    ctx.lineJoin = 'round';
    line(0); ctx.strokeStyle = css(mix(ground, BLACK, 0.2)); ctx.lineWidth = roadW + 26; ctx.stroke();
    ctx.strokeStyle = css(tar); ctx.lineWidth = roadW; ctx.stroke();
    const paint = mix(WHITE, tar, 0.12 + night * 0.3);
    ctx.strokeStyle = css(paint); ctx.lineWidth = 3;
    line(-roadW / 2 + 11); ctx.stroke(); line(roadW / 2 - 11); ctx.stroke();
    ctx.lineWidth = 5; ctx.beginPath();
    for (let y = Math.floor(s / 78) * 78; y < s + H + 78; y += 78) { ctx.moveTo(roadX(y), y - s); ctx.lineTo(roadX(y + 36), y + 36 - s); }
    ctx.stroke();

    // The finish.
    if (finish > s - 80 && finish < s + H + 80) {
      const n = 10, q = roadW / n, x = roadX(finish) - roadW / 2;
      for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { ctx.fillStyle = (i + j) % 2 ? '#fff' : '#16182b'; ctx.fillRect(x + i * q, finish - s + j * q, q + 0.5, q + 0.5); }
    }

    // Tyre marks.
    if (speed > 60) marks.push({ x: carX, y: wy, a: Math.min(0.5, Math.abs(laneV) * 0.12 + speed / 9000) });
    if (marks.length > 90) marks.splice(0, marks.length - 90);
    ctx.lineWidth = 9 * scale; ctx.lineCap = 'butt';
    for (let i = 1; i < marks.length; i++) {
      const a = marks[i - 1], b = marks[i];
      if (Math.abs(a.y - b.y) > 260) continue;
      ctx.strokeStyle = `rgba(10,8,20,${b.a * (i / marks.length)})`;
      ctx.beginPath(); for (const d of [-19, 19]) { ctx.moveTo(a.x + d * scale, a.y - s); ctx.lineTo(b.x + d * scale, b.y - s); } ctx.stroke();
    }

    // Everything standing up, furthest from the middle first so nearer ones lean over it.
    const list: Prop[] = [];
    for (let i = Math.floor((s - 260) / CELL); i <= Math.floor((s + H + 260) / CELL); i++) list.push(...cell(i));
    const dist = (p: Prop) => (p.x + p.w / 2 - W / 2) ** 2 + (p.y + p.d / 2 - s - H / 2) ** 2;
    list.sort((a, b) => dist(b) - dist(a));
    ctx.fillStyle = `rgba(25,10,45,${0.3 * (1 - night * 0.8)})`;
    for (const p of list) {
      const y = p.y - s, l = p.h * sun * 0.55;
      if (p.kind === 'block' || p.kind === 'box') { poly(ctx, [p.x, y, p.x + p.w, y, p.x + p.w + l, y + l * 0.7, p.x + p.w + l, y + p.d + l * 0.7, p.x + l, y + p.d + l * 0.7, p.x, y + p.d]); ctx.fill(); }
      else if (p.kind === 'palm') { ctx.beginPath(); ctx.ellipse(p.x + l, y + l * 0.7, p.w * 0.42, p.w * 0.36, 0, 0, 7); ctx.fill(); }
      else { ctx.beginPath(); ctx.ellipse(p.x + 4, y + 4, p.w, p.w * 0.7, p.seed * 3, 0, 7); ctx.fill(); }
    }

    // Coins, turning.
    const size = 40 * scale + 8;
    for (const c of coins) {
      if (c.taken || c.y < s - 40 || c.y > s + H + 40 || !coinArt.complete) continue;
      const x = roadX(c.y) + c.lane * reach, y = c.y - s, turn = Math.abs(Math.cos(now / 420 + c.y));
      ctx.drawImage(coinArt, x - (size * turn) / 2, y - size / 2, size * turn, size);
    }

    for (const p of list) {
      const y = p.y - s;
      if (p.kind === 'rock') { ctx.fillStyle = css(mix(ground, night > 0.5 ? BLACK : WHITE, 0.18)); ctx.beginPath(); ctx.ellipse(p.x, y, p.w, p.w * 0.7, p.seed * 3, 0, 7); ctx.fill(); }
      else if (p.kind === 'palm') {
        const k = 1 + p.h / 850, x = W / 2 + (p.x - W / 2) * k, v = H / 2 + (y - H / 2) * k;
        ctx.strokeStyle = css(mix([128, 88, 58], BLACK, 0.2 + night * 0.5)); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(p.x, y); ctx.lineTo(x, v); ctx.stroke();
        ctx.save(); ctx.translate(x, v); ctx.rotate(p.seed * 6 + Math.sin(now / 1500 + p.seed * 9) * 0.04); const w = p.w * 1.5; ctx.drawImage(palm, -w / 2, -w / 2, w, w); ctx.restore();
      }
    }
    if (night > 0.03) shade(s, wy, carX, night);
    for (const p of list) if (p.kind === 'block' || p.kind === 'box') block(p, s, ground, night, sun);

    // The car.
    const slope = (roadX(wy + 24) - roadX(wy - 24)) / 48, drift = speed > 20 ? clamp((laneV * reach) / Math.max(speed, 260), -0.5, 0.5) : 0;
    const angle = Math.atan2(1, slope + drift), turn = (Math.PI * 2) / CAR.turns, f = Math.round(angle / turn), rest = angle - f * turn;
    const w = 215 * scale, y = wy - s;
    if (car.complete && car.naturalWidth) {
      const frame = ((f % CAR.turns) + CAR.turns) % CAR.turns;
      ctx.save(); ctx.translate(carX, y);
      const u = (frame % CAR.cols) * CAR.cell, v = Math.floor(frame / CAR.cols) * CAR.cell, c = CAR.cell, d = (8 + sun * 14) * scale;
      if (under.width) { ctx.save(); ctx.globalAlpha = 0.42; ctx.translate(d, d * 0.7); ctx.rotate(rest); ctx.drawImage(under, u / 3, v / 3, c / 3, c / 3, -w / 2, -w / 2, w, w); ctx.restore(); }
      ctx.rotate(rest);
      ctx.drawImage(car, u, v, c, c, -w / 2, -w / 2, w, w);
      ctx.restore();
    }

    // The name of a skill as it is picked up.
    pops = pops.filter((p) => now - p.at < 1500);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `800 ${narrow ? 22 : 28}px "Overpass Variable", sans-serif`;
    for (const p of pops) {
      const q = (now - p.at) / 1500, up = 1 - (1 - q) ** 3, wide = ctx.measureText(p.name).width + 30, high = narrow ? 38 : 46;
      const x = clamp(p.x, wide / 2 + 8, W - wide / 2 - 8), v = p.y - s - 46 - up * 70;
      ctx.globalAlpha = q > 0.75 ? (1 - q) * 4 : 1;
      ctx.fillStyle = '#ffb31a'; ctx.beginPath(); ctx.roundRect(x - wide / 2, v - high / 2, wide, high, 6); ctx.fill();
      ctx.fillStyle = '#1a1430'; ctx.fillText(p.name, x, v + 2); ctx.globalAlpha = 1;
    }
  }

  /** Night falls over the ground, with the headlights cut out of it. */
  function shade(s: number, wy: number, carX: number, night: number) {
    const k = dark.width / W, y = wy - s, slope = (roadX(wy + 60) - roadX(wy)) / 60, angle = Math.atan2(1, slope);
    dctx.setTransform(1, 0, 0, 1, 0, 0); dctx.globalCompositeOperation = 'source-over';
    dctx.clearRect(0, 0, dark.width, dark.height);
    dctx.fillStyle = `rgba(8,10,34,${0.62 * night})`; dctx.fillRect(0, 0, dark.width, dark.height);
    dctx.setTransform(k, 0, 0, k, 0, 0); dctx.globalCompositeOperation = 'destination-out';
    const beam = (g: CanvasRenderingContext2D, inner: string, outer: string) => {
      g.save(); g.translate(carX, y); g.rotate(angle);
      for (const side of [-1, 1]) {
        const far = 430 * scale + 60, grad = g.createRadialGradient(30, side * 14, 8, 30, side * 14, far);
        grad.addColorStop(0, inner); grad.addColorStop(1, outer); g.fillStyle = grad;
        g.beginPath(); g.moveTo(26, side * 14 * scale); g.lineTo(far, side * 14 - far * 0.27); g.lineTo(far, side * 14 + far * 0.27); g.closePath(); g.fill();
      }
      g.restore();
    };
    beam(dctx, `rgba(0,0,0,${0.9 * night})`, 'rgba(0,0,0,0)');
    ctx.drawImage(dark, 0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter'; beam(ctx, `rgba(255,205,120,${0.26 * night})`, 'rgba(255,190,90,0)'); ctx.globalCompositeOperation = 'source-over';
  }

  const aim = (x: number) => { const wy = carAt(window.scrollY); laneTo = clamp((x - roadX(wy)) / (roadW * 0.42), -1, 1); steered = performance.now(); };
  const halt = () => { auto = false; };
  const onMouse = (e: PointerEvent) => { if (e.pointerType === 'mouse' && !auto) aim(e.clientX); };
  const onTouch = (e: TouchEvent) => { aim(e.touches[0].clientX); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { key = e.type === 'keyup' ? 0 : e.key === 'ArrowLeft' ? -1 : 1; steered = performance.now(); }
    else if (e.type === 'keydown' && ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', 'Escape'].includes(e.key)) halt();
  };
  const on = { passive: true } as const;
  window.addEventListener('pointermove', onMouse, on); window.addEventListener('touchmove', onTouch, on);
  window.addEventListener('wheel', halt, on); window.addEventListener('touchmove', halt, on);
  window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);
  let size = '';
  const watch = new ResizeObserver(() => { const next = `${window.innerWidth}|${canvas.clientHeight}|${document.documentElement.scrollHeight}`; if (next !== size) { size = next; measure(); } });
  watch.observe(document.body); watch.observe(canvas);
  measure(); raf = requestAnimationFrame(tick);

  return {
    drive(go) { auto = go && !calm(); autoY = window.scrollY; },
    reset() { taken.clear(); coins.forEach((c) => { c.taken = 0; }); marks = []; onCoins([]); },
    stop() {
      cancelAnimationFrame(raf); watch.disconnect();
      window.removeEventListener('pointermove', onMouse); window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('wheel', halt); window.removeEventListener('touchmove', halt);
      window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey);
    },
  };
}
