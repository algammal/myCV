'use client';

import { useEffect, useRef } from 'react';
import { addScene, clamp } from '@/lib/scenes';

const WORDS = 'I lead front-end projects end to end: the architecture, the design system, the build, and the last few milliseconds.'.split(' ');

export default function Statement() {
  const root = useRef<HTMLElement>(null), words = useRef<(HTMLSpanElement | null)[]>([]);
  useEffect(() => addScene(root.current!, (p) => {
    const at = clamp((p - 0.04) / 0.74) * (WORDS.length + 2);
    words.current.forEach((el, i) => { if (el) el.style.opacity = String(0.16 + 0.84 * clamp((at - i) / 2)); });
  }), []);

  return (
    <section className="scene statement" id="about" ref={root}>
      <div className="stage"><p>{WORDS.map((w, i) => <span key={i} ref={(el) => { words.current[i] = el; }}>{w} </span>)}</p></div>
    </section>
  );
}
