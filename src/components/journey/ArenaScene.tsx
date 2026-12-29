'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { addScene, clamp, smooth } from '@/lib/scenes';

const BOOM = 0.5;

/** A wall of crates with the game's name on it. The ninja leaves a bomb; what is behind it shows. */
export default function ArenaScene() {
  const root = useRef<HTMLElement>(null), board = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = board.current!, ctx = canvas.getContext('2d')!, ninja = document.createElement('img');
    return addScene(root.current!, (p, now) => {
      if (!ninja.src) ninja.src = '/journey/ninja-walk.webp';
      const W = canvas.clientWidth, H = canvas.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const cols = W < 820 ? 7 : 15, size = W / cols, rows = Math.ceil(H / size) + 1, mid = Math.floor(rows / 2), by = mid + 1;
      const bx = Math.floor(cols / 2), gone = clamp((p - BOOM) / 0.22), far = gone * (cols + rows) * 0.62;
      const words = cols === 7 ? [['EXPLODE', 0, mid - 1], ['ARENA', 1, mid]] as const : [['EXPLODE', 1, mid], ['ARENA', 9, mid]] as const;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const d = Math.hypot(x - bx, y - by), left = 1 - smooth((far - d) / 1.6);
        if (left <= 0) continue;
        const lane = y === by, s = size * left, ox = x * size + (size - s) / 2, oy = y * size + (size - s) / 2;
        ctx.globalAlpha = left;
        ctx.fillStyle = lane ? '#2c1d10' : (x + y) % 2 ? '#8a6231' : '#7c5629'; ctx.fillRect(ox, oy, s + 0.6, s + 0.6);
        if (lane) { ctx.strokeStyle = 'rgba(255,190,110,.09)'; ctx.lineWidth = 2; ctx.strokeRect(ox + 1, oy + 1, s - 2, s - 2); continue; }
        ctx.fillStyle = 'rgba(255,214,150,.2)'; ctx.fillRect(ox, oy, s, 4); ctx.fillStyle = 'rgba(30,12,0,.4)'; ctx.fillRect(ox, oy + s - 5, s, 5); ctx.fillRect(ox + s - 3, oy, 3, s);
        const word = words.find(([w, from, row]) => row === y && x >= from && x < from + w.length);
        if (word) { ctx.fillStyle = '#ffe9c4'; ctx.font = `900 ${s * 0.72}px "Overpass Variable", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(word[0][x - word[1]], ox + s / 2, oy + s * 0.54); }
        else { ctx.strokeStyle = 'rgba(30,12,0,.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox + s / 2, oy + 6); ctx.lineTo(ox + s / 2, oy + s - 8); ctx.moveTo(ox + 6, oy + s / 2); ctx.lineTo(ox + s - 6, oy + s / 2); ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
      const cx = (bx + 0.5) * size, cy = (by + 0.5) * size, dropped = p > 0.24 && p < BOOM;
      if (dropped) {
        const hot = (p - 0.24) / (BOOM - 0.24), beat = 1 + Math.sin(now / (160 - hot * 110)) * 0.07, r = size * 0.3 * beat;
        ctx.fillStyle = `rgba(255,${190 - hot * 150},40,${0.2 + hot * 0.4})`; ctx.beginPath(); ctx.arc(cx, cy, r * 1.5, 0, 7); ctx.fill();
        ctx.fillStyle = '#16121f'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(cx - r * 0.35, cy - r * 0.35, r * 0.16, 0, 7); ctx.fill();
        ctx.fillStyle = '#ff5a1f'; ctx.beginPath(); ctx.arc(cx + r * 0.7, cy - r * 0.95, r * 0.2 * beat, 0, 7); ctx.fill();
      }
      if (gone > 0 && gone < 1) {
        const a = 1 - gone, wide = size * 0.9 * (1 - gone * 0.5);
        ctx.globalAlpha = a;
        for (const [k, c] of [[1, '#ff5a1f'], [0.62, '#ffb31a'], [0.3, '#fff4d6']] as const) { ctx.fillStyle = c; ctx.fillRect(0, cy - (wide * k) / 2, W, wide * k); ctx.fillRect(cx - (wide * k) / 2, 0, wide * k, H); }
        ctx.globalAlpha = 1;
      }
      // Past the bomb and away, before it goes.
      const walk = p < 0.24 ? p / 0.24 : 1 + (p - 0.24) / (BOOM - 0.26), x = -size + walk * (cx + size) , f = Math.floor(p * 260) % 25;
      if (ninja.naturalWidth && x < W + size) { const s = size * 1.75; ctx.drawImage(ninja, (f % 5) * 192, Math.floor(f / 5) * 192, 192, 192, x - s / 2, cy - s * 0.62, s, s); }
    });
  }, []);

  return (
    <section className="scene arena" id="explode-arena" ref={root} data-road="0.5" data-time="3" aria-labelledby="arena-title">
      <div className="stage arena-stage" data-cover style={{ clipPath: 'none' }}>
        <div className="arena-inside">
          <Image className="phone" src="/journey/explode-arena.webp" alt="Explode Arena on a phone: two fighters in a maze of crates, with a joystick and a bomb button" width={585} height={1266} sizes="(max-width: 820px) 46vw, 24vw" />
          <div>
            <h2 id="arena-title">Explode Arena</h2>
            <p className="lead">A bomb arena for Android and the web, made with React Native and Expo.</p>
            <p>The controls read raw touches, so one thumb can steer while the other drops bombs. The rules and the rival hold no drawing code, and the tests run them on their own.</p>
            <a className="btn btn-coin" href="https://github.com/algammal/explode-arina" target="_blank" rel="noopener noreferrer">See the code</a>
          </div>
        </div>
        <canvas className="fill" ref={board} aria-hidden="true" />
      </div>
    </section>
  );
}
