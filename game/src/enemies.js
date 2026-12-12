// Drowned constellation-beasts and toll-keepers. Moves cycle in a readable pattern:
// atk (x hits), block, buff (+strength), debuff (status on you), summon, charge -> big hit.
const E = (id, name, hp, hue, shape, moves, tier = 'normal') => ({ id, name, hp, hue, shape, moves, tier });
export const ENEMIES = [
  E('silt-crab', 'Silt Crab', 34, 18, 'crab', [{ k: 'atk', v: 7 }, { k: 'block', v: 9 }, { k: 'atk', v: 9 }]),
  E('gutter-eel', 'Gutter Eel', 28, 160, 'eel', [{ k: 'atk', v: 4, hits: 2 }, { k: 'debuff', s: 'soaked', v: 2 }, { k: 'atk', v: 8 }]),
  E('toll-moth', 'Toll Moth', 26, 280, 'moth', [{ k: 'debuff', s: 'marked', v: 2 }, { k: 'atk', v: 6 }, { k: 'buff', v: 2 }]),
  E('bell-wraith', 'Bell Wraith', 40, 220, 'wraith', [{ k: 'charge', v: 0 }, { k: 'atk', v: 17 }, { k: 'block', v: 12 }]),
  E('ledger-hound', 'Ledger Hound', 38, 35, 'hound', [{ k: 'atk', v: 8 }, { k: 'atk', v: 5, hits: 2 }, { k: 'buff', v: 2 }]),
  E('drowned-choir', 'Drowned Choir', 44, 190, 'choir', [{ k: 'summon' }, { k: 'atk', v: 6 }, { k: 'block', v: 10 }]),
  E('ink-squid', 'Ink Squid', 32, 260, 'squid', [{ k: 'debuff', s: 'brittle', v: 1 }, { k: 'atk', v: 5, hits: 2 }, { k: 'atk', v: 10 }]),
  E('roof-gargoyle', 'Roof Gargoyle', 48, 200, 'gargoyle', [{ k: 'block', v: 14 }, { k: 'atk', v: 11 }, { k: 'atk', v: 11 }]),
  E('starved-comet', 'Starved Comet', 30, 45, 'comet', [{ k: 'atk', v: 12 }, { k: 'debuff', s: 'soaked', v: 2 }, { k: 'atk', v: 7 }]),
  E('ferry-ghoul', 'Ferry Ghoul', 42, 120, 'ghoul', [{ k: 'atk', v: 9 }, { k: 'buff', v: 3 }, { k: 'atk', v: 6, hits: 2 }]),
  E('mini-moth', 'Candle Moth', 16, 300, 'moth', [{ k: 'atk', v: 5 }, { k: 'atk', v: 6 }], 'minion'),
  E('toll-warden', 'Toll Warden', 86, 8, 'warden', [{ k: 'atk', v: 12 }, { k: 'block', v: 16 }, { k: 'debuff', s: 'marked', v: 3 }, { k: 'atk', v: 8, hits: 2 }], 'elite'),
  E('gloam-leviathan', 'Gloam Leviathan', 96, 175, 'leviathan', [{ k: 'atk', v: 10, hits: 2 }, { k: 'charge', v: 0 }, { k: 'atk', v: 24 }, { k: 'summon' }], 'elite'),
  E('auditor-prime', 'The Auditor Prime', 168, 265, 'auditor',
    [{ k: 'atk', v: 13 }, { k: 'debuff', s: 'brittle', v: 1 }, { k: 'atk', v: 7, hits: 3 }, { k: 'block', v: 20 }, { k: 'charge', v: 0 }, { k: 'atk', v: 28 }], 'boss'),
  E('mother-of-tides', 'Mother of Tides', 205, 185, 'mother',
    [{ k: 'summon' }, { k: 'atk', v: 9, hits: 2 }, { k: 'debuff', s: 'soaked', v: 3 }, { k: 'charge', v: 0 }, { k: 'atk', v: 32 }, { k: 'buff', v: 3 }], 'boss'),
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map(e => [e.id, e]));
export function encounterFor(rng, act, floor, kind) {
  const normals = ENEMIES.filter(e => e.tier === 'normal').map(e => e.id);
  if (kind === 'boss') return [act >= 2 ? 'mother-of-tides' : 'auditor-prime'];
  if (kind === 'elite') return [rng.pick(['toll-warden', 'gloam-leviathan'])];
  const count = floor <= 1 ? rng.int(1, 2) : rng.int(2, 3);
  const ids = [];
  for (let i = 0; i < count; i++) ids.push(rng.pick(normals));
  return ids;
}
export function intentLabel(move, strength = 0) {
  if (!move) return { icon: '?', text: '' };
  if (move.k === 'atk') return { icon: '⚔', text: String(move.v + strength) + (move.hits > 1 ? `×${move.hits}` : '') };
  if (move.k === 'block') return { icon: '⛨', text: String(move.v) };
  if (move.k === 'buff') return { icon: '▲', text: `+${move.v}` };
  if (move.k === 'debuff') return { icon: '☠', text: String(move.v) };
  if (move.k === 'summon') return { icon: '✚', text: 'CALL' };
  if (move.k === 'charge') return { icon: '◉', text: 'CHARGE' };
  return { icon: '?', text: '' };
}
