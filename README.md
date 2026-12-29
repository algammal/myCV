# Ahmed Al-Gammal, portfolio

A career you drive through. The page is a road: scrolling drives the car, moving left and right steers it,
and the coins on the way are skills. Day turns to night as the client work gives way to his own products.

    npm install
    npm run dev

| Where | What |
|---|---|
| `src/data/cv-data.ts` | Every fact on the site: contact, jobs, client projects, own work |
| `src/app/page.tsx` | The journey, stop by stop, and which skills lie on which stretch |
| `src/lib/world.ts` | The canvas road: city, sea, night, car, coins, steering |
| `src/lib/scenes.ts` | The sticky scroll scenes and the diamond wipe |
| `src/components/journey/` | Axis, Wreckhunters and Explode Arena scenes, signs, dashboard |
| `src/app/cv/page.tsx` | The plain résumé, made to print on A4 |

To move the road, change the time of day or what stands beside it, edit the `data-road`, `data-time`,
`data-sea` and `data-biome` attributes in `page.tsx`. They are explained at the top of `world.ts`.
