// Controller: screen flow, input (mouse, drag, keyboard), and wiring engine events
// to pops, sounds and the log. Rendering lives in render.js.
import { Rng, hashSeed, dailySeed } from './rng.js';
import { cardView, rewardPool } from './cards.js';
import { RELICS, RELIC_BY_ID, POTIONS } from './relics.js';
import { encounterFor } from './enemies.js';
import { nodeById, generateMap } from './mapgen.js';
import { startCombat, playCard, endTurn, needsTarget, canPlay, usePotion } from './engine.js';
import { newRun, runRng, gainGold, potionSlots, saveRun, loadRun, clearSave, runScore } from './runstate.js';
import { combatHtml, mapHtml, titleHtml, rewardHtml, panelHtml, overlayHtml, esc, cardHtml } from './render.js';
import { sfx, setMuted, startAmbience } from './audio.js';
import { stageShot } from './staging.js';

const app = document.getElementById('app');
const G = {
  screen: 'title', run: null, combat: null, selected: null, arcTarget: null,
  log: [], pops: [], banner: '', overlay: null, confirmEnd: false, hitUid: null,
  reward: null, shop: null, event: null, toast: '', muted: false,
  seedDraft: dailySeed(), ascDraft: false, hasSave: !!loadRun(), overlayReturn: null,
};
let rng = new Rng(12345);
const shot = new URLSearchParams(location.search).get('shot');

function fitStage() {
  const stage = document.getElementById('stage');
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${s})`;
}
addEventListener('resize', fitStage);

function render() {
  let html = '';
  if (G.screen === 'title') html = titleHtml(G);
  else if (G.screen === 'map') html = mapHtml(G);
  else if (G.screen === 'combat') html = combatHtml(G);
  else if (G.screen === 'reward') html = rewardHtml(G);
  else if (G.screen === 'panel') html = panelHtml(G, G.panel.title, G.panel.body, G.panel.actions);
  else if (G.screen === 'end') html = endHtml();
  app.innerHTML = html + overlayHtml(G) + (G.toast ? `<div class="toast">${esc(G.toast)}</div>` : '');
  fitStage();
  drawArc();
}
function toast(msg) { G.toast = msg; render(); setTimeout(() => { G.toast = ''; render(); }, 2400); }
function say(msg) { G.log.push(msg); }

function drawArc() {
  const svg = document.getElementById('arc');
  if (!svg || G.selected === null || G.screen !== 'combat') return;
  const cards = app.querySelectorAll('.hand .card');
  const cardEl = cards[G.selected];
  const enemies = app.querySelectorAll('.enemy');
  const targetEl = enemies[G.arcTarget ?? 0];
  if (!cardEl || !targetEl) return;
  const stage = document.getElementById('stage').getBoundingClientRect();
  const scale = stage.width / 1280;
  const rel = el => { const r = el.getBoundingClientRect();
    return { x: (r.left + r.width / 2 - stage.left) / scale, y: (r.top + r.height / 2 - stage.top) / scale, top: (r.top - stage.top) / scale }; };
  const a = rel(cardEl), b = rel(targetEl);
  const midY = Math.min(a.top, b.y) - 90;
  const ty = b.top + 118;
  svg.innerHTML = `<path d="M ${a.x} ${a.top} Q ${(a.x + b.x) / 2} ${midY} ${b.x} ${ty}"
      fill="none" stroke="#ef476f" stroke-width="5" stroke-dasharray="11 8" stroke-linecap="round"/>
    <circle cx="${b.x}" cy="${ty}" r="15" fill="none" stroke="#ef476f" stroke-width="5"/>
    <circle cx="${b.x}" cy="${ty}" r="5" fill="#ef476f"/>`;
}

function applyEvents(events) {
  for (const ev of events) {
    if (ev.t === 'dmg') { G.pops.push({ uid: ev.uid, text: `-${ev.amount}`, cls: '' }); G.hitUid = ev.uid; sfx.hit(ev.amount >= 14); }
    if (ev.t === 'hurt') { G.pops.push({ x: 120, y: 300, text: ev.amount ? `-${ev.amount}` : 'BLOCKED', cls: 'hurt' }); if (ev.amount) sfx.hurt(); else sfx.block(); }
    if (ev.t === 'block') { G.pops.push({ x: 120, y: 330, text: `⛨ ${ev.amount}`, cls: 'blockpop' }); sfx.block(); }
    if (ev.t === 'heal' && ev.amount) G.pops.push({ x: 130, y: 280, text: `+${ev.amount} ♥`, cls: 'healpop' });
    if (ev.t === 'kill') say(`${ev.name} sinks beneath the flood.`);
    if (ev.t === 'phase') { G.banner = 'THE BOSS ENRAGES'; say(`${ev.name} enrages: +3 Strength, +15 Block.`); setTimeout(() => { G.banner = ''; render(); }, 2200); }
    if (ev.t === 'summon') say(`A ${ev.name} answers the call!`);
    if (ev.t === 'charge') say('It is charging something enormous…');
    if (ev.t === 'pstatus') say(`You are ${ev.status} (${ev.n}).`);
    if (ev.t === 'newturn') { G.banner = `TURN ${ev.turn}`; sfx.tide(); setTimeout(() => { G.banner = ''; render(); }, 1100); }
  }
  render();
  // place uid pops over their enemy, then clear after the animation
  for (const pop of G.pops) {
    if (pop.uid === undefined || pop.x !== undefined) continue;
    const el = app.querySelector(`[data-uid="${pop.uid}"]`);
    if (el) { pop.x = el.offsetLeft + 70 + Math.random() * 50; pop.y = 210 + Math.random() * 30; }
  }
  render();
  setTimeout(() => { G.pops = []; G.hitUid = null; if (G.screen === 'combat') render(); }, 1200);
}

function beginRun(seed, ascension) {
  G.run = newRun(seed || dailySeed(), ascension);
  rng = runRng(G.run, 'voyage');
  G.screen = 'map'; G.log = []; G.selected = null;
  saveRun(G.run, 'map');
  sfx.tide(); startAmbience();
  render();
}
function toMap() {
  G.screen = 'map'; G.combat = null; G.selected = null; G.confirmEnd = false;
  saveRun(G.run, 'map'); render();
}
function enterNode(id) {
  const run = G.run, node = nodeById(run.map, id);
  const here = run.atNode === null ? run.map.startId : run.atNode;
  if (!nodeById(run.map, here).next.includes(id) || node.done) return;
  run.atNode = id; run.visited.push(id); node.done = true;
  run.floor = node.row + 1;
  rng = runRng(run, `node-${id}`);
  if (['battle', 'elite', 'boss'].includes(node.type)) {
    const ids = encounterFor(rng, run.act, run.floor, node.type);
    G.combat = startCombat(run, ids, rng, node.type);
    G.screen = 'combat'; G.selected = null; G.confirmEnd = false;
    G.log = [node.type === 'boss' ? 'The water goes very quiet…' :
      node.type === 'elite' ? 'An elite toll-keeper bars the canal!' : 'Beasts rise from the flooded street!'];
    G.banner = node.type === 'boss' ? '☠ BOSS ☠' : '';
    setTimeout(() => { G.banner = ''; render(); }, 1600);
    sfx.tide();
  } else if (node.type === 'rest') restPanel();
  else if (node.type === 'shop') openShop();
  else if (node.type === 'event') openEvent();
  else if (node.type === 'treasure') openTreasure();
  render();
}
function combatWon() {
  const run = G.run, kind = G.combat.kind;
  run.kills += G.combat.enemies.length;
  if (run.relics.includes('ember-heart')) run.hp = Math.min(run.maxHp, run.hp + 4);
  sfx.win();
  if (kind === 'boss') {
    if (run.act >= 2) return endRun(true);
    run.act = 2; run.floor = 0; run.atNode = null; run.visited = [];
    run.map = generateMap(runRng(run, 'act2'), 2);
    run.hp = Math.min(run.maxHp, run.hp + 18);
    G.panel = { title: '✦ Act I settled',
      body: `<p>The Auditor Prime dissolves into wet ink. You heal <b>18 HP</b> and sail deeper,
        where the Mother of Tides is already turning in her sleep.</p>`,
      actions: '<button class="btn" data-act="to-map">Sail into Act II</button>' };
    G.screen = 'panel'; saveRun(run, 'map'); return render();
  }
  const gold = gainGold(run, kind === 'elite' ? rng.int(38, 55) : rng.int(14, 26));
  const unowned = RELICS.filter(r => !run.relics.includes(r.id));
  const relic = (kind === 'elite' || rng.chance(0.14)) && unowned.length ? rng.pick(unowned).id : null;
  if (relic) run.relics.push(relic);
  let potion = null;
  if (rng.chance(0.35) && run.potions.length < potionSlots(run)) {
    potion = rng.pick(POTIONS).id; run.potions.push(potion);
  }
  G.reward = { gold, cards: rewardPool(rng, 3), relic, potion };
  G.screen = 'reward'; G.combat = null;
  saveRun(run, 'map'); sfx.coin(); render();
}
function endRun(victory) {
  G.victory = victory; G.screen = 'end'; G.combat = null;
  clearSave(); G.hasSave = false;
  if (victory) sfx.win(); else sfx.lose();
  render();
}
function endHtml() {
  const run = G.run;
  const deck = run.deck.map(d => `<span class="deck-chip">${esc(cardView(d).name)}</span>`).join('');
  return panelHtml(G, G.victory ? '✦ THE LEDGER BALANCES' : '☠ THE FLOOD TAKES ANOTHER',
    `<p>${G.victory
      ? 'Both bosses settled. The star-market reopens at dawn, and your name is written in gold ink.'
      : 'Your lantern gutters out on floor ' + run.floor + ' of Act ' + run.act + '. The ledger closes — but a new voyage is one click away.'}</p>
     <div class="summary-grid">
       <div><b>${runScore(run, G.victory)}</b><span>SCORE</span></div>
       <div><b>${run.act}</b><span>ACT REACHED</span></div>
       <div><b>${run.floor}</b><span>FLOOR</span></div>
       <div><b>${run.kills}</b><span>BEASTS SUNK</span></div>
       <div><b>${run.cardsPlayed}</b><span>VERSES PLAYED</span></div>
       <div><b>${run.relics.length}</b><span>RELICS</span></div>
     </div>
     <p style="font-size:14px;letter-spacing:2px">FINAL DECK (${run.deck.length}) · SEED ${esc(run.seed)}</p>
     <div class="deck-strip">${deck}</div>`,
    `<button class="btn" data-act="newrun-same">↻ Sail the same seed again</button>
     <button class="btn alt" data-act="to-title">Title</button>`);
}
function restPanel() {
  const heal = Math.round(G.run.maxHp * 0.3);
  G.panel = { title: '☾ A quiet mooring',
    body: `<p>Paper lanterns bob in still water. Rest, or hone a verse by lantern-light.</p>
      <div class="choice-row">
        <button class="choice" data-act="rest-heal"><b>♥ Rest</b><span>Heal ${heal} HP (30% of max).</span></button>
        <button class="choice" data-act="rest-upgrade"><b>✎ Hone</b><span>Upgrade a card in your deck, permanently.</span></button>
      </div>`, actions: '' };
  G.screen = 'panel';
}
function openShop() {
  const run = G.run;
  const discount = run.relics.includes('star-coin') ? 0.8 : 1;
  G.shop = {
    cards: rewardPool(rng, 3).map(id => ({ id, price: Math.round(rng.int(45, 85) * discount), sold: false })),
    relic: (() => { const u = RELICS.filter(r => !run.relics.includes(r.id));
      return u.length ? { id: rng.pick(u).id, price: Math.round(150 * discount), sold: false } : null; })(),
    potion: { id: rng.pick(POTIONS).id, price: Math.round(35 * discount), sold: false },
    removePrice: Math.round(75 * discount), removed: false,
  };
  shopPanel();
}
function shopPanel() {
  const run = G.run, s = G.shop;
  const cardItems = s.cards.map((item, i) => `<div class="shop-item">
    ${cardHtml({ id: item.id, up: false }, { act: 'shop-card', arg: i, unplayable: item.sold || run.gold < item.price })}
    <div class="price">${item.sold ? 'SOLD' : `◎ ${item.price}`}</div></div>`).join('');
  const relicItem = s.relic ? `<button class="choice" data-act="shop-relic" ${s.relic.sold || run.gold < s.relic.price ? 'disabled style="opacity:.45"' : ''}>
    <b>${RELIC_BY_ID[s.relic.id].glyph} ${esc(RELIC_BY_ID[s.relic.id].name)}</b>
    <span>${esc(RELIC_BY_ID[s.relic.id].text)}</span><div class="price">${s.relic.sold ? 'SOLD' : `◎ ${s.relic.price}`}</div></button>` : '';
  G.panel = { title: '◎ The Toll-Keeper\'s Stall',
    body: `<p>"Verses, relics, draughts — and I\'ll burn a page of your ledger, for a price." You hold <b style="color:#ffd166">◎ ${run.gold}</b>.</p>
      <div class="shop-grid">${cardItems}</div>
      <div class="choice-row">${relicItem}
        <button class="choice" data-act="shop-potion" ${s.potion.sold || run.gold < s.potion.price ? 'disabled style="opacity:.45"' : ''}>
          <b>${esc(POTIONS.find(p => p.id === s.potion.id).name)}</b><span>${esc(POTIONS.find(p => p.id === s.potion.id).text)}</span>
          <div class="price">${s.potion.sold ? 'SOLD' : `◎ ${s.potion.price}`}</div></button>
        <button class="choice" data-act="shop-remove" ${s.removed || run.gold < s.removePrice ? 'disabled style="opacity:.45"' : ''}>
          <b>✕ Purge a verse</b><span>Remove one card from your deck forever. Lean decks win.</span>
          <div class="price">${s.removed ? 'DONE' : `◎ ${s.removePrice}`}</div></button>
      </div>`,
    actions: '<button class="btn alt" data-act="to-map">Leave the stall</button>' };
  G.screen = 'panel';
}
const EVENTS = [
  { title: '? The Drowned Post Office', body: 'A clerk with gills offers to deliver a letter you have not written yet.',
    choices: [
      { label: '✒ Write it in Ink', hint: 'Gain a random upgraded card.', apply(run) { const id = rewardPool(rng, 1)[0]; run.deck.push({ id, up: true }); return `The reply arrives instantly: ${cardView({ id, up: true }).name} joins your deck.`; } },
      { label: '◎ Pay the postage', hint: 'Pay 30 gold, heal 16 HP.', apply(run) { if (run.gold < 30) return 'You cannot afford the postage.'; run.gold -= 30; run.hp = Math.min(run.maxHp, run.hp + 16); return 'Warm soup and dry socks. +16 HP.'; } }] },
  { title: '? A Shrine of Paper Moons', body: 'Hundreds of paper moons turn slowly above black water.',
    choices: [
      { label: '☾ Pray', hint: 'Gain a relic, lose 6 HP.', apply(run) { const u = RELICS.filter(r => !run.relics.includes(r.id)); run.hp = Math.max(1, run.hp - 6); if (!u.length) return 'The moons are silent.'; const r = rng.pick(u); run.relics.push(r.id); return `${r.name} drifts into your hands. -6 HP.`; } },
      { label: '⚓ Sail on', hint: 'Gain 25 gold from a floating purse.', apply(run) { const g = gainGold(run, 25); return `A purse, still dry inside. +${g} gold.`; } }] },
  { title: '? The Gambler\'s Raft', body: '"Double or nothing, captain. The tide decides."',
    choices: [
      { label: '◎ Gamble 40 gold', hint: '50%: gain 90. 50%: lose it.', apply(run) { if (run.gold < 40) return 'Not enough gold to gamble.'; run.gold -= 40; if (rng.chance(0.5)) { run.gold += 90; return 'The tide loves you. +90 gold.'; } return 'The raft laughs and drifts away. -40 gold.'; } },
      { label: '✕ Decline', hint: 'Heal 8 HP instead.', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 8); return 'A quiet moment. +8 HP.'; } }] },
  { title: '? Sunken Library', body: 'Shelves of swollen books. One page is still legible.',
    choices: [
      { label: '▤ Read it', hint: 'Upgrade a random card.', apply(run) { const plain = run.deck.filter(d => !d.up); if (!plain.length) return 'Every verse already shines.'; const d = rng.pick(plain); d.up = true; return `${cardView(d).name} is rewritten in gold.`; } },
      { label: '♨ Burn for warmth', hint: 'Heal 12 HP, gain 1 Ink relic progress (gold +20).', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 12); const g = gainGold(run, 20); return `Warmth and a coin in the ashes. +12 HP, +${g} gold.`; } }] },
];
function openEvent() {
  G.event = rng.pick(EVENTS);
  G.panel = { title: G.event.title, body: `<p>${esc(G.event.body)}</p>
    <div class="choice-row">${G.event.choices.map((ch, i) =>
      `<button class="choice" data-act="event-choice" data-arg="${i}"><b>${esc(ch.label)}</b><span>${esc(ch.hint)}</span></button>`).join('')}</div>`,
    actions: '' };
  G.screen = 'panel';
}
function openTreasure() {
  const run = G.run;
  const unowned = RELICS.filter(r => !run.relics.includes(r.id));
  const gold = gainGold(run, rng.int(30, 55));
  let relicText = 'The chest holds only wet confetti.';
  if (unowned.length) { const r = rng.pick(unowned); run.relics.push(r.id); relicText = `${r.glyph} <b>${esc(r.name)}</b> — ${esc(r.text)}`; }
  sfx.coin();
  G.panel = { title: '✦ A sunken strongbox',
    body: `<p>It opens with a sigh of bubbles. Inside: <b style="color:#ffd166">◎ ${gold} gold</b>.</p><p style="margin-top:10px">${relicText}</p>`,
    actions: '<button class="btn" data-act="to-map">Pocket it and sail</button>' };
  G.screen = 'panel'; saveRun(run, 'map');
}

function tryPlay(index, targetIdx = null) {
  const c = G.combat; if (!c || c.over) return;
  const inst = c.hand[index]; if (!inst) return;
  if (!canPlay(c, inst)) { toast('Not enough energy for that verse.'); return; }
  if (needsTarget(inst) && targetIdx === null) {
    G.selected = G.selected === index ? null : index;
    G.arcTarget = Math.max(0, c.enemies.findIndex(e => !e.dead));
    sfx.select(); render(); return;
  }
  const name = cardView(inst).name;
  const events = playCard(c, G.run, index, targetIdx ?? 0, rng);
  G.run.cardsPlayed++;
  G.selected = null; G.confirmEnd = false;
  say(`You play ${name}.`);
  sfx.card();
  applyEvents(events);
  if (c.over && c.won) setTimeout(combatWon, 750);
  else if (c.over) setTimeout(() => endRun(false), 750);
}
function doEndTurn() {
  const c = G.combat; if (!c || c.over) return;
  if (c.energy > 0 && !G.confirmEnd) { G.confirmEnd = true; render(); return; }
  G.confirmEnd = false; G.selected = null;
  const events = endTurn(c, G.run, rng);
  applyEvents(events);
  if (c.over && c.won) setTimeout(combatWon, 750);
  else if (c.over) setTimeout(() => endRun(false), 750);
}

let suppressClick = false, dragStart = null;
app.addEventListener('pointerdown', e => {
  const card = e.target.closest('.hand .card');
  if (card) dragStart = { index: [...app.querySelectorAll('.hand .card')].indexOf(card), y: e.clientY, x: e.clientX };
});
app.addEventListener('pointerup', e => {
  if (!dragStart) return;
  const dy = dragStart.y - e.clientY;
  const index = dragStart.index; dragStart = null;
  if (dy > 75 && G.screen === 'combat') {
    suppressClick = true;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const enemyEl = el && el.closest ? el.closest('.enemy') : null;
    const c = G.combat;
    if (needsTarget(c.hand[index])) {
      const living = c.enemies.map((en, i) => i).filter(i => !c.enemies[i].dead);
      const target = enemyEl ? Number(enemyEl.dataset.arg) : living[0];
      G.selected = index; tryPlay(index, target);
    } else tryPlay(index);
  }
});
app.addEventListener('click', e => {
  if (suppressClick) { suppressClick = false; return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act, arg = el.dataset.arg;
  startAmbience();
  if (act === 'newrun') {
    const seed = document.getElementById('seed-input')?.value.trim();
    beginRun(seed, document.getElementById('asc-input')?.checked);
  }
  else if (act === 'newrun-same') beginRun(G.run.seed, G.run.ascension);
  else if (act === 'continue') {
    const saved = loadRun();
    if (saved) { G.run = saved.run; rng = runRng(G.run, 'continue'); G.screen = 'map'; render(); }
  }
  else if (act === 'to-title') { G.screen = 'title'; G.hasSave = !!loadRun(); render(); }
  else if (act === 'to-map') toMap();
  else if (act === 'node') enterNode(Number(arg));
  else if (act === 'card') tryPlay(Number(arg));
  else if (act === 'enemy') { if (G.selected !== null) tryPlay(G.selected, Number(arg)); }
  else if (act === 'endturn') doEndTurn();
  else if (act === 'potion') {
    if (G.screen !== 'combat') return;
    const id = G.run.potions.splice(Number(arg), 1)[0];
    sfx.potion(); applyEvents(usePotion(G.combat, G.run, id));
    if (G.combat.over && G.combat.won) setTimeout(combatWon, 750);
  }
  else if (act === 'reward-card') {
    const id = G.reward.cards[Number(arg)];
    G.run.deck.push({ id, up: false }); sfx.coin();
    toast(`${cardView({ id, up: false }).name} added to your deck.`);
    setTimeout(toMap, 650);
  }
  else if (act === 'reward-skip') { gainGold(G.run, 15); sfx.coin(); toMap(); }
  else if (act === 'rest-heal') {
    G.run.hp = Math.min(G.run.maxHp, G.run.hp + Math.round(G.run.maxHp * 0.3));
    G.panel = { title: '☾ Rested', body: `<p>You wake to gulls and flat water. HP ${G.run.hp}/${G.run.maxHp}.</p>`,
      actions: '<button class="btn" data-act="to-map">Sail on</button>' };
    saveRun(G.run, 'map'); render();
  }
  else if (act === 'rest-upgrade') { G.overlay = 'upgrade'; render(); }
  else if (act === 'shop-card') {
    const item = G.shop.cards[Number(arg)];
    if (!item.sold && G.run.gold >= item.price) {
      G.run.gold -= item.price; item.sold = true;
      G.run.deck.push({ id: item.id, up: false }); sfx.coin(); shopPanel(); render();
    }
  }
  else if (act === 'shop-relic') {
    const s = G.shop.relic;
    if (s && !s.sold && G.run.gold >= s.price) { G.run.gold -= s.price; s.sold = true; G.run.relics.push(s.id); sfx.coin(); shopPanel(); render(); }
  }
  else if (act === 'shop-potion') {
    const s = G.shop.potion;
    if (!s.sold && G.run.gold >= s.price && G.run.potions.length < potionSlots(G.run)) {
      G.run.gold -= s.price; s.sold = true; G.run.potions.push(s.id); sfx.potion(); shopPanel(); render();
    } else if (G.run.potions.length >= potionSlots(G.run)) toast('Your potion belt is full.');
  }
  else if (act === 'shop-remove') { G.overlay = 'remove'; render(); }
  else if (act === 'event-choice') {
    const result = G.event.choices[Number(arg)].apply(G.run);
    if (G.run.hp <= 0) return endRun(false);
    G.panel = { title: G.event.title, body: `<p>${esc(result)}</p>`,
      actions: '<button class="btn" data-act="to-map">Sail on</button>' };
    saveRun(G.run, 'map'); render();
  }
  else if (act === 'pick-deck') {
    const i = Number(arg);
    if (G.overlay === 'upgrade') {
      if (G.run.deck[i].up) { toast('That verse is already upgraded.'); return; }
      G.run.deck[i].up = true; G.overlay = null;
      G.panel = { title: '✎ Honed', body: `<p>${esc(cardView(G.run.deck[i]).name)} gleams in the lantern-light.</p>`,
        actions: '<button class="btn" data-act="to-map">Sail on</button>' };
      saveRun(G.run, 'map'); render();
    } else if (G.overlay === 'remove') {
      const [gone] = G.run.deck.splice(i, 1);
      G.run.gold -= G.shop.removePrice; G.shop.removed = true; G.overlay = null;
      toast(`${cardView(gone).name} burns to ash.`);
      shopPanel(); render();
    }
  }
  else if (act === 'deck') { G.overlay = 'deck'; render(); }
  else if (act === 'help') { G.overlay = 'help'; render(); }
  else if (act === 'pause') { G.overlay = 'pause'; render(); }
  else if (act === 'mute') { G.muted = !G.muted; setMuted(G.muted); render(); }
  else if (act === 'close-overlay') { G.overlay = null; render(); }
  else if (act === 'save-quit') { G.overlay = null; if (G.run) saveRun(G.run, 'map'); G.screen = 'title'; G.hasSave = !!loadRun(); render(); }
  else if (act === 'abandon') { G.overlay = null; clearSave(); G.hasSave = false; G.screen = 'title'; render(); }
});
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  const k = e.key.toLowerCase();
  if (k === 'escape') {
    if (G.overlay) { G.overlay = null; render(); }
    else if (G.selected !== null) { G.selected = null; render(); }
    else if (G.run) { G.overlay = 'pause'; render(); }
  } else if (k === 'm') { G.muted = !G.muted; setMuted(G.muted); render(); }
  else if (k === 'h') { G.overlay = G.overlay === 'help' ? null : 'help'; render(); }
  else if (G.screen === 'combat' && !G.overlay) {
    if (k === 'e' || k === ' ') { e.preventDefault(); doEndTurn(); }
    else if (/^[1-9]$/.test(k)) tryPlay(Number(k) - 1);
  }
});

if (shot && stageShot(Number(shot), G)) {
  rng = new Rng(hashSeed('shot'));
  render();
} else {
  render();
}
