// Original inline-SVG art: constellation beasts (star joints joined by faint lines)
// and the lantern-barge captain. No image files anywhere.
function stars(seed, n, w, h, hue) {
  let s = seed * 7919 + 13, out = '';
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const pts = [];
  for (let i = 0; i < n; i++) pts.push([20 + rnd() * (w - 40), 18 + rnd() * (h - 50)]);
  for (let i = 1; i < pts.length; i++)
    out += `<line x1="${pts[i - 1][0]}" y1="${pts[i - 1][1]}" x2="${pts[i][0]}" y2="${pts[i][1]}" stroke="hsla(${hue},80%,75%,.45)" stroke-width="1.4"/>`;
  for (const [x, y] of pts)
    out += `<circle cx="${x}" cy="${y}" r="3.2" fill="#fff7d6"/><circle cx="${x}" cy="${y}" r="6.5" fill="hsla(${hue},90%,70%,.25)"/>`;
  return out;
}
const SHAPES = {
  crab: '<ellipse cx="100" cy="105" rx="58" ry="40"/><circle cx="34" cy="78" r="24"/><circle cx="166" cy="78" r="24"/><path d="M55 138 L30 162 M80 144 L66 168 M120 144 L134 168 M145 138 L170 162" stroke-width="9" fill="none"/>',
  eel: '<path d="M25 130 Q70 55 105 105 T180 70" stroke-width="30" fill="none" stroke-linecap="round"/><circle cx="178" cy="68" r="20"/>',
  moth: '<ellipse cx="58" cy="80" rx="48" ry="30" transform="rotate(-28 58 80)"/><ellipse cx="142" cy="80" rx="48" ry="30" transform="rotate(28 142 80)"/><ellipse cx="100" cy="108" rx="17" ry="46"/><path d="M92 66 Q74 34 52 30 M108 66 Q126 34 148 30" stroke-width="5" fill="none"/>',
  wraith: '<path d="M100 22 Q152 55 148 118 L136 158 L120 128 L102 160 L84 128 L66 158 L54 116 Q50 52 100 22Z"/><circle cx="100" cy="52" r="17" fill="#0b1026"/>',
  hound: '<ellipse cx="96" cy="102" rx="60" ry="34"/><circle cx="158" cy="76" r="25"/><path d="M146 58 L138 28 L162 48 M62 128 L50 164 M86 132 L84 166 M122 130 L130 164" stroke-width="10" fill="none"/>',
  choir: '<circle cx="58" cy="70" r="24"/><circle cx="104" cy="52" r="28"/><circle cx="148" cy="74" r="22"/><path d="M34 158 Q58 92 82 158 M78 164 Q104 84 130 164 M124 158 Q148 96 172 158Z"/>',
  squid: '<path d="M100 18 Q152 40 146 96 L54 96 Q48 40 100 18Z"/><path d="M62 96 Q52 140 36 158 M84 98 Q82 146 70 166 M104 98 Q110 146 102 168 M126 96 Q140 140 156 156" stroke-width="11" fill="none" stroke-linecap="round"/>',
  gargoyle: '<path d="M100 44 L150 66 L138 146 L62 146 L50 66Z"/><path d="M52 70 L12 34 L30 96 M148 70 L188 34 L170 96Z"/><path d="M74 44 L64 16 L92 34 M126 44 L136 16 L108 34Z"/>',
  comet: '<circle cx="138" cy="66" r="34"/><path d="M116 88 L22 156 L58 118 L14 122 L78 96 L30 84 L102 66Z"/>',
  ghoul: '<ellipse cx="100" cy="112" rx="40" ry="52"/><circle cx="100" cy="48" r="27"/><path d="M64 96 L22 138 M136 96 L178 138" stroke-width="13" fill="none" stroke-linecap="round"/>',
  warden: '<rect x="58" y="52" width="84" height="104" rx="16"/><circle cx="100" cy="36" r="24"/><path d="M58 78 L20 118 M142 78 L180 118" stroke-width="15" fill="none" stroke-linecap="round"/><rect x="82" y="86" width="36" height="44" rx="6" fill="#0b1026" opacity=".55"/>',
  leviathan: '<path d="M14 128 Q60 52 118 78 Q168 100 188 58 L196 112 Q150 158 84 150 Q34 144 14 128Z"/><path d="M70 72 L58 34 L94 58 M118 74 L118 34 L146 66Z"/>',
  auditor: '<path d="M100 14 L158 58 L146 164 L54 164 L42 58Z"/><circle cx="100" cy="70" r="30" fill="#0b1026"/><path d="M42 84 L8 128 M158 84 L192 128" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M66 122 H134 M66 140 H134" stroke="#0b1026" stroke-width="6" opacity=".5"/>',
  mother: '<path d="M100 10 Q168 44 160 116 Q156 164 100 172 Q44 164 40 116 Q32 44 100 10Z"/><path d="M40 110 Q4 128 16 162 M160 110 Q196 128 184 162" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="100" cy="66" r="26" fill="#0b1026"/>',
};
export function enemyArt(enemy, seed = 1) {
  const body = SHAPES[enemy.shape] || SHAPES.wraith;
  const eyeY = enemy.shape === 'crab' ? 92 : 70;
  return `<svg viewBox="0 0 200 180" class="enemy-svg" aria-label="${enemy.name}">
    <ellipse cx="100" cy="168" rx="66" ry="9" fill="rgba(0,0,0,.45)"/>
    <g fill="hsl(${enemy.hue},52%,34%)" stroke="hsl(${enemy.hue},75%,62%)" stroke-width="3" stroke-linejoin="round">${body}</g>
    ${stars(seed + enemy.hue, 7, 200, 170, enemy.hue)}
    <circle cx="84" cy="${eyeY}" r="6" fill="#ffd166"/><circle cx="116" cy="${eyeY}" r="6" fill="#ffd166"/>
    <circle cx="84" cy="${eyeY}" r="2.6" fill="#1a1033"/><circle cx="116" cy="${eyeY}" r="2.6" fill="#1a1033"/>
    <path d="M86 ${eyeY + 22} Q100 ${eyeY + 30} 114 ${eyeY + 22}" stroke="#ffd166" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}
export function captainArt() {
  return `<svg viewBox="0 0 200 210" class="captain-svg" aria-label="The Lantern Captain">
    <ellipse cx="100" cy="198" rx="62" ry="9" fill="rgba(0,0,0,.5)"/>
    <path d="M100 58 Q142 78 138 150 L146 192 L54 192 L62 150 Q58 78 100 58Z" fill="#173a5e" stroke="#7fd1c0" stroke-width="3"/>
    <path d="M62 150 Q100 132 138 150 L146 192 L54 192Z" fill="#0f2a47"/>
    <circle cx="100" cy="44" r="27" fill="#f2c9a0" stroke="#8a5a33" stroke-width="3"/>
    <path d="M66 40 Q100 6 134 40 L142 30 Q100 -6 58 30Z" fill="#d9a441" stroke="#8a5a33" stroke-width="3"/>
    <circle cx="90" cy="44" r="3.4" fill="#1a1033"/><circle cx="110" cy="44" r="3.4" fill="#1a1033"/>
    <path d="M90 58 Q100 64 110 58" stroke="#8a5a33" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M136 104 L168 84" stroke="#f2c9a0" stroke-width="11" stroke-linecap="round"/>
    <g><rect x="156" y="52" width="30" height="38" rx="7" fill="#2b1c08" stroke="#ffd166" stroke-width="3"/>
    <circle cx="171" cy="71" r="10" fill="#ffd166"/><circle cx="171" cy="71" r="19" fill="rgba(255,209,102,.28)"/></g>
    <rect x="70" y="104" width="44" height="56" rx="5" fill="#f4e3bb" stroke="#8a5a33" stroke-width="3" transform="rotate(-7 92 132)"/>
    <path d="M78 120 H106 M78 133 H106 M78 146 H98" stroke="#7b5ea7" stroke-width="3.4"/>
  </svg>`;
}
export function backdropArt() {
  let stars = '', lanterns = '', roofs = '';
  let s = 424243;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let i = 0; i < 110; i++)
    stars += `<circle cx="${(rnd() * 1280).toFixed(0)}" cy="${(rnd() * 330).toFixed(0)}" r="${(0.8 + rnd() * 1.7).toFixed(1)}" fill="#dbeafe" opacity="${(0.35 + rnd() * 0.6).toFixed(2)}"/>`;
  for (let i = 0; i < 9; i++) {
    const x = 40 + i * 150 + rnd() * 40, y = 60 + rnd() * 90;
    lanterns += `<line x1="${x}" y1="0" x2="${x}" y2="${y}" stroke="rgba(255,209,102,.35)"/>
      <rect x="${x - 9}" y="${y}" width="18" height="24" rx="6" fill="#3a2a10" stroke="#ffd166"/>
      <circle cx="${x}" cy="${y + 12}" r="6" fill="#ffd166"/><circle cx="${x}" cy="${y + 12}" r="20" fill="rgba(255,209,102,.13)"/>`;
  }
  for (let i = 0; i < 8; i++) {
    const x = i * 175 - 30, w = 150 + rnd() * 60, h = 90 + rnd() * 110;
    roofs += `<path d="M${x} 720 L${x} ${720 - h} L${x + w / 2} ${660 - h} L${x + w} ${720 - h} L${x + w} 720Z" fill="rgba(9,18,44,.72)"/>
      <rect x="${x + w * 0.3}" y="${700 - h}" width="13" height="17" fill="rgba(255,209,102,.5)"/>
      <rect x="${x + w * 0.62}" y="${716 - h}" width="11" height="14" fill="rgba(127,209,192,.45)"/>`;
  }
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a1030"/><stop offset=".55" stop-color="#14295e"/><stop offset="1" stop-color="#0d3b4c"/>
    </linearGradient></defs>
    <rect width="1280" height="720" fill="url(#sky)"/>
    <circle cx="1120" cy="92" r="44" fill="#f4e3bb"/><circle cx="1104" cy="80" r="40" fill="#101c48"/>
    ${stars}${roofs}${lanterns}
    <path d="M0 560 Q160 538 320 560 T640 560 T960 560 T1280 560 L1280 720 L0 720Z" fill="rgba(13,84,104,.55)"/>
    <path d="M0 592 Q200 574 420 592 T860 592 T1280 592" stroke="rgba(127,209,192,.5)" stroke-width="3" fill="none"/>
    <path d="M0 640 Q240 622 480 640 T960 640 T1280 640" stroke="rgba(127,209,192,.32)" stroke-width="3" fill="none"/>
  </svg>`;
}
