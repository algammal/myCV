'use client';

import { useEffect, useRef } from 'react';
import { addScene, calm, clamp } from '@/lib/scenes';

const FIRST = 2007, NOW = 2027;
const ROLES = [
  { from: 2007, year: '2007', when: 'January 2007', title: 'Freelance designer', text: 'Logos, flyers, posters, photography and digital art, alongside an engineering degree in electronics and communication at MSA University.' },
  { from: 2013.33, year: '2013', when: 'May 2013', title: 'Technical support, IBM', text: 'Helpdesk on the mobile project: the place where you hear exactly how software fails the people using it.' },
  { from: 2015, year: '2015', when: 'January 2015', title: 'IT specialist and service analyst, IBM', text: 'Local technical support, service analysis and DSAP approvals. IBM Design Practitioner.' },
  { from: 2016.5, year: '2016', when: 'July 2016', title: 'Front-end developer', text: 'Interfaces in React, Redux and Angular, with Node.js and REST APIs behind them, for clients across Egypt and the Gulf.' },
  { from: 2024.33, year: '2024', when: 'May 2024', title: 'Engineering lead, front end, TPAY', text: 'Portal flows in Vue, and support for every other team that needs front-end help, whatever framework they work in.' },
];
/** Screens of scroll from one role to the next: it is held still for the part over 1. */
const PACE = 1.6;
const share = (y: number) => ((y - FIRST) / (NOW - FIRST)) * 100;

/** Each role slides over the one before it, from ink to paper. */
export default function Career() {
  const root = useRef<HTMLElement>(null), cards = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    if (calm()) return;
    return addScene(root.current!, (p) => {
      const at = p * (ROLES.length - 1) * PACE;
      cards.current.forEach((el, i) => {
        if (!el) return;
        const under = clamp(at - (i + 1) * PACE + 1), arriving = clamp(i * PACE - at);
        el.style.transform = `scale(${1 - under * 0.07}) translateY(${-under * 3}%)`;
        el.style.setProperty('--slide', `${arriving * 26 - under * 14}%`);
        el.style.setProperty('--fill', String(1 - arriving));
      });
    });
  }, []);

  return (
    <section className="career" id="career" ref={root} data-under aria-label="Career">
      {ROLES.map((r, i) => (
        <article className={`role role-${i + 1}`} key={r.year} ref={(el) => { cards.current[i] = el; }}>
          <p className="role-year" aria-hidden="true">{r.year}</p>
          <div className="role-text">
            <h2>{r.title}</h2>
            <p>{r.text}</p>
          </div>
          <div className="track" role="img" aria-label={`${r.when}, on a line from 2007 to today`}>
            {ROLES.map((s, j) => {
              const end = ROLES[j + 1]?.from ?? NOW;
              return <span key={s.year} className={j === i ? 'on' : j < i ? 'past' : ''} style={{ left: `${share(s.from)}%`, width: `${share(end) - share(s.from)}%` }}><i /><b>{s.year}</b></span>;
            })}
          </div>
        </article>
      ))}
      <div className="rest" />
    </section>
  );
}
