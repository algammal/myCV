'use client';

import { useEffect, useRef } from 'react';
import { addScene, between, calm, clamp, diamond } from '@/lib/scenes';

const SHEET = { cols: 6, turns: 24, w: 560, h: 350 };

export default function Wreck() {
  const root = useRef<HTMLElement>(null), car = useRef<HTMLCanvasElement>(null), room = useRef<HTMLDivElement>(null), copy = useRef<HTMLDivElement>(null), film = useRef<HTMLDivElement>(null), video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const still = calm(), ctx = car.current!.getContext('2d')!, sheet = new Image();
    let shown = -1, frame = 0, playing = false;
    const paint = () => {
      if (!sheet.naturalWidth || shown === frame) return;
      shown = frame; ctx.clearRect(0, 0, SHEET.w, SHEET.h);
      ctx.drawImage(sheet, (frame % SHEET.cols) * SHEET.w, Math.floor(frame / SHEET.cols) * SHEET.h, SHEET.w, SHEET.h, 0, 0, SHEET.w, SHEET.h);
    };
    sheet.onload = paint;
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting && !sheet.src) sheet.src = '/work/car-turn.webp'; }, { rootMargin: '100% 0px' });
    near.observe(root.current!);
    const leave = addScene(root.current!, (p) => {
      frame = Math.floor(clamp(p / 0.6) * 23); paint();
      room.current!.style.transform = `scale(${1.02 + p * 0.25})`;
      const gone = between(p, 0.42, 0.56); copy.current!.style.opacity = String(1 - gone); copy.current!.style.transform = `translateY(${-gone * 60}px)`;
      const open = still ? (p > 0.5 ? 1 : 0) : between(p, 0.48, 0.76);
      film.current!.style.visibility = open > 0 ? 'visible' : 'hidden'; diamond(film.current!, open, 55);
      const play = open > 0 && !still; if (play !== playing) { playing = play; if (play) video.current!.play().catch(() => {}); else video.current!.pause(); }
    });
    return () => { leave(); near.disconnect(); sheet.onload = null; };
  }, []);

  return (
    <section className="scene wreck sheet-over" ref={root} data-under aria-labelledby="wreck-title">
      <div className="stage">
        <div className="garage" ref={room} />
        <canvas ref={car} width={SHEET.w} height={SHEET.h} role="img" aria-label="A yellow buggy from Wreckhunters, turning as you scroll" />
        <div className="wreck-copy" ref={copy}><h2 id="wreck-title">Wreckhunters</h2><p>My own browser game, built with React and canvas: physics, computer rivals and online races for up to six.</p></div>
        <div className="fill film" ref={film}><video ref={video} src="/work/wh-race.mp4" poster="/work/wh-race.webp" muted loop playsInline preload="none" aria-label="Recorded gameplay: six cars race around a scrapyard circuit" /></div>
      </div>
    </section>
  );
}
