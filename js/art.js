/* YeneLijoch — illustration kit.
   Every picture is drawn in SVG so the app works offline and stays tiny.
   Scenes use a 800 x 500 canvas. Interactive things are wrapped in
   <g class="hot" data-w="wordKey"> so tapping them teaches a word. */
const Art = (() => {
  const P = {
    skin: ['#7b4a2b', '#8f5b36', '#5f3920', '#a46b42'],
    hair: '#1b120c', grey: '#cfc8c0',
    green: '#2f8f5b', yellow: '#f5c542', red: '#d9473c',
    white: '#fffdf5', clay: '#3a2218', clayL: '#5a3726',
    wood: '#9a6634', woodD: '#5e3b1a', ink: '#2a1a12',
    blue: '#3a7bd5', sky: '#bfe6ff',
  };

  const hot = (w, inner, extra = '') => `<g class="hot" data-w="${w}" ${extra}>${inner}</g>`;
  const g = (t, inner, cls = '') => `<g transform="${t}"${cls ? ` class="${cls}"` : ''}>${inner}</g>`;

  /* Woven "tibeb" border used on traditional clothes */
  function tibeb(x, y, w, h) {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${P.yellow}"/>`;
    const step = h * 1.2;
    for (let i = 0; i * step < w - 1; i++) {
      const c = i % 3 === 0 ? P.green : i % 3 === 1 ? P.red : '#2c6fbf';
      s += `<path d="M${x + i * step} ${y + h} l${step / 2} ${-h} l${step / 2} ${h}z" fill="${c}"/>`;
    }
    return s;
  }

  /* ---------- People ---------- */
  function person(o = {}) {
    const {
      x = 0, y = 0, s = 1, skin = P.skin[0], outfit = P.white, hair = 'afro',
      dress = true, netela = false, flip = false, armL = 'down', armR = 'down',
      sit = false, mouth = 'smile', pants = '#3b4a6b', hairColor = P.hair, eyes = 'open',
    } = o;
    const A = {
      down: [-30, -74], up: [-40, -192], out: [-64, -122], hold: [-4, -98],
      wave: [-52, -184], give: [-64, -104], mouth: [-6, -148], hip: [-30, -82],
    };
    const sleeve = netela ? P.white : outfit;
    const arm = (side, kind) => {
      const k = A[kind] || A.down;
      const sx = side * 20, ex = side === -1 ? k[0] : -k[0];
      return `<path d="M${sx} -124 Q${(sx + ex) / 2 + side * 6} ${(-124 + k[1]) / 2 + 6} ${ex} ${k[1]}" stroke="${sleeve}" stroke-width="12" fill="none" stroke-linecap="round"/>` +
        `<circle cx="${ex}" cy="${k[1]}" r="6.5" fill="${skin}"/>`;
    };
    let back = '', front = '';
    // hair behind head
    if (hair === 'afro' || hair === 'grey') back += `<circle cx="0" cy="-168" r="31" fill="${hair === 'grey' ? P.grey : hairColor}"/>`;
    if (hair === 'puffs') back += `<circle cx="-22" cy="-184" r="14" fill="${hairColor}"/><circle cx="22" cy="-184" r="14" fill="${hairColor}"/>`;
    if (hair === 'hood') back += `<circle cx="0" cy="-163" r="32" fill="${P.white}" stroke="#e6dccb" stroke-width="2"/>`;
    if (hair === 'braids') back += `<path d="M-24 -160 q-6 30 -2 40 M24 -160 q6 30 2 40" stroke="${hairColor}" stroke-width="7" stroke-linecap="round" fill="none"/>`;

    // legs
    const ly = sit ? -30 : -58;
    const legs = `<rect x="-14" y="${ly}" width="11" height="${-ly}" rx="5" fill="${dress ? skin : pants}"/>` +
      `<rect x="3" y="${ly}" width="11" height="${-ly}" rx="5" fill="${dress ? skin : pants}"/>` +
      `<ellipse cx="-9" cy="-2" rx="10" ry="5" fill="#3d2a1e"/><ellipse cx="9" cy="-2" rx="10" ry="5" fill="#3d2a1e"/>`;
    const stool = sit ? `<rect x="-36" y="-40" width="72" height="9" rx="3" fill="${P.wood}"/><rect x="-30" y="-32" width="7" height="32" fill="${P.woodD}"/><rect x="23" y="-32" width="7" height="32" fill="${P.woodD}"/>` : '';

    // body
    let body = '';
    const off = sit ? 18 : 0;
    if (dress) {
      body += `<path d="M-22 -130 Q0 -138 22 -130 L36 -38 Q0 -30 -36 -38 Z" fill="${outfit}"/>`;
      body += `<g>${tibeb(-35, -52, 70, 9)}</g>`;
      body += `<rect x="-5" y="-130" width="10" height="34" fill="${P.green}" opacity=".85"/><rect x="-2" y="-130" width="4" height="34" fill="${P.yellow}"/>`;
    } else {
      body += `<rect x="-22" y="-76" width="44" height="22" rx="6" fill="${pants}"/>`;
      body += `<path d="M-22 -130 Q0 -138 22 -130 L25 -70 L-25 -70 Z" fill="${outfit}"/>`;
      body += `<rect x="-25" y="-76" width="50" height="6" fill="${P.yellow}" opacity=".9"/>`;
    }
    if (netela) {
      body += `<path d="M-28 -132 Q0 -118 28 -132 L40 -66 Q0 -80 -40 -66 Z" fill="${P.white}" stroke="#e6dccb" stroke-width="1.5"/>`;
      body += `<path d="M-40 -66 Q0 -80 40 -66" stroke="${P.green}" stroke-width="4" fill="none"/><path d="M-40 -71 Q0 -85 40 -71" stroke="${P.yellow}" stroke-width="3" fill="none"/><path d="M-39 -75 Q0 -89 39 -75" stroke="${P.red}" stroke-width="2.5" fill="none"/>`;
    }
    const arms = arm(-1, armL) + arm(1, armR);
    const neck = `<rect x="-6" y="-142" width="12" height="16" fill="${skin}"/>`;
    const head = `<circle cx="0" cy="-162" r="24" fill="${skin}"/>`;
    let face = eyes === 'closed'
      ? `<path d="M-12 -163 q4 3 8 0 M4 -163 q4 3 8 0" stroke="${P.ink}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
      : `<circle cx="-8" cy="-164" r="3" fill="${P.ink}"/><circle cx="8" cy="-164" r="3" fill="${P.ink}"/><circle cx="-7" cy="-165" r="1" fill="#fff"/><circle cx="9" cy="-165" r="1" fill="#fff"/>`;
    face += `<circle cx="-14" cy="-154" r="4" fill="#ff8a7a" opacity=".35"/><circle cx="14" cy="-154" r="4" fill="#ff8a7a" opacity=".35"/>`;
    if (mouth === 'open') face += `<ellipse cx="0" cy="-151" rx="5" ry="6" fill="#5a1f1a"/>`;
    else if (mouth === 'o') face += `<circle cx="0" cy="-151" r="3.5" fill="#5a1f1a"/>`;
    else face += `<path d="M-8 -153 Q0 -145 8 -153" stroke="${P.ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;

    if (hair === 'short') front += `<path d="M-24 -164 Q-25 -190 0 -190 Q25 -190 24 -164 Q12 -178 0 -176 Q-12 -178 -24 -164Z" fill="${hairColor}"/>`;
    if (hair === 'puffs' || hair === 'braids') front += `<path d="M-24 -164 Q-25 -190 0 -190 Q25 -190 24 -164 Q12 -180 0 -178 Q-12 -180 -24 -164Z" fill="${hairColor}"/>` +
      (hair === 'braids' ? `<path d="M-14 -186 q2 10 -2 20 M0 -189 v14 M14 -186 q-2 10 2 20" stroke="#3a281c" stroke-width="2" fill="none"/>` : '');
    if (hair === 'hood') front += `<path d="M-26 -150 Q-31 -193 0 -195 Q31 -193 26 -150 Q23 -182 0 -184 Q-23 -182 -26 -150Z" fill="${P.white}" stroke="#e6dccb" stroke-width="1.5"/><path d="M-20 -178 Q0 -188 20 -178" stroke="${P.grey}" stroke-width="5" fill="none"/>`;
    if (hair === 'grey' || hair === 'afro') front += `<path d="M-22 -172 Q0 -192 22 -172 Q0 -182 -22 -172Z" fill="${hair === 'grey' ? P.grey : hairColor}"/>`;

    const inner = stool + back + legs + `<g transform="translate(0 ${off})">` + body + arms + neck + head + face + front + `</g>`;
    return g(`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`, inner);
  }

  /* ---------- Coffee ceremony objects ---------- */
  function jebena(x, y, s = 1, tilt = 0, steam = true, flip = false) {
    const inner =
      `<path d="M-10 -66 Q-30 -66 -40 -48 Q-46 -36 -36 -26" stroke="${P.clay}" stroke-width="7" fill="none" stroke-linecap="round"/>` +
      `<ellipse cx="0" cy="-34" rx="36" ry="34" fill="${P.clay}"/>` +
      `<ellipse cx="-12" cy="-44" rx="9" ry="14" fill="#fff" opacity=".12"/>` +
      `<path d="M-9 -60 L-7 -104 L7 -104 L9 -60Z" fill="${P.clay}"/>` +
      `<ellipse cx="0" cy="-105" rx="11" ry="4" fill="${P.clayL}"/>` +
      `<path d="M26 -46 Q44 -56 56 -84 L62 -82 Q52 -50 32 -34Z" fill="${P.clay}"/>` +
      `<path d="M-30 -30 Q0 -20 30 -30" stroke="${P.yellow}" stroke-width="3" fill="none" opacity=".7"/>` +
      `<circle cx="0" cy="-106" r="6" fill="#d8c7a8" opacity=".9"/>` +
      (steam ? `<g class="steam"><path d="M58 -92 q-8 -12 0 -24 q8 -12 0 -24" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/><path d="M0 -114 q-8 -12 0 -24 q8 -12 0 -24" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/></g>` : '');
    return g(`translate(${x} ${y}) rotate(${tilt}) scale(${flip ? -s : s} ${s})`, inner);
  }
  function sini(x, y, s = 1, full = false) {
    return g(`translate(${x} ${y}) scale(${s})`,
      `<path d="M-14 -24 L14 -24 L10 0 L-10 0Z" fill="#fff" stroke="#d6cdbd" stroke-width="1.5"/>` +
      `<path d="M-12 -14 L12 -14" stroke="${P.blue}" stroke-width="2.5"/><path d="M-11 -9 L11 -9" stroke="${P.green}" stroke-width="1.5"/>` +
      (full ? `<ellipse cx="0" cy="-23" rx="13" ry="3" fill="#4a2a17"/>` : ''));
  }
  function rekebot(x, y, s = 1, cups = 6, full = false) {
    let c = '';
    for (let i = 0; i < cups; i++) c += sini(-75 + i * 30, -60, 0.9, full);
    return g(`translate(${x} ${y}) scale(${s})`,
      `<rect x="-95" y="-60" width="190" height="60" rx="6" fill="${P.wood}"/>` +
      `<rect x="-95" y="-64" width="190" height="10" rx="4" fill="${P.woodD}"/>` +
      `<path d="M-80 -40 h40 M-20 -40 h40 M40 -40 h40" stroke="${P.woodD}" stroke-width="4"/>` +
      `<path d="M-80 -22 l10 -10 l10 10 l10 -10 l10 10 M40 -22 l10 -10 l10 10 l10 -10 l10 10" stroke="${P.yellow}" stroke-width="3" fill="none"/>` + c);
  }
  function ketema(x, y, w = 300) {
    let s = '';
    for (let i = 0; i < w / 9; i++) {
      const px = x + i * 9 + ((i * 37) % 7), a = ((i * 53) % 30) - 15;
      s += `<path d="M${px} ${y + ((i * 13) % 14)} l${a / 2} -18" stroke="${i % 3 ? '#4caf50' : '#2e7d32'}" stroke-width="4" stroke-linecap="round"/>`;
    }
    return s;
  }
  function stove(x, y, s = 1) {
    return g(`translate(${x} ${y}) scale(${s})`,
      `<path d="M-34 -50 L34 -50 L26 0 L-26 0Z" fill="#4b4b55"/><rect x="-38" y="-56" width="76" height="9" rx="3" fill="#62626e"/>` +
      `<g class="glow"><circle cx="-14" cy="-56" r="9" fill="#ff7a1a"/><circle cx="4" cy="-58" r="10" fill="#ffb23a"/><circle cx="18" cy="-55" r="8" fill="#ff5a1a"/></g>` +
      `<rect x="-12" y="-30" width="24" height="16" rx="3" fill="#2b2b33"/>`);
  }
  function pan(x, y, s = 1, roasted = 0.5) {
    const bean = (bx, by, r) => `<ellipse cx="${bx}" cy="${by}" rx="5" ry="3.5" transform="rotate(${r} ${bx} ${by})" fill="${roasted > .5 ? '#4a2612' : '#9db36a'}"/>`;
    let beans = '';
    for (let i = 0; i < 18; i++) beans += bean(-34 + (i % 9) * 8.5, -10 - Math.floor(i / 9) * 6 + (i % 2) * 2, i * 40);
    return g(`translate(${x} ${y}) scale(${s})`,
      `<rect x="40" y="-14" width="90" height="7" rx="3" fill="#777"/><ellipse cx="0" cy="-6" rx="46" ry="12" fill="#888"/><ellipse cx="0" cy="-10" rx="42" ry="9" fill="#555"/>` + beans);
  }
  function mukecha(x, y, s = 1) {
    return g(`translate(${x} ${y}) scale(${s})`,
      `<g class="pound"><rect x="-6" y="-130" width="12" height="90" rx="6" fill="#b07a42"/><ellipse cx="0" cy="-128" rx="9" ry="7" fill="#c48a50"/></g>` +
      `<path d="M-30 -60 L30 -60 L18 -20 L24 0 L-24 0 L-18 -20Z" fill="${P.wood}"/><ellipse cx="0" cy="-60" rx="30" ry="7" fill="${P.woodD}"/>` +
      `<path d="M-24 -46 h48" stroke="${P.yellow}" stroke-width="3"/><path d="M-21 -36 h42" stroke="${P.red}" stroke-width="3"/>`);
  }
  function incense(x, y, s = 1) {
    return g(`translate(${x} ${y}) scale(${s})`,
      `<g class="steam slow"><path d="M0 -38 q-10 -14 0 -28 q10 -14 0 -28 q-10 -14 0 -28" stroke="#ddd" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/></g>` +
      `<path d="M-18 -30 Q0 -24 18 -30 L10 -10 L14 0 L-14 0 L-10 -10Z" fill="${P.clayL}"/><circle cx="0" cy="-32" r="5" fill="#ff8c3a"/>`);
  }
  function popcorn(x, y, s = 1) {
    let k = '';
    for (let i = 0; i < 16; i++) k += `<circle cx="${-30 + (i % 8) * 8.5}" cy="${-30 - Math.floor(i / 8) * 9 + (i % 3) * 2}" r="7" fill="${i % 4 ? '#fff8e6' : '#ffe9b0'}" stroke="#e8d4a8"/>`;
    return g(`translate(${x} ${y}) scale(${s})`, k + `<path d="M-42 -30 Q0 -26 42 -30 Q36 4 0 4 Q-36 4 -42 -30Z" fill="#c9652a"/><path d="M-38 -18 Q0 -12 38 -18" stroke="${P.yellow}" stroke-width="3" fill="none"/>`);
  }

  /* ---------- Food ---------- */
  function mitad(x, y, s = 1, injeraDone = 1) {
    let eyes = '';
    for (let i = 0; i < 40; i++) {
      const a = i * 2.4, r = 8 + (i * 7) % 62;
      eyes += `<circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r * 0.32 - 40).toFixed(1)}" r="2" fill="#b59a6a" opacity="${injeraDone}"/>`;
    }
    return g(`translate(${x} ${y}) scale(${s})`,
      `<path d="M-100 -40 L-80 0 L80 0 L100 -40Z" fill="#6d4c3d"/>` +
      `<g class="glow"><path d="M-60 -2 q10 -22 20 0 q10 -26 20 0 q10 -20 20 0 q10 -26 20 0 q10 -22 20 0" fill="#ff8c2a"/></g>` +
      `<ellipse cx="0" cy="-40" rx="104" ry="30" fill="#2d2622"/>` +
      `<ellipse cx="0" cy="-42" rx="88" ry="24" fill="#e9dcbc"/>` + eyes);
  }
  function teff(x, y, w = 800, h = 120) {
    let s = '';
    for (let i = 0; i < w / 7; i++) {
      const px = x + i * 7, hh = h * (0.7 + ((i * 29) % 30) / 100);
      s += `<path d="M${px} ${y} q${(i % 5) - 2} ${-hh / 2} ${(i % 7) - 3 + 6} ${-hh}" stroke="${i % 4 ? '#d9a93d' : '#c48a2c'}" stroke-width="2.5" fill="none"/>`;
      if (i % 2 === 0) s += `<circle cx="${px + (i % 7) + 3}" cy="${y - hh}" r="3" fill="#a8742a"/>`;
    }
    return `<g class="sway">${s}</g>`;
  }
  function mesob(x, y, s = 1, open = true) {
    let tri = '';
    for (let i = 0; i < 6; i++) tri += `<path d="M${-48 + i * 16} -40 l8 -14 l8 14z" fill="${[P.red, P.green, P.yellow][i % 3]}"/>`;
    return g(`translate(${x} ${y}) scale(${s})`,
      `<path d="M-40 0 Q-20 -40 -28 -70 L28 -70 Q20 -40 40 0Z" fill="#d7a457"/>` +
      `<path d="M-32 -20 h64 M-26 -34 h52" stroke="#a7742d" stroke-width="3"/>` +
      `<ellipse cx="0" cy="-74" rx="70" ry="16" fill="#e0b465"/>` + g('translate(0 -10)', tri) +
      (open ? '' : `<path d="M-68 -78 Q0 -170 68 -78Z" fill="#d7a457"/><path d="M-50 -96 Q0 -140 50 -96" stroke="${P.red}" stroke-width="5" fill="none"/><path d="M-36 -116 Q0 -146 36 -116" stroke="${P.green}" stroke-width="5" fill="none"/><circle cx="0" cy="-150" r="8" fill="#a7742d"/>`));
  }
  function injeraPlate(x, y, s = 1) {
    let dots = '';
    for (let i = 0; i < 36; i++) dots += `<circle cx="${(Math.cos(i * 2.4) * (12 + (i * 11) % 70)).toFixed(1)}" cy="${(Math.sin(i * 2.4) * (4 + (i * 11) % 22)).toFixed(1)}" r="1.8" fill="#b59a6a"/>`;
    return g(`translate(${x} ${y}) scale(${s})`,
      `<ellipse cx="0" cy="4" rx="100" ry="30" fill="#ccc"/><ellipse cx="0" cy="0" rx="92" ry="26" fill="#eadfc2"/>` + dots +
      hot('wot', `<ellipse cx="-30" cy="-2" rx="20" ry="8" fill="#8c1f12"/><circle cx="-34" cy="-4" r="4" fill="#fff4d6"/>`) +
      hot('shiro', `<ellipse cx="22" cy="-6" rx="18" ry="7" fill="#d98a2b"/>`) +
      hot('gomen', `<ellipse cx="4" cy="10" rx="16" ry="6" fill="#3d7a2e"/>`) +
      `<path d="M50 0 q8 -10 16 0 q8 -10 16 0" fill="#e2d4b0" stroke="#c7b48a"/>`);
  }
  function dabo(x, y, s = 1) {
    return g(`translate(${x} ${y}) scale(${s})`,
      `<ellipse cx="0" cy="-22" rx="48" ry="24" fill="#d99a4e"/><ellipse cx="0" cy="-28" rx="40" ry="16" fill="#e8b062"/><path d="M-20 -32 q20 -10 40 0" stroke="#b87a32" stroke-width="3" fill="none"/>`);
  }
  function jug(x, y, s = 1) {
    return g(`translate(${x} ${y}) scale(${s})`,
      `<path d="M-20 0 Q-30 -30 -16 -50 L16 -50 Q30 -30 20 0Z" fill="#c0c7cf"/><path d="M16 -48 Q34 -50 36 -60" stroke="#c0c7cf" stroke-width="7" fill="none"/><path d="M-16 -50 Q-34 -40 -22 -20" stroke="#a9b1ba" stroke-width="5" fill="none"/>` +
      `<path d="M38 -60 q2 30 -4 60" class="pour" stroke="#7cc4ff" stroke-width="4" fill="none" stroke-dasharray="6 6"/>`);
  }

  /* ---------- Nature ---------- */
  function sun(x, y, r = 44, cls = 'spin') {
    let rays = '';
    for (let i = 0; i < 12; i++) rays += `<path d="M0 ${-r - 10} l6 -16 l6 16z" transform="rotate(${i * 30}) translate(-6 0)" fill="#ffd25a"/>`;
    return g(`translate(${x} ${y})`, `<g class="${cls}">${rays}</g><circle r="${r}" fill="#ffcf3f"/><circle r="${r - 8}" fill="#ffdd66"/>` +
      `<circle cx="-12" cy="-6" r="3.5" fill="${P.ink}"/><circle cx="12" cy="-6" r="3.5" fill="${P.ink}"/><path d="M-12 8 Q0 18 12 8" stroke="${P.ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  }
  function cloud(x, y, s = 1, color = '#fff') {
    return g(`translate(${x} ${y}) scale(${s})`, `<g class="drift"><ellipse cx="0" cy="0" rx="50" ry="22" fill="${color}"/><circle cx="-20" cy="-14" r="22" fill="${color}"/><circle cx="16" cy="-20" r="28" fill="${color}"/></g>`);
  }
  function rain(x, y, w = 200) {
    let s = '';
    for (let i = 0; i < w / 18; i++) s += `<path d="M${x + i * 18} ${y + (i % 3) * 14} l-6 18" stroke="#6fb2ff" stroke-width="3" stroke-linecap="round"/>`;
    return `<g class="rain">${s}</g>`;
  }
  function adey(x, y, s = 1, stem = 40) {
    let p = '';
    for (let i = 0; i < 12; i++) p += `<ellipse cx="0" cy="-11" rx="4.5" ry="10" transform="rotate(${i * 30})" fill="#ffd21f"/>`;
    return g(`translate(${x} ${y}) scale(${s})`,
      `<path d="M0 0 q-4 ${-stem / 2} 0 ${-stem}" stroke="#3f8f3a" stroke-width="3" fill="none"/><path d="M0 ${-stem / 3} q-12 -6 -14 -14 q10 0 14 10" fill="#4caf50"/>` +
      g(`translate(0 ${-stem})`, p + `<circle r="6" fill="#c98a12"/>`));
  }
  function flowerField(y0, n = 26, seed = 1, h = 90) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const fx = (i * 137 * seed) % 800, fy = y0 + ((i * 71) % h);
      s += adey(fx, fy, 0.55 + ((i * 13) % 5) / 10, 28 + (i % 4) * 6);
    }
    return `<g class="sway">${s}</g>`;
  }
  function hills(c1 = '#7cc36b', c2 = '#5aa94e', y = 320) {
    return `<path d="M0 ${y} Q150 ${y - 70} 300 ${y - 10} T600 ${y - 20} T800 ${y - 30} V500 H0Z" fill="${c1}"/>` +
      `<path d="M0 ${y + 50} Q200 ${y - 10} 420 ${y + 40} T800 ${y + 20} V500 H0Z" fill="${c2}"/>`;
  }
  function tukul(x, y, s = 1) {
    return g(`translate(${x} ${y}) scale(${s})`,
      `<rect x="-60" y="-80" width="120" height="80" fill="#c98f55"/><path d="M-60 -60 h120 M-60 -36 h120" stroke="#b07a42" stroke-width="2"/>` +
      `<path d="M-78 -76 L0 -170 L78 -76Z" fill="#d9b25b"/><path d="M-60 -98 L0 -170 L60 -98 M-40 -122 L0 -170 L40 -122" stroke="#b8902f" stroke-width="3" fill="none"/>` +
      `<rect x="-14" y="-50" width="28" height="50" rx="12" fill="#5e3b1a"/><circle cx="0" cy="-174" r="5" fill="#8a5a24"/>`);
  }
  function tree(x, y, s = 1) {
    return g(`translate(${x} ${y}) scale(${s})`,
      `<path d="M-6 0 L-4 -60 Q-30 -70 -40 -80 M4 -60 L6 0" stroke="#6a4424" stroke-width="10" fill="none"/>` +
      `<ellipse cx="0" cy="-90" rx="80" ry="22" fill="#3f8f3a"/><ellipse cx="-10" cy="-100" rx="60" ry="16" fill="#52a84a"/>`);
  }
  function sky(kind = 'day') {
    return `<rect width="800" height="500" fill="url(#sky-${kind})"/>`;
  }
  function room(wall = '#f4dfb8') {
    return `<rect width="800" height="500" fill="${wall}"/>` +
      `<rect x="0" y="120" width="800" height="18" fill="${P.green}" opacity=".85"/>${tibeb(0, 138, 800, 14)}<rect x="0" y="152" width="800" height="6" fill="${P.red}" opacity=".85"/>` +
      `<rect x="560" y="200" width="150" height="110" rx="8" fill="#9bd4ff" stroke="${P.woodD}" stroke-width="8"/><path d="M635 200 v110 M560 255 h150" stroke="${P.woodD}" stroke-width="6"/>` +
      `<rect x="0" y="360" width="800" height="140" fill="#c99a62"/><path d="M0 360 h800" stroke="#b0844f" stroke-width="6"/>`;
  }

  /* ---------- Meskel ---------- */
  function demera(x, y, s = 1, lit = false) {
    let sticks = '';
    for (let i = 0; i < 13; i++) sticks += `<path d="M${-70 + i * 11.6} 0 L0 -260" stroke="${i % 2 ? '#8b6233' : '#a6773f'}" stroke-width="7"/>`;
    let fl = '';
    for (let i = 0; i < 12; i++) { const t = (i + 1) / 13; fl += adey((-60 + (i % 4) * 40) * (1 - t * 0.7) * 0.9, -30 - i * 18, 0.5, 4); }
    const cross = `<g transform="translate(0 -262)"><rect x="-4" y="-46" width="8" height="50" fill="#e9c46a"/><rect x="-18" y="-34" width="36" height="8" fill="#e9c46a"/><circle cy="-46" r="5" fill="#e9c46a"/><circle cx="-18" cy="-30" r="4" fill="#e9c46a"/><circle cx="18" cy="-30" r="4" fill="#e9c46a"/></g>`;
    const fire = lit ? hot('fire', `<g class="flicker"><path d="M-110 0 Q-120 -120 -60 -180 Q-70 -110 -20 -150 Q-30 -240 20 -290 Q20 -200 60 -170 Q70 -230 90 -240 Q80 -150 120 -100 Q130 -40 110 0Z" fill="#ff7b1c"/><path d="M-70 0 Q-80 -90 -30 -130 Q-20 -80 10 -110 Q20 -180 40 -200 Q50 -120 80 -80 Q90 -30 70 0Z" fill="#ffb627"/><path d="M-30 0 Q-40 -50 0 -80 Q30 -50 40 0Z" fill="#fff1a8"/></g><g class="sparks"></g>`) : '';
    return g(`translate(${x} ${y}) scale(${s})`, hot('demera', sticks + fl + cross) + fire);
  }
  function candle(x, y, s = 1) {
    return g(`translate(${x} ${y}) scale(${s})`,
      `<rect x="-3" y="-30" width="6" height="30" fill="#fff6dd"/><g class="flicker"><path d="M0 -44 q6 8 0 14 q-6 -6 0 -14z" fill="#ffc53a"/></g><circle cx="0" cy="-38" r="12" fill="#ffd36a" opacity=".25"/>`);
  }

  /* ---------- Animals ---------- */
  function gelada(x, y, s = 1, flip = false) {
    return g(`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`,
      `<path d="M30 -10 Q80 0 70 -40" stroke="#8a6440" stroke-width="10" fill="none" stroke-linecap="round"/>` +
      `<ellipse cx="0" cy="-40" rx="40" ry="42" fill="#8a6440"/>` +
      `<ellipse cx="0" cy="-86" rx="44" ry="36" fill="#b48a5a"/>` +
      `<path d="M-12 -62 Q0 -52 12 -62 L8 -36 Q0 -30 -8 -36Z" fill="#e0443a"/>` +
      `<ellipse cx="0" cy="-96" rx="22" ry="25" fill="#3a2a22"/><ellipse cx="0" cy="-84" rx="13" ry="12" fill="#55403a"/>` +
      `<circle cx="-8" cy="-104" r="3.5" fill="#ffd9a0"/><circle cx="8" cy="-104" r="3.5" fill="#ffd9a0"/><circle cx="-8" cy="-104" r="1.6" fill="#111"/><circle cx="8" cy="-104" r="1.6" fill="#111"/>` +
      `<circle cx="-4" cy="-86" r="1.8" fill="#111"/><circle cx="4" cy="-86" r="1.8" fill="#111"/>` +
      `<path d="M-30 -30 Q-40 -10 -26 -4" stroke="#8a6440" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M-26 -6 l-8 -16 M-26 -6 l-2 -18" stroke="#6fbf4c" stroke-width="3"/>` +
      `<ellipse cx="-16" cy="0" rx="20" ry="8" fill="#6d4c30"/><ellipse cx="18" cy="0" rx="20" ry="8" fill="#6d4c30"/>`);
  }
  function walia(x, y, s = 1, flip = false) {
    return g(`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`,
      `<rect x="-46" y="-60" width="10" height="60" rx="4" fill="#6b4a2c"/><rect x="-26" y="-60" width="10" height="60" rx="4" fill="#5a3d24"/><rect x="26" y="-60" width="10" height="60" rx="4" fill="#6b4a2c"/><rect x="42" y="-60" width="10" height="60" rx="4" fill="#5a3d24"/>` +
      `<ellipse cx="0" cy="-72" rx="62" ry="30" fill="#8a6440"/><ellipse cx="-4" cy="-58" rx="44" ry="12" fill="#c9b08a"/>` +
      `<path d="M44 -84 L72 -120 L90 -112 L66 -72Z" fill="#8a6440"/>` +
      `<ellipse cx="88" cy="-120" rx="20" ry="13" fill="#7a5636" transform="rotate(25 88 -120)"/>` +
      `<path d="M78 -130 Q60 -190 6 -170" stroke="#4a3624" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M76 -140 l-10 -4 M70 -156 l-10 -2 M60 -168 l-8 2 M46 -176 l-6 4 M30 -178 l-2 6" stroke="#2e2116" stroke-width="3"/>` +
      `<circle cx="92" cy="-124" r="2.6" fill="#111"/><path d="M100 -106 q-4 14 2 22" stroke="#4a3624" stroke-width="4" fill="none"/><path d="M-60 -82 q-12 -6 -8 -18" stroke="#5a3d24" stroke-width="6" fill="none" stroke-linecap="round"/>`);
  }
  function wolf(x, y, s = 1, flip = false) {
    return g(`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`,
      `<path d="M-60 -70 Q-110 -60 -112 -30" stroke="#c4561f" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="-112" cy="-28" r="9" fill="#222"/>` +
      `<rect x="-50" y="-60" width="9" height="60" rx="4" fill="#c4561f"/><rect x="-32" y="-60" width="9" height="60" rx="4" fill="#b14b1a"/><rect x="32" y="-60" width="9" height="60" rx="4" fill="#c4561f"/><rect x="48" y="-60" width="9" height="60" rx="4" fill="#b14b1a"/>` +
      `<rect x="-50" y="-14" width="9" height="14" fill="#fff"/><rect x="32" y="-14" width="9" height="14" fill="#fff"/>` +
      `<ellipse cx="0" cy="-74" rx="64" ry="24" fill="#d2621f"/><ellipse cx="6" cy="-60" rx="42" ry="9" fill="#fff3e6"/>` +
      `<path d="M48 -86 Q66 -110 80 -112 L84 -82 Q66 -64 50 -64Z" fill="#d2621f"/><path d="M58 -80 Q70 -70 84 -78 L82 -66 Q66 -60 54 -66Z" fill="#fff3e6"/>` +
      `<path d="M78 -110 L120 -98 Q124 -92 118 -88 L82 -84Z" fill="#d2621f"/><path d="M84 -88 L118 -88 Q114 -82 84 -80Z" fill="#fff3e6"/><circle cx="121" cy="-95" r="4" fill="#222"/>` +
      `<path d="M70 -110 L72 -138 L84 -112Z" fill="#c4561f"/><path d="M80 -112 L88 -136 L94 -108Z" fill="#b14b1a"/><path d="M74 -114 L75 -130 L81 -114Z" fill="#fff"/>` +
      `<circle cx="94" cy="-104" r="3" fill="#111"/>`);
  }
  function mountains() {
    return `<path d="M0 330 L60 200 L90 230 L150 120 L190 170 L250 90 L300 160 L340 140 L400 250 L460 150 L520 110 L560 170 L620 130 L700 220 L760 160 L800 190 V500 H0Z" fill="#7c8a72"/>` +
      `<path d="M150 120 L170 150 L150 145 L135 152Z M250 90 L270 120 L250 116 L232 124Z M520 110 L540 140 L520 134 L504 142Z" fill="#eef2f4"/>` +
      `<path d="M0 360 L80 290 L140 320 L230 260 L330 330 L420 280 L520 320 L620 270 L720 320 L800 300 V500 H0Z" fill="#5e7a4c"/>` +
      `<path d="M0 420 Q200 380 400 410 T800 400 V500 H0Z" fill="#8fb35a"/>`;
  }
  function waterfall() {
    let ribbons = '';
    for (let i = 0; i < 14; i++) ribbons += `<path d="M${250 + i * 22} 170 q${(i % 3) * 4 - 4} 110 ${(i % 2) * 6} 220" stroke="${i % 2 ? '#e9f6ff' : '#bfe3ff'}" stroke-width="24" fill="none"/>`;
    for (let i = 0; i < 14; i++) ribbons += `<path d="M${252 + i * 22} 170 q${(i % 3) * 4 - 4} 110 ${(i % 2) * 6} 220" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" class="fall" style="animation-delay:-${(i * 0.17) % 0.6}s"/>`;
    return `<path d="M0 200 L240 170 L560 170 L800 210 V500 H0Z" fill="#5a6e3e"/>` +
      `<path d="M0 160 Q120 120 240 170 L240 400 L0 420Z" fill="#4e5f36"/><path d="M560 170 Q680 120 800 150 V420 L560 400Z" fill="#4e5f36"/>` +
      `<path d="M120 160 q30 -60 60 0 M600 150 q40 -70 80 0" fill="#3f8f3a"/>` +
      `<rect x="230" y="160" width="340" height="16" rx="8" fill="#a9d8f7"/>` + ribbons +
      `<g class="mist"><ellipse cx="400" cy="400" rx="230" ry="40" fill="#fff" opacity=".7"/><ellipse cx="330" cy="380" rx="90" ry="30" fill="#fff" opacity=".6"/><ellipse cx="480" cy="382" rx="90" ry="28" fill="#fff" opacity=".6"/></g>` +
      `<path d="M0 430 Q400 390 800 430 V500 H0Z" fill="#6aaee0"/>`;
  }
  function rainbow(x, y, r = 220) {
    const cols = ['#ff5a5a', '#ffa53a', '#ffe14a', '#5ad16b', '#4aa8ff', '#8a6bff'];
    return `<g opacity=".55">${cols.map((c, i) => `<path d="M${x - r + i * 10} ${y} A${r - i * 10} ${r - i * 10} 0 0 1 ${x + r - i * 10} ${y}" stroke="${c}" stroke-width="10" fill="none"/>`).join('')}</g>`;
  }
  function drawing(x, y, s = 1, kind = 0, rot = 0) {
    const pics = [
      `<circle cx="0" cy="-10" r="12" fill="#ffd21f"/><path d="M-22 18 q22 -18 44 0" stroke="#3f8f3a" stroke-width="4" fill="none"/>`,
      `<path d="M-18 14 L-18 -4 L0 -20 L18 -4 L18 14Z" fill="#e07a3a"/><rect x="-5" y="2" width="10" height="12" fill="#5e3b1a"/>`,
      `<circle cx="-8" cy="-6" r="8" fill="#ff5a7a"/><circle cx="8" cy="-6" r="8" fill="#ffd21f"/><circle cx="0" cy="8" r="8" fill="#5ab0ff"/>`,
    ];
    return g(`translate(${x} ${y}) rotate(${rot}) scale(${s})`,
      `<rect x="-34" y="-34" width="68" height="64" fill="#fff" stroke="#ccc" stroke-width="2"/>` + pics[kind % 3]);
  }
  function coin(x, y) { return `<circle cx="${x}" cy="${y}" r="9" fill="#f2c12e" stroke="#c9961a" stroke-width="2"/>`; }

  const svg = (inner, label = '') =>
    `<svg viewBox="0 0 800 500" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;

  /* Small icons for the word cards (viewBox 0 0 200 200) */
  const icon = inner => `<svg viewBox="0 0 200 200" aria-hidden="true">${inner}</svg>`;

  return {
    P, hot, g, tibeb, person, jebena, sini, rekebot, ketema, stove, pan, mukecha, incense, popcorn,
    mitad, teff, mesob, injeraPlate, dabo, jug, sun, cloud, rain, adey, flowerField, hills, tukul, tree,
    sky, room, demera, candle, gelada, walia, wolf, mountains, waterfall, rainbow, drawing, coin, svg, icon,
  };
})();
