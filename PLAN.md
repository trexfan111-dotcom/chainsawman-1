# Bloodpact Life — Plan (v1)

An original text life simulator (BitLife-style) set in a world where devils are born
from human fears, the stronger the fear the stronger the devil, and people can trade
pieces of themselves for devil power. Version one is the **framework and backend
only**: every event, devil concept and outcome is a data key (`event.street_attack`,
`fear.fire`), with no narrative text and no images. Writers plug strings in later
through `src/content/strings.ts`.

## Tech
- Vite + TypeScript, plain DOM UI (a text sim needs no canvas, so no Phaser/Three.js).
- All game rules live in `src/core/` as **pure functions**: `(state, command) -> state`.
  Randomness comes from a seeded RNG stored *inside* the state, so every turn is
  reproducible and unit-testable.
- `src/platform/` holds side effects (localStorage, Web Audio). `src/ui/` renders.

## Game loop
1. New life: random seed → newborn human with rolled stats.
2. Each year the player has **energy** (2 as a child, 3 from age 13) to spend on actions.
3. **Age +1**: stat drift by life stage, salary, contract tithes, career review,
   0–2 random events, new devil offers and hunt targets, then the death check.
4. Death → possible fiend revival (once) → otherwise game over, score, best score saved.

## Entities & stats
- **Core stats (0–100):** health, sanity, strength, smarts, looks, resolve.
- **Resources:** money, lifespan (max age; contracts can shorten it), blood (hybrids
  and fiends), notoriety, devils slain.
- **Species:** human → *hybrid* (fused with a devil heart: transforms in combat, regrows
  limbs with blood) or *fiend* (devil in a corpse: blood-fed, capped smarts).
- **Body parts:** eyes, arms, legs, taste, hearing. Can be paid to devils or lost in
  fights; each lost part lowers combat power and/or looks.
- **Devils:** procedurally generated from a fear concept + fear rating (1–100).
  Fear drives power, HP, bounty and contract strength.
- **Contracts:** a devil grants power for a payment: lifespan years, a body part,
  memories (smarts and relationship bonds), sanity, or a yearly blood tithe.
- **Careers:** civilian ladder, private hunter, public bureau hunter (ranked, salaried,
  reviewed yearly; promotion/firing).
- **Relationships:** parents, buddy, partner, devil companion. Bonds move and can end.
- **Random events:** a weighted, condition-gated data table with effect objects.

## Controls
- Keyboard: `Space`/`Enter` age up, `1–9` actions, `Esc` closes panels, `N` new life.
- Touch/mouse: big buttons, everything reachable by tapping, responsive layout.

## Score
`years lived × 10 + 2 × Σ(fear of slain devils) + notoriety × 5 + money / 2000 + rank × 50`,
best score kept in localStorage.

## v2: text and images
- Event cards: an illustrated popup for each important event, with text and stat changes; the log shows the same text.
- `narrative.ts`: original text variants for every key the engine emits, with placeholders.
- `art.ts`: SVG scenes drawn in code (~35 motifs and 13 devil glyphs), seeded so they look the same every time.
- Content tests check that every key the engine emits has text and art.

## v3: roleplay
- A scene engine: multi-stage scenarios whose options roll stat checks and branch.
- 16 unique, persistent devils with their own stories and art. Contracted devils cannot be hunted, and slain devils are reborn after 8–20 years.
- Named people with Japanese names, anime portraits, traits, and bonds from -100 to 100. Romance (intimacy adults-only, fade to black), marriage, jealousy, betrayal, rivals, murder and prison.
- Socialize was replaced by a People tab, where any person opens an interaction scene.

## v4: canon devils and depth
- 12 canon devils (text only; censored art), rare and prioritised, one per world, permanent contracts, no rebirth.
- Preferred prices per devil (the Fox wants flesh, the Curse wants years).
- Portrait injury states, 6 new locations, heavier stylised blood.
- Codex tab, people cards with trait, history and a labelled bond meter, stat condition words, a condition panel.

## v5: traits, marks, story contracts
- Derived physical and mental traits (no save data) that shift checks, resonate with devil temperaments, and drive portraits.
- Contract marks: echoes, powers, demands, special rules for canon devils; memories erase a person, lifespan reveals your death age.
- No direct signing: pursuit (4 situations), captive, deathbed, sighting, ambush and whisper paths.
- Rogue hunters, heists, divisions and missions, experiences. Names unique within a life.

## Left out of v1
- Multiple save slots, achievements, a cloud save.
- Children and inheritance, a property market, escaping prison.
- Interactive combat (fights auto-resolve from stats).
- Localisation beyond the key → string lookup hook.
