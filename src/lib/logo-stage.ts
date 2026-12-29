/**
 * The opening, in 3D: the AG diamond in brushed silver with the tools of the
 * trade floating round it. `at` runs from 0 to 1 with the scroll. The logo
 * turns once, its two halves part, and the camera goes through the gap.
 */
import * as THREE from 'three';
import { between, clamp, lerp } from './scenes';

const UNIT = 3 / 1158;
/** Where the camera goes through, in the logo's own drawing units. */
const GAP = { x: 579, y: 560 };
const TOP = [[579, 0], [1158, 582], [869, 582], [579, 296], [289, 582], [0, 582]];
const LOW = [[0, 612], [297, 612], [585, 899], [727, 756], [669, 756], [540, 608], [1152, 608], [589, 1191]];

export type LogoStage = { set: (at: number) => void; aim: (x: number, y: number) => void; run: (on: boolean) => void; size: () => void; portal: (at: number) => number; stop: () => void };

const shapeOf = (pts: number[][]) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2((x - GAP.x) * UNIT, (GAP.y - y) * UNIT)));
const flat = (pts: number[][]) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
const solid = (s: THREE.Shape, depth: number, bevel: number) => {
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 20 });
  g.translate(0, 0, -depth / 2);
  return g;
};
function pill(w: number, h: number, r: number, hole?: [number, number, number]) {
  const draw = (p: THREE.Path, W: number, H: number, R: number) => { p.moveTo(-W / 2 + R, -H / 2); p.lineTo(W / 2 - R, -H / 2); p.absarc(W / 2 - R, -H / 2 + R, R, -Math.PI / 2, 0); p.lineTo(W / 2, H / 2 - R); p.absarc(W / 2 - R, H / 2 - R, R, 0, Math.PI / 2); p.lineTo(-W / 2 + R, H / 2); p.absarc(-W / 2 + R, H / 2 - R, R, Math.PI / 2, Math.PI); p.lineTo(-W / 2, -H / 2 + R); p.absarc(-W / 2 + R, -H / 2 + R, R, Math.PI, Math.PI * 1.5); };
  const s = new THREE.Shape(); draw(s, w, h, r);
  if (hole) { const p = new THREE.Path(); draw(p, ...hole); s.holes.push(p); }
  return s;
}

/** A dark studio with a few long lights in it, for the metal to reflect. */
function studio() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#17181a');
  const light = (x: number, y: number, z: number, w: number, h: number, power: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  light(-3, 5, 7, 7, 2.4, 7); light(6, 1, 5, 1.2, 8, 9); light(-7, -1, 3, 1, 9, 6); light(1, -6, 5, 9, 1.4, 2.6); light(0, 7, -2, 10, 3, 5); light(3, 2, 9, 1.6, 1.6, 2.4); light(0, 1, 10, 9, 5, 0.75); light(0, 0, -9, 14, 5, 1.2);
  return s;
}

export function startLogoStage(canvas: HTMLCanvasElement, still: boolean): LogoStage {
  const gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.02, 60);
  const pm = new THREE.PMREMGenerator(gl), room = pm.fromScene(studio(), 0.035); scene.environment = room.texture;
  const key = new THREE.DirectionalLight('#ffffff', 1.5); key.position.set(-4, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight('#ffffff', 0.9); rim.position.set(5, -3, 3); scene.add(rim);

  const silver = new THREE.MeshStandardMaterial({ color: '#e6e8ea', metalness: 1, roughness: 0.24 });
  const chalk = new THREE.MeshStandardMaterial({ color: '#d6d6d6', metalness: 0, roughness: 0.42 });
  const coal = new THREE.MeshStandardMaterial({ color: '#26282b', metalness: 0.55, roughness: 0.3 });

  const logo = new THREE.Group(), top = new THREE.Mesh(solid(shapeOf(TOP), 0.34, 0.022), silver), low = new THREE.Mesh(solid(shapeOf(LOW), 0.34, 0.022), silver);
  logo.add(top, low); scene.add(logo);

  // What floats: a browser window, a cursor, angle brackets, a switch, a curve with its handles, a picture, and pieces of the logo.
  const mesh = (s: THREE.Shape, m: THREE.Material, d = 0.09, b = 0.018) => new THREE.Mesh(solid(s, d, b), m);
  const group = (...parts: THREE.Object3D[]) => { const g = new THREE.Group(); g.add(...parts); return g; };
  const put = (o: THREE.Object3D, x: number, y: number, z = 0) => { o.position.set(x, y, z); return o; };
  const browser = () => group(mesh(pill(1.3, 0.92, 0.09, [1.18, 0.62, 0.04]), chalk), put(mesh(pill(1.16, 0.6, 0.03), coal, 0.02, 0.004), 0, 0), ...[-0.52, -0.42, -0.32].map((x) => put(new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 12), coal), x, 0.387, 0.075)), put(mesh(pill(0.5, 0.09, 0.03), chalk, 0.03, 0.004), -0.22, 0.12, 0.03), put(mesh(pill(0.76, 0.05, 0.02), silver, 0.03, 0.004), -0.09, -0.03, 0.03), put(mesh(pill(0.28, 0.1, 0.05), silver, 0.04, 0.006), -0.33, -0.18, 0.03));
  const cursor = () => mesh(flat([[0, 0.5], [0, -0.32], [0.19, -0.15], [0.31, -0.42], [0.45, -0.36], [0.33, -0.09], [0.58, -0.07]]), chalk, 0.12, 0.024);
  const angle = (d: number) => mesh(flat([[0.2 * d, 0.42], [-0.26 * d, 0], [0.2 * d, -0.42], [0.2 * d, -0.22], [-0.03 * d, 0], [0.2 * d, 0.22]]), silver, 0.1, 0.02);
  const code = () => group(put(angle(1), -0.42, 0), put(mesh(flat([[0.05, 0.46], [0.17, 0.46], [-0.05, -0.46], [-0.17, -0.46]]), chalk, 0.1, 0.02), 0, 0), put(angle(-1), 0.42, 0));
  const toggle = () => group(mesh(pill(0.92, 0.46, 0.23), coal, 0.14, 0.03), put(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 40).rotateX(Math.PI / 2), chalk), 0.22, 0, 0.13));
  const pen = () => {
    const path = new THREE.CubicBezierCurve3(new THREE.Vector3(-0.7, -0.3, 0), new THREE.Vector3(-0.35, 0.65, 0), new THREE.Vector3(0.35, -0.65, 0), new THREE.Vector3(0.7, 0.3, 0));
    const knot = (x: number, y: number) => put(mesh(pill(0.13, 0.13, 0.015), chalk, 0.11, 0.01), x, y);
    const arm = (x: number, y: number) => group(put(mesh(pill(0.7, 0.014, 0.006), coal, 0.014, 0.003), x, y), ...[-0.35, 0.35].map((d) => put(new THREE.Mesh(new THREE.SphereGeometry(0.048, 20, 14), silver), x + d, y)));
    return group(new THREE.Mesh(new THREE.TubeGeometry(path, 70, 0.028, 12), silver), knot(-0.7, -0.3), knot(0.7, 0.3), arm(-0.7, -0.3), arm(0.7, 0.3));
  };
  const picture = () => group(mesh(pill(0.86, 0.68, 0.08, [0.72, 0.54, 0.03]), silver), put(mesh(flat([[-0.35, -0.26], [-0.08, 0.1], [0.08, -0.08], [0.2, 0.05], [0.35, -0.26]]), chalk, 0.04, 0.008), 0, 0), put(new THREE.Mesh(new THREE.SphereGeometry(0.07, 24, 16), chalk), 0.19, 0.15));
  const gem = (m: THREE.Material, r: number) => mesh(flat([[0, r], [r, 0], [0, -r], [-r, 0]]), m, r * 0.7, 0.02);
  const chip = (m: THREE.Material) => mesh(shapeOf(TOP), m, 0.5, 0.04);

  // x and y are shares of the half-screen, so a phone and a desk both frame the logo.
  const cast: [THREE.Object3D, number, number, number, number][] = [
    [browser(), -0.74, 0.5, -0.6, 1.05], [code(), 0.72, 0.56, -0.2, 0.95], [cursor(), 0.5, -0.62, 1.5, 0.72], [toggle(), -0.62, -0.56, 0.7, 0.85],
    [pen(), 0.8, -0.1, -1.6, 1.05], [picture(), -0.84, -0.06, -1.4, 1], [gem(coal, 0.24), -0.36, 0.8, 0.6, 1], [gem(silver, 0.17), 0.33, 0.84, 1.1, 1],
    [gem(chalk, 0.1), -0.4, -0.68, 2.2, 1], [chip(silver), 0.97, 0.3, -2.4, 0.18], [gem(silver, 0.3), -0.96, -0.86, -2.2, 1], [gem(coal, 0.13), 0.93, -0.72, 0.9, 1], [chip(coal), -0.98, 0.9, -2.8, 0.24],
  ];
  const seeds = cast.map(([o], i) => { scene.add(o); return { t: i * 1.7, rx: ((i * 37) % 10) / 10 - 0.5, ry: ((i * 53) % 10) / 10 - 0.5, sp: 0.5 + ((i * 29) % 10) / 16 }; });

  const FAR = 10;
  let W = 1, H = 1, fit = 1, at = 0, raf = 0, on = false, dead = false, mx = 0, my = 0, sx = 0, sy = 0;
  const focal = () => H / 2 / Math.tan((camera.fov * Math.PI) / 360);
  const near = (p: number) => lerp(FAR, -0.9, Math.pow(clamp((p - 0.5) / 0.5), 1.9));

  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); gl.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    const tall = 2 * FAR * Math.tan((camera.fov * Math.PI) / 360), wide = tall * camera.aspect;
    fit = Math.min(tall * 0.5, wide * 0.66) / 3.05;
    draw(performance.now());
  }

  function draw(now: number) {
    const t = still ? 0 : now / 1000, turn = between(at, 0, 0.5), part = between(at, 0.34, 0.66), rest = 1 - turn;
    sx += (mx - sx) * 0.06; sy += (my - sy) * 0.06;
    logo.scale.setScalar(fit);
    logo.rotation.set(rest * (0.2 + Math.sin(t * 0.7) * 0.04) + sy * 0.16 * rest, still ? 0 : -0.5 * rest + turn * Math.PI * 2 + Math.sin(t * 0.5) * 0.07 * rest + sx * 0.3 * rest, 0);
    logo.position.y = Math.sin(t * 0.9) * 0.05 * rest + lerp(0.12 * fit, 0, turn);
    top.position.y = part * 0.62; low.position.y = -part * 0.62;
    camera.position.set(sx * 0.35 * rest, -sy * 0.25 * rest, near(at)); camera.lookAt(0, 0, camera.position.z - 10);
    const tall = Math.tan((camera.fov * Math.PI) / 360), aspect = camera.aspect, small = Math.min(1, 0.52 + aspect * 0.34);
    cast.forEach(([o, x, y, z, k], i) => {
      const s = seeds[i], d = FAR - z, spread = 1 + part * 0.35;
      o.position.set(x * tall * d * aspect * 0.94 * spread, y * tall * d * 0.9 * spread + Math.sin(t * s.sp + s.t) * 0.14, z);
      o.rotation.set(s.rx * 1.1 + Math.sin(t * s.sp * 0.7 + s.t) * 0.22 + at * s.rx * 5, s.ry * 1.2 + Math.cos(t * s.sp * 0.6 + s.t) * 0.28 + at * s.ry * 7, s.rx * 0.5 + at * s.ry * 1.6);
      o.scale.setScalar(k * small);
    });
    gl.render(scene, camera);
  }
  const loop = (now: number) => { if (dead) return; draw(now); raf = on && !still ? requestAnimationFrame(loop) : 0; };
  size();

  return {
    set(p) { at = p; if (!raf) draw(performance.now()); },
    aim(x, y) { mx = x; my = y; },
    run(go) { on = go; if (go && !raf && !still) raf = requestAnimationFrame(loop); },
    size,
    /** How far, in pixels, the gap between the halves reaches from the middle of the screen. */
    portal(p) {
      const d = near(p); if (d <= 0.08) return Infinity;
      return ((0.3 + between(p, 0.34, 0.66) * 0.62) * fit * between(p, 0.46, 0.6) * focal()) / d;
    },
    stop() {
      dead = true; cancelAnimationFrame(raf);
      scene.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
      [silver, chalk, coal].forEach((m) => m.dispose()); room.dispose(); pm.dispose(); gl.dispose();
    },
  };
}
