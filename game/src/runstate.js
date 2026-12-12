// Run state: the ledger of one voyage, plus local save/continue.
import { Rng, hashSeed } from './rng.js';
import { STARTER_DECK } from './cards.js';
import { generateMap } from './mapgen.js';

export function newRun(seedText, ascension = false) {
  const rng = new Rng(hashSeed(seedText));
  return {
    seed: seedText, ascension, act: 1, floor: 0,
    hp: 72, maxHp: 72, gold: 99,
    deck: STARTER_DECK.map(id => ({ id, up: false })),
    relics: ['brass-lantern'], potions: ['tonic'],
    map: generateMap(rng, 1), atNode: null, visited: [],
    kills: 0, cardsPlayed: 0, startedAt: Date.now(),
  };
}
export function runRng(run, salt) {
  return new Rng(hashSeed(`${run.seed}|${run.act}|${run.floor}|${salt}`));
}
export function gainGold(run, base) {
  const amount = Math.round(base * (run.relics.includes('gilded-abacus') ? 1.25 : 1));
  run.gold += amount;
  return amount;
}
export function potionSlots(run) { return run.relics.includes('deep-pocket') ? 3 : 2; }
const KEY = 'gloamledger-save-v1';
export function saveRun(run, screen) {
  try { localStorage.setItem(KEY, JSON.stringify({ run, screen })); } catch { /* private mode */ }
}
export function loadRun() {
  try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : null; } catch { return null; }
}
export function clearSave() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } }
export function runScore(run, victory) {
  return run.floor * 40 + (run.act - 1) * 400 + run.kills * 25 + run.deck.length * 6
    + run.relics.length * 45 + (victory ? 600 : 0) + (run.ascension ? 200 : 0);
}
