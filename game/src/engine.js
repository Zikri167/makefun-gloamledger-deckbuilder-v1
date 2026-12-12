// Combat engine: turns, statuses, tide bonuses, enemy intents. Pure state in, events out.
import { cardView } from './cards.js';
import { ENEMY_BY_ID } from './enemies.js';
import { tideSequence, tideBonus } from './tide.js';

export const STATUS_META = {
  soaked: { icon: '💧', label: 'Soaked', hint: 'Takes +2 from each hit' },
  kindled: { icon: '♨', label: 'Kindled', hint: 'Burns at start of its turn' },
  marked: { icon: '✕', label: 'Marked', hint: 'Each hit deals +2' },
  brittle: { icon: '◇', label: 'Brittle', hint: 'Gains half Block' },
  strength: { icon: '▲', label: 'Strength', hint: 'Attacks hit harder' },
};
let uid = 1;
export function makeEnemy(id, rng, scale = 1) {
  const base = ENEMY_BY_ID[id];
  const hp = Math.round(base.hp * scale * (0.92 + rng.next() * 0.16));
  return {
    uid: uid++, id, name: base.name, hue: base.hue, shape: base.shape, tier: base.tier,
    hp, maxHp: hp, block: 0, statuses: {}, strength: 0,
    moves: base.moves, moveIdx: rng.int(0, base.moves.length - 1), phase: 1, charging: false,
  };
}
export function currentMove(e) { return e.moves[e.moveIdx % e.moves.length]; }

export function startCombat(run, enemyIds, rng, kind = 'battle') {
  const scale = (1 + (run.act - 1) * 0.35 + run.floor * 0.012) * (run.ascension ? 1.15 : 1);
  const c = {
    kind, turn: 1, energy: 3, maxEnergy: 3, ink: 0, block: 0,
    drawPile: rng.shuffle(run.deck.map(d => ({ ...d }))), hand: [], discard: [], exhaustPile: [],
    enemies: enemyIds.map(id => makeEnemy(id, rng, scale)),
    powers: {}, playerStatuses: {}, tide: tideSequence(rng), freeFirst: false, energyNext: 0, over: false, won: false,
  };
  const has = id => run.relics.includes(id);
  if (has('brass-lantern')) c.block += 6;
  if (has('ink-reservoir')) c.ink += 3;
  if (has('anchor-charm')) c.energy += 1;
  if (has('wax-wings')) c.freeFirst = true;
  if (has('salt-crown')) for (const e of c.enemies) addStatus(e, 'soaked', 1);
  drawCards(c, 5 + (has('second-quill') ? 1 : 0), rng);
  return c;
}
export function tideNow(c) { return c.tide[(c.turn - 1) % c.tide.length]; }
export function tideAhead(c, n) { return c.tide[(c.turn - 1 + n) % c.tide.length]; }
export function addStatus(target, status, n) {
  target.statuses[status] = (target.statuses[status] || 0) + n;
}
export function drawCards(c, n, rng) {
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = rng.shuffle(c.discard); c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
    else c.discard.push(c.drawPile.pop());
  }
}
function damageEnemy(c, run, e, raw, events) {
  let dmg = raw;
  if (e.statuses.soaked) dmg += 2;
  if (e.statuses.marked) dmg += 2;
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; dmg -= blocked;
  e.hp -= dmg;
  events.push({ t: 'dmg', uid: e.uid, amount: dmg, blocked });
  if (e.hp <= 0 && !e.dead) { e.dead = true; events.push({ t: 'kill', uid: e.uid, name: e.name }); }
  if (e.tier === 'boss' && e.phase === 1 && e.hp > 0 && e.hp <= e.maxHp / 2) {
    e.phase = 2; e.strength += 3; e.block += 15;
    events.push({ t: 'phase', uid: e.uid, name: e.name });
  }
  return dmg;
}
export function cardCost(c, inst) {
  if (c.freeFirst) return 0;
  return cardView(inst).cost;
}
export function canPlay(c, inst) { return !c.over && c.energy >= cardCost(c, inst); }
export function needsTarget(inst) {
  const fx = cardView(inst).fx;
  return !!(fx.dmg || fx.status || fx.audit || fx.inkDamage) && !fx.aoe && !fx.statusAoe;
}

// Play hand[index] at enemies[targetIdx] (ignored for untargeted cards). Returns events.
export function playCard(c, run, index, targetIdx, rng) {
  const inst = c.hand[index]; if (!inst) return [];
  const card = cardView(inst), fx = card.fx, events = [];
  const cost = cardCost(c, inst);
  if (c.energy < cost) return [{ t: 'error', msg: 'Not enough energy' }];
  c.energy -= cost; c.freeFirst = false;
  c.hand.splice(index, 1);
  const amp = (run.relics.includes('tide-compass') ? 1 : 0) + (c.powers.tideAmp ? Math.abs(tideNow(c)) : 0);
  const bonus = tideBonus(tideNow(c), card.type, amp);
  const living = c.enemies.filter(e => !e.dead);
  const target = living.includes(c.enemies[targetIdx]) ? c.enemies[targetIdx] : living[0];
  const targets = fx.aoe || fx.statusAoe ? living : (target ? [target] : []);
  let dealt = 0, killed = false;
  const hitOnce = (e, base) => {
    let d = base + bonus + (card.type === 'verse' && c.powers.versePlus ? 2 : 0);
    if (fx.shatter && e.statuses.brittle) d *= 2;
    dealt += damageEnemy(c, run, e, d, events);
    if (e.dead) killed = true;
  };
  if (fx.audit && target) {
    const stacks = Object.values(target.statuses).reduce((a, b) => a + b, 0);
    hitOnce(target, 5 + (fx.auditPlus || 0) + stacks * 2);
  }
  if (fx.inkDamage) {
    const spend = c.ink; c.ink = 0;
    if (target) hitOnce(target, spend * fx.inkDamage);
    events.push({ t: 'ink', amount: -spend });
  }
  if (fx.dmg) for (const e of targets) for (let h = 0; h < (fx.hits || 1); h++) if (!e.dead) hitOnce(e, fx.dmg);
  if (fx.status) for (const e of targets) { addStatus(e, fx.status[0], fx.status[1]); events.push({ t: 'status', uid: e.uid, status: fx.status[0], n: fx.status[1] }); }
  if (fx.status2 && target) { addStatus(target, fx.status2[0], fx.status2[1]); events.push({ t: 'status', uid: target.uid, status: fx.status2[0], n: fx.status2[1] }); }
  if (fx.block || fx.inkBlock) {
    let b = (fx.block || 0) + bonus + (fx.inkBlock ? c.ink * fx.inkBlock : 0);
    if (fx.ebbBlock && tideNow(c) <= -1) b += fx.ebbBlock;
    if (c.playerStatuses.brittle) b = Math.floor(b / 2);
    c.block += b; events.push({ t: 'block', amount: b });
  }
  if (fx.ink) { c.ink += fx.ink; events.push({ t: 'ink', amount: fx.ink }); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.energyNext) c.energyNext += fx.energyNext;
  if (fx.floodEnergy && tideNow(c) >= 1) c.energy += fx.floodEnergy;
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); events.push({ t: 'heal', amount: fx.heal }); }
  if (fx.drain && dealt > 0) { const h = Math.floor(dealt / 2); run.hp = Math.min(run.maxHp, run.hp + h); events.push({ t: 'heal', amount: h }); }
  if (fx.power) { c.powers[fx.power] = (c.powers[fx.power] || 0) + 1; events.push({ t: 'power', name: card.name }); }
  if (fx.draw) drawCards(c, fx.draw, rng);
  if (fx.floodDraw && tideNow(c) >= 1) drawCards(c, fx.floodDraw, rng);
  if (fx.killDraw && killed) drawCards(c, fx.killDraw, rng);
  if (fx.discardRandom && c.hand.length) c.discard.push(c.hand.splice(rng.int(0, c.hand.length - 1), 1)[0]);
  if (fx.exhaust || fx.power) c.exhaustPile.push(inst); else c.discard.push(inst);
  events.push({ t: 'played', name: card.name });
  checkEnd(c, events);
  return events;
}
export function checkEnd(c, events = []) {
  if (c.enemies.every(e => e.dead)) { c.over = true; c.won = true; events.push({ t: 'won' }); }
  return c.over;
}
function hurtPlayer(c, run, raw, events) {
  let dmg = raw;
  if (c.playerStatuses.soaked) dmg += 2;
  if (c.playerStatuses.marked) dmg += 2;
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked; dmg -= blocked;
  run.hp -= dmg;
  events.push({ t: 'hurt', amount: dmg, blocked });
  if (run.hp <= 0) { run.hp = 0; c.over = true; c.won = false; events.push({ t: 'lost' }); }
}
// End the player's turn: enemies act on their shown intents, then a fresh turn begins.
export function endTurn(c, run, rng) {
  const events = [];
  const keep = run.relics.includes('iron-bookmark') ? 1 : 0;
  const retained = [];
  const rest = [];
  for (const inst of c.hand) (cardView(inst).fx.retain ? retained : rest).push(inst);
  while (retained.length < keep && rest.length) retained.push(rest.pop());
  c.discard.push(...rest); c.hand = retained;
  for (const e of c.enemies) {
    if (e.dead || c.over) continue;
    if (e.statuses.kindled) {
      const burn = e.statuses.kindled + (run.relics.includes('bell-clapper') ? 2 : 0);
      e.hp -= burn; events.push({ t: 'dmg', uid: e.uid, amount: burn, burn: true });
      e.statuses.kindled = Math.max(0, e.statuses.kindled - 1);
      if (e.hp <= 0) { e.dead = true; events.push({ t: 'kill', uid: e.uid, name: e.name }); continue; }
    }
    e.block = 0;
    const move = currentMove(e);
    e.moveIdx++;
    if (move.k === 'atk') for (let h = 0; h < (move.hits || 1); h++) hurtPlayer(c, run, move.v + e.strength + (run.ascension ? 1 : 0), events);
    else if (move.k === 'block') { e.block += e.statuses.brittle ? Math.floor(move.v / 2) : move.v; events.push({ t: 'eblock', uid: e.uid, amount: move.v }); }
    else if (move.k === 'buff') { e.strength += move.v; events.push({ t: 'ebuff', uid: e.uid, amount: move.v }); }
    else if (move.k === 'debuff') { c.playerStatuses[move.s] = (c.playerStatuses[move.s] || 0) + move.v; events.push({ t: 'pstatus', status: move.s, n: move.v }); }
    else if (move.k === 'summon') {
      if (c.enemies.filter(x => !x.dead).length < 3) {
        const m = makeEnemy('mini-moth', rng, 1 + (run.act - 1) * 0.3);
        c.enemies.push(m); events.push({ t: 'summon', name: m.name });
      } else hurtPlayer(c, run, 6, events);
    } else if (move.k === 'charge') events.push({ t: 'charge', uid: e.uid });
    if (e.statuses.soaked) e.statuses.soaked = Math.max(0, e.statuses.soaked - 1);
    if (e.statuses.marked) e.statuses.marked = Math.max(0, e.statuses.marked - 1);
    if (e.statuses.brittle) e.statuses.brittle = Math.max(0, e.statuses.brittle - 1);
  }
  if (checkEnd(c, events) || c.over) return events;
  c.turn++;
  c.block = 0;
  c.energy = c.maxEnergy + c.energyNext; c.energyNext = 0;
  if (c.powers.inkPerTurn) c.ink += c.powers.inkPerTurn;
  if (c.powers.blockPerTurn) c.block += 3 * c.powers.blockPerTurn;
  if (run.relics.includes('paper-moon') && tideNow(c) <= -1) c.block += 2;
  for (const k of Object.keys(c.playerStatuses)) c.playerStatuses[k] = Math.max(0, c.playerStatuses[k] - 1);
  drawCards(c, 5, rng);
  events.push({ t: 'newturn', turn: c.turn, tide: tideNow(c) });
  return events;
}
export function usePotion(c, run, potionId, events = []) {
  if (potionId === 'tonic') { run.hp = Math.min(run.maxHp, run.hp + 14); events.push({ t: 'heal', amount: 14 }); }
  if (potionId === 'surge') c.energy += 2;
  if (potionId === 'ward') c.block += 14;
  if (potionId === 'inkbomb') for (const e of c.enemies) if (!e.dead) damageEnemy(c, run, e, 12, events);
  checkEnd(c, events);
  return events;
}
