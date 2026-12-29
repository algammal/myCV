import Image from 'next/image';
import Link from 'next/link';
import ArenaScene from '@/components/journey/ArenaScene';
import AxisScene from '@/components/journey/AxisScene';
import Journey, { DriveButton, Results } from '@/components/journey/Journey';
import Sign from '@/components/journey/Sign';
import WreckScene from '@/components/journey/WreckScene';
import { personalInfo, projects } from '@/data/cv-data';
import '@/styles/journey.css';

/** The skills lying on each stretch of road, in the order they came along. */
const PICKUPS = {
  design: ['Illustrator', 'Photoshop', 'Figma'],
  web: ['HTML', 'CSS', 'JavaScript'],
  apps: ['React', 'Redux', 'Angular'],
  back: ['Node.js', 'Sass', 'Git'],
  lead: ['Vue', 'Next.js'],
};
const SKILLS = Object.values(PICKUPS).flat();

const EXITS = [
  ['#design', 'Design', '2007'], ['#ibm', 'IBM', '2013'], ['#frontend', 'Front end', '2016'], ['#tpay', 'TPAY', '2024'],
  ['#axis', 'Axis Transfer', 'Product'], ['#wreckhunters', 'Wreckhunters', 'Game'],
];

const Open = ({ coins, road, m = '0.5', time, sea, biome, tall }: { coins?: string[]; road: string; m?: string; time?: string; sea?: string; biome?: string; tall?: boolean }) => (
  <div className={`open${tall ? ' open-tall' : ''}`} aria-hidden="true" data-coins={coins?.join(',')} data-road={road} data-road-m={m} data-time={time} data-sea={sea} data-biome={biome} />
);

export default function Home() {
  return (
    <Journey total={SKILLS.length}>
      <main id="top">
        <section className="hero" data-road="0.5" data-time="0" data-sea="1.4" data-biome="city">
          <div className="sign sign-green gantry">
            <div className="face">
              <div className="gantry-name">
                <h1>Ahmed <span>Al-Gammal</span></h1>
                <p className="ar" lang="ar" dir="rtl">أحمد الجمّال</p>
              </div>
              <p className="gantry-role">Lead front-end developer in Cairo. This is the road so far: scroll to drive it, move left and right to steer.</p>
              <ul className="exits">
                {EXITS.map(([href, name, when]) => <li key={href}><a href={href}><span>{name}</span><span>{when}</span></a></li>)}
              </ul>
              <div className="actions"><DriveButton /><Link className="btn btn-line" href="/cv">Read the résumé</Link></div>
            </div>
          </div>
        </section>

        <Open road="0.5" m="0.5" biome="city" />

        <section className="stop left" data-road="0.72" data-road-m="0.6" data-biome="city">
          <Sign id="design" year="2007" ar="التصميم أولاً" title="It started with a poster" tone="brown">
            <p>Logos, flyers, posters and photographs, freelance, while studying electronics and communication engineering at MSA University.</p>
            <p>It taught me what makes someone stop and look.</p>
          </Sign>
        </section>
        <Open coins={PICKUPS.design} road="0.62" m="0.34" biome="city" time="0.4" />

        <section className="stop right" data-road="0.27" data-road-m="0.6" data-biome="office">
          <Sign id="ibm" year="2013" ar="الدعم الفني" title="IBM, on the other end of the phone" tone="blue">
            <p>Helpdesk on the mobile project, then IT specialist and service analyst from 2015.</p>
            <p>Years of hearing exactly where software lets people down. It is still how I judge an interface.</p>
          </Sign>
        </section>
        <Open coins={PICKUPS.web} road="0.42" m="0.36" biome="office" time="1" />

        <section className="stop left" data-road="0.74" data-road-m="0.62" data-biome="office">
          <Sign id="frontend" year="2016" ar="واجهات المستخدم" title="The two halves meet">
            <p>Design on one side, systems on the other. Front-end development was the road between them.</p>
            <p>Along the way: two Udacity Nanodegrees, front end and React, and an IBM Design Practitioner badge.</p>
          </Sign>
        </section>
        <Open coins={PICKUPS.apps} road="0.5" m="0.38" biome="office" time="1" />

        <section className="stop centre" data-road="0.5" data-road-m="0.5" data-biome="office">
          <Sign id="clients" ar="مشروعات كبرى" title="Fifteen builds, from ministries to Nike" wide>
            <div className="board">
              {projects.map((g) => (
                <section key={g.sector}>
                  <h3>{g.sector}</h3>
                  <ul>{g.items.map((p) => <li key={p.name}><span>{p.name}</span><span className="shield">{p.tech}</span></li>)}</ul>
                </section>
              ))}
            </div>
          </Sign>
        </section>
        <Open coins={PICKUPS.back} road="0.34" m="0.64" biome="desert" time="1.1" sea="1.3" />

        <section className="stop right" data-road="0.26" data-road-m="0.38" data-biome="desert">
          <Sign id="tpay" year="2024" ar="قيادة الواجهات" title="Leading the front end at TPAY">
            <p>Engineering lead for front end. Portal flows in Vue, and a hand for any other team that needs one, whatever framework they are in.</p>
            <p>Architecture, reusable components and performance: the parts nobody notices until they are missing.</p>
          </Sign>
        </section>
        <Open coins={PICKUPS.lead} road="0.36" m="0.42" biome="coast" time="1.7" sea="0.74" tall />
        <Open road="0.5" m="0.5" biome="coast" time="2" sea="0.8" />

        <AxisScene />

        <Open road="0.42" m="0.46" biome="desert" time="2.5" sea="1.4" />
        <section className="stop right" data-road="0.24" data-road-m="0.5" data-biome="yard" data-time="2.9">
          <div className="night-stop" id="basketwise">
            <Image className="phone" src="/journey/basketwise.webp" alt="BasketWise home screen with a monthly grocery budget and a scan receipt button" width={585} height={1266} sizes="(max-width: 820px) 46vw, 22vw" />
            <Sign ar="بعد الغروب" title="After dark, my own projects" tone="blue">
              <p><strong>BasketWise</strong> reads your supermarket receipts and remembers what everything cost, so you can see a price creeping up.</p>
              <p>React Native, Expo and SQLite.</p>
              <a className="btn btn-line" href="https://github.com/algammal/basketwise" target="_blank" rel="noopener noreferrer">See the code</a>
            </Sign>
          </div>
        </section>
        <Open road="0.5" m="0.5" biome="yard" time="3" tall />

        <WreckScene />
        <Open road="0.5" m="0.5" biome="yard" time="3" />
        <ArenaScene />

        <Open road="0.56" m="0.4" biome="desert" time="3.3" tall />
        <section className="stop centre finish" data-road="0.5" data-road-m="0.5" data-biome="city" data-time="4">
          <Sign id="contact" ar="خط النهاية" title="Where to next?" wide>
            <div className="finish-grid">
              <div>
                <p className="lead">I’m open to teams building products people rely on. Tell me what you’re working on.</p>
                <div className="actions">
                  <a className="btn btn-coin" href={`mailto:${personalInfo.email}`}>Email me</a>
                  <a className="btn btn-line" href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
                  <a className="btn btn-line" href={personalInfo.github} target="_blank" rel="noopener noreferrer">GitHub</a>
                  <Link className="btn btn-line" href="/cv">Résumé</Link>
                </div>
              </div>
              <Results skills={SKILLS} />
            </div>
          </Sign>
        </section>
        <div className="line" data-finish data-road="0.5" data-road-m="0.5" data-time="4" data-biome="city" aria-hidden="true" />
      </main>
    </Journey>
  );
}
