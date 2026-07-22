# TODO — Game Ideas Backlog

Daily-game ideas that work with the existing datasets
([champions.ts](src/data/champions.ts), [pokemon.ts](src/data/pokemon.ts)).

## Done

- [x] **Poké Connections** — port of LoL Connections using Pokémon traits
      (type, generation, color, habitat, evolution stage). The generator and
      board are shared with the LoL version via a dataset-generic engine
      (`src/lib/connectionsEngine.ts` + per-game configs).
- [x] **Pokémon display names** — 76 of 1,025 names in `src/data/pokemon.ts`
      cleaned up from raw PokéAPI slugs: default-form suffixes stripped,
      proper punctuation restored (Ho-Oh, Mr. Mime, Mime Jr., Mr. Rime,
      Porygon-Z, Type: Null, Nidoran♀, Nidoran♂), Paradox & Tapu names formatted.

- [x] **Higher/Lower Streak** — "Does Vayne outrange Caitlyn?" / "Is Wailord
      heavier than Steelix?" Daily seeded sequence of 10 pairs and infinite streak
      mode for both Pokémon and League of Legends (`src/lib/higherLowerEngine.ts`).

## Backlog

- [ ] **Trait Grid** (Immaculate Grid style) — 3×3 grid where rows and columns
      are traits ("Region: Noxus" × "Released before 2012", "Fire type" ×
      "Gen 3"); name something matching both for each cell. Supports rarity
      scoring: obscure valid answers score better than obvious ones. Generator
      must verify every cell intersection is non-empty.
- [ ] **Timeline Sort** — drag 6 champions into release order (exact release
      dates avoid ties). Pokémon variant: sort by generation, or by
      weight/height for a hard mode.
- [ ] **Odd One Out** — 4 champions, 3 share a trait, find the intruder.
      Inverse of Connections; reuses the same exclusivity math (no accidental
      alternate trait may unite a different trio). Quick-fire daily of 5
      rounds with escalating difficulty.
- [ ] **Trait Chains** — daily start and end champion; each step must share a
      trait with the previous one (Ashe →Freljord→ Braum →Support→ Lulu…).
      BFS over the trait graph at generation time gives a provable par score.
- [ ] **LoLWordle Hard Mode** (Mastermind rules) — feedback only says *how
      many* attributes matched, not which. Feedback-rendering change on the

## Data gaps

Splash-art, quote, or ability-based games (Loldle-style) need new data —
the current datasets have no images, abilities, quotes, or lore text.
