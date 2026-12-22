// room.js — draws the whole study as one hand-built SVG frame.
// Every interactive object is a <g class="hotspot" data-id="..."> with a
// hover halo and a name tag, so the room reads at a glance and in screenshots.

function books(x, y, n, seed) {
  const cols = ['#7a3b2e', '#2e5a6b', '#6b5a2e', '#4a2e5a', '#2e6b45', '#8a5a2b', '#5a2e3b'];
  let out = '', cx = x;
  for (let i = 0; i < n; i++) {
    const w = 13 + ((seed * (i + 3)) % 9), h = 52 + ((seed * (i + 7)) % 22);
    out += `<rect x="${cx}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="${cols[(i + seed) % cols.length]}"/>` +
      `<rect x="${cx + 2}" y="${y - h + 7}" width="${w - 4}" height="3" fill="#e8d9ae" opacity=".65"/>`;
    cx += w + 3;
  }
  return out;
}

function hotspot(id, label, x, y, w, h, inner, done) {
  return `<g class="hotspot${done ? ' done' : ''}" data-id="${id}" tabindex="0" role="button" aria-label="${label}">
    <rect class="halo" x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="14"
      fill="rgba(240,198,109,.10)" stroke="#f0c66d" stroke-width="2.5" stroke-dasharray="7 5"/>
    ${inner}
    <g class="tag"><rect x="${x + w / 2 - 62}" y="${y - 34}" width="124" height="24" rx="12" fill="rgba(20,13,7,.92)" stroke="#d9a441"/>
    <text x="${x + w / 2}" y="${y - 17}" text-anchor="middle" font-size="14" fill="#f3e9d2" font-family="Georgia,serif">${label}</text></g>
  </g>`;
}

export function renderRoom(s) {
  const lockIcon = (open, x, y, label) => `
    <g><circle cx="${x}" cy="${y}" r="17" fill="${open ? '#2e5a34' : '#4a2418'}" stroke="${open ? '#8fd18a' : '#d9a441'}" stroke-width="2.5"/>
    <text x="${x}" y="${y + 6}" text-anchor="middle" font-size="16">${open ? '✓' : '🔒'}</text>
    <text x="${x}" y="${y + 34}" text-anchor="middle" font-size="11.5" fill="#c9b896" font-family="Georgia,serif">${label}</text></g>`;

  const stars = [[70, 90], [130, 60], [185, 120], [95, 170], [215, 75], [160, 200], [55, 230]]
    .map(([x, y], i) => `<circle class="star" style="animation-delay:${i * .4}s" cx="${x}" cy="${y}" r="2.4" fill="#ffeeb8"/>`).join('');
  const dust = [[420, 300], [700, 240], [900, 330], [560, 420], [1020, 260]]
    .map(([x, y], i) => `<circle class="dust" style="animation-delay:${i * 1.3}s" cx="${x}" cy="${y}" r="2" fill="#f3e9d2" opacity=".35"/>`).join('');

  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid meet" aria-label="Clockmaker's study">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4b3621"/><stop offset="1" stop-color="#33241a"/></linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5a4023"/><stop offset="1" stop-color="#2c1e11"/></linearGradient>
    <radialGradient id="lampGlow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/>
      <stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
    <radialGradient id="moonGlow"><stop offset="0" stop-color="#bcd6ff" stop-opacity=".4"/>
      <stop offset="1" stop-color="#bcd6ff" stop-opacity="0"/></radialGradient>
    <linearGradient id="doorWood" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#6b4a26"/><stop offset=".5" stop-color="#7d5830"/><stop offset="1" stop-color="#5a3d20"/></linearGradient>
  </defs>

  <rect width="1280" height="560" fill="url(#wall)"/>
  ${Array.from({ length: 9 }, (_, i) => `<rect x="${i * 160}" y="0" width="3" height="560" fill="#2c1e11" opacity=".5"/>`).join('')}
  <rect y="545" width="1280" height="16" fill="#241a12"/>
  <polygon points="0,560 1280,560 1280,720 0,720" fill="url(#floor)"/>
  ${Array.from({ length: 7 }, (_, i) => `<line x1="${i * 210 - 80}" y1="720" x2="${i * 190 + 60}" y2="560" stroke="#241a12" stroke-width="3" opacity=".6"/>`).join('')}
  <ellipse cx="640" cy="668" rx="330" ry="42" fill="#6e2f2a"/>
  <ellipse cx="640" cy="668" rx="290" ry="34" fill="none" stroke="#d9a441" stroke-width="3" opacity=".7"/>
  <ellipse cx="640" cy="668" rx="220" ry="24" fill="none" stroke="#e8d9ae" stroke-width="2" opacity=".5"/>
  ${dust}

  ${hotspot('window', 'Window', 36, 46, 216, 330, `
    <rect x="36" y="46" width="216" height="330" rx="90" fill="#16233d" stroke="#6b4f2e" stroke-width="10"/>
    <circle cx="150" cy="220" r="150" fill="url(#moonGlow)" pointer-events="none"/>
    ${stars}
    <circle cx="182" cy="118" r="30" fill="#f4ead0"/><circle cx="170" cy="110" r="26" fill="#16233d" opacity=".25"/>
    <line x1="144" y1="46" x2="144" y2="376" stroke="#6b4f2e" stroke-width="8"/>
    <line x1="36" y1="220" x2="252" y2="220" stroke="#6b4f2e" stroke-width="8"/>
    <path d="M36 376 q108 -34 216 0 l0 14 l-216 0 z" fill="#4a3520"/>
    <text x="144" y="412" text-anchor="middle" font-size="15" fill="#c9b896" font-style="italic" font-family="Georgia,serif">moonlight, no way out</text>`)}

  ${hotspot('shelf', 'Bookshelf', 286, 120, 196, 430, `
    <rect x="286" y="120" width="196" height="430" fill="#3a2817" stroke="#241a12" stroke-width="6"/>
    ${[218, 316, 414, 512].map((y) => `<rect x="296" y="${y}" width="176" height="10" fill="#241a12"/>`).join('')}
    ${books(302, 218, 9, 3)}${books(302, 316, 8, 5)}${books(302, 414, 9, 7)}${books(302, 512, 7, 11)}
    <circle cx="440" cy="482" r="24" fill="#2e5a6b"/><path d="M418 470 q22 -12 44 0 M418 494 q22 12 44 0 M440 458 v48" stroke="#bcd6ff" fill="none" stroke-width="2"/>
    <text x="440" y="540" text-anchor="middle" font-size="12" fill="#c9b896" font-family="Georgia,serif">globe</text>`)}

  ${hotspot('painting', 'Painting', 516, 84, 196, 150, `
    <rect x="516" y="84" width="196" height="150" fill="#1d2b3d" stroke="#d9a441" stroke-width="9"/>
    <circle cx="660" cy="128" r="17" fill="#f4ead0"/>
    <path d="M524 214 L592 140 L640 188 L676 152 L704 214 Z" fill="#2e4a3a"/>
    <path d="M524 226 q90 -20 180 0" stroke="#8fb8d8" stroke-width="5" fill="none"/>
    <text x="614" y="112" text-anchor="middle" font-size="21" fill="#f0c66d" font-family="Georgia,serif">★ ★ ★ ★ ★ ★ ★</text>
    <text x="614" y="256" text-anchor="middle" font-size="13.5" fill="#c9b896" font-style="italic" font-family="Georgia,serif">“Seven stars over still water”</text>`)}

  ${hotspot('clock', 'Grandfather clock', 566, 262, 148, 308, `
    <rect x="566" y="262" width="148" height="308" rx="10" fill="#4a3018" stroke="#241a12" stroke-width="5"/>
    <circle cx="640" cy="330" r="52" fill="#f0e2c4" stroke="#d9a441" stroke-width="6"/>
    ${Array.from({ length: 12 }, (_, i) => {
      const a = i * Math.PI / 6;
      return `<line x1="${640 + 42 * Math.sin(a)}" y1="${330 - 42 * Math.cos(a)}" x2="${640 + 48 * Math.sin(a)}" y2="${330 - 48 * Math.cos(a)}" stroke="#3a2c18" stroke-width="3"/>`;
    }).join('')}
    <line x1="640" y1="330" x2="${640 + 30 * Math.sin(7.42 * Math.PI / 6)}" y2="${330 - 30 * Math.cos(7.42 * Math.PI / 6)}" stroke="#241a12" stroke-width="6" stroke-linecap="round"/>
    <line x1="640" y1="330" x2="${640 + 44 * Math.sin(25 * Math.PI / 30)}" y2="${330 - 44 * Math.cos(25 * Math.PI / 30)}" stroke="#241a12" stroke-width="4" stroke-linecap="round"/>
    <circle cx="640" cy="330" r="6" fill="#b8862b"/>
    <rect x="596" y="396" width="88" height="140" rx="8" fill="#2c1e11" stroke="#6b4f2e" stroke-width="3"/>
    <g class="pendulum${s.clockWound ? '' : ' stopped'}">
      <line x1="640" y1="396" x2="640" y2="492" stroke="#d9a441" stroke-width="4"/>
      <circle cx="640" cy="500" r="21" fill="#d9a441" stroke="#8a6420" stroke-width="3"/></g>
    <text x="640" y="592" text-anchor="middle" font-size="14" fill="#c9b896" font-family="Georgia,serif">${s.clockWound ? 'ticking again!' : 'stopped at 7:25'}</text>`)}

  ${hotspot('desk', 'Desk & drawer', 742, 392, 238, 178, `
    <circle class="lamp-glow" cx="772" cy="392" r="130" fill="url(#lampGlow)" pointer-events="none"/>
    <rect x="742" y="452" width="238" height="18" fill="#5a3d20"/>
    <rect x="756" y="470" width="16" height="100" fill="#3a2817"/><rect x="950" y="470" width="16" height="100" fill="#3a2817"/>
    <rect x="800" y="470" width="150" height="62" rx="6" fill="${s.drawerOpen ? '#2c1e11' : '#4a3018'}" stroke="#241a12" stroke-width="4"/>
    <rect x="852" y="494" width="46" height="12" rx="6" fill="#d9a441"/>
    <text x="875" y="552" text-anchor="middle" font-size="13" fill="#c9b896" font-family="Georgia,serif">${s.drawerOpen ? 'drawer open' : 'keypad drawer 🔢'}</text>
    <path d="M756 452 L772 398 L788 452 Z" fill="#2e5a45"/><rect x="750" y="448" width="44" height="8" fill="#241a12"/>
    <circle cx="772" cy="404" r="11" fill="#ffd98a"/>
    <rect x="892" y="428" width="64" height="24" rx="3" fill="#e8d9ae" transform="rotate(-4 924 440)"/>
    <path d="M900 438 h48 M900 446 h38" stroke="#8a7450" stroke-width="2.5"/>
    <circle cx="824" cy="438" r="13" fill="none" stroke="#b8862b" stroke-width="4"/>
    <path d="M824 425 v-12 M812 418 h24" stroke="#b8862b" stroke-width="4"/>`)}

  ${hotspot('safe', 'Wall safe', 756, 150, 150, 150, `
    <rect x="756" y="150" width="150" height="150" rx="12" fill="#37404a" stroke="#141a20" stroke-width="6"/>
    <rect x="772" y="166" width="118" height="118" rx="9" fill="${s.safeOpen ? '#10161c' : '#46525e'}" stroke="#141a20" stroke-width="4"/>
    ${s.safeOpen
      ? '<text x="831" y="232" text-anchor="middle" font-size="15" fill="#5a6a76" font-family="Georgia,serif">empty</text>'
      : `<circle cx="831" cy="216" r="30" fill="none" stroke="#d9a441" stroke-width="6"/>
         <circle cx="831" cy="216" r="7" fill="#d9a441"/>
         ${[0, 60, 120, 180, 240, 300].map((d) => `<line x1="831" y1="216" x2="${831 + 28 * Math.cos(d * Math.PI / 180)}" y2="${216 + 28 * Math.sin(d * Math.PI / 180)}" stroke="#d9a441" stroke-width="5"/>`).join('')}
         <rect x="792" y="258" width="78" height="17" rx="4" fill="#10161c"/>
         <text x="831" y="271" text-anchor="middle" font-size="12" fill="#9fe8a8" font-family="monospace">• • • •</text>`}
    <text x="831" y="324" text-anchor="middle" font-size="13.5" fill="#c9b896" font-family="Georgia,serif">${s.safeOpen ? 'safe open' : '4-digit safe'}</text>`)}

  ${hotspot('cabinet', 'Cabinet', 936, 330, 92, 240, `
    <rect x="936" y="330" width="92" height="240" rx="8" fill="#3f2c1a" stroke="#241a12" stroke-width="5"/>
    <rect x="948" y="346" width="68" height="96" fill="${s.cabinetOpen ? '#1d140c' : '#543c22'}" stroke="#241a12" stroke-width="3"/>
    <rect x="948" y="456" width="68" height="96" fill="#543c22" stroke="#241a12" stroke-width="3"/>
    ${s.cabinetOpen ? '<text x="982" y="400" text-anchor="middle" font-size="13" fill="#8a7450" font-family="Georgia,serif">scratched…</text>' : '<circle cx="1006" cy="394" r="6" fill="#d9a441"/>'}
    <circle cx="1006" cy="504" r="6" fill="#d9a441"/>
    <text x="982" y="592" text-anchor="middle" font-size="13" fill="#c9b896" font-family="Georgia,serif">${s.cabinetOpen ? 'cabinet open' : 'locked cabinet'}</text>`)}

  ${hotspot('plant', 'Fern', 492, 470, 66, 100, `
    <path d="M525 520 q-34 -44 -12 -74 M525 520 q0 -52 22 -78 M525 520 q36 -38 14 -70 M525 520 q-44 -22 -46 -52 M525 520 q44 -18 48 -48"
      stroke="#3f7a4a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M500 520 h50 l-7 50 h-36 z" fill="#8a4a2e"/>`)}

  ${hotspot('rug', 'Rug', 430, 622, 420, 76, `
    <rect x="430" y="622" width="420" height="76" fill="transparent"/>
    ${!s.rugLifted ? '<text x="640" y="650" text-anchor="middle" font-size="17" fill="#f0c66d" font-family="Georgia,serif">✦ something glints under the rug ✦</text>' : ''}`)}

  ${hotspot('door', 'Brass door', 1052, 96, 196, 474, `
    <rect x="1052" y="96" width="196" height="474" rx="10" fill="url(#doorWood)" stroke="#241a12" stroke-width="7"/>
    <rect x="1074" y="120" width="152" height="180" rx="8" fill="none" stroke="#4a3018" stroke-width="6"/>
    <rect x="1074" y="330" width="152" height="210" rx="8" fill="none" stroke="#4a3018" stroke-width="6"/>
    ${s.doorReady ? '<rect class="door-ready" x="1052" y="96" width="196" height="474" rx="10" fill="none" stroke="#f0c66d" stroke-width="5"/>' : ''}
    <circle cx="1150" cy="150" r="26" fill="none" stroke="#d9a441" stroke-width="5"/>
    <text x="1150" y="160" text-anchor="middle" font-size="24">⚙</text>
    ${lockIcon(s.drawerOpen, 1096, 240, 'drawer')}
    ${lockIcon(s.clockWound, 1150, 240, 'mechanism')}
    ${lockIcon(s.doorUnlocked, 1204, 240, 'golden key')}
    <circle cx="1086" cy="356" r="13" fill="#d9a441" stroke="#8a6420" stroke-width="3"/>
    <rect x="1118" y="404" width="64" height="86" rx="10" fill="#2c1e11" stroke="#d9a441" stroke-width="3"/>
    <text x="1150" y="440" text-anchor="middle" font-size="30">${s.doorUnlocked ? '🗝' : '🔑'}</text>
    <text x="1150" y="472" text-anchor="middle" font-size="12.5" fill="#c9b896" font-family="Georgia,serif">golden keyhole</text>
    <text x="1150" y="596" text-anchor="middle" font-size="15" fill="#f0c66d" font-family="Georgia,serif">THE WAY OUT →</text>`)}

  <g font-family="Georgia,serif">
    <rect x="330" y="52" width="150" height="46" rx="6" fill="#e8d9ae" transform="rotate(-3 405 75)"/>
    <text x="405" y="72" text-anchor="middle" font-size="14" fill="#5a4630" transform="rotate(-3 405 75)">Ezra Vane,</text>
    <text x="405" y="90" text-anchor="middle" font-size="14" fill="#5a4630" transform="rotate(-3 405 75)">clockmaker · est. 1962</text>
  </g>
  </svg>`;
}
