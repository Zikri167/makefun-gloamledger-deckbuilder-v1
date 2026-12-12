// The verse catalogue. Types: Verse (attack), Shelter (block), Rite (skill), Marginalia (power).
// Effect fields are read by the combat engine; "up" overrides fields when a card is upgraded.
export const CARD_TYPES = {
  verse: { label: 'VERSE', color: '#e4572e' },
  shelter: { label: 'SHELTER', color: '#2a9d8f' },
  rite: { label: 'RITE', color: '#7b5ea7' },
  power: { label: 'MARGINALIA', color: '#d9a441' },
};
const C = (id, name, type, cost, glyph, text, fx, up, rarity = 'common') =>
  ({ id, name, type, cost, glyph, text, fx, up, rarity });

export const CARDS = [
  C('toll-strike', 'Toll Strike', 'verse', 1, '⚔', 'Deal 7 damage.', { dmg: 7 }, { dmg: 10 }),
  C('lantern-swing', 'Lantern Swing', 'verse', 1, '✦', 'Deal 6. Gain 1 Ink.', { dmg: 6, ink: 1 }, { dmg: 9 }),
  C('harbour-wall', 'Harbour Wall', 'shelter', 1, '⛨', 'Gain 8 Block.', { block: 8 }, { block: 11 }),
  C('wax-seal', 'Wax Seal', 'shelter', 1, '◎', 'Gain 6 Block. Retain.', { block: 6, retain: true }, { block: 9 }),
  C('inkwell', 'Inkwell Dip', 'rite', 0, '✒', 'Gain 2 Ink. Draw 1.', { ink: 2, draw: 1 }, { ink: 3 }),
  C('second-verse', 'Second Verse', 'rite', 1, '↻', 'Draw 2 cards.', { draw: 2 }, { draw: 3 }),
  C('drowned-bell', 'Drowned Bell', 'verse', 2, '♫', 'Deal 14. Apply 2 Soaked.', { dmg: 14, status: ['soaked', 2] }, { dmg: 18, status: ['soaked', 3] }),
  C('salt-lash', 'Salt Lash', 'verse', 1, '∿', 'Deal 4 damage twice.', { dmg: 4, hits: 2 }, { dmg: 6 }),
  C('ember-ledger', 'Ember Ledger', 'verse', 1, '♨', 'Deal 5. Apply 3 Kindled.', { dmg: 5, status: ['kindled', 3] }, { dmg: 7, status: ['kindled', 5] }),
  C('chalk-mark', 'Chalk Mark', 'rite', 0, '✕', 'Apply 3 Marked. Exhaust.', { status: ['marked', 3], exhaust: true }, { status: ['marked', 5] }),
  C('glass-keel', 'Glass Keel', 'verse', 1, '◇', 'Deal 9. Apply 1 Brittle.', { dmg: 9, status: ['brittle', 1] }, { dmg: 12, status: ['brittle', 2] }),
  C('floodgate', 'Floodgate', 'verse', 2, '≋', 'Deal 9 to ALL enemies.', { dmg: 9, aoe: true }, { dmg: 12 }),
  C('undertow', 'Undertow', 'verse', 1, '↩', 'Deal 8. If Flood, draw 1.', { dmg: 8, floodDraw: 1 }, { dmg: 11 }),
  C('ebb-ward', 'Ebb Ward', 'shelter', 1, '☾', 'Gain 7 Block. If Ebb, +5 more.', { block: 7, ebbBlock: 5 }, { block: 10, ebbBlock: 7 }),
  C('mooring-rope', 'Mooring Rope', 'shelter', 0, '∞', 'Gain 4 Block.', { block: 4 }, { block: 7 }),
  C('brass-ribcage', 'Brass Ribcage', 'shelter', 2, '▦', 'Gain 16 Block.', { block: 16 }, { block: 21 }, 'uncommon'),
  C('tide-reader', 'Tide Reader', 'rite', 1, '☰', 'Draw 2. Gain 1 Energy on Flood.', { draw: 2, floodEnergy: 1 }, { draw: 3 }),
  C('borrowed-hour', 'Borrowed Hour', 'rite', 0, '◷', 'Gain 1 Energy. Exhaust.', { energy: 1, exhaust: true }, { energy: 2 }, 'uncommon'),
  C('inkstorm', 'Inkstorm', 'verse', 1, '✒', 'Spend all Ink: deal 4 per Ink.', { inkDamage: 4 }, { inkDamage: 6 }, 'uncommon'),
  C('margin-note', 'Margin Note', 'power', 1, '✎', 'Power: +1 Ink each turn.', { power: 'inkPerTurn' }, { cost: 0 }, 'uncommon'),
  C('iron-tide', 'Iron Tide', 'power', 2, '⚓', 'Power: Verses deal +2.', { power: 'versePlus' }, { cost: 1 }, 'rare'),
  C('paper-armour', 'Paper Armour', 'power', 1, '▤', 'Power: +3 Block each turn.', { power: 'blockPerTurn' }, { cost: 0 }, 'uncommon'),
  C('star-chart', 'Star Chart', 'rite', 1, '✧', 'Draw 3. Discard 1 at random.', { draw: 3, discardRandom: 1 }, { draw: 4 }, 'uncommon'),
  C('reckoning', 'The Reckoning', 'verse', 3, '§', 'Deal 26 damage.', { dmg: 26 }, { dmg: 34 }, 'rare'),
  C('quiet-harbour', 'Quiet Harbour', 'shelter', 2, '⚓', 'Gain 12 Block. Heal 3.', { block: 12, heal: 3 }, { block: 16, heal: 5 }, 'uncommon'),
  C('verse-of-rain', 'Verse of Rain', 'verse', 1, '☂', 'Deal 3 to ALL. Apply 1 Soaked to ALL.', { dmg: 3, aoe: true, status: ['soaked', 1], statusAoe: true }, { dmg: 5, status: ['soaked', 2] }, 'uncommon'),
  C('kindle-choir', 'Kindle Choir', 'rite', 1, '♨', 'Apply 4 Kindled to ALL.', { status: ['kindled', 4], statusAoe: true, noDmg: true }, { status: ['kindled', 6] }, 'uncommon'),
  C('double-entry', 'Double Entry', 'verse', 2, '§', 'Deal 8 twice. Gain 1 Ink.', { dmg: 8, hits: 2, ink: 1 }, { dmg: 11 }, 'rare'),
  C('silt-step', 'Silt Step', 'rite', 0, '➤', 'Gain 3 Block. Draw 1.', { block: 3, draw: 1 }, { block: 5 }),
  C('anchor-drop', 'Anchor Drop', 'verse', 2, '⚓', 'Deal 12. Gain 8 Block.', { dmg: 12, block: 8 }, { dmg: 16, block: 11 }, 'uncommon'),
  C('gloam-siphon', 'Gloam Siphon', 'verse', 1, '☾', 'Deal 6. Heal for half dealt.', { dmg: 6, drain: true }, { dmg: 9 }, 'uncommon'),
  C('final-audit', 'Final Audit', 'verse', 2, '§', 'Deal 5 + 2 per status stack on target.', { audit: true }, { auditPlus: 6 }, 'rare'),
  C('lantern-oath', 'Lantern Oath', 'power', 1, '✦', 'Power: Flood bonus is doubled.', { power: 'tideAmp' }, { cost: 0 }, 'rare'),
  C('deep-breath', 'Deep Breath', 'rite', 1, '○', 'Gain 2 Energy next turn. Draw 1.', { energyNext: 2, draw: 1 }, { energyNext: 3 }, 'uncommon'),
  C('shatter-psalm', 'Shatter Psalm', 'verse', 1, '✚', 'Deal 6. Double vs Brittle foes.', { dmg: 6, shatter: true }, { dmg: 9 }),
  C('toll-keeper-eye', "Toll-Keeper's Eye", 'rite', 1, '◉', 'Apply 2 Marked + 2 Soaked.', { status: ['marked', 2], status2: ['soaked', 2], noDmg: true }, { status: ['marked', 3], status2: ['soaked', 3] }, 'uncommon'),
  C('barge-ram', 'Barge Ram', 'verse', 2, '➤', 'Deal 11. Draw 1 if it kills.', { dmg: 11, killDraw: 1 }, { dmg: 15 }),
  C('still-water', 'Still Water', 'shelter', 1, '≋', 'Block equal to your Ink ×2. Gain 1 Ink.', { inkBlock: 2, ink: 1 }, { inkBlock: 3 }, 'uncommon'),
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));
export const STARTER_DECK = ['toll-strike', 'toll-strike', 'toll-strike', 'toll-strike', 'lantern-swing',
  'harbour-wall', 'harbour-wall', 'harbour-wall', 'wax-seal', 'inkwell'];
export function cardView(inst) {
  const base = CARD_BY_ID[inst.id];
  if (!inst.up) return { ...base, fx: { ...base.fx }, up: false };
  const fx = { ...base.fx, ...Object.fromEntries(Object.entries(base.up).filter(([k]) => k !== 'cost')) };
  return { ...base, fx, cost: base.up.cost ?? base.cost, name: base.name + '+', up: true };
}
export function rewardPool(rng, n = 3) {
  const weights = { common: 62, uncommon: 30, rare: 8 };
  const chosen = [];
  while (chosen.length < n) {
    let roll = rng.int(1, 100), rarity = 'common';
    if (roll > weights.common + weights.uncommon) rarity = 'rare';
    else if (roll > weights.common) rarity = 'uncommon';
    const pool = CARDS.filter(c => c.rarity === rarity && !chosen.includes(c.id));
    chosen.push(rng.pick(pool).id);
  }
  return chosen;
}
