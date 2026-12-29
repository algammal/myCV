# Ahmed Al-Gammal, portfolio

A portrait-led portfolio. Each section is a scroll scene, and the next one slides over it.

    npm install
    npm run dev

| Where | What |
|---|---|
| `src/data/cv-data.ts` | The facts used on the site: contact, jobs, client projects, skills |
| `src/components/scenes/` | One file per section, in the order `src/app/page.tsx` lists them |
| `src/lib/logo-stage.ts` | The 3D logo opening and the objects floating round it |
| `src/lib/scenes.ts` | The loop that tells each scene how far it has been scrolled |
| `src/styles/home.css` | The look, and how tall (how slow) each scene is |
| `src/app/cv/page.tsx` | The résumé, made to print on A4 |

The career panels in `Career.tsx` have their own short wording; change dates there too.
