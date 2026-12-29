'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import Logo from '@/components/Logo';
import { calm } from '@/lib/scenes';
import { startWorld, type Dash, type World } from '@/lib/world';

type Trip = { got: string[]; total: number; auto: boolean; drive: () => void; again: () => void };
const TripContext = createContext<Trip>({ got: [], total: 0, auto: false, drive: () => {}, again: () => {} });
export const useTrip = () => useContext(TripContext);

export default function Journey({ total, children }: { total: number; children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null), world = useRef<World | null>(null);
  const [dash, setDash] = useState<Dash>({ speed: 0, coins: 0, auto: false, start: true });
  const [got, setGot] = useState<string[]>([]);

  useEffect(() => {
    const w = startWorld(canvas.current!, setDash, setGot);
    world.current = w;
    return () => w.stop();
  }, []);

  const trip: Trip = {
    got, total, auto: dash.auto,
    drive: () => world.current?.drive(!dash.auto),
    again: () => { world.current?.reset(); window.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); },
  };

  return (
    <TripContext.Provider value={trip}>
      <canvas ref={canvas} className="world" aria-hidden="true" />
      <nav className="bar" aria-label="Main">
        <a href="#top" className="bar-logo" aria-label="Back to the start"><Logo /></a>
        <Link href="/cv">Résumé</Link>
        <a href="#contact">Contact</a>
      </nav>
      {children}
      <div className="dash" role="group" aria-label="Dashboard">
        <span className="dash-coins" aria-label={`${dash.coins} of ${total} skills collected`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/journey/coin.webp" alt="" width={24} height={24} />{dash.coins}<small>/{total}</small>
        </span>
        <span className="dash-speed" aria-hidden="true">{dash.speed}<small> km/h</small></span>
        {(!dash.start || dash.auto) && <button type="button" onClick={trip.drive}>{dash.auto ? 'Stop' : 'Drive for me'}</button>}
      </div>
    </TripContext.Provider>
  );
}

export function DriveButton() {
  const { auto, drive } = useTrip();
  return <button type="button" className="btn btn-coin" onClick={drive}>{auto ? 'Stop' : 'Drive for me'}</button>;
}

/** What was picked up on the way, read out at the finish line. */
export function Results({ skills }: { skills: string[] }) {
  const { got, total, again } = useTrip();
  return (
    <div className="results">
      <p className="results-line">
        {got.length === total ? `You picked up all ${total} skills. Clean run.` : `You picked up ${got.length} of ${total} skills. Ahmed has the full set.`}
      </p>
      <ul>{skills.map((s) => <li key={s} data-got={got.includes(s)}>{s}</li>)}</ul>
      <button type="button" className="btn btn-line" onClick={again}>Drive it again</button>
    </div>
  );
}
