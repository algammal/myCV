'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import Logo from '@/components/Logo';
import type { LogoStage } from '@/lib/logo-stage';
import { addScene, between, calm, clamp } from '@/lib/scenes';

/** Shares of this section's scroll: the logo first, then the portrait holds, then the walk into the suit. */
const ENTER = 0.5, HOLD = 0.6;

export default function Hero() {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), flat = useRef<HTMLDivElement>(null), line = useRef<HTMLParagraphElement>(null);
  const portal = useRef<HTMLDivElement>(null), set = useRef<HTMLDivElement>(null), man = useRef<HTMLDivElement>(null), back = useRef<HTMLSpanElement>(null), front = useRef<HTMLSpanElement>(null), foot = useRef<HTMLDivElement>(null), ink = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const still = calm();
    let stage: LogoStage | null = null, gone = false, enter = 0;

    const draw = (p: number) => {
      enter = clamp(p / ENTER);
      const inside = enter >= 1 || (still && enter > 0.5);
      document.documentElement.dataset.intro = enter < 0.9 ? 'on' : 'off';
      stage?.set(enter); stage?.run(!inside);
      canvas.current!.style.visibility = inside ? 'hidden' : 'visible';
      line.current!.style.opacity = String(1 - between(enter, 0.04, 0.2));
      flat.current!.style.transform = `scale(${1 + Math.pow(enter, 4) * 14})`; flat.current!.style.visibility = stage || inside ? 'hidden' : 'visible';

      // The portrait's screen, seen through the gap in the logo until it is the whole view.
      const box = portal.current!, w = box.clientWidth, h = box.clientHeight;
      const r = still ? (enter > 0.5 ? Infinity : 0) : stage ? stage.portal(enter) : between(enter, 0.5, 1) * (w + h);
      box.style.visibility = r > 0 ? 'visible' : 'hidden';
      box.style.clipPath = r > (w + h) / 2 ? 'none' : `polygon(${w / 2}px ${h / 2 - r}px, ${w / 2 + r}px ${h / 2}px, ${w / 2}px ${h / 2 + r}px, ${w / 2 - r}px ${h / 2}px)`;
      if (!still) set.current!.style.transform = `scale(${1.32 - 0.32 * between(enter, 0.45, 1)})`;

      const q = clamp((p - HOLD) / (1 - HOLD)), part = between(q, 0, 0.5), walk = between(q, 0.08, 0.98);
      if (!still) {
        man.current!.style.transform = `translateX(-50%) scale(${Math.pow(8, walk)})`;
        back.current!.style.transform = `translate3d(0, ${part * 34}%, 0) scale(${1 + part * 0.08})`;
        front.current!.style.transform = `translate3d(0, ${-part * 70}%, 0)`;
      }
      front.current!.style.opacity = String(1 - between(q, 0.2, 0.42));
      foot.current!.style.opacity = String(between(enter, 0.86, 1) * (1 - between(q, 0.04, 0.2)));
      foot.current!.style.visibility = q > 0.22 || enter < 0.86 ? 'hidden' : 'visible';
      ink.current!.style.opacity = String(between(q, 0.56, 0.86));
    };
    const leave = addScene(root.current!, draw);

    // The 3D logo replaces the drawn one when it is ready. Without WebGL the drawn one stays.
    import('@/lib/logo-stage').then(({ startLogoStage }) => {
      if (gone) return;
      try { stage = startLogoStage(canvas.current!, still); } catch { return; }
      canvas.current!.dataset.ready = 'yes'; flat.current!.style.visibility = 'hidden';
      stage.set(enter); stage.run(enter < 1);
    }).catch(() => {});

    const aim = (e: PointerEvent) => { if (e.pointerType === 'mouse') stage?.aim((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1); };
    const size = () => stage?.size();
    window.addEventListener('pointermove', aim, { passive: true }); window.addEventListener('resize', size);
    return () => {
      gone = true; leave(); stage?.stop(); delete document.documentElement.dataset.intro;
      window.removeEventListener('pointermove', aim); window.removeEventListener('resize', size);
    };
  }, []);

  return (
    <section className="scene hero" id="top" ref={root} data-under>
      <span className="landing landing-me" id="me" />
      <div className="stage">
        <div className="flat-logo" ref={flat}><Logo size={320} /></div>
        <p className="opening" ref={line}>Ahmed Al-Gammal, lead front-end developer</p>
        <div className="fill portal" ref={portal}>
          <div className="fill portrait" ref={set}>
            <h1>
              <span className="name name-back" ref={back}>Ahmed</span>{' '}
              <span className="name name-front" ref={front}>Al-Gammal</span>
            </h1>
            <div className="man" ref={man}><Image src="/ahmed-portrait-2.webp" alt="Ahmed Al-Gammal in a black suit and tie" width={1469} height={2198} priority sizes="(max-width: 820px) 100vh, 90vh" /></div>
            <div className="hero-foot" ref={foot}>
              <p>Lead front-end developer in Cairo, building web applications for banks, governments and global brands.</p>
              <p className="hero-links"><a className="btn" href="#work">See the work</a><Link className="btn btn-quiet" href="/cv">Résumé</Link></p>
            </div>
          </div>
          <div className="hero-ink" ref={ink} />
        </div>
        <canvas className="fill logo-stage" ref={canvas} aria-hidden="true" />
      </div>
    </section>
  );
}
