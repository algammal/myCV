import type { ReactNode } from 'react';

type Props = { id?: string; year?: string; ar: string; title: string; tone?: 'green' | 'blue' | 'brown'; wide?: boolean; children: ReactNode };

/** A motorway sign, the way they stand over the roads out of Cairo: Arabic, English, exit plate. */
export default function Sign({ id, year, ar, title, tone = 'green', wide, children }: Props) {
  return (
    <article className={`sign sign-${tone}${wide ? ' sign-wide' : ''}`} id={id}>
      {year && <p className="plate">{year}</p>}
      <div className="face">
        <header className="sign-head">
          <h2>{title}</h2>
          <p className="ar" lang="ar" dir="rtl">{ar}</p>
        </header>
        {children}
      </div>
    </article>
  );
}
