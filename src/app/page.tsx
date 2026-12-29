import Link from 'next/link';
import Logo from '@/components/Logo';
import Career from '@/components/scenes/Career';
import Clients from '@/components/scenes/Clients';
import Contact from '@/components/scenes/Contact';
import Hero from '@/components/scenes/Hero';
import Layers from '@/components/scenes/Layers';
import Statement from '@/components/scenes/Statement';
import Wreck from '@/components/scenes/Wreck';
import { awards, designTools, devTools, education, languages } from '@/data/cv-data';
import '@/styles/home.css';

export default function Home() {
  return (
    <>
      <nav className="bar" aria-label="Main">
        <a className="bar-logo" href="#top" aria-label="Back to the top"><Logo size={52} /></a>
        <div><a href="#work">Work</a><a href="#career">Career</a><a href="#contact">Contact</a><Link href="/cv">Résumé</Link></div>
      </nav>
      <main>
        <div className="page">
          <Hero />
          <Statement />
          <Career />
          <Clients />
          <Layers />
          <Wreck />
          <section className="craft sheet-over" aria-labelledby="craft-title">
            <h2 id="craft-title">What I work with</h2>
            <ul className="tools">{devTools.map((t) => <li key={t.name}>{t.name}</li>)}</ul>
            <ul className="tools tools-design">{designTools.map((t) => <li key={t.name}>{t.name}</li>)}</ul>
            <div className="facts">
              <div><h3>Certificates</h3>{awards.map((a) => <p key={a.title}>{a.title}</p>)}</div>
              <div><h3>Education</h3>{education.map((e) => <p key={e.degree}>{e.degree}, {e.school.replace(' — ', ', ')}, {e.year}</p>)}</div>
              <div><h3>Languages</h3>{languages.map((l) => <p key={l.name}>{l.name}, {l.name === 'Arabic' ? 'native' : 'fluent'}</p>)}</div>
            </div>
          </section>
        </div>
        <Contact />
      </main>
    </>
  );
}
