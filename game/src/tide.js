// The Tide: a forecastable wave. Flood empowers Verses, Ebb empowers Shelter/Rites.
export function tideSequence(rng, length = 24) {
  const seq = [];
  let phase = rng.next() * Math.PI * 2;
  for (let i = 0; i < length; i++) {
    const v = Math.round(Math.sin(phase + i * 0.85) * 2);
    seq.push(Math.max(-2, Math.min(2, v)));
  }
  if (!seq.some(v => v >= 1)) seq[1] = 2;
  if (!seq.some(v => v <= -1)) seq[3] = -2;
  return seq;
}
export function tideName(v) { return v >= 1 ? 'FLOOD' : v <= -1 ? 'EBB' : 'SLACK'; }
export function tideBonus(v, type, amp = 0) {
  const mag = Math.abs(v) + (v !== 0 ? amp : 0);
  if (v >= 1 && type === 'verse') return mag;
  if (v <= -1 && (type === 'shelter' || type === 'rite')) return mag;
  return 0;
}
export function tideHint(v) {
  if (v >= 1) return `Verses +${v} damage`;
  if (v <= -1) return `Shelter/Rite +${-v}`;
  return 'Calm water';
}
