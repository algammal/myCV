import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Logo from '@/components/Logo';
import SaveButtons from '@/components/SaveButtons';
import { aboutMe, awards, designTools, devTools, education, experiences, languages, ownWork, personalInfo, projects } from '@/data/cv-data';
import '@/styles/cv.css';

export const metadata: Metadata = { title: 'Résumé' };

export default function CV() {
  const [summary] = aboutMe.split('\n\nCore strengths');
  const strengths = aboutMe.split('Core strengths\n')[1].split('\n\n')[0].split('\n');
  const contact = [
    ['Email', personalInfo.email, `mailto:${personalInfo.email}`],
    ['Phone', personalInfo.phone, `tel:${personalInfo.phone.replace(/\s/g, '')}`],
    ['LinkedIn', 'in/ahmed-algammal', personalInfo.linkedin],
    ['GitHub', 'algammal', personalInfo.github],
    ['Location', personalInfo.location], ['Nationality', personalInfo.nationality], ['Date of birth', personalInfo.dob],
  ];

  return (
    <div className="cv">
      <div className="cv-bar">
        <Link href="/"><Logo size={40} /><span>Back to the site</span></Link>
        <SaveButtons />
      </div>
      <main className="sheet">
        <header className="cv-head">
          <Image src="/ahmed-headshot-2.jpg" alt="Portrait of Ahmed Al-Gammal" width={990} height={1214} priority sizes="150px" />
          <div><h1>{personalInfo.name}</h1><p>{personalInfo.title}</p></div>
        </header>
        <div className="cv-side">
          <section>
            <h2>Contact</h2>
            <dl>{contact.map(([k, v, href]) => <div key={k}><dt>{k}</dt><dd>{href ? <a href={href}>{v}</a> : v}</dd></div>)}</dl>
          </section>
          <section><h2>Core strengths</h2><ul className="plain">{strengths.map((s) => <li key={s}>{s}</li>)}</ul></section>
          <section><h2>Development</h2><ul className="tags">{devTools.map((t) => <li key={t.name}>{t.name}</li>)}</ul></section>
          <section><h2>Design</h2><ul className="tags">{designTools.map((t) => <li key={t.name}>{t.name}</li>)}</ul></section>
          <section><h2>Education</h2>{education.map((e) => <p key={e.degree}><strong>{e.degree}</strong><br />{e.school}<br />{e.year}</p>)}</section>
          <section><h2>Certificates</h2><ul className="plain">{awards.map((a) => <li key={a.title}><strong>{a.title}</strong>{a.detail && <><br />{a.detail}</>}</li>)}</ul></section>
          <section><h2>Languages</h2><ul className="plain">{languages.map((l) => <li key={l.name}><strong>{l.name}</strong><br />{l.level}</li>)}</ul></section>
        </div>
        <div className="cv-main">
          <section><h2>Profile</h2>{summary.split('\n\n').map((p) => <p key={p}>{p}</p>)}</section>
          <section>
            <h2>Experience</h2>
            <ol className="jobs">
              {[...experiences].reverse().map((e) => (
                <li key={e.date}><p className="when">{e.date}</p><div><h3>{e.title}{e.company && `, ${e.company === 'tpay' ? 'TPAY' : e.company}`}</h3><p>{e.description}</p></div></li>
              ))}
            </ol>
          </section>
          <section>
            <h2>Own products and games</h2>
            <ul className="own">{ownWork.map((w) => <li key={w.name}><h3>{w.url ? <a href={w.url}>{w.name}</a> : w.name}</h3><p>{w.detail}</p><p className="tech">{w.tech}</p></li>)}</ul>
          </section>
          <section className="client-work">
            <h2>Client projects</h2>
            <div className="clients">{projects.map((g) => <div key={g.sector}><h3>{g.sector}</h3><ul>{g.items.map((p) => <li key={p.name}><span>{p.name}</span><span className="tech">{p.tech}{p.design && ' + design'}</span></li>)}</ul></div>)}</div>
          </section>
        </div>
      </main>
    </div>
  );
}
