'use client';

import { useEffect, useRef } from 'react';
import { projects } from '@/data/cv-data';
import { addScene, between, calm, clamp, lerp, smooth } from '@/lib/scenes';

const ALL = projects.flatMap((g) => g.items.map((p) => ({ ...p, sector: g.sector })));
const group = (key: 'sector' | 'tech') => {
  const names = [...new Set(ALL.map((p) => p[key]))].map((name) => ({ name, list: ALL.filter((p) => p[key] === name) }));
  return key === 'tech' ? names.sort((a, b) => b.list.length - a.list.length) : names;
};
const VIEWS = [group('sector'), group('tech')];

/** Fifteen tiles, one per project, that arrive from the front and then sort themselves a second way. */
export default function Clients() {
  const root = useRef<HTMLElement>(null), chart = useRef<HTMLDivElement>(null);
  const tiles = useRef<(HTMLElement | null)[]>([]), heads = useRef<(HTMLElement | null)[][]>([[], []]), titles = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    type Spot = { x: number; y: number };
    let size = '', spots: Spot[][] = [], w = 0, h = 0;
    const layout = () => {
      const W = chart.current!.clientWidth, H = chart.current!.clientHeight, narrow = W < 760, gap = narrow ? 6 : 10;
      if (size === `${W}|${H}`) return; size = `${W}|${H}`;
      const head = narrow ? 25 : 44;
      if (narrow) { w = (W - gap) / 2; h = Math.min(46, (H - 6 * head) / 9 - gap); }
      else { w = (W - 5 * 22) / 6; h = Math.min(94, (H - head) / 6 - gap); }
      spots = VIEWS.map((view, v) => {
        const at: Spot[] = []; let y = 0;
        const wide = narrow ? 0 : (W + 22) / view.length;
        view.forEach((g, i) => {
          const label = heads.current[v][i]!, x = i * wide;
          label.style.left = `${x}px`; label.style.top = `${narrow ? y : 0}px`;
          g.list.forEach((p, k) => { at[ALL.indexOf(p)] = narrow ? { x: (k % 2) * (w + gap), y: y + head + Math.floor(k / 2) * (h + gap) } : { x, y: head + k * (h + gap) }; });
          if (narrow) y += head + Math.ceil(g.list.length / 2) * (h + gap);
        });
        return at;
      });
      tiles.current.forEach((el) => { if (el) { el.style.width = `${w}px`; el.style.height = `${h}px`; } });
    };
    const still = calm();
    return addScene(root.current!, (p) => {
      layout();
      const sort = still ? (p > 0.55 ? 1 : 0) : clamp((p - 0.5) / 0.24);
      tiles.current.forEach((el, i) => {
        if (!el) return;
        const inn = still ? 1 : smooth(clamp((p - 0.0 - i * 0.012) / 0.16)), s = smooth(clamp(sort * 1.6 - (i / ALL.length) * 0.6));
        const a = spots[0][i], b = spots[1][i], far = 1 - inn;
        const x = lerp(a.x, b.x, s) + far * ((i * 37) % 9 - 4) * 90, y = lerp(a.y, b.y, s) + far * (((i * 53) % 7) - 3) * 110 - Math.sin(s * Math.PI) * 26;
        el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${1 + far * 2.2})`; el.style.opacity = String(inn);
      });
      const second = between(sort, 0.35, 0.65);
      heads.current.forEach((row, v) => row.forEach((el) => { if (el) el.style.opacity = String(v ? second : (1 - second) * between(p, 0.14, 0.24)); }));
      titles.current.forEach((el, v) => { if (el) { el.style.opacity = String(v ? second : 1 - second); el.style.transform = `translateY(${v ? (1 - second) * 40 : -second * 40}px)`; } });
    });
  }, []);

  return (
    <section className="scene clients sheet-over" ref={root} data-under>
      <span className="landing" id="work" />
      <div className="stage">
        <h2><span ref={(el) => { titles.current[0] = el; }}>Fifteen client projects, by sector</span><span ref={(el) => { titles.current[1] = el; }}>The same fifteen, by technology</span></h2>
        <p className="key"><i />Design and front end<i className="open" />Front end</p>
        <div className="chart" ref={chart}>
          {VIEWS.map((view, v) => view.map((g, i) => <h3 key={g.name} ref={(el) => { heads.current[v][i] = el; }}>{g.name} <span>{g.list.length}</span></h3>))}
          <ul>{ALL.map((p, i) => <li key={p.name} className={p.design ? 'both' : ''} ref={(el) => { tiles.current[i] = el; }}>{p.name}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
