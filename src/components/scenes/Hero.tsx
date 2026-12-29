'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { addScene, between, calm, lerp } from '@/lib/scenes';

/** The portrait stands between the two halves of the name. Scrolling walks into the suit until it is the page. */
export default function Hero() {
  const root = useRef<HTMLElement>(null), man = useRef<HTMLDivElement>(null), back = useRef<HTMLSpanElement>(null), front = useRef<HTMLSpanElement>(null), foot = useRef<HTMLDivElement>(null), ink = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const still = calm();
    return addScene(root.current!, (p) => {
      const part = between(p, 0, 0.45), walk = between(p, 0.14, 0.98), dark = between(p, 0.68, 0.94);
      if (!still) {
        man.current!.style.transform = `translateX(-50%) scale(${Math.pow(11, walk)})`;
        back.current!.style.transform = `translate3d(0, ${part * 34}%, 0) scale(${1 + part * 0.08})`;
        front.current!.style.transform = `translate3d(0, ${-part * 70}%, 0)`;
      }
      const gone = 1 - between(p, 0.2, 0.42);
      front.current!.style.opacity = String(gone); foot.current!.style.opacity = String(1 - between(p, 0.04, 0.18));
      foot.current!.style.visibility = p > 0.2 ? 'hidden' : 'visible';
      ink.current!.style.opacity = String(lerp(0, 1, dark));
    });
  }, []);

  return (
    <section className="scene hero" id="top" ref={root} data-under>
      <div className="stage">
        <h1>
          <span className="name name-back" ref={back}>Ahmed</span>{' '}
          <span className="name name-front" ref={front}>Al-Gammal</span>
        </h1>
        <div className="man" ref={man}><Image src="/ahmed.webp" alt="Ahmed Al-Gammal in a black suit and tie" width={776} height={1160} priority sizes="(max-width: 820px) 110vw, 60vh" /></div>
        <div className="hero-foot" ref={foot}>
          <p>Lead front-end developer in Cairo, building web applications for banks, governments and global brands.</p>
          <p className="hero-links"><a className="btn" href="#work">See the work</a><Link className="btn btn-quiet" href="/cv">Résumé</Link></p>
        </div>
        <div className="hero-ink" ref={ink} />
      </div>
    </section>
  );
}
