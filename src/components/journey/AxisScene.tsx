'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { addScene, between, calm, clamp, diamond, smooth } from '@/lib/scenes';

const STEPS = [
  { title: 'Nine languages, Arabic included', text: 'One codebase serves them all, and the whole layout turns around for right to left.', wide: 'axis-home', phone: 'axis-m-home-ar', alt: 'Axis home page in English on a laptop and in Arabic on a phone' },
  { title: 'The fare before the flight', text: 'Every route is published per vehicle and can be searched by hotel, area or airport.', wide: 'axis-prices', phone: 'axis-m-prices', alt: 'Axis fares page with a table of routes and prices' },
  { title: 'Booked in about a minute', text: 'A short request form out front. Behind it, a console for bookings, fares, fleet, pages and translations.', wide: 'axis-booking', phone: 'axis-m-booking', alt: 'Axis transfer request form' },
];

export default function AxisScene() {
  const root = useRef<HTMLElement>(null), edge = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]), notes = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const still = calm();
    return addScene(root.current!, (p) => {
      const open = still ? 1 : between(p, 0, 0.17);
      diamond(edge.current!, Math.min(1, open * 1.12), 42); diamond(stage.current!, open, 42);
      const q = clamp((p - 0.2) / 0.74) * STEPS.length, i = Math.min(STEPS.length - 1, Math.floor(q));
      const at = Math.min(STEPS.length - 1, i + smooth((q - i - 0.62) / 0.38));
      cards.current.forEach((el, n) => {
        if (!el) return;
        const d = at - n, wait = Math.max(0, -d), past = Math.max(0, d);
        el.style.transform = `translate3d(0, ${wait * 140 - past * 7}%, 0) scale(${1 - past * 0.07})`;
        el.style.opacity = String(clamp(1 - past * 0.75));
        el.style.setProperty('--d', String(clamp(d, -1, 1)));
        el.style.visibility = wait > 1.05 || past > 1.3 ? 'hidden' : 'visible';
      });
      notes.current.forEach((el, n) => { if (el) { const near = clamp(1 - Math.abs(at - n) * 2.4); el.style.opacity = String(near); el.style.transform = `translateY(${(n - at) * 46}px)`; } });
    });
  }, []);

  return (
    <section className="scene axis" ref={root} data-road="0.5" aria-labelledby="axis-title">
      <span className="landing" id="axis" />
      <div className="stage">
        <div className="fill axis-edge" ref={edge} />
        <div className="fill axis-stage" ref={stage} data-cover>
          <div className="axis-copy">
            <h2 id="axis-title">Axis Transfer</h2>
            <p className="lead">An airport transfer company driving in Germany and Egypt. I drew the logo, then built the site and the console behind it.</p>
            <ol className="notes">
              {STEPS.map((s, i) => <li key={s.title} ref={(el) => { notes.current[i] = el; }}><h3>{s.title}</h3><p>{s.text}</p></li>)}
            </ol>
            <p className="made">Built with Next.js, Prisma and PostgreSQL. <a href="https://axis-transfer.com" target="_blank" rel="noopener noreferrer">Visit axis-transfer.com</a></p>
          </div>
          <div className="axis-screens">
            {STEPS.map((s, i) => (
              <figure key={s.wide} ref={(el) => { cards.current[i] = el; }}>
                <Image className="wide" src={`/journey/${s.wide}.webp`} alt={s.alt} width={1280} height={800} sizes="(max-width: 820px) 92vw, 58vw" />
                <Image className="phone" src={`/journey/${s.phone}.webp`} alt="" width={585} height={1266} sizes="(max-width: 820px) 30vw, 16vw" />
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
