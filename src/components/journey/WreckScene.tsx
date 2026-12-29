'use client';

import { useEffect, useRef } from 'react';
import { addScene, between, calm, clamp, diamond } from '@/lib/scenes';

const FACTS = [
  { title: 'Nine cars, eight weapons, six circuits', text: 'And a career to earn them in. It opens in a browser tab, on a desk or a phone.' },
  { title: 'Races for two to six', text: 'One player opens a room and shares the code. Browsers connect directly, and bots fill the empty seats.' },
  { title: 'The engine stands alone', text: 'Physics, rivals and damage know nothing about React, so each can be tested and tuned by itself.' },
];
const SHEET = { cols: 6, turns: 24, w: 560, h: 350 };

export default function WreckScene() {
  const root = useRef<HTMLElement>(null), car = useRef<HTMLCanvasElement>(null), room = useRef<HTMLDivElement>(null), title = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLDivElement>(null), video = useRef<HTMLVideoElement>(null), facts = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const still = calm(), ctx = car.current!.getContext('2d')!, sheet = new Image();
    let shown = -1, wanted = 0, playing = false;
    const paint = () => {
      if (!sheet.naturalWidth || shown === wanted) return;
      shown = wanted;
      ctx.clearRect(0, 0, SHEET.w, SHEET.h);
      ctx.drawImage(sheet, (wanted % SHEET.cols) * SHEET.w, Math.floor(wanted / SHEET.cols) * SHEET.h, SHEET.w, SHEET.h, 0, 0, SHEET.w, SHEET.h);
    };
    sheet.onload = paint;
    const leave = addScene(root.current!, (p) => {
      if (!sheet.src) sheet.src = '/journey/car-turn.webp';
      const turn = clamp((p - 0.02) / 0.62);
      wanted = Math.floor(turn * 35) % SHEET.turns; paint();
      const intro = between(p, 0.1, 0.2);
      title.current!.style.transform = `translateY(${-intro * 40}%)`; title.current!.style.opacity = String(1 - intro);
      room.current!.style.transform = `scale(${1.02 + p * 0.22}) translateY(${-p * 3}%)`;
      facts.current.forEach((el, i) => {
        if (!el) return;
        const from = 0.17 + i * 0.155, inn = between(p, from, from + 0.045), out = between(p, from + 0.125, from + 0.16);
        el.style.opacity = String(inn * (1 - out)); el.style.transform = `translateY(${(1 - inn) * 34 - out * 34}px)`;
      });
      const open = still ? (p > 0.68 ? 1 : 0) : between(p, 0.66, 0.84);
      film.current!.style.visibility = open > 0 ? 'visible' : 'hidden'; diamond(film.current!, open, 52);
      const play = open > 0 && p < 1;
      if (play !== playing) { playing = play; if (play && !still) video.current!.play().catch(() => {}); else video.current!.pause(); }
    });
    return () => { leave(); sheet.onload = null; };
  }, []);

  return (
    <section className="scene wreck" id="wreckhunters" ref={root} data-road="0.5" data-time="3" aria-labelledby="wreck-title">
      <div className="stage" data-cover style={{ clipPath: 'none' }}>
        <div className="garage" ref={room} />
        <canvas className="garage-car" ref={car} width={SHEET.w} height={SHEET.h} role="img" aria-label="The yellow buggy from Wreckhunters, turning as you scroll" />
        <div className="wreck-title" ref={title}>
          <h2 id="wreck-title">Wreckhunters</h2>
          <p className="lead">A combat racer for the browser. You have been driving one of its cars since the start.</p>
        </div>
        <ol className="facts">{FACTS.map((f, i) => <li key={f.title} ref={(el) => { facts.current[i] = el; }}><h3>{f.title}</h3><p>{f.text}</p></li>)}</ol>
        <div className="fill film" ref={film}>
          <video ref={video} src="/journey/wh-race.mp4" poster="/journey/wh-race.webp" muted loop playsInline preload="none" aria-label="A race in Wreckhunters: six armed buggies fight through a scrapyard circuit" />
          <p className="film-note">Real gameplay, running in the browser.</p>
        </div>
      </div>
    </section>
  );
}
