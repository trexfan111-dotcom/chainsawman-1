# Bloodpact Life

An original BitLife-style life simulator. In its world, devils are born from human fears, and people trade pieces of themselves for power. Devil encounters and relationships play out as illustrated roleplay scenes. Each stage of a scene gives you choices (A, B, C, D), and your stats decide whether they succeed.

**Content note:** includes violence, murder and adult relationships. Intimate scenes are adults-only (both characters 18+) and fade to black.

## What's in it
- **Contracts are stories, not purchases.** You never pick a devil off a list. You track a rumour down (and find it mid-massacre, feeding, cornered by hunters, or being summoned by a cult), the Bureau forces a captured devil on you, a devil comes to your deathbed, or one corners you. Your personality decides how it goes: every devil has a temperament, and a matching or complementary trait makes it easier to deal with.
- **Contracts leave marks that last the whole playthrough.** Each devil has a named burden (the Control Devil's Leash, the War Devil's Armoury of the Heart, the Fox's Bite...). These echo into other scenes, unlock powers you can call on in fights at a story cost, and bring the devil back with demands. Paying with memories erases the person you love most. Paying with years means you know the age you will die. Canon devils add their own rules: the Control Devil lets you command people and sometimes decides for you, the Future Devil shows you how each choice will turn out, the Angel Devil's touch ages your partner, the Curse Devil's nails, the Death Devil's sight, and more. The more powerful the devil, the heavier and more frequent its demands.
- **Physical and mental traits** for you and everyone you meet (shy, bold, cunning, cruel...; tall, frail, scarred, glasses, eyepatch...). They change the odds of every check and how people look: a shy person looks away and blushes, glasses, scars, freckles and tattoos are drawn, and build changes the shoulders.
- **Unique names:** nobody in a life shares a full name or a given name.
- **More of the world:** rogue devil hunters, heists, Bureau divisions (Division 1, Special Division 4 with a devil partner, Intelligence), missions, the hunter academy exam, first kills, and hospital stays.
- **12 canon devils**: Control, War, Chainsaw, Gun, Darkness, Death, Famine, Future, Fox, Ghost, Angel and Curse. Each has its own long-form sighting, bargain, 3-stage hunt and ambush. They are rare (about 5% of encounters, more as your notoriety grows), but when one surfaces it takes priority over the original devils. Only one of each exists per world. A contract with one is permanent and survives your death, and one you kill never returns. They are never drawn: their art is a censor block.
- **16 original devils**, from the Vending Machine Devil to the Blackout Devil. Each has its own design, lair, sighting, bargaining voice, a 3-stage hunt and an ambush. They persist through your life. A devil you have a contract with can never be hunted, and a killed devil stays dead until it is reborn years later.
- **Roleplay scenes** with branching A/B/C/D choices. Each choice shows its stat check and odds, and every stage has its own picture.
- **Relationships:** everyone has a Japanese name, an anime-style portrait and a personality. Meet people, make friends, date, fall in love, marry, get jealous, get cheated on, make enemies, take revenge, or commit murder (and possibly go to prison).
- **Contracts:** haggle with a devil, accept, refuse (it remembers), or offer someone you hate in your place.

- **Images:** everything is SVG drawn in code, so there are no image files and nothing to license. `src/art/portrait.ts` draws anime portraits from a seed, `src/art/devilArt.ts` holds the 16 devil designs and their poses, `src/art/backgrounds.ts` has 22 locations plus effects, and `src/art/scene.ts` combines them.

## Run
```bash
npm install
npm run dev        # local dev server
npm test           # 215 tests: rules, canon devils, marks, traits, names, and fuzzing of every scene
npm run simulate   # balance harness: plays thousands of lives with 4 bot strategies
npm run build      # typecheck + production build into dist/
```
A ready-built copy is already in `dist/`. Any static server can host it (`npx serve dist`).

## Controls
| Keyboard | Touch | |
|---|---|---|
| Space / Enter | AGE +1 button | Advance a year / dismiss an event card |
| 1–9 | tap a row | Choose an action, contract, hunt, job or person |
| A–D (or 1–4) | tap an option | Pick a choice in a scene |
| Q / E, ← / → | tap tabs | Switch Actions / Devils / Career / People / Codex |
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
  story.ts       scene engine API (stages, options, checks)
  scenes.ts      start / choose / continue, and the view for the UI
  people.ts      named people, bonds, murder, prison
  names.ts       Japanese name lists
src/story/       all roleplay content
  devils/*.ts    the 16 devil stories (sighting, voice, hunt, ambush)
  devilScenes.ts turns devil stories into scenarios
  relationships.ts meeting, dating, intimacy, jealousy, betrayal, rivals, murder
src/art/         portraits, devil designs, backgrounds, scene composer
src/content/     labels, short event-card text, event-card art
src/platform/    localStorage saves and best score, synthesized Web Audio SFX
src/ui/          DOM rendering and keyboard/touch input; menus.ts is a pure view-model
tests/           node:test unit tests
scripts/         simulate.ts balance harness
```
The RNG state is stored in the game state, so a whole life replays the same way from its seed.

## Adding content
- **New devil:** add it to `CONCEPTS` in `core/devils.ts`, give it a name in `content/strings.ts`, write its `DevilStory` in `src/story/devils/` (copy an existing one), and draw it in `art/devilArt.ts`. The tests fail if any of these is missing.
- **New scene:** write a `Scenario` (see `src/story/relationships.ts`), `register()` it, and trigger it from an `EVENTS` row with a `scene` field. Add it to the fuzz list in `tests/story.test.ts`.
- **Event card:** add a row to `EVENTS` in `events.ts`, its text to `NARRATIVE` in `narrative.ts`, and a picture to `SPECS` in `content/art.ts`.
- **Text variants:** add more strings to a key's `text` array. Placeholders: `{devil}`, `{part}`, `{rank}`, `{price}`, `{reason}`.
- **Your own image files:** have `artFor` return `<img src="...">` for the keys you have files for. The card shows whatever markup it returns.
- **Balance:** edit `balance.ts`, then run `npm run simulate`.

## Deploy as a static site
`vite.config.ts` uses `base: './'`, so `dist/` works from any path.
- **Netlify / Cloudflare Pages / Vercel:** build command `npm run build`, output directory `dist`.
- **GitHub Pages:** push `dist/` to a `gh-pages` branch (`npx gh-pages -d dist`), or use a Pages action that uploads `dist`.
- **itch.io:** zip the *contents* of `dist/` and upload it as an HTML game.


## v6: health, story arcs, one-time devils

- **Health & injuries panel**: a body diagram coloured by wound severity, a vitals ring with pulse and EKG, and a wound list (kind, body part, cause, time to heal). Wounds come from devils, knives, beatings and fire, lower the stats that body part uses, and heal over the years (faster if you rest).
- **Every devil exists once.** A slain devil never returns, so the roster grew to 80: 16 original, 52 new minor devils with their own art, personalities and contract costs, and 12 censored canon devils, which stay the strongest.
- **Story arcs**: multi-year eventlines with one companion, one chapter every year or two: a childhood friend (5 chapters), a fiend you take in, a hunting partner, a loan shark, a haunted apartment, a romance (5 chapters), a cult, and a mentor. Each choice is remembered by later chapters.
- **37 everyday vignettes** (ramen at midnight, karaoke, the last train, onsen, snow days, a robbery at the conbini, phone calls with your parent and more), so most years have at least one scene.
- **New backgrounds**: karaoke box, train, onsen, ramen stall, snow.
- **Face shapes**: oval, round, heart and long for women; square, angular, oval, long and round for men, plus eye, nose, brow and lip variety.
- Arc fights can leave you at the brink but will not kill you out of nowhere, unless you walked in already badly hurt.

## v7: every canon devil, tiers and powers, cities of Japan

- **All 33 canon devils** (censored, never drawn), each with a three-chapter storyline: an omen, a meeting (bargain, fight or run), and an aftermath shaped by how it ended. Canon storylines are rolled first every year, ahead of any other arc.
- **Canon sagas**: *The Gun Devil's Flesh* (hunters, 5 chapters) and *The Four Horsemen* (5 chapters).
- **Devil tiers**: Lesser, Greater, Dread, Calamity, Primal. Tier sets contract power and the strength of the devil's **attack**, which you call mid-fight.
- **Passives that do things**: armour, regeneration, summoned allies, ambush sense, tracking, dread (weakens enemies), lifesteal, calm, income, deathward (survive a killing blow every few years) and permanent stat gifts.
- **Primal devils** (Darkness, Falling, Death) almost never appear on their own.
- **211 devils**: the joke devils are gone; 167 city devils haunt nine cities: Tokyo, Yokohama, Nagoya, Kyoto, Osaka, Sapporo, Sendai, Fukuoka and Naha.
- **Travel tab**: live in any city, explore it (landmarks, food, local specialities, devil rumours), and meet that city's own devils. Each city has its own three-chapter storyline and its own everyday scenes.
- **More story**: contract-life scenes built around the devil you carry, a rival contractor, calamity season, the Bureau academy.
- **A deadlier world**: fights hit harder, aging is harsher, and accidents, illness and violence can kill. Devils are rarer, so story encounters carry them instead.

### v7, continued
- **Life-stage storylines**: The Secret Base (childhood), The Academy (teens), The Wedding, Parenthood (a child who grows up over five chapters), Division Four (a Bureau career), The Family Business (yakuza), The Long Evening (old age). Players who come back as a fiend or a hybrid get their own storylines too.
- **Journal tab**: every ongoing storyline (chapter, when the next one is due, who and which devil it involves) and every finished one.
- **Children**: a new family role. Family members can never be dated.
- 20 more everyday scenes. Fixes: a rank-overflow crash, and stranger names clashing with other people's.

## v8: battles, and a story for everything

- **Start as a girl or a boy** (or random) from the start screen. Keys: G, B, N.
- **Round-by-round battles** end every hunt and every ambush you fight back against. The devil telegraphs a move each round (heavy, quick, trick, swarm or its signature attack), and the success chance of every option shifts with it: guard against heavy blows, counter quick ones, wait out tricks, use the terrain against swarms. You can also call your own devils' attacks, shield bystanders, run, spare a beaten devil, or force it into a contract.
- **Storylines born from battles**: a devil that escapes wounded comes back for a rematch; one you spared repays you; people you saved find you; bad wounds become *Scar Tissue*; killing a Dread-class devil or worse makes you *Famous*.
- **Everything has a story**: every action (by age, job, prison and species), every random event, every hire, promotion, firing and resignation, graduations, prison and release, and every decade birthday from 10 to 100 has its own scene with choices.
