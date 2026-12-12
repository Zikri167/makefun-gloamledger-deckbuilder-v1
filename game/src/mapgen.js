// Branching canal map: rows of moorings, edges you can sail, boss at the far end.
export const NODE_META = {
  battle: { icon: '⚔', label: 'Battle', color: '#e4572e' },
  elite: { icon: '♛', label: 'Elite', color: '#f2c14e' },
  rest: { icon: '☾', label: 'Rest', color: '#2a9d8f' },
  shop: { icon: '◎', label: 'Shop', color: '#e9c46a' },
  event: { icon: '?', label: 'Event', color: '#9b7ede' },
  treasure: { icon: '✦', label: 'Treasure', color: '#ffd166' },
  boss: { icon: '☠', label: 'BOSS', color: '#ef476f' },
  start: { icon: '⚓', label: 'Start', color: '#8ecae6' },
};
export function generateMap(rng, act = 1) {
  const rows = 9;
  const nodes = [];
  let uid = 0;
  const add = (row, col, type) => { const n = { id: uid++, row, col, type, next: [], done: false }; nodes.push(n); return n; };
  const start = add(-1, 1.5, 'start');
  const grid = [];
  for (let r = 0; r < rows; r++) {
    const count = r === 0 ? 3 : rng.int(3, 4);
    const rowNodes = [];
    for (let c = 0; c < count; c++) {
      let type = 'battle';
      const roll = rng.next();
      if (r === 4) type = rng.chance(0.6) ? 'treasure' : 'event';
      else if (r === rows - 1) type = 'rest';
      else if (r > 1 && roll < 0.13) type = 'elite';
      else if (roll < 0.28) type = 'event';
      else if (roll < 0.40) type = 'rest';
      else if (roll < 0.52) type = 'shop';
      else if (roll < 0.58) type = 'treasure';
      rowNodes.push(add(r, c + (4 - count) / 2, type));
    }
    grid.push(rowNodes);
  }
  const boss = add(rows, 1.5, 'boss');
  const link = (a, b) => { if (!a.next.includes(b.id)) a.next.push(b.id); };
  for (const n of grid[0]) link(start, n);
  for (let r = 0; r < rows - 1; r++) {
    for (const n of grid[r]) {
      const targets = grid[r + 1].filter(m => Math.abs(m.col - n.col) <= 1.6);
      link(n, rng.pick(targets.length ? targets : grid[r + 1]));
      if (rng.chance(0.55)) link(n, rng.pick(targets.length ? targets : grid[r + 1]));
    }
    // guarantee every node in the next row is reachable from somewhere
    for (const m of grid[r + 1]) {
      if (!grid[r].some(n => n.next.includes(m.id))) {
        const near = [...grid[r]].sort((a, b) => Math.abs(a.col - m.col) - Math.abs(b.col - m.col))[0];
        link(near, m);
      }
    }
  }
  for (const n of grid[rows - 1]) link(n, boss);
  return { nodes, startId: start.id, bossId: boss.id, rows, act };
}
export function nodeById(map, id) { return map.nodes.find(n => n.id === id); }
export function bossReachable(map) {
  const seen = new Set([map.startId]); const queue = [map.startId];
  while (queue.length) {
    const n = nodeById(map, queue.shift());
    for (const id of n.next) if (!seen.has(id)) { seen.add(id); queue.push(id); }
  }
  return seen.has(map.bossId);
}
