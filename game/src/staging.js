// Deterministic screenshot staging: real game states built through the real engine,
// selected with ?shot=1..4 so renders are reproducible.
import { newRun, runRng } from './runstate.js';
import { startCombat, playCard, addStatus } from './engine.js';
import { rewardPool } from './cards.js';
import { nodeById } from './mapgen.js';

function dressedRun() {
  const run = newRun('GL-COVER-7');
  run.floor = 6; run.gold = 187; run.hp = 54;
  run.relics = ['brass-lantern', 'tide-compass', 'ink-reservoir', 'ember-heart'];
  run.potions = ['tonic', 'inkbomb'];
  run.deck.push(
    { id: 'drowned-bell', up: true }, { id: 'floodgate', up: false },
    { id: 'ember-ledger', up: false }, { id: 'borrowed-hour', up: false },
    { id: 'anchor-drop', up: true }, { id: 'tide-reader', up: false });
  return run;
}
export function stageShot(n, G) {
  const run = dressedRun();
  G.run = run; G.log = []; G.pops = []; G.selected = null; G.confirmEnd = false;
  if (n === 1) {
    const rng = runRng(run, 'shot1');
    const c = startCombat(run, ['bell-wraith', 'ledger-hound', 'ink-squid'], rng, 'battle');
    c.turn = 3; c.energy = 2; c.block = 11; c.ink = 3;
    c.tide = [0, 0, 2, -1, 2, 1, -2];
    c.hand = [
      { id: 'drowned-bell', up: true }, { id: 'salt-lash', up: false },
      { id: 'harbour-wall', up: true }, { id: 'inkstorm', up: false },
      { id: 'ember-ledger', up: false }, { id: 'toll-strike', up: false }];
    c.drawPile = c.drawPile.slice(0, 9);
    c.discard = [{ id: 'wax-seal', up: false }, { id: 'inkwell', up: false }, { id: 'toll-strike', up: false }, { id: 'harbour-wall', up: false }];
    c.enemies[0].hp = 31; c.enemies[0].moveIdx = 1; // telegraphs the 17 hit
    c.enemies[1].hp = 24; c.enemies[1].moveIdx = 0; addStatus(c.enemies[1], 'soaked', 2); addStatus(c.enemies[1], 'marked', 3);
    c.enemies[2].hp = 27; c.enemies[2].moveIdx = 1; c.enemies[2].block = 6;
    G.combat = c; G.screen = 'combat'; G.selected = 0; G.arcTarget = 1;
    G.log = ['Flood +2: your Verses hit harder.', 'Drowned Bell+ is aimed at the Ledger Hound…'];
    G.pops = [
      { x: 800, y: 150, text: '-14', cls: '', static: true },
      { x: 238, y: 300, text: '⛨ 11', cls: 'blockpop', static: true },
      { x: 1072, y: 150, text: '-9', cls: '', static: true }];
    return true;
  }
  if (n === 2) {
    run.floor = 5;
    const path = [run.map.startId];
    let cur = nodeById(run.map, run.map.startId);
    for (let i = 0; i < 5 && cur.next.length; i++) {
      cur = nodeById(run.map, cur.next[Math.min(1, cur.next.length - 1)]);
      cur.done = true; path.push(cur.id);
    }
    run.visited = path; run.atNode = cur.id;
    G.screen = 'map';
    return true;
  }
  if (n === 3) {
    const rng = runRng(run, 'shot3');
    G.reward = { gold: 34, cards: ['double-entry', 'quiet-harbour', 'lantern-oath'], relic: 'salt-crown', potion: 'surge', after: 'map' };
    void rng;
    G.screen = 'reward';
    return true;
  }
  if (n === 4) {
    run.hp = 23; run.floor = 10;
    run.relics = ['brass-lantern', 'tide-compass', 'ink-reservoir', 'ember-heart', 'anchor-charm', 'salt-crown'];
    const rng = runRng(run, 'shot4');
    const c = startCombat(run, ['auditor-prime', 'mini-moth'], rng, 'boss');
    c.turn = 6; c.energy = 3; c.block = 8; c.ink = 5;
    c.tide = [0, 0, 0, 0, 0, -2, 2, 1];
    c.powers = { versePlus: 1, inkPerTurn: 1 };
    c.hand = [
      { id: 'reckoning', up: false }, { id: 'brass-ribcage', up: false },
      { id: 'chalk-mark', up: true }, { id: 'double-entry', up: false },
      { id: 'ebb-ward', up: true }, { id: 'borrowed-hour', up: false }];
    c.drawPile = c.drawPile.slice(0, 7);
    c.discard = c.discard.concat([{ id: 'toll-strike', up: false }, { id: 'harbour-wall', up: false }]);
    const boss = c.enemies[0];
    boss.hp = 71; boss.phase = 2; boss.strength = 3; boss.moveIdx = 5; boss.block = 12;
    addStatus(boss, 'kindled', 5); addStatus(boss, 'soaked', 2); addStatus(boss, 'marked', 3);
    c.enemies[1].hp = 11; c.enemies[1].moveIdx = 0;
    c.playerStatuses = { brittle: 1 };
    G.combat = c; G.screen = 'combat'; G.selected = 0; G.arcTarget = 0;
    G.banner = '';
    G.log = ['Phase 2: the Auditor Prime audits in blood.', 'Ebb -2: Shelter and Rites grow stronger.'];
    G.pops = [{ x: 760, y: 150, text: '-26', cls: '', static: true }, { x: 238, y: 300, text: '♥ 23', cls: 'hurt', static: true }];
    return true;
  }
  return false;
}
export { rewardPool };
