// Marginalia relics: small rule rewrites scribbled in the ledger's edge.
const R = (id, name, glyph, text) => ({ id, name, glyph, text });
export const RELICS = [
  R('brass-lantern', 'Brass Lantern', '✦', 'Start each fight with 6 Block.'),
  R('tide-compass', 'Tide Compass', '☰', 'Tide bonuses are +1 stronger.'),
  R('ink-reservoir', 'Ink Reservoir', '✒', 'Start each fight with 3 Ink.'),
  R('second-quill', 'Second Quill', '↻', 'Draw 1 extra card on turn 1.'),
  R('gilded-abacus', 'Gilded Abacus', '◎', 'Gain 25% more gold.'),
  R('ember-heart', 'Ember Heart', '♨', 'Heal 4 HP after each fight.'),
  R('anchor-charm', 'Anchor Charm', '⚓', '+1 Energy on turn 1.'),
  R('wax-wings', 'Wax Wings', '➤', 'First card each fight costs 0.'),
  R('salt-crown', 'Salt Crown', '♛', 'Enemies start with 1 Soaked.'),
  R('paper-moon', 'Paper Moon', '☾', 'Ebb also grants 2 Block each turn.'),
  R('iron-bookmark', 'Iron Bookmark', '▤', 'Keep 1 extra card at end of turn.'),
  R('star-coin', 'Star Coin', '✧', 'Shop prices are 20% lower.'),
  R('bell-clapper', 'Bell Clapper', '♫', 'Kindled burns for +2.'),
  R('deep-pocket', 'Deep Pocket', '▦', 'Hold a 3rd potion.'),
  R('auditors-seal', "Auditor's Seal", '§', 'Elites drop an extra relic choice.'),
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map(r => [r.id, r]));
export const POTIONS = [
  { id: 'tonic', name: 'Lantern Tonic', glyph: '✚', text: 'Heal 14 HP.' },
  { id: 'surge', name: 'Flood Surge', glyph: '≋', text: 'Gain 2 Energy.' },
  { id: 'inkbomb', name: 'Ink Bomb', glyph: '✒', text: 'Deal 12 to ALL enemies.' },
  { id: 'ward', name: 'Ward Draught', glyph: '⛨', text: 'Gain 14 Block.' },
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map(p => [p.id, p]));
