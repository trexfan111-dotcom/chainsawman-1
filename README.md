# Bloodpact Life

An original BitLife-style text life simulator. In its world, devils are born from human fears, and people trade pieces of themselves for power. Every event pops up as an illustrated card with its own text and stat changes.

- **Text:** every event, outcome and death has 1–3 original variants (`src/content/narrative.ts`). The same life and year always pick the same variant.
- **Images:** every illustration is SVG drawn in code (`src/content/art.ts`), so there are no image files and nothing to license. Devils share a horned silhouette, with a symbol and colour for the fear they represent. Wins add a slash and losses add claw marks.

## Run
```bash
npm install
npm run dev        # local dev server
npm test           # 108 tests: game rules, plus text and art coverage for every key
npm run simulate   # balance harness: plays thousands of lives with 4 bot strategies
npm run build      # typecheck + production build into dist/
```
A ready-built copy is already in `dist/`. Any static server can host it (`npx serve dist`).

## Controls
| Keyboard | Touch | |
|---|---|---|
| Space / Enter | AGE +1 button | Advance a year / dismiss an event card |
| 1–9 | tap a row | Choose an action, contract, hunt or job |
| Q / E, ← / → | tap tabs | Switch Actions / Devils / Career / Life |
| M | 🔊 | Mute |
| Esc | ☰ | Menu |
| N / C | buttons | New life / continue |

## Layout
```
src/core/        pure rules, no DOM. dispatch(state, command) -> state
  balance.ts     every tuning number
  types.ts       data model
  engine.ts      dispatch + death/fiend revival
  aging.ts       the yearly tick
  actions.ts     yearly actions (energy-limited)
  contracts.ts   devil offers, payments (lifespan, body parts, memories, sanity, blood tithe)
  combat.ts      combat power, win odds, fights
  careers.ts     civilian / private hunter / public bureau ladders
  devils.ts      fear concepts and devil generation
  events.ts      weighted random event table (data and special effects)
  score.ts       scoring
src/content/     strings.ts (labels and devil names), narrative.ts (event text), art.ts (SVG illustrations)
src/platform/    localStorage saves and best score, synthesized Web Audio SFX
src/ui/          DOM rendering and keyboard/touch input; menus.ts is a pure view-model
tests/           node:test unit tests
scripts/         simulate.ts balance harness
```
The RNG state is stored in the game state, so a whole life replays the same way from its seed.

## Adding content
- **Event:** add a row to `EVENTS` in `events.ts`, its text to `NARRATIVE` in `narrative.ts`, and a picture to `SPECS` in `art.ts` (pick a motif and a hue). `tests/content.test.ts` fails if any of the three is missing.
- **Text variants:** add more strings to a key's `text` array. Placeholders: `{devil}`, `{part}`, `{rank}`, `{price}`, `{reason}`.
- **Devil kind:** add a row to `CONCEPTS` in `devils.ts`, a name in `strings.ts`, and a glyph and hue in `art.ts`.
- **Your own image files:** have `artFor` return `<img src="...">` for the keys you have files for. The card shows whatever markup it returns.
- **Balance:** edit `balance.ts`, then run `npm run simulate`.

## Deploy as a static site
`vite.config.ts` uses `base: './'`, so `dist/` works from any path.
- **Netlify / Cloudflare Pages / Vercel:** build command `npm run build`, output directory `dist`.
- **GitHub Pages:** push `dist/` to a `gh-pages` branch (`npx gh-pages -d dist`), or use a Pages action that uploads `dist`.
- **itch.io:** zip the *contents* of `dist/` and upload it as an HTML game.
