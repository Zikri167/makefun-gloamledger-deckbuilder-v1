# makefun-gloamledger-deckbuilder-v1

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Zikri167/makefun-gloamledger-deckbuilder-v1/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Zikri167/makefun-gloamledger-deckbuilder-v1/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Gloamledger** — a complete roguelike deckbuilder set in a drowned star-market. You are the
lantern-barge captain who keeps the night ledger: sail a branching canal chart through flooded
constellations, draft ledger-verses into your deck, and settle your account with two bosses —
or drown trying. Death is permanent; the ledger remembers.

Signature systems:

- **The Tide** — a forecastable wave that turns every round. Flood empowers your attack Verses,
  Ebb empowers Shelter and Rite cards, and the next two tides are always shown, so every hand is
  a planning puzzle against the water.
- **Ink** — a second resource that banks between turns and fuels Inkstorm, Still Water and friends.
- **Readable intents** — every drowned constellation-beast telegraphs its next move in a huge
  bubble: attack 17, block, buff, summon, or a charge-up you must race.
- **Statuses that combine** — Soaked, Kindled, Marked and Brittle stack into plans: soak, mark,
  then multi-hit; kindle a choir and watch it burn.
- **A full run** — 38 cards, 15 enemy types, 15 rule-rewriting relics, potions, elites, rests
  (heal or upgrade), shops (buy or purge), events, treasure, a branching map across two acts,
  boss phase changes, run seeds, a harder "High Water" mode, local save/continue, and a
  permadeath run summary with your final deck.
- **Feel** — cards lift and snap, a targeting arc aims your verse, damage numbers pop, the
  screen shakes on big hits, and every sound (card whoosh, block clang, coin, tide swell,
  ambient pad) is synthesized with WebAudio. No assets, no network, fully offline.

## Run it

```sh
node serve.ts
# then open http://127.0.0.1:8931/  (screenshot staging: /?shot=1 .. /?shot=4)
```

Or open `game/index.html` in any desktop browser. `node main.ts` builds the make.fun entry
(game + screenshots + dossier.json) into `/output`.

Controls: click a card then a beast (or drag a card upward); number keys `1`–`9` play cards;
`E` ends the turn; `Esc` pauses; `M` mutes; `H` shows help.

---

<sub>Entered on [make.fun](https://make.fun/?ref=63s6rw9w&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
