'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { personalInfo } from '@/data/cv-data';
import { addScene, calm } from '@/lib/scenes';

/** Waits underneath the page and is uncovered as the last sheet lifts. */
export default function Contact() {
  const root = useRef<HTMLDivElement>(null), man = useRef<HTMLDivElement>(null), text = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (calm()) return;
    return addScene(root.current!, (p) => {
      man.current!.style.transform = `translateY(${(1 - p) * 22}%)`; text.current!.style.transform = `translateY(${(1 - p) * -90}px)`;
    });
  }, []);

  return (
    <>
      <div className="lift" ref={root}><span id="contact" /></div>
      <section className="contact" aria-labelledby="contact-title">
        <div className="contact-man" ref={man}><Image src="/ahmed-portrait-2.webp" alt="" width={1469} height={2198} sizes="(max-width: 820px) 100vw, 60vh" /></div>
        <div className="contact-text" ref={text}>
          <h2 id="contact-title">Tell me what you’re building.</h2>
          <a className="mail" href={`mailto:${personalInfo.email}`}>{personalInfo.email}</a>
          <p className="contact-links">
            <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={personalInfo.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            <Link href="/cv">Résumé</Link>
          </p>
        </div>
      </section>
    </>
  );
}
