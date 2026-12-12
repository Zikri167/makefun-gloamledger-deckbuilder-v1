// Rendering: builds each screen's HTML from game state. Clicks are data-act attributes
// handled by the controller in main.js.
import { cardView, CARD_TYPES } from './cards.js';
import { RELIC_BY_ID, POTION_BY_ID } from './relics.js';
import { intentLabel } from './enemies.js';
import { currentMove, tideNow, tideAhead, STATUS_META, canPlay } from './engine.js';
import { tideName, tideHint } from './tide.js';
import { NODE_META, nodeById } from './mapgen.js';
import { enemyArt, captainArt, backdropArt } from './art.js';

export const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
export function richText(text) { return esc(text).replace(/(\d+)/g, '<b>$1</b>'); }

export function cardHtml(inst, opts = {}) {
  const c = cardView(inst);
  const meta = CARD_TYPES[c.type];
  const rot = opts.rot || 0;
  return `<button class="card ${opts.big ? 'big' : ''} ${opts.selected ? 'selected' : ''} ${opts.unplayable ? 'unplayable' : ''}"
    style="transform:rotate(${rot}deg) translateY(${Math.abs(rot) * 2.2}px)" data-act="${opts.act || 'card'}" data-arg="${opts.arg ?? ''}"
    title="${esc(c.name)} — ${esc(c.text)}">
    <span class="cost">${opts.cost ?? c.cost}</span>
    <div class="cname">${esc(c.name)}</div>
    <div class="art" style="background:linear-gradient(150deg,${meta.color},#14295e)">${c.glyph}</div>
    <span class="ribbon" style="background:${meta.color}">${meta.label}${c.rarity !== 'common' ? ' · ' + c.rarity.toUpperCase() : ''}</span>
    <div class="ctext">${richText(c.text)}</div>
    ${opts.key ? `<span class="key">${opts.key}</span>` : ''}
  </button>`;
}
export function topbar(run, opts = {}) {
  const relics = run.relics.map(id => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.glyph}</span>`;
  }).join('');
  const potions = run.potions.map((id, i) => {
    const p = POTION_BY_ID[id];
    return `<button class="potion" data-act="potion" data-arg="${i}" ${opts.combat ? '' : 'disabled'}
      title="${esc(p.name)} — ${esc(p.text)}">${p.glyph}</button>`;
  }).join('');
  return `<div class="topbar">
    <div class="logo">GLOAMLEDGER<small>THE DROWNED STAR-MARKET</small></div>
    <span class="pill">ACT ${run.act} <span class="sub">Floor ${run.floor}</span></span>
    <span class="pill hp-pill">♥ ${run.hp}<span class="sub">/${run.maxHp}</span></span>
    <span class="pill gold-pill">◎ ${run.gold} <span class="sub">gold</span></span>
    <button class="pill" data-act="deck" title="View your deck">▤ Deck ${run.deck.length}</button>
    <div class="relic-row">${relics}${potions}</div>
    <button class="icon-btn" data-act="help" title="Help (H)">?</button>
    <button class="icon-btn" data-act="mute" title="Mute (M)">${opts.muted ? '✕' : '♫'}</button>
    <button class="icon-btn" data-act="pause" title="Pause (Esc)">❚❚</button>
  </div>`;
}
function statusChips(statuses, bad = true) {
  return Object.entries(statuses).filter(([, n]) => n > 0).map(([k, n]) => {
    const m = STATUS_META[k]; if (!m) return '';
    return `<span class="chip ${bad ? 'bad' : ''}" title="${m.label}: ${m.hint}">${m.icon} ${m.label} ${n}</span>`;
  }).join('');
}
function tidePanel(c) {
  const v = tideNow(c), name = tideName(v);
  const cells = [-2, -1, 0, 1, 2].map(x => {
    let cls = '';
    if (x === 0 && v === 0) cls = 'mid';
    else if (v > 0 && x > 0 && x <= v) cls = 'on-flood';
    else if (v < 0 && x < 0 && x >= v) cls = 'on-ebb';
    return `<i class="${cls}"></i>`;
  }).join('');
  const next = [1, 2].map(n => {
    const t = tideAhead(c, n);
    return `<span class="${t > 0 ? 'f' : t < 0 ? 'e' : ''}">${tideName(t)} ${t > 0 ? '+' + t : t}</span>`;
  }).join('');
  return `<div class="tide-panel">
    <div class="tide-title">☰ THE TIDE · TURN ${c.turn}</div>
    <div class="tide-now ${name.toLowerCase()}">${name} ${v > 0 ? '+' + v : v}</div>
    <div class="tide-hint">${tideHint(v)}</div>
    <div class="tide-gauge">${cells}</div>
    <div class="tide-next"><span style="background:none">NEXT</span>${next}</div>
  </div>`;
}
export function combatHtml(G) {
  const { run, combat: c } = G;
  const living = c.enemies.filter(e => !e.dead);
  const incoming = living.reduce((sum, e) => {
    const m = currentMove(e);
    return sum + (m.k === 'atk' ? (m.v + e.strength) * (m.hits || 1) : 0);
  }, 0);
  const enemies = c.enemies.filter(e => !e.dead).map(e => {
    const m = currentMove(e), intent = intentLabel(m, e.strength);
    const lethal = m.k === 'atk' && (m.v + e.strength) * (m.hits || 1) >= run.hp + c.block;
    const pct = Math.max(0, Math.round(e.hp / e.maxHp * 100));
    return `<div class="enemy ${e.tier === 'boss' ? 'boss' : ''} ${G.selected !== null ? 'targetable' : ''} ${G.hitUid === e.uid ? 'hit' : ''}"
      data-act="enemy" data-arg="${c.enemies.indexOf(e)}" data-uid="${e.uid}">
      <div class="intent ${m.k === 'atk' ? 'atk' : m.k === 'charge' ? 'charge' : ''} ${lethal ? 'lethal' : ''}"
        title="Intent: ${m.k}"><span class="ic">${intent.icon}</span><span class="num">${intent.text}</span></div>
      ${enemyArt(e, e.uid)}
      <div class="nameplate">${esc(e.name)}${e.tier === 'elite' ? ' ♛' : ''}</div>
      <div class="hpbar"><i style="width:${pct}%"></i><b>♥ ${Math.max(0, e.hp)} / ${e.maxHp}</b></div>
      ${e.tier === 'boss' ? `<div class="phasebar"><i style="width:${pct}%"></i></div>
        <div class="chip" style="margin-top:4px">PHASE ${e.phase}${e.phase === 2 ? ' · ENRAGED +3 STR' : ' · enrages at half HP'}</div>` : ''}
      <div class="status-row">${e.block ? `<span class="chip">⛨ Block ${e.block}</span>` : ''}
        ${e.strength ? `<span class="chip bad">▲ Strength ${e.strength}</span>` : ''}${statusChips(e.statuses)}</div>
    </div>`;
  }).join('');
  const n = c.hand.length;
  const hand = c.hand.map((inst, i) => cardHtml(inst, {
    arg: i, key: i + 1, rot: (i - (n - 1) / 2) * 3.2,
    selected: G.selected === i, unplayable: !canPlay(c, inst),
    cost: c.freeFirst ? 0 : undefined,
  })).join('');
  const powers = Object.entries(c.powers).filter(([, v]) => v > 0)
    .map(([k, v]) => `<span class="chip">✎ ${k === 'versePlus' ? 'Verses +2' : k === 'inkPerTurn' ? '+1 Ink/turn' : k === 'blockPerTurn' ? '+3 Block/turn' : 'Tide doubled'}${v > 1 ? ' ×' + v : ''}</span>`).join('');
  const pops = G.pops.map(p => `<div class="pop ${p.cls || ''} ${p.static ? 'static' : ''}" style="left:${p.x}px;top:${p.y}px">${esc(p.text)}</div>`).join('');
  return `${backdropArt()}
  <div class="screen">
    ${topbar(run, { combat: true, muted: G.muted })}
    <div class="field">
      ${tidePanel(c)}
      <div class="log">${G.log.slice(-4).map(l => `<div>${esc(l)}</div>`).join('')}</div>
      <div class="player-zone">
        ${captainArt()}
        <div class="nameplate">THE LANTERN CAPTAIN</div>
        <div class="hpbar"><i style="width:${Math.max(0, run.hp / run.maxHp * 100)}%"></i><b>♥ ${run.hp} / ${run.maxHp}</b></div>
        <div>${c.block ? `<span class="block-badge">⛨ BLOCK ${c.block}</span>` : ''}</div>
        <div class="status-row">${powers}${statusChips(c.playerStatuses)}</div>
      </div>
      <div class="enemies">${enemies}</div>
      ${G.banner ? `<div class="turn-banner">${esc(G.banner)}</div>` : ''}
      <svg id="arc" viewBox="0 0 1280 720"></svg>
      ${pops}
    </div>
    <div class="hand-zone">
      <div class="energy-orb"><div class="orb"><b>${c.energy}/${c.maxEnergy}</b></div>
        <div class="lbl">ENERGY</div>
        <div class="energy-dots">${Array.from({ length: c.maxEnergy }, (_, i) => `<i class="${i < c.energy ? 'on' : ''}"></i>`).join('')}</div>
        <div class="ink-meter">✒ INK ${c.ink}</div></div>
      <div class="pile draw"><div class="stack">${c.drawPile.length}</div><div class="lbl">DECK</div></div>
      <div class="hand">${hand || '<p style="font-size:20px;padding-bottom:90px">No cards in hand — end the turn.</p>'}</div>
      <div class="pile discard"><div class="stack">${c.discard.length}</div><div class="lbl">DISCARD</div></div>
      <button class="end-turn" data-act="endturn">${G.confirmEnd ? 'END ANYWAY?' : 'END TURN'}
        <small>${incoming ? `⚔ ${incoming} incoming · ` : ''}press E</small></button>
    </div>
  </div>`;
}
export function mapHtml(G) {
  const { run } = G, map = run.map;
  const pos = n => ({ x: 330 + n.col * 215, y: 632 - (n.row + 1) * 59 });
  const here = run.atNode === null ? map.startId : run.atNode;
  const reachable = new Set(nodeById(map, here).next);
  let lines = '';
  for (const n of map.nodes) for (const id of n.next) {
    const a = pos(n), b = pos(nodeById(map, id));
    const vi = run.visited.indexOf(n.id);
    const walked = vi >= 0 && run.visited[vi + 1] === id;
    lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
      stroke="${walked ? '#ffd166' : 'rgba(142,202,230,.4)'}" stroke-width="${walked ? 5 : 2.6}" stroke-dasharray="${walked ? '' : '7 6'}"/>`;
  }
  const nodes = map.nodes.map(n => {
    const p = pos(n), meta = NODE_META[n.type];
    const cls = ['map-node', n.type === 'boss' ? 'boss' : '',
      reachable.has(n.id) && !n.done ? 'reachable' : '', n.done ? 'done' : '', n.id === here ? 'here' : ''].join(' ');
    return `<button class="${cls}" style="left:${p.x}px;top:${p.y}px;border-color:${meta.color}"
      data-act="node" data-arg="${n.id}" title="${meta.label}">${meta.icon}</button>`;
  }).join('');
  const legend = Object.values(NODE_META).map(m =>
    `<div><span style="color:${m.color};font-size:19px">${m.icon}</span> ${m.label}</div>`).join('');
  return `${backdropArt()}<div class="screen">${topbar(run, { muted: G.muted })}
    <div class="map-wrap">
      <svg class="map-svg" viewBox="0 0 1280 672" preserveAspectRatio="none">${lines}</svg>
      ${nodes}
      <div class="map-legend"><b>CHART OF ACT ${run.act}</b>${legend}
        <div style="color:#7bf1a8">◯ you are here</div></div>
      <div class="map-title"><h2>Choose your canal</h2>
        <p>Seed ${esc(run.seed)} · every route ends at the boss.<br>Glowing moorings are reachable now.</p></div>
    </div></div>`;
}
export function titleHtml(G) {
  return `${backdropArt()}<div class="screen"><div class="center-panel" style="background:none;border:none;box-shadow:none">
    <div class="title-sub">A ROGUELIKE DECKBUILDER OF THE DROWNED STAR-MARKET</div>
    <div class="title-logo">GLOAMLEDGER</div>
    <p style="font-size:19px;max-width:760px;margin:10px auto">Sail a lantern-barge through flooded constellations.
      Draft verses, read the <b style="color:#38e1ff">Tide</b>, bank <b style="color:#e9d5ff">Ink</b>,
      and settle your account with the Auditor — or drown trying. Death is permanent; the ledger remembers.</p>
    <div class="howto">
      <div><b>☰ Ride the Tide</b>Flood turns empower Verses. Ebb turns empower Shelter &amp; Rites. The forecast shows two turns ahead — plan around it.</div>
      <div><b>⚔ Read intents</b>Every beast telegraphs its next move in a huge bubble. Block the 17, race the charger, soak before you strike.</div>
      <div><b>✦ Build the deck</b>Draft 1 of 3 after fights, upgrade at rests, purge at shops, scribble relics in the margins. Two acts, two bosses.</div>
    </div>
    <div class="seed-row"><label>Run seed <input id="seed-input" value="${esc(G.seedDraft)}" maxlength="24"></label>
      <label><input type="checkbox" id="asc-input" ${G.ascDraft ? 'checked' : ''}> High Water (harder, +score)</label></div>
    <div>
      <button class="btn" data-act="newrun">⚓ SET SAIL — NEW RUN</button>
      ${G.hasSave ? '<button class="btn alt" data-act="continue">↻ CONTINUE VOYAGE</button>' : ''}
      <button class="btn ghost" data-act="help">? HOW TO PLAY</button>
    </div>
    <p style="font-size:14px;color:#bcd6ff">Mouse + keyboard · <span class="kbd">1</span>–<span class="kbd">9</span> play cards ·
      <span class="kbd">E</span> end turn · <span class="kbd">Esc</span> pause · works fully offline</p>
  </div></div>`;
}
export function rewardHtml(G) {
  const { run, reward } = G;
  const cards = reward.cards.map((id, i) =>
    cardHtml({ id, up: false }, { big: true, act: 'reward-card', arg: i })).join('');
  const relic = reward.relic ? `<div class="pill" style="font-size:19px;padding:9px 20px">
    ${RELIC_BY_ID[reward.relic].glyph} RELIC: ${esc(RELIC_BY_ID[reward.relic].name)} — ${esc(RELIC_BY_ID[reward.relic].text)}</div>` : '';
  const deckStrip = run.deck.slice(-14).map(d =>
    `<span class="deck-chip">${esc(cardView(d).name)}</span>`).join('');
  return `${backdropArt()}<div class="screen">${topbar(run, { muted: G.muted })}
   <div class="center-panel" style="width:1020px">
    <h2>✦ Spoils of the canal</h2>
    <p>You gain <b style="color:#ffd166">◎ ${reward.gold} gold</b>${reward.potion ? ` and a <b>${esc(POTION_BY_ID[reward.potion].name)}</b>` : ''}.
      Draft <b>one verse</b> into your ledger — or skip to keep the deck lean.</p>
    <div style="margin-top:10px">${relic}</div>
    <div class="reward-cards">${cards}</div>
    <button class="btn ghost" data-act="reward-skip">Skip — take ◎ 15 gold instead</button>
    <div class="deck-strip"><span style="font-size:14px;letter-spacing:2px">YOUR DECK (${run.deck.length}):</span>${deckStrip}</div>
   </div></div>`;
}
export function panelHtml(G, title, body, actions = '') {
  return `${backdropArt()}<div class="screen">${topbar(G.run, { muted: G.muted })}
    <div class="center-panel"><h2>${title}</h2>${body}<div>${actions}</div></div></div>`;
}
export function overlayHtml(G) {
  if (!G.overlay) return '';
  if (G.overlay === 'help') return `<div class="overlay"><div class="center-panel"><h2>How to keep the ledger</h2>
    <div class="help-list">
      <div>🃏 Click a card (or press <span class="kbd">1</span>–<span class="kbd">9</span>), then click a beast to strike it. Shelter/Rite cards play at once. Dragging a card upward also plays it.</div>
      <div>☰ <b>The Tide</b> turns each round: Flood = Verses hit harder, Ebb = Shelter/Rites grow. Two future tides are always shown.</div>
      <div>✒ <b>Ink</b> banks between turns. Spend it on Inkstorm, Still Water and friends.</div>
      <div>⚔ Intent bubbles show exactly what each beast does next. <b>Soaked</b> +2 per hit · <b>Kindled</b> burns · <b>Marked</b> +2 per hit · <b>Brittle</b> halves Block.</div>
      <div>🗺 Sail the branching chart: battles, elites, rests (heal or upgrade), shops (buy/purge), events, treasure — then the boss. Two acts. Permadeath.</div>
      <div><span class="kbd">E</span> end turn · <span class="kbd">Esc</span> pause/cancel · <span class="kbd">M</span> mute · potions are clickable in the top bar.</div>
    </div><button class="btn" data-act="close-overlay">Back to the water</button></div></div>`;
  if (G.overlay === 'pause') return `<div class="overlay"><div class="center-panel"><h2>❚❚ Becalmed</h2>
    <p>Seed ${esc(G.run.seed)} · Act ${G.run.act} · Floor ${G.run.floor} · Deck ${G.run.deck.length} cards.
    Your voyage auto-saves at every mooring.</p>
    <button class="btn" data-act="close-overlay">Resume</button>
    <button class="btn alt" data-act="save-quit">Save &amp; title</button>
    <button class="btn ghost" data-act="abandon">Abandon run</button></div></div>`;
  if (G.overlay === 'deck' || G.overlay === 'upgrade' || G.overlay === 'remove') {
    const pick = G.overlay !== 'deck';
    const list = G.run.deck.map((d, i) => {
      const c = cardView(d);
      return `<button class="mini-card ${pick ? 'pickable' : ''}" data-act="${pick ? 'pick-deck' : 'noop'}" data-arg="${i}">
        <b>${esc(c.name)}</b><span>${CARD_TYPES[c.type].label} · cost ${c.cost}</span><br><span>${esc(c.text)}</span></button>`;
    }).join('');
    const title = G.overlay === 'deck' ? `▤ Your ledger (${G.run.deck.length} cards)`
      : G.overlay === 'upgrade' ? '☾ Upgrade which verse?' : '◎ Purge which verse?';
    return `<div class="overlay"><div class="center-panel" style="width:920px"><h2>${title}</h2>
      <div class="deck-list">${list}</div>
      <button class="btn ghost" data-act="close-overlay">${pick ? 'Not now' : 'Close'}</button></div></div>`;
  }
  return '';
}
