'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { addScene, between, calm, clamp, lerp, smooth } from '@/lib/scenes';

const LAYERS = [
  { title: 'Architecture', text: 'A structure that can grow without being rewritten.' },
  { title: 'Interface design', text: 'The picture, the mood and where the eye lands first.' },
  { title: 'Components', text: 'Reusable parts from one design system.' },
  { title: 'Content', text: 'The right words, here in nine languages including Arabic.' },
];

const Wireframe = () => (
  <svg viewBox="0 0 1440 900" className="wire" aria-hidden="true">
    <rect width="1440" height="900" rx="22" />
    {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${(i + 1) * 120} 0V900`} />)}
    {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M0 ${(i + 1) * 112.5}H1440`} />)}
    <g><rect x="192" y="20" width="1056" height="66" rx="33" /><rect x="625" y="230" width="190" height="176" rx="24" /><rect x="368" y="478" width="705" height="130" rx="8" /><rect x="440" y="632" width="560" height="62" rx="8" /><rect x="476" y="718" width="228" height="52" rx="26" /><rect x="716" y="718" width="248" height="52" rx="26" /></g>
  </svg>
);

/** The Axis home page, taken apart: four layers land on each other, lie flat, and become the site. */
export default function Layers() {
  const root = useRef<HTMLElement>(null), stack = useRef<HTMLDivElement>(null), phone = useRef<HTMLDivElement>(null), after = useRef<HTMLDivElement>(null), before = useRef<HTMLDivElement>(null), bed = useRef<HTMLDivElement>(null);
  const plates = useRef<(HTMLElement | null)[]>([]), notes = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const still = calm();
    return addScene(root.current!, (p) => {
      const flat = still ? 1 : between(p, 0.52, 0.72), end = still ? 1 : between(p, 0.66, 0.79);
      const small = stack.current!.clientWidth, gap = small * 0.17 * (1 - flat);
      stack.current!.style.transform = `translateY(${lerp(25, 0, flat)}%) rotateX(${lerp(56, 0, flat)}deg) rotateZ(${lerp(-38, 0, flat)}deg) scale(${lerp(0.68, 1, flat)})`;
      plates.current.forEach((el, i) => {
        if (!el) return;
        const inn = still ? 1 : smooth(clamp((p - 0.015 - i * 0.115) / 0.12));
        el.style.transform = `translateZ(${i * gap + (1 - inn) * small * 0.75 + i * 0.5}px)`; el.style.opacity = String(inn * (i === 0 ? 1 - flat : 1));
        el.style.setProperty('--edge', String(1 - flat));
        const note = notes.current[i]; if (note) note.style.opacity = String(0.22 + 0.78 * inn);
      });
      before.current!.style.opacity = String(1 - between(p, 0.56, 0.65)); before.current!.style.visibility = still || p > 0.66 ? 'hidden' : 'visible';
      after.current!.style.opacity = String(end); after.current!.style.transform = `translateY(${(1 - end) * 50}px)`; after.current!.style.visibility = end > 0.01 ? 'visible' : 'hidden';
      phone.current!.style.transform = `translateY(${(1 - end) * 130}%)`; phone.current!.style.opacity = String(end);
      bed.current!.style.opacity = String(still ? 1 : between(p, 0.54, 0.74));
    });
  }, []);

  return (
    <section className="scene layers sheet-over" ref={root} data-under aria-labelledby="layers-title">
      <div className="stage">
        <div className="fill layers-bed" ref={bed} />
        <div className="layers-copy">
          <div ref={before}>
            <h2 id="layers-title">How I build a website</h2>
            <ol>{LAYERS.map((l, i) => <li key={l.title} ref={(el) => { notes.current[i] = el; }}><h3>{l.title}</h3><p>{l.text}</p></li>)}</ol>
          </div>
          <div className="layers-after" ref={after}>
            <h2>Axis Transfer</h2>
            <p>An airport transfer company in Germany and Egypt. I drew the logo, then built the website, the booking flow and the console the team runs it from.</p>
            <p>Next.js, Prisma and PostgreSQL.</p>
            <a className="btn btn-light" href="https://axis-transfer.com" target="_blank" rel="noopener noreferrer">Visit axis-transfer.com</a>
          </div>
        </div>
        <div className="layers-view">
          <div className="stack" ref={stack}>
            <div className="plate" ref={(el) => { plates.current[0] = el; }}><Wireframe /></div>
            {['photo', 'parts', 'words'].map((n, i) => (
              <div className={`plate plate-${n}`} key={n} ref={(el) => { plates.current[i + 1] = el; }}><Image src={`/work/layer-${n}.webp`} alt={n === 'photo' ? 'The Axis Transfer home page' : ''} width={1440} height={900} sizes="(max-width: 820px) 94vw, 60vw" /></div>
            ))}
          </div>
          <div className="phone" ref={phone}><Image src="/work/axis-m-home-ar.webp" alt="The same page in Arabic on a phone, laid out right to left" width={585} height={1266} sizes="(max-width: 820px) 30vw, 15vw" /></div>
        </div>
      </div>
    </section>
  );
}
