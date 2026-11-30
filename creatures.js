/* Ocean Words: hand-built cartoon sea creatures with moving parts.
   Every creature is an SVG (viewBox 0 0 100 100) facing LEFT, like emoji do.
   Moving parts are <g data-k=".." data-o="ox oy" data-a="amp" data-f="freq" data-p="phase">:
     rot   rotate by amp degrees around (ox, oy)
     sx/sy stretch by 1 +/- amp around (ox, oy)
     pulse scale both ways by 1 +/- amp
     tx/ty slide by amp units
   OceanArt.rig(el) finds the parts once; OceanArt.pose(parts, phase, strength) moves them. */
(function () {
  const INK = '#0d2238';
  const N = v => Math.round(v * 10) / 10;
  let uid = 0;

  const eye = (x, y, r = 4) =>
    `<circle cx="${N(x)}" cy="${N(y)}" r="${N(r * 1.45)}" fill="#fff"/>` +
    `<circle cx="${N(x - r * .2)}" cy="${N(y)}" r="${N(r)}" fill="${INK}"/>` +
    `<circle cx="${N(x - r * .5)}" cy="${N(y - r * .4)}" r="${N(r * .38)}" fill="#fff"/>`;
  const smile = (x1, y, x2, d = 4, w = 2.4) =>
    `<path d="M${N(x1)} ${N(y)} Q${N((x1 + x2) / 2)} ${N(y + d)} ${N(x2)} ${N(y)}" stroke="${INK}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const cheek = (x, y, r = 3) => `<circle cx="${N(x)}" cy="${N(y)}" r="${r}" fill="#ff6f7d" opacity=".45"/>`;
  const svg = body => `<svg viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`;
  const A = (k, ox, oy, a, f, p, inner) =>
    `<g data-k="${k}" data-o="${N(ox)} ${N(oy)}" data-a="${a}" data-f="${f}" data-p="${N(p)}">${inner}</g>`;
  const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const E = (cx, cy, rx, ry, fill, extra = '') => `<ellipse cx="${N(cx)}" cy="${N(cy)}" rx="${N(rx)}" ry="${N(ry)}" fill="${fill}" ${extra}/>`;
  const C = (cx, cy, r, fill, extra = '') => `<circle cx="${N(cx)}" cy="${N(cy)}" r="${N(r)}" fill="${fill}" ${extra}/>`;
  const L = (x1, y1, x2, y2, c, w) => `<line x1="${N(x1)}" y1="${N(y1)}" x2="${N(x2)}" y2="${N(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

  // a bendy chain (tentacle, eel body, arm): each joint bends a bit later than the one before,
  // so a wave runs down it. segs: [[dx, dy, width], ...]
  function chain(x, y, segs, { c, a = 12, grow = .3, lag = .7, f = 1, p = 0, deco } = {}) {
    const pts = [[x, y]];
    segs.forEach(([dx, dy]) => { const [px, py] = pts[pts.length - 1]; pts.push([px + dx, py + dy]); });
    let inner = '';
    for (let i = segs.length - 1; i >= 0; i--) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      const body = L(x1, y1, x2, y2, segs[i][3] || c, segs[i][2]) + (deco ? deco(i, x1, y1, x2, y2) : '');
      inner = A('rot', x1, y1, N(a * (1 + grow * i)), f, p - lag * i, body + inner);
    }
    return inner;
  }

  // ---------------- FISH ----------------
  function fin(type, s, cx, cy, rx, ry) {
    const y = k => N(cy + s * k * ry), x = k => N(cx + k * rx);
    switch (type) {
      case 'low': return `M${x(-.3)} ${y(.85)} Q${x(0)} ${y(1.6)} ${x(.45)} ${y(.62)} Z`;
      case 'tall': return `M${x(-.35)} ${y(.85)} Q${x(-.05)} ${y(2.3)} ${x(.5)} ${y(.6)} Z`;
      case 'tri': return `M${x(-.15)} ${y(.9)} L${x(.12)} ${y(2)} L${x(.35)} ${y(.75)} Z`;
      case 'sail': return `M${x(-.7)} ${y(.7)} Q${x(-.45)} ${y(3)} ${x(.05)} ${y(2.5)} Q${x(.45)} ${y(1.5)} ${x(.6)} ${y(.5)} Z`;
      case 'long': return `M${x(-.35)} ${y(.9)} Q${x(.15)} ${y(2.5)} ${x(1.25)} ${y(1.9)} Q${x(.6)} ${y(1.05)} ${x(.6)} ${y(.5)} Z`;
      case 'ridge': return `M${x(-.5)} ${y(.75)} Q${x(0)} ${y(1.35)} ${x(.75)} ${y(.45)} Z`;
      default: return '';
    }
  }
  function tailPath(type, jx, cy, ts) {
    const x = k => N(jx + k * ts), y = k => N(cy + k * ts);
    switch (type) {
      case 'moon': return `M${x(0)} ${y(0)} L${x(.45)} ${y(-.3)} Q${x(.85)} ${y(-1.15)} ${x(1.1)} ${y(-1.1)} Q${x(.7)} ${y(0)} ${x(1.1)} ${y(1.1)} Q${x(.85)} ${y(1.15)} ${x(.45)} ${y(.3)} Z`;
      case 'round': return `M${x(0)} ${y(0)} L${x(.7)} ${y(-.75)} Q${x(1.25)} ${y(0)} ${x(.7)} ${y(.75)} Z`;
      case 'flag': return `M${x(0)} ${y(0)} L${x(.9)} ${y(-.7)} L${x(.75)} ${y(0)} L${x(1.15)} ${y(.95)} Z`;
      default: return `M${x(0)} ${y(0)} L${x(.95)} ${y(-.95)} Q${x(.65)} ${y(0)} ${x(.95)} ${y(.95)} Z`; // fork
    }
  }
  function fish(o) {
    const { c, b = c, f = c, cx = 52, cy = 50, rx = 30, ry = 18 } = o;
    const id = '__ID__';
    const nx = cx - rx, tx = cx + rx, X = k => N(cx + k * rx), Y = k => N(cy + k * ry);
    const body = `M${N(nx)} ${Y(.08)} C${N(nx)} ${Y(-.9)} ${X(-.2)} ${Y(-1.05)} ${X(.3)} ${Y(-.8)} C${X(.65)} ${Y(-.55)} ${X(.88)} ${Y(-.28)} ${N(tx)} ${Y(-.2)} L${N(tx)} ${Y(.2)} C${X(.88)} ${Y(.28)} ${X(.65)} ${Y(.55)} ${X(.3)} ${Y(.8)} C${X(-.2)} ${Y(1.05)} ${N(nx)} ${Y(.9)} ${N(nx)} ${Y(.08)}Z`;
    const ts = o.ts ?? ry * 1.05, jx = tx - 3;
    const tail = A('rot', jx - rx * .35, cy, 5, 1, .9, A('rot', jx, cy, o.tailAmp ?? 18, 1, 0,
      P(tailPath(o.tail, jx, cy, ts), o.tc || f, `stroke="${o.tc || f}" stroke-width="2" stroke-linejoin="round"`) + (o.tailDeco || '')));
    const dors = o.dorsal === 'none' ? '' : A('rot', cx, cy - ry * .8, 4, 1, 1.4, P(fin(o.dorsal || 'low', -1, cx, cy, rx, ry), o.dc || f, `stroke="${o.dc || f}" stroke-width="1.5" stroke-linejoin="round"`) + (o.dorsalDeco || ''));
    const anal = o.anal === 'none' ? '' : A('rot', cx, cy + ry * .8, 4, 1, 1.9, P(fin(o.anal || 'low', 1, cx + rx * .15, cy, rx * .8, ry * .8), o.ac || o.dc || f));
    let pat = '';
    if (o.top) pat += E(cx, cy - ry * .95, rx * 1.15, ry * .65, o.top);
    if (b !== c) pat += E(cx - rx * .05, cy + ry * .82, rx * 1.1, ry * .55, b);
    (o.bands || []).forEach(([fy, h, col]) => { pat += `<rect x="${N(nx - 2)}" y="${Y(fy - h / 2)}" width="${N(rx * 2 + 4)}" height="${N(h * ry)}" fill="${col}"/>`; });
    (o.stripes || []).forEach(([fx, w, col, edge]) => {
      const x1 = cx + fx * rx - w * rx / 2, x2 = x1 + w * rx, bow = -ry * .25;
      pat += `<path d="M${N(x1)} ${Y(-1.3)} Q${N(x1 + bow)} ${N(cy)} ${N(x1)} ${Y(1.3)} L${N(x2)} ${Y(1.3)} Q${N(x2 + bow)} ${N(cy)} ${N(x2)} ${Y(-1.3)}Z" fill="${col}"${edge ? ` stroke="${edge}" stroke-width="2"` : ''}/>`;
    });
    (o.spots || []).forEach(([fx, fy, r, col]) => { pat += C(cx + fx * rx, cy + fy * ry, r, col); });
    const gx = nx + rx * .62;
    const gill = o.gill === false ? '' : `<path d="M${N(gx)} ${Y(-.5)} Q${N(gx + ry * .3)} ${N(cy)} ${N(gx)} ${Y(.5)}" stroke="rgba(0,0,0,.18)" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    const bill = o.bill ? P(`M${N(nx + 3)} ${Y(-.12)} L${N(nx - o.bill)} ${Y(.1)} L${N(nx + 3)} ${Y(.28)} Z`, o.billC || f) : '';
    let mouth;
    if (o.mouth === 'teeth') mouth = `<path d="M${N(nx + 1)} ${Y(.25)} L${N(nx + 12)} ${Y(.32)}" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>` +
      [2, 5, 8].map(d => P(`M${N(nx + d)} ${Y(.27)} l1.5 -3 l1.5 3 Z`, '#fff')).join('');
    else if (o.mouth === 'beak') mouth = P(`M${N(nx - 3)} ${Y(0)} Q${N(nx - 2)} ${Y(.45)} ${N(nx + 6)} ${Y(.42)} L${N(nx + 5)} ${Y(.05)} Z`, '#f4f1e6') + smile(nx - 2, cy + ry * .22, nx + 5, 1.5, 1.8);
    else if (o.mouth === 'none') mouth = '';
    else mouth = smile(nx + 2.5, cy + ry * .3, nx + 8.5, 2.5);
    const pect = o.pect === false ? '' : A('rot', cx - rx * .42, cy + ry * .18, o.pectAmp ?? 22, 2, .5,
      E(cx - rx * .28, cy + ry * .32, ry * .55, ry * .24, o.pc || f, `transform="rotate(22 ${N(cx - rx * .28)} ${N(cy + ry * .32)})" opacity=".95"`));
    const ey = eye(nx + rx * .36, cy - ry * .16, o.eye ?? Math.max(2.8, ry * .17));
    return svg(`<defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs>` +
      (o.back || '') + dors + anal + tail +
      `<path d="${body}" fill="${c}"/><g clip-path="url(#${id})">${pat}</g>` +
      gill + bill + mouth + ey + (o.cheek ? cheek(nx + rx * .5, cy + ry * .3) : '') + pect + (o.over || ''));
  }

  // ---------------- SHARKS ----------------
  function shark(o) {
    const { c = '#8aa4b8', b = '#eef4f8', head = 'point' } = o;
    const id = '__ID__';
    const body = head === 'blunt'
      ? 'M10 46 C10 38 22 34 40 35 C58 36 72 42 84 47 L84 53 C72 58 58 63 40 64 C22 65 10 60 10 52 Z'
      : 'M6 50 C8 41 22 35 40 36 C58 37 72 42 84 47 L84 53 C72 58 58 63 40 63 C22 63 9 58 6 50 Z';
    const tail = A('rot', 70, 50, 4, 1, .8, A('rot', 83, 50, 16, 1, 0, P('M81 50 L97 24 Q96 40 92 50 L97 66 Q90 62 81 54 Z', c)));
    const dorsal = A('rot', 46, 37, 3, 1, 1.3, P('M38 38 Q44 30 50 15 Q53 28 60 40 Z', c));
    const pect = A('rot', 36, 58, 12, 1, .4, P('M30 57 Q28 70 22 79 Q38 70 44 59 Z', o.pc || c));
    let pat = E(40, 63, 44, 11, b);
    (o.spots || []).forEach(([x, y, r]) => { pat += C(x, y, r, '#fff', 'opacity=".85"'); });
    (o.stripes || []).forEach(x => { pat += P(`M${x} 30 Q${x - 3} 42 ${x + 2} 52 L${x + 5} 52 Q${x} 42 ${x + 3} 30 Z`, 'rgba(30,40,60,.35)'); });
    const gills = [24, 28, 32].map(x => `<path d="M${x} 44 Q${x + 2} 49 ${x} 54" stroke="rgba(0,0,0,.25)" stroke-width="1.6" fill="none" stroke-linecap="round"/>`).join('');
    let face = '';
    if (head === 'hammer') {
      face = `<rect x="4" y="30" width="11" height="40" rx="5.5" fill="${c}"/>` + eye(9, 33, 3) + eye(9, 67, 3) + smile(12, 54, 19, 2.5, 2);
    } else if (head === 'blunt') {
      face = eye(20, 44, 3) + `<path d="M10 52 Q22 55 30 51" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    } else {
      face = eye(19, 44, 3.2) + `<path d="M13 54 Q20 57 27 53" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
        P('M16 55 l1.4 -2.6 l1.4 2.6Z M20 56 l1.4 -2.6 l1.4 2.6Z M24 55 l1.4 -2.6 l1.4 2.6Z', '#fff');
    }
    return svg(`<defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs>` + dorsal + tail +
      P('M64 54 L70 62 L72 53 Z', c) + `<path d="${body}" fill="${c}"/><g clip-path="url(#${id})">${pat}</g>` +
      gills + face + pect);
  }

  // ---------------- WHALES & DOLPHINS ----------------
  function whale(o) {
    const { c, b = '#eef4fa', shape = 'round' } = o;
    const id = '__ID__';
    const body = {
      round: 'M6 52 C6 34 26 28 46 31 C64 34 78 44 86 49 L86 55 C76 62 60 70 40 70 C18 70 6 64 6 52 Z',
      box: 'M6 38 C6 31 14 29 30 30 C50 31 70 40 86 49 L86 55 C74 62 56 68 36 68 C18 68 6 64 6 56 Z',
      dolphin: 'M2 54 L12 51 C16 40 32 37 46 39 C62 41 76 46 86 50 L86 54 C76 60 60 64 44 64 C30 64 20 61 12 57 Z',
      melon: 'M8 50 C6 34 18 30 30 34 C48 32 72 42 86 49 L86 55 C74 63 56 68 38 68 C18 68 8 62 8 50 Z',
    }[shape];
    const fluke = P('M84 52 Q92 46 92 32 Q96 38 101 34 Q99 46 88 56 Q99 60 101 70 Q95 66 92 72 Q92 60 84 54 Z', o.fc || c);
    const tail = A('rot', 66, 52, 4, 1, .9, A('rot', 84, 52, 14, 1, 0, fluke));
    const dors = o.dorsal === 'tall' ? P('M50 33 Q52 16 56 6 Q58 20 64 37 Z', c)
      : o.dorsal === 'curve' ? P('M46 39 Q54 30 58 24 Q58 34 64 41 Z', c)
      : o.dorsal === 'small' ? P('M62 39 Q66 34 68 32 Q69 37 72 42 Z', c) : '';
    const flipLen = o.flip || 1;
    const flipper = A('rot', 34, 60, 16, 1, 1.2,
      P(`M32 58 Q${N(30 - 4 * flipLen)} ${N(68 + 6 * flipLen)} ${N(24 - 6 * flipLen)} ${N(74 + 10 * flipLen)} Q${N(38 + 2 * flipLen)} ${N(70 + 3 * flipLen)} 42 61 Z`, o.flc || c));
    let pat = E(36, 68, 40, 12, b);
    if (o.grooves) for (let i = 0; i < 5; i++) pat += L(10 + i * 2, 60 + i * 1.6, 42 + i * 2, 63 + i * 1.6, 'rgba(255,255,255,.45)', 1.2);
    (o.spots || []).forEach(([x, y, r, col]) => { pat += C(x, y, r, col || 'rgba(255,255,255,.35)'); });
    if (o.patch) pat += o.patch;
    const eyeAt = o.eyeAt || [24, 50];
    let face = eye(eyeAt[0], eyeAt[1], o.eyeR || 3.4) + smile(eyeAt[0] - 14, eyeAt[1] + 8, eyeAt[0] - 2, 3);
    if (shape === 'dolphin') face = eye(20, 47, 3.1) + smile(4, 55, 14, 2, 2);
    return svg(`<defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs>` + dors + tail + (o.back || '') +
      `<path d="${body}" fill="${c}"/><g clip-path="url(#${id})">${pat}</g>` + face + (o.cheek ? cheek(eyeAt[0] - 2, eyeAt[1] + 8) : '') + flipper + (o.over || ''));
  }

  // ---------------- SEALS & FRIENDS (swim with flippers) ----------------
  function seal(o) {
    const { c, b = c } = o;
    const id = '__ID__';
    const body = o.fat
      ? 'M6 48 C6 36 18 30 32 33 C52 32 72 40 84 47 L84 53 C72 62 52 68 32 67 C16 66 6 60 6 48 Z'
      : 'M8 48 C8 38 18 33 30 36 C48 34 70 40 84 47 L84 53 C70 60 48 64 30 62 C18 62 8 58 8 48 Z';
    const rear = o.paddle
      ? A('rot', 82, 50, 14, 1, 0, E(91, 50, 10, 9, o.fc || c))
      : A('rot', 82, 50, 18, 1, 0, P('M82 49 L98 38 Q95 46 99 49 L82 52 Z M82 51 L99 52 Q95 55 98 63 Z', o.fc || c));
    const front = A('rot', 34, 58, 24, 1, 1.4, P(o.legs ? 'M30 57 Q28 70 30 76 Q36 76 38 70 L40 58 Z' : 'M30 57 Q26 68 20 76 Q34 72 42 60 Z', o.fc || c));
    const back2 = o.legs ? A('rot', 62, 58, 24, 1, 4.5, P('M58 57 Q57 69 59 75 Q65 75 66 69 L68 57 Z', o.fc || c)) : '';
    let pat = b !== c ? E(40, 64, 40, 9, b) : '';
    (o.spots || []).forEach(([x, y, r]) => { pat += C(x, y, r, 'rgba(0,0,0,.14)'); });
    let face = eye(o.eyeX || 21, 42, o.eyeR || 3.8) + C(9, 47, 2.6, INK) +
      smile(10, 53, 18, 2.2, 2) + cheek(24, 51) +
      [[13, 50, 1, 47], [13, 52, 0, 54], [15, 50, 3, 46]].map(([x1, y1, x2, y2]) => L(x1, y1, x2, y2, 'rgba(13,34,56,.5)', 1)).join('');
    return svg(`<defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs>` + back2 + rear +
      `<path d="${body}" fill="${c}"/><g clip-path="url(#${id})">${pat}</g>` + (o.ear ? E(30, 37, 2.2, 3, o.fc || c) : '') + face + (o.over || '') + front);
  }

  // ---------------- BIRDS ----------------
  function floatBird(o) { // sits on the water; the bottom ~15% is under the surface
    const { c, head, beak, b = c } = o;
    const tail = A('rot', 78, 58, 6, 1, 0, P('M74 56 L92 50 L88 60 Z', o.tc || c));
    const wing = A('rot', 46, 58, 4, 1, 1, P('M38 56 Q56 46 76 56 Q60 66 40 62 Z', o.wc || c));
    const feet = A('rot', 52, 76, 25, 1, 0, P('M50 74 L46 88 L56 88 Z', o.feet || '#ff9a3c'));
    return svg(feet + tail + E(56, 62, 26, 14, c) + E(52, 69, 22, 7, b) + wing +
      E(30, 40, 13, 13, head) + (o.headDeco || '') + P(beak, o.bc || '#ffb23a') + eye(27, 37, 3) + (o.over || ''));
  }
  function flyBird(o) {
    const { c = '#fff' } = o;
    const wingBack = A('sy', 50, 48, .9, 1, 3.4, P('M44 46 Q56 20 82 14 Q66 34 58 48 Z', o.wc2 || '#c9d3dc'));
    const wingFront = A('sy', 48, 50, .9, 1, 3.1, P('M40 48 Q50 20 76 10 Q62 34 56 50 Z', o.wc || '#e3e9ee') +
      P('M66 18 Q72 14 76 10 Q70 20 66 24 Z', o.tip || '#3a4652'));
    return svg(wingBack + E(52, 52, 22, 10, c) + P('M70 50 L88 46 L86 56 Z', o.tc || '#dfe5ea') +
      C(30, 46, 10, c) + P('M20 47 L8 50 L20 52 Z', o.bc || '#ffc23a') + eye(27, 44, 2.6) + wingFront);
  }

  // ---------------- CRABS & CRUSTACEANS ----------------
  function crab(o) {
    const { c = '#ff5e5b', d = '#d9413f' } = o;
    const legs = [0, 1, 2].map(i => {
      const y = 60 + i * 5;
      return A('rot', 30, y, 12, 1, i * 2.1, P(`M30 ${y} Q20 ${y - 4} 14 ${y + 10} L17 ${y + 11} Q22 ${y + 2} 31 ${y + 3} Z`, d)) +
        A('rot', 70, y, 12, 1, i * 2.1 + Math.PI, P(`M70 ${y} Q80 ${y - 4} 86 ${y + 10} L83 ${y + 11} Q78 ${y + 2} 69 ${y + 3} Z`, d));
    }).join('');
    const claw = (s, p) => {
      const x = 50 + s * 34, mx = 50 + s * 24;
      return A('rot', mx, 54, 10, 1, p, L(mx, 54, x, 40, c, 5) +
        E(x, 35, 8, 7, c) + A('rot', x - s * 2, 32, 14, 2, p, P(`M${x - s * 2} 32 Q${x + s * 3} 20 ${x + s * 9} 26 Q${x + s * 4} 30 ${x - s * 2} 34 Z`, c)));
    };
    const stalks = A('rot', 50, 48, 6, 1, .5, L(43, 48, 41, 36, d, 3) + L(57, 48, 59, 36, d, 3) + eye(41, 34, 3.2) + eye(59, 34, 3.2));
    return svg(legs + claw(-1, 0) + claw(1, Math.PI) + stalks + E(50, 58, 25, 15, c) + E(50, 54, 18, 7, 'rgba(255,255,255,.18)') +
      smile(45, 60, 55, 4) + cheek(38, 59) + cheek(62, 59));
  }
  function lobster(o) {
    const { c = '#d94a3a', d = '#b8382b' } = o;
    const seg = [0, 1, 2, 3].map(i => E(56 + i * 8, 52 + i * 1.5, 6, 7 - i * .6, i % 2 ? c : d)).join('');
    const fan = A('rot', 84, 56, 14, 1, 0, P('M84 56 L97 46 L99 56 L97 66 Z', c));
    const legs = [0, 1, 2, 3].map(i => A('rot', 40 + i * 6, 58, 14, 1, i * 1.7, L(40 + i * 6, 58, 37 + i * 6, 70, d, 2.2))).join('');
    const claw = p => A('rot', 26, 52, 9, 1, p, L(26, 52, 14, 46, c, 4) + E(8, 42, 9, 6, c, 'transform="rotate(-20 8 42)"') +
      A('rot', 4, 40, 12, 2, p, P('M4 40 Q-4 34 -4 30 Q4 32 8 38 Z', c)));
    const antennae = A('rot', 22, 44, 8, 1, 0, `<path d="M22 44 Q10 20 -2 14" stroke="${d}" stroke-width="1.6" fill="none"/><path d="M24 44 Q20 24 8 10" stroke="${d}" stroke-width="1.6" fill="none"/>`);
    return svg(legs + antennae + claw(0) + fan + seg + E(34, 50, 16, 9, c) + E(22, 48, 7, 6, c) + eye(22, 43, 2.8) + smile(15, 51, 21, 2, 1.8) + claw(Math.PI));
  }
  function shrimp(o) {
    const { c = '#ff8a6b', d = '#ff6b4a', small } = o;
    const segs = [[28, 46, 10], [38, 44, 9.5], [48, 45, 9], [57, 49, 8], [64, 55, 7], [68, 62, 6]];
    const body = segs.map(([x, y, r], i) => C(x, y, r, i % 2 ? c : d)).join('');
    const fan = A('rot', 69, 64, 16, 1, 0, P('M69 64 L62 78 L70 74 L78 78 Z', c));
    const swims = [0, 1, 2, 3].map(i => A('rot', 36 + i * 8, 53, 30, 2, i * 1.1, L(36 + i * 8, 53, 34 + i * 8, 62, d, 2))).join('');
    const ant = A('rot', 22, 42, 10, 1, 0, `<path d="M22 42 Q6 30 -4 36" stroke="${d}" stroke-width="1.4" fill="none"/><path d="M22 44 Q4 44 -2 54" stroke="${d}" stroke-width="1.4" fill="none"/>`);
    const s = small ? `<g transform="translate(25 25) scale(.5)">` : '<g>';
    return svg(s + swims + ant + fan + body + P('M18 44 L10 42 L18 48 Z', d) + eye(24, 41, 3) + '</g>');
  }

  // ---------------- CEPHALOPODS ----------------
  function octopus(o) { // big round head leaning back, eight thick arms that spread out and curl up at the tips, with suckers
    const { c = '#f0743f', d = '#d65a2a', s = '#ffd3b8' } = o;
    const suckers = (i, x1, y1, x2, y2) => i < 4 ? C((x1 + x2) / 2, (y1 + y2) / 2 + 1.2, 1.5 - i * .2, s) : '';
    const arm = (x, y, segs, p, col = c, deco = suckers) => chain(x, y, segs, { c: col, a: 11, grow: .4, lag: .9, p, deco });
    // two arms behind, a bit darker
    const back = arm(46, 52, [[-1, 9, 8], [-3, 8, 6.5], [-4, 6, 5], [-4, 1, 3.6], [-1, -3, 2.6]], 2.5, d, null) +
      arm(60, 52, [[1, 9, 8], [3, 8, 6.5], [4, 6, 5], [4, 1, 3.6], [1, -3, 2.6]], 4, d, null);
    const front = [
      arm(38, 50, [[-8, 4, 9], [-8, 2, 7.5], [-6, -3, 6], [-2, -6, 4.5], [3, -4, 3]], 0),
      arm(68, 50, [[8, 4, 9], [8, 1, 7.5], [6, -4, 6], [2, -6, 4.5], [-3, -4, 3]], 1.2),
      arm(42, 54, [[-5, 9, 9], [-6, 7, 7.5], [-6, 4, 6], [-4, -2, 4.5], [1, -4, 3]], 2),
      arm(64, 54, [[5, 9, 9], [6, 7, 7.5], [6, 3, 6], [4, -2, 4.5], [0, -4, 3]], 3),
      arm(49, 56, [[-2, 10, 9], [-2, 9, 7.5], [-3, 7, 6], [-5, 3, 4.5], [-3, -3, 3]], 3.6),
      arm(57, 56, [[2, 10, 9], [3, 9, 7.5], [4, 6, 6], [5, 2, 4.5], [3, -3, 3]], 4.8),
    ].join('');
    const head = A('rot', 54, 50, 4, 1, 1,
      P('M33 52 C26 38 30 14 50 7 C70 0 88 14 81 34 C77 46 68 56 54 56 C44 56 37 56 33 52 Z', c) +
      E(62, 18, 9, 6, 'rgba(255,255,255,.25)', 'transform="rotate(-25 62 18)"') +
      [[70, 30, 2.4], [62, 34, 1.8], [74, 22, 1.6], [50, 22, 1.6]].map(([x, y, r]) => C(x, y, r, d, 'opacity=".55"')).join(''));
    return svg(back + head + front + eye(45, 42, 4) + eye(60, 41, 4) + smile(48, 50, 57, 3) + cheek(40, 49) + cheek(66, 48));
  }
  function squid(o) {
    const { c = '#ff9db0', d = '#f27a93' } = o;
    const finTop = A('sy', 10, 44, .35, 1, 0, P('M4 46 L18 30 L24 44 Z', d));
    const finBot = A('sy', 10, 54, .35, 1, 0, P('M4 52 L18 68 L24 54 Z', d));
    const arms = [0, 1, 2, 3, 4].map(i => chain(70, 44 + i * 3, [[8, (i - 2) * 1.5, 4.5], [8, (i - 2) * 2, 3.5], [7, (i - 2) * 2, 2.5]], { c: i % 2 ? c : d, a: 10, lag: .8, p: i })).join('');
    const tent = chain(70, 50, [[10, 4, 2], [10, 4, 2], [8, 2, 4.5]], { c: d, a: 8, lag: .8, p: 2.5 });
    return svg(arms + tent + finTop + finBot + P('M2 50 Q24 34 60 38 Q74 40 74 50 Q74 60 60 62 Q24 66 2 50 Z', c) +
      [20, 32, 44].map(x => C(x, 47, 1.6, d)).join('') + eye(62, 46, 4) + smile(64, 56, 70, 2, 1.8));
  }
  function cuttlefish(o) {
    const { c = '#c9a27a', d = '#8e6a4a' } = o;
    const fringe = (s) => Array.from({ length: 9 }, (_, i) =>
      A('ty', 26 + i * 7, 50, 3, 1, -i * .8, E(26 + i * 7, 50 + s * 15, 4.5, 3.5, '#e8d2b0', 'opacity=".9"'))).join('');
    const arms = [0, 1, 2, 3].map(i => chain(22, 46 + i * 3, [[-6, (i - 1.5) * 2, 4], [-6, (i - 1.5) * 2, 3]], { c, a: 10, lag: .9, p: i })).join('');
    return svg(fringe(-1) + fringe(1) + arms + E(50, 50, 30, 15, c) +
      [32, 40, 48, 56, 64, 72].map((x, i) => P(`M${x} 38 Q${x + 3} 44 ${x} ${i % 2 ? 48 : 46}`, 'none', `stroke="${d}" stroke-width="2.2" stroke-linecap="round" opacity=".6"`)).join('') +
      eye(30, 46, 4) + smile(22, 54, 28, 2, 1.8));
  }
  function nautilus() {
    const shell = `<circle cx="60" cy="50" r="28" fill="#f4e6cc"/>` +
      [0, 1, 2, 3, 4, 5].map(i => `<path d="M60 50 L${N(60 + 30 * Math.cos(-1.9 + i * .55))} ${N(50 + 30 * Math.sin(-1.9 + i * .55))} A30 30 0 0 1 ${N(60 + 30 * Math.cos(-1.9 + i * .55 + .25))} ${N(50 + 30 * Math.sin(-1.9 + i * .55 + .25))} Z" fill="#d9773a" opacity=".85"/>`).join('') +
      `<circle cx="64" cy="52" r="10" fill="#f4e6cc"/><path d="M64 42 A10 10 0 1 1 55 56" stroke="#c4a57e" stroke-width="2" fill="none"/>`;
    const arms = [0, 1, 2, 3, 4].map(i => chain(36, 52 + i * 3, [[-8, (i - 2) * 2, 2.4], [-7, (i - 2) * 2, 2]], { c: '#f0c9a0', a: 12, lag: .8, p: i })).join('');
    return svg(arms + P('M32 46 Q30 64 44 68 L52 60 Q50 46 40 42 Z', '#e8b48a') + shell + P('M34 40 Q44 30 56 34 L50 46 Z', '#c98a5a') + eye(42, 52, 3.6));
  }

  // ---------------- JELLIES ----------------
  function jelly(o) {
    const { c = '#ff9ed2', d = '#e872b8' } = o;
    const tents = [30, 40, 50, 60, 70].map((x, i) => chain(x, 46, [[0, 10, 2.2], [0, 10, 2], [0, 10, 1.6]], { c: d, a: 14, grow: .3, lag: .9, p: i * 1.3 })).join('');
    const arms = [44, 56].map((x, i) => chain(x, 46, [[0, 9, 6], [0, 9, 5], [0, 8, 4]], { c: 'rgba(255,255,255,.75)', a: 10, lag: .9, p: i * 2 })).join('');
    const bell = A('sx', 50, 30, -.12, 1, 0, A('sy', 50, 14, .1, 1, 0,
      P('M22 44 Q20 12 50 10 Q80 12 78 44 Q72 49 64 45 Q57 50 50 45 Q43 50 36 45 Q28 49 22 44 Z', c, 'opacity=".95"') +
      E(50, 24, 18, 8, 'rgba(255,255,255,.35)') + eye(42, 32, 3.2) + eye(58, 32, 3.2) + smile(46, 38, 54, 3) + cheek(36, 37) + cheek(64, 37)));
    return svg(tents + arms + bell);
  }

  // ---------------- LONG & WIGGLY ----------------
  function eelLike(o) {
    const { c, d = c, w = 13 } = o;
    const segs = [[10, -2, w], [10, 3, w * .95], [10, -2, w * .9], [10, 3, w * .82], [10, -2, w * .72], [9, 2, w * .58]];
    const deco = (i, x1, y1, x2, y2) => (o.bands && i % 2 === 0) ? L((x1 + x2) / 2 - 1, (y1 + y2) / 2 - w * .45, (x1 + x2) / 2 + 1, (y1 + y2) / 2 + w * .45, o.bands, 4.5)
      : (o.spots ? C((x1 + x2) / 2, (y1 + y2) / 2 - 2, 1.8, o.spots) + C(x1 + 2, y1 + 3, 1.3, o.spots) : '');
    const body = chain(22, 50, segs, { c, a: 9, grow: .25, lag: .8, deco });
    const tailFin = o.paddle ? E(83, 53, 7, 5, d) : '';
    const head = E(16, 50, 12, w * .62, c) + (o.mouthOpen ? P('M4 52 Q10 60 18 56 L16 52 Z', '#7a2b2b') + P('M6 52 l1.5 2 l1.5 -2Z M10 53 l1.5 2 l1.5 -2Z', '#fff') : smile(5, 53, 12, 2, 2)) + eye(13, 46, 3);
    return svg(body + tailFin + head + (o.over || ''));
  }
  function seaSnake() {
    return eelLike({ c: '#3a5fa0', bands: '#e8eef6', w: 12, paddle: true });
  }

  // ---------------- FLAT & FLOOR ----------------
  function ray(o) {
    const { c = '#6f8fc8', d = '#a9c1ea', manta } = o;
    const tail = A('rot', 72, 50, 14, 1, -1, `<path d="M70 50 Q84 50 98 ${manta ? 46 : 42}" stroke="${c}" stroke-width="${manta ? 2.5 : 3.5}" fill="none" stroke-linecap="round"/>`);
    const wings = A('sy', 50, 50, .28, 1, 0,
      P(manta ? 'M14 50 C20 34 36 8 58 6 C60 28 68 40 74 50 C68 60 60 72 58 94 C36 92 20 66 14 50 Z'
              : 'M12 50 C18 36 38 12 56 10 C60 28 68 40 74 50 C68 60 60 72 56 90 C38 88 18 64 12 50 Z', c) +
      (manta ? P('M40 30 Q52 24 60 30 Q52 40 40 30 Z M40 70 Q52 76 60 70 Q52 60 40 70 Z', 'rgba(255,255,255,.25)') : [[52, 30, 3], [54, 70, 3], [60, 50, 4], [46, 50, 2.5]].map(([x, y, r]) => C(x, y, r, d)).join('')));
    const horns = manta ? A('rot', 16, 50, 10, 1, 1, P('M14 44 Q6 40 6 34 Q12 38 18 42 Z M14 56 Q6 60 6 66 Q12 62 18 58 Z', c)) : '';
    return svg(tail + wings + horns + eye(28, 44, 3.2) + eye(28, 56, 3.2) + smile(18, 50, 24, 2, 1.8));
  }
  function flounder() {
    const fringe = Array.from({ length: 12 }, (_, i) => {
      const a = i / 12 * Math.PI * 2;
      return A('pulse', 50 + Math.cos(a) * 34, 56 + Math.sin(a) * 20, .25, 1, -i * .7, C(50 + Math.cos(a) * 34, 56 + Math.sin(a) * 20, 5, '#b89870'));
    }).join('');
    return svg(fringe + A('rot', 84, 56, 10, 1, 0, P('M82 56 L96 46 L96 66 Z', '#b89870')) + E(50, 56, 34, 20, '#d4b48a') +
      [[40, 60, 3], [56, 52, 2.5], [64, 62, 3], [48, 68, 2], [70, 54, 2]].map(([x, y, r]) => C(x, y, r, '#a98a62')).join('') +
      eye(26, 48, 3.2) + eye(34, 44, 3.2) + smile(19, 58, 26, 2.5));
  }
  function seaCucumber() {
    const bumps = [24, 34, 44, 54, 64, 74].map((x, i) => C(x, 48 - (i % 2) * 2, 3, '#e07a4c')).join('');
    const feelers = [0, 1, 2].map(i => chain(16, 54 + i * 2, [[-6, (i - 1) * 4, 2]], { c: '#f4b08a', a: 18, p: i * 1.5 })).join('');
    return svg(feelers + A('sx', 50, 58, .06, 1, 0, P('M14 56 C14 44 30 44 50 46 C70 48 86 48 88 58 C88 68 70 68 50 68 C30 68 14 66 14 56 Z', '#c8603a') + bumps) + eye(22, 54, 3));
  }
  function anemone() {
    const tents = Array.from({ length: 9 }, (_, i) => {
      const x = 26 + i * 6, ang = (i - 4) * 4;
      return chain(x, 54, [[ang * .4, -9, 4.5, '#ff8fc8'], [ang * .6, -9, 4, '#ff8fc8'], [ang * .7, -7, 3.5, '#ffd1ea']], { a: 10, lag: .9, p: i * .8 });
    }).join('');
    return svg(tents + P('M26 56 Q24 86 34 92 L66 92 Q76 86 74 56 Z', '#b65ad1') + E(50, 56, 25, 6, '#d47ae8') + eye(43, 70, 3.2) + eye(57, 70, 3.2) + smile(46, 78, 54, 3));
  }
  function seaSlug() {
    const frills = Array.from({ length: 8 }, (_, i) => A('ty', 26 + i * 7, 62, 2, 1, -i * .9, E(26 + i * 7, 63, 4, 3, '#ffb03a'))).join('');
    const horns = A('rot', 20, 46, 12, 1, 0, L(20, 46, 14, 32, '#ff7a3c', 3.5) + L(24, 46, 22, 32, '#ff7a3c', 3.5));
    const plume = A('rot', 74, 46, 10, 1, 1, [-30, -10, 10].map(a => L(74, 46, 74 + 10 * Math.sin(a * Math.PI / 180), 46 - 12 * Math.cos(a * Math.PI / 180), '#ffe14a', 3)).join(''));
    return svg(horns + plume + frills + P('M12 58 C12 46 30 44 50 46 C70 48 86 52 88 60 C80 66 30 68 12 58 Z', '#8a4fe0') +
      L(22, 52, 80, 56, '#ffffff', 2.5) + eye(22, 52, 3));
  }
  function scallop() {
    const ridges = [-60, -40, -20, 0, 20, 40, 60].map(a => L(50, 74, 50 + 40 * Math.sin(a * Math.PI / 180), 74 - 40 * Math.cos(a * Math.PI / 180), 'rgba(255,255,255,.35)', 2)).join('');
    const top = A('rot', 50, 74, 9, 1, 0, P('M14 66 Q12 30 50 26 Q88 30 86 66 Z', '#ff9e6e') + ridges);
    const eyes = [22, 32, 42, 52, 62, 72].map(x => C(x + 3, 68, 1.6, '#3a7bd5')).join('');
    return svg(P('M14 68 Q50 92 86 68 Z', '#f08458') + E(50, 70, 34, 3, '#fff1e4') + eyes + top + P('M42 74 L50 84 L58 74 Z', '#e8784e') +
      eye(42, 50, 3.2) + eye(58, 50, 3.2) + smile(46, 58, 54, 3));
  }
  function clam() {
    const top = A('rot', 84, 62, 6, 1, 0, P('M14 62 Q18 32 50 30 Q82 32 86 62 Z', '#b9a6e0') +
      [30, 42, 54, 66].map(x => L(x, 36, x - 2, 60, 'rgba(255,255,255,.35)', 2)).join(''));
    return svg(P('M14 62 Q50 90 86 62 Z', '#9c86cc') + E(50, 63, 34, 4, '#f6e9ff') + C(50, 58, 7, '#fffdf8') + top +
      eye(42, 46, 3.2) + eye(58, 46, 3.2) + smile(46, 53, 54, 3));
  }
  function snail() {
    const stalks = A('rot', 22, 66, 10, 1, 0, L(22, 66, 16, 52, '#d7b28c', 3) + L(26, 66, 26, 52, '#d7b28c', 3) + C(16, 51, 2.4, INK) + C(26, 51, 2.4, INK));
    return svg(stalks + A('sx', 30, 74, .05, 1, 0, P('M12 78 Q14 66 26 66 L80 70 Q84 80 70 80 L18 80 Q12 80 12 78 Z', '#e8c49a')) +
      C(56, 52, 22, '#c86f9e') + `<path d="M56 52 m-14 0 a14 14 0 1 1 14 14 a9 9 0 1 1 -9 -9 a4 4 0 1 1 4 4" stroke="#f4b6d6" stroke-width="3" fill="none"/>` +
      smile(14, 74, 20, 2, 1.8));
  }
  function hermit() {
    const legs = [0, 1, 2].map(i => A('rot', 36, 66, 14, 1, i * 2, L(36, 66, 26 - i * 2, 80, '#e0603e', 3))).join('');
    const claw = A('rot', 34, 58, 10, 1, 1, L(34, 58, 20, 54, '#ff7a52', 5) + E(14, 52, 7, 6, '#ff7a52') + A('rot', 10, 50, 14, 2, 1, P('M10 50 Q2 44 4 40 Q10 44 14 48 Z', '#ff7a52')));
    const stalks = A('rot', 34, 50, 8, 1, 0, L(32, 50, 28, 38, '#e0603e', 2.6) + L(36, 50, 36, 38, '#e0603e', 2.6) + eye(28, 36, 2.8) + eye(36, 36, 2.8));
    return svg(legs + C(62, 54, 26, '#f2d2a2') + `<path d="M62 54 m-18 0 a18 18 0 1 1 18 18 a12 12 0 1 1 -12 -12 a6 6 0 1 1 6 6" stroke="#c9945a" stroke-width="3.5" fill="none"/>` +
      E(38, 60, 10, 9, '#ff7a52') + stalks + claw);
  }
  function starfish() {
    const arms = [0, 1, 2, 3, 4].map(i => {
      const a = (-90 + i * 72) * Math.PI / 180, x = 50 + Math.cos(a) * 40, y = 52 + Math.sin(a) * 40;
      return A('rot', 50, 52, 5, 1, i * 1.2, L(50, 52, x, y, '#ff9147', 17) + C(50 + Math.cos(a) * 26, 52 + Math.sin(a) * 26, 2.4, '#ffc58f'));
    }).join('');
    return svg(arms + C(50, 52, 15, '#ff9147') + cheek(40, 58, 3.5) + cheek(60, 58, 3.5) + eye(44, 50, 3.6) + eye(56, 50, 3.6) + smile(44, 58, 56, 4));
  }
  function urchin() {
    const spines = Array.from({ length: 18 }, (_, i) => {
      const a = i / 18 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      return A('rot', 50 + c * 20, 54 + s * 20, 10, 1, i * .7, L(50 + c * 20, 54 + s * 20, 50 + c * 40, 54 + s * 40, '#6b36b5', 4));
    }).join('');
    return svg(spines + C(50, 54, 24, '#8a4fd6') + eye(43, 50, 3.4) + eye(57, 50, 3.4) + smile(44, 60, 56, 4));
  }
  function coral() {
    const branch = (x, p, col) => chain(x, 92, [[0, -14, 8, col], [-4, -12, 7, col], [3, -10, 6, col]], { a: 4, lag: .6, p, deco: (i, x1, y1, x2, y2) => C(x2, y2, 3.5, '#ffe1ec') });
    const twig = (x, y, dx, p, col) => chain(x, y, [[dx, -10, 5, col], [dx * .6, -8, 4, col]], { a: 5, lag: .6, p, deco: (i, x1, y1, x2, y2) => C(x2, y2, 3, '#ffe1ec') });
    return svg(twig(36, 74, -9, .5, '#ff8fa8') + twig(64, 72, 9, 2, '#ff8fa8') + twig(48, 66, -6, 3.5, '#ff6f91') + twig(56, 64, 6, 1.2, '#ff6f91') +
      branch(30, 0, '#ff6f91') + branch(42, 2.2, '#ff8fa8') + branch(54, 1.5, '#ff6f91') + branch(68, 3, '#ff8fa8') + P('M18 95 Q50 80 82 95 Z', '#e85a7d'));
  }
  function kelp() {
    const strand = (x, p, col, h) => chain(x, 98, [[-2, -h, 6, col], [3, -h, 5.5, col], [-3, -h, 5, col], [2, -h, 4.5, col]], {
      a: 5, lag: .7, p, deco: (i, x1, y1, x2, y2) => E(x2 + (i % 2 ? 5 : -5), y2 + 4, 6, 2.6, '#6fd08f', `transform="rotate(${i % 2 ? 30 : -30} ${N(x2)} ${N(y2 + 4)})"`) });
    return svg(strand(38, 0, '#3aa55a', 22) + strand(60, 1.7, '#57c27a', 19) + strand(50, 3.1, '#2e8b4a', 16));
  }
  function seahorse() {
    const tail = A('rot', 66, 70, 8, 1, 0, `<path d="M64 68 C62 88 82 94 84 80 C85 72 74 71 74 78" fill="none" stroke="#ffc93c" stroke-width="10" stroke-linecap="round"/>`);
    const fin = A('sx', 76, 50, .35, 3, 0, E(78, 50, 6, 10, '#ff9f43', 'opacity=".9"'));
    return svg(tail + fin + E(62, 52, 15, 20, '#ffc93c') + E(55, 54, 7, 14, '#ffe9a3') +
      [46, 52, 58].map(y => L(50, y, 60, y, '#f0b020', 2)).join('') +
      P('M53 14 L57 4 L61 13 L66 6 L68 17 Z', '#ff9f43', 'stroke="#ff9f43" stroke-width="2" stroke-linejoin="round"') +
      C(56, 26, 14, '#ffc93c') + `<rect x="28" y="24" width="24" height="9" rx="4.5" fill="#ffc93c"/>` + eye(52, 23, 3.6) + cheek(58, 32));
  }
  function turtle() {
    const fl = (d, ox, oy, a, p) => A('rot', ox, oy, a, 1, p, P(d, '#7cc576'));
    return svg(
      fl('M38 36 C30 18 14 12 6 16 C14 24 24 34 34 42 Z', 38, 40, 22, 0) +
      fl('M38 64 C30 82 14 88 6 84 C14 76 24 66 34 58 Z', 38, 60, -22, 0) +
      fl('M74 40 C82 30 92 30 96 34 C90 40 82 44 74 46 Z', 72, 44, 14, 2) +
      fl('M74 60 C82 70 92 70 96 66 C90 60 82 56 74 54 Z', 72, 56, -14, 2) +
      A('rot', 30, 50, 4, 1, 1, E(18, 50, 13, 10, '#8fd486') + eye(14, 46, 3.2) + smile(8, 54, 16, 3)) +
      E(54, 50, 30, 22, '#3d8a57') + E(54, 50, 26, 18, '#5aa86e') +
      P('M54 40 L63 45 L63 55 L54 60 L45 55 L45 45 Z', '#7cc58a') +
      [[37, 44], [37, 56], [71, 44], [71, 56], [54, 34], [54, 66]].map(([x, y]) => C(x, y, 5.5, '#7cc58a')).join(''));
  }

  // ---------------- ROUND FISH ----------------
  function puffer() {
    const spikes = Array.from({ length: 16 }, (_, i) => {
      const a = i / 16 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      return P(`M${N(50 + c * 24)} ${N(50 + s * 24)} L${N(50 + c * 33)} ${N(50 + s * 33)} L${N(50 + c * 25 + s * 4)} ${N(50 + s * 25 - c * 4)} Z`, '#e0b33a');
    }).join('');
    return svg(A('rot', 76, 50, 20, 2, 0, P('M74 50 L88 40 L86 50 L88 60 Z', '#f0c24a')) +
      A('pulse', 50, 50, .06, .35, 0, spikes + C(50, 50, 27, '#ffd45a') + E(48, 60, 20, 12, '#fff3c4') +
        [[60, 38], [66, 46], [56, 30], [40, 34]].map(([x, y]) => C(x, y, 2.4, '#c9962a')).join('')) +
      eye(34, 44, 4.4) + P('M22 54 Q26 58 30 54 Q26 52 22 54 Z', '#e07a5f') +
      A('rot', 50, 54, 30, 3, 0, E(54, 56, 7, 3.5, '#f0c24a')));
  }
  function boxfish() {
    return svg(A('rot', 78, 50, 22, 2, 0, P('M76 50 L90 40 Q94 50 90 60 Z', '#f5c63a')) +
      `<rect x="18" y="30" width="60" height="40" rx="14" fill="#ffd93a"/>` +
      [[34, 40], [48, 38], [62, 40], [40, 54], [56, 52], [68, 58], [30, 60], [50, 64]].map(([x, y]) => C(x, y, 2.6, INK, 'opacity=".75"')).join('') +
      eye(28, 44, 3.6) + P('M16 54 Q12 56 16 58', 'none', `stroke="${INK}" stroke-width="2" stroke-linecap="round"`) +
      A('rot', 44, 60, 35, 3, 0, E(46, 62, 6, 3, '#f5c63a')) + A('rot', 60, 30, 20, 3, 1, P('M56 30 L62 22 L66 30 Z', '#f5c63a')));
  }
  function sunfish() {
    return svg(A('rot', 50, 30, 18, 1, 0, P('M44 30 Q46 8 56 2 Q60 16 58 30 Z', '#8a9aa8')) +
      A('rot', 50, 70, 18, 1, Math.PI, P('M44 70 Q46 92 56 98 Q60 84 58 70 Z', '#8a9aa8')) +
      A('rot', 72, 50, 6, 1, .5, P('M70 26 Q84 30 82 50 Q84 70 70 74 Q76 50 70 26 Z', '#a8b6c2')) +
      E(46, 50, 28, 26, '#b9c6d1') + E(44, 60, 22, 12, '#dfe7ee') + eye(28, 44, 3.6) + smile(20, 54, 27, 2.5) + cheek(32, 52));
  }
  function angler() {
    const lure = A('rot', 34, 30, 12, 1, 0, `<path d="M34 30 Q30 12 16 12" stroke="#5a4a3a" stroke-width="2" fill="none"/>` +
      A('pulse', 15, 12, .2, 2, 0, C(15, 12, 5.5, '#fff59a') + C(15, 12, 9, '#fff59a', 'opacity=".35"')));
    return svg(A('rot', 76, 52, 16, 1, 0, P('M74 52 L90 40 L88 52 L90 64 Z', '#4d3e33')) + lure +
      P('M16 52 C16 30 40 24 58 30 C72 34 78 44 78 52 C78 64 64 74 44 72 C26 72 16 66 16 52 Z', '#6b574a') +
      P('M14 54 Q30 58 44 50 L44 60 Q30 70 16 64 Z', '#2a1c16') +
      [18, 24, 30, 36].map(x => P(`M${x} 55 l2 4 l2 -4 Z`, '#fff')).join('') +
      [21, 27, 33].map(x => P(`M${x} 63 l2 -4 l2 4 Z`, '#fff')).join('') +
      eye(40, 40, 3) + A('rot', 54, 62, 20, 2, 0, E(56, 64, 7, 3.5, '#5a4a3a')));
  }
  function lionfish() {
    const spines = Array.from({ length: 8 }, (_, i) => {
      const x = 30 + i * 6, a = -60 + i * 10;
      return A('rot', x, 38, 6, 1, i * .5, L(x, 38, x + 14 * Math.sin(a * Math.PI / 180), 38 - 26 * Math.cos(a * Math.PI / 180), i % 2 ? '#c8442c' : '#f6e6d6', 2.4));
    }).join('');
    const fan = A('rot', 38, 56, 14, 1, 1, Array.from({ length: 7 }, (_, i) => { const a1 = (35 + i * 14) * Math.PI / 180, a2 = a1 + .22; return P(`M38 56 L${N(38 + 26 * Math.cos(a1))} ${N(56 + 26 * Math.sin(a1))} L${N(38 + 26 * Math.cos(a2))} ${N(56 + 26 * Math.sin(a2))} Z`, i % 2 ? '#c8442c' : '#f3d9c4', 'opacity=".92"'); }).join(''));
    return fish({ c: '#f6e6d6', f: '#c8442c', tail: 'round', dorsal: 'none', pect: false, rx: 28, ry: 15,
      stripes: [[-.6, .12, '#c8442c'], [-.25, .14, '#c8442c'], [.1, .14, '#c8442c'], [.45, .14, '#c8442c'], [.8, .12, '#c8442c']], over: fan })
      .replace('<svg viewBox="0 0 100 100" aria-hidden="true">', '<svg viewBox="0 0 100 100" aria-hidden="true">' + spines);
  }

  // ---------------- MAMMALS AT THE SURFACE ----------------
  function otter() { // floats on its back
    const feet = A('rot', 76, 52, 18, 1, 0, E(84, 50, 6, 4, '#6e4a30'));
    const paws = A('rot', 40, 46, 10, 1, 1.5, E(42, 44, 5, 4, '#6e4a30') + E(50, 44, 5, 4, '#6e4a30'));
    const tail = A('rot', 80, 56, 10, 1, 2, P('M78 56 Q92 58 98 66 Q88 66 78 60 Z', '#7d5638'));
    return svg(tail + feet + E(52, 54, 30, 12, '#8b5e3c') + E(52, 50, 24, 8, '#c49a72') + C(20, 46, 13, '#8b5e3c') + C(17, 50, 8, '#d9b892') +
      C(14, 46, 2.2, INK) + eye(22, 40, 2.8) + C(9, 34, 3.5, '#8b5e3c') + C(28, 34, 3.5, '#8b5e3c') + smile(10, 52, 17, 2, 1.8) + paws +
      C(46, 40, 4.5, '#b9a6e0'));
  }
  function polarBear() {
    const paw = (x, p) => A('rot', x, 62, 26, 1, p, P(`M${x - 4} 60 L${x - 6} 80 Q${x} 84 ${x + 4} 80 L${x + 4} 60 Z`, '#e6e2d6'));
    return svg(paw(36, 0) + paw(62, Math.PI) + P('M24 58 Q28 40 50 40 Q74 40 84 56 Q86 70 56 70 Q26 70 24 58 Z', '#f6f3ea') +
      C(22, 44, 14, '#f6f3ea') + C(14, 34, 4.5, '#f6f3ea') + C(28, 32, 4.5, '#f6f3ea') + E(11, 49, 7, 5, '#ece7da') + C(6, 48, 2.6, INK) +
      eye(20, 42, 2.8) + smile(6, 53, 13, 2, 1.8));
  }
  function walrusOver() {
    return P('M12 52 L10 70 L13 70 L15 53 Z M18 53 L18 71 L21 70 L21 53 Z', '#fffbe8') + E(14, 50, 7, 4.5, '#d8aa90') +
      [[10, 48], [13, 50], [17, 48], [15, 52]].map(([x, y]) => C(x, y, .9, '#7a5040')).join('');
  }

  // ---------------- DEEP-SEA AND ODD ONES ----------------
  function blobfish() { // squishy pink blob with a big droopy nose
    return svg(A('rot', 78, 56, 14, 1, 0, P('M76 56 L91 47 Q94 56 91 65 Z', '#e48f9e')) +
      A('pulse', 48, 54, .035, 1, 0,
        P('M16 58 C14 40 30 30 48 30 C66 30 80 42 80 56 C80 70 66 77 48 77 C30 77 18 72 16 58 Z', '#f7b5c0') +
        E(50, 67, 24, 7, '#fbd0d7') + E(56, 40, 14, 6, 'rgba(255,255,255,.25)')) +
      A('rot', 54, 60, 22, 1.5, .5, E(56, 62, 8, 4, '#ee9fad')) +
      eye(36, 44, 3.4) + cheek(44, 56, 3.4) +
      smile(13, 70, 25, 2.4) +
      A('rot', 26, 52, 6, 1, 1, P('M24 46 C12 46 8 58 12 64 C16 70 28 68 30 58 C31 52 29 48 24 46 Z', '#ef9aaa')));
  }
  function seaDragon() { // leafy sea dragon: a little dragon dressed as seaweed
    const leaf = (x, y, ang, len, col, p) => {
      const r = ang * Math.PI / 180, tx = x + len * Math.cos(r), ty = y + len * Math.sin(r);
      const nx = -Math.sin(r) * len * .32, ny = Math.cos(r) * len * .32, mx = (x + tx) / 2, my = (y + ty) / 2;
      return A('rot', x, y, 14, 1, p, P(`M${N(x)} ${N(y)} Q${N(mx + nx)} ${N(my + ny)} ${N(tx)} ${N(ty)} Q${N(mx - nx)} ${N(my - ny)} ${N(x)} ${N(y)} Z`, col));
    };
    const G = '#9cc63c', G2 = '#c9dc5c';
    const leaves = leaf(40, 30, -110, 16, G, 0) + leaf(50, 44, -70, 18, G2, .6) + leaf(60, 50, -100, 16, G, 1.2) +
      leaf(46, 50, 110, 18, G, .3) + leaf(58, 60, 80, 20, G2, .9) + leaf(72, 62, 100, 16, G, 1.5) +
      leaf(80, 70, -30, 14, G2, 2) + leaf(84, 80, 40, 14, G, 2.4) + leaf(34, 32, 160, 12, G2, .2);
    const tail = A('rot', 74, 64, 10, 1, 0, `<path d="M72 63 C82 68 88 76 86 86 C85 92 78 92 79 86" fill="none" stroke="#f0b440" stroke-width="7" stroke-linecap="round"/>`);
    return svg(leaves + tail +
      `<path d="M36 34 C44 42 48 52 60 56 C66 58 70 60 74 64" fill="none" stroke="#f3b43f" stroke-width="13" stroke-linecap="round"/>` +
      `<path d="M38 38 C46 46 50 52 60 55" fill="none" stroke="#ffd27a" stroke-width="4" stroke-linecap="round"/>` +
      A('sx', 64, 48, .3, 3, 0, E(66, 48, 4, 7, 'rgba(255,240,200,.7)')) +
      `<rect x="6" y="30" width="26" height="7" rx="3.5" fill="#f3b43f"/>` + C(34, 32, 9, '#f3b43f') +
      eye(33, 30, 3.2) + cheek(38, 37, 2.6));
  }
  function mantisShrimp() { // rainbow shrimp with stalk eyes and a lightning-fast punch
    const cols = ['#3fbf6f', '#2fb3a0', '#2f8fd0', '#6a6ae0', '#ff8a3c', '#ff5a5a'];
    const segs = [[32, 50, 11], [42, 50, 10.5], [52, 51, 10], [62, 52, 9.5], [71, 54, 8.5], [79, 57, 7.5]];
    const legs = segs.slice(1, 5).map(([x, y], i) => A('rot', x, y + 8, 28, 2, i * 1.1, L(x, y + 8, x - 2, y + 17, '#ff8a3c', 2.2))).join('');
    const fan = A('rot', 82, 58, 14, 1, 0, P('M82 58 L92 48 L98 58 L92 68 Z', '#ff5a5a') + C(92, 58, 2.2, '#2f8fd0'));
    const body = segs.map(([x, y, r], i) => E(x, y, r * .8, r, cols[i])).join('') +
      segs.map(([x, y, r]) => C(x - r * .2, y - r * .45, r * .22, 'rgba(255,255,255,.35)')).join('');
    const eyes = A('rot', 22, 42, 10, 1, 0,
      L(21, 42, 15, 28, '#3fbf6f', 3) + L(23, 42, 27, 27, '#3fbf6f', 3) +
      C(15, 26, 5, '#ffd23a') + C(14.5, 26, 2.4, INK) + C(13.5, 25, 1, '#fff') +
      C(27, 25, 5, '#ffd23a') + C(26.5, 25, 2.4, INK) + C(25.5, 24, 1, '#fff'));
    const ant = A('rot', 18, 46, 8, 1, .5, `<path d="M18 46 Q6 38 -2 44" stroke="#ff8a3c" stroke-width="1.6" fill="none"/>` + P('M12 44 L4 40 L6 48 Z', '#ffd23a'));
    const punch = A('rot', 22, 56, 26, 3, 0, L(22, 56, 12, 64, '#ff5a5a', 4.5) + L(12, 64, 6, 54, '#ff5a5a', 4.5) + C(6, 52, 3.6, '#ff8a3c'));
    return svg(legs + fan + ant + body + E(23, 49, 10, 9, '#3fbf6f') + eyes + smile(15, 54, 23, 2.5) + cheek(26, 54, 2.6) + punch);
  }
  function horseshoeCrab() { // armored dome, spiky back half, and a long pointy tail
    const legs = [0, 1, 2, 3, 4].map(i => A('rot', 26 + i * 8, 64, 16, 1, i * 1.3, L(26 + i * 8, 62, 23 + i * 8, 72, '#5c4322', 2.6))).join('');
    const tail = A('rot', 80, 58, 9, 1, 0, P('M78 55 L99 64 L78 61 Z', '#6f5530'));
    return svg(legs + tail +
      P('M60 46 L82 50 L82 62 L60 64 Z', '#8a6a3a') +
      [64, 70, 76].map(x => P(`M${x} 48 l2 -5 l2 5 Z`, '#6f5530')).join('') +
      P('M8 64 C12 40 32 32 48 33 C58 34 62 40 62 50 L62 64 Z', '#a07a44') +
      P('M14 60 C18 44 32 38 46 38 C54 38 57 42 57 50', 'none', 'stroke="#c49a5c" stroke-width="3" stroke-linecap="round"') +
      `<path d="M8 64 L62 64" stroke="#6f5530" stroke-width="3" stroke-linecap="round"/>` +
      eye(28, 47, 3) + C(44, 44, 1.6, INK, 'opacity=".6"') + smile(12, 58, 20, 2) + cheek(32, 55, 2.6));
  }

  // ---------------- PRETEND ----------------
  function mermaid() { // swims along flat like a fish: arm reaching ahead, hair streaming back, tail kicking
    const SKIN = '#ffd3b4', HAIR = '#ef5f3c', HAIR2 = '#ff8a5c', TAIL = '#25b9a0', TAIL2 = '#7fe3cf', TOP = '#9b6ee6';
    const hairBack = A('rot', 28, 34, 7, 1, .8,
      P('M24 30 C34 22 50 24 58 30 C64 34 70 32 76 28 C74 38 64 42 54 40 C46 39 40 42 30 44 Z', HAIR) +
      A('rot', 56, 34, 10, 1, 1.6, P('M54 32 C62 34 70 40 80 38 C74 46 62 46 52 40 Z', HAIR2)));
    const fluke = A('rot', 80, 55, 20, 1, 1.2,
      P('M78 55 C84 46 90 40 98 40 C94 48 92 52 90 55 C92 58 94 62 98 70 C90 70 84 64 78 57 Z', TAIL) +
      `<path d="M84 54 L94 44 M84 56 L94 66" stroke="${TAIL2}" stroke-width="1.6" stroke-linecap="round"/>`);
    const scales = [[56, 50], [63, 52], [70, 53], [59, 55], [66, 56]].map(([x, y]) =>
      `<path d="M${x - 2.6} ${y} q2.6 3 5.2 0" stroke="${TAIL2}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`).join('');
    const tail = A('rot', 48, 52, 7, 1, .4,
      P('M44 45 C58 43 70 46 81 52 L81 57 C70 60 58 61 44 59 Z', TAIL) + scales +
      P('M44 45 C40 48 40 56 44 59 L50 59 L50 45 Z', TOP) + fluke);
    const armBack = A('rot', 36, 50, 10, 1, Math.PI, L(36, 50, 30, 60, SKIN, 4.2) + C(29.5, 61, 2.6, SKIN));
    const armFront = A('rot', 33, 49, 16, 1, 0, L(33, 49, 15, 57, SKIN, 4.4) + C(13.5, 57.6, 2.8, SKIN));
    const body = E(40, 51, 10, 6.2, SKIN) + E(38, 50.5, 6.5, 5.6, TOP) + C(36, 48.5, 1.4, '#c8a8ff');
    const head = C(23, 41, 10.5, SKIN) +
      P('M12.5 40 C12 28 26 25 33 33 C34 36 33 40 32 42 C29 36 22 33 15 36 Z', HAIR) +   // hair on top of the head
      C(31, 34, 3.2, '#ffd23a') + C(31, 34, 1.3, '#ff9a3c') +                            // a little flower clip
      eye(19, 41, 2.7) + cheek(23.5, 46, 2.4) +
      `<path d="M15.6 46.6 Q17.6 49 19.8 46.8" stroke="#c4473a" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
    return svg(hairBack + armBack + tail + body + head + armFront);
  }

  function diver() { // a person swimming flat: wetsuit, mask, air tank on the back, flippers kicking, bubbles rising
    const SUIT = '#20406e', SUIT2 = '#2d5a96', STRIPE = '#ff8a3c', SKIN = '#ffd3b4', TANK = '#f6c33a', FIN = '#ffb21e';
    const leg = (y2, p) => A('rot', 58, 50, 12, 2, p,
      L(58, 50, 76, y2, SUIT, 6.5) + C(76, y2, 3.2, SUIT) +
      A('rot', 77, y2, 14, 2, p + .6, P(`M76 ${y2 - 3.5} L96 ${y2 - 7} Q98 ${y2} 96 ${y2 + 7} L76 ${y2 + 3.5} Z`, FIN) +
        `<path d="M80 ${y2} L94 ${y2}" stroke="#e08f00" stroke-width="1.3" stroke-linecap="round"/>`));
    const legs = leg(46, 0) + leg(54, Math.PI);
    const bub = A('ty', 14, 30, 4, 1.5, 0, C(13, 32, 2.6, 'none', 'stroke="#fff" stroke-width="1.2" opacity=".8"') +
      C(9, 24, 1.8, 'none', 'stroke="#fff" stroke-width="1.1" opacity=".7"') + C(14, 17, 1.3, 'none', 'stroke="#fff" stroke-width="1" opacity=".6"'));
    const tank = `<rect x="34" y="31" width="28" height="9" rx="4.5" fill="${TANK}"/>` + `<rect x="31" y="33.5" width="4" height="4" rx="1" fill="#8a96a3"/>` +
      `<path d="M38 33 L58 33" stroke="#fff3b8" stroke-width="1.5" stroke-linecap="round"/>`;
    const hose = `<path d="M32 35 C26 34 22 44 18 49" stroke="#3a3f47" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    const body = P('M30 42 C38 38 52 39 62 44 C64 48 62 53 58 55 C48 57 38 56 30 52 Z', SUIT) +
      P('M34 44 C42 41 52 42 58 45', 'none', `stroke="${STRIPE}" stroke-width="2.4" stroke-linecap="round"`) +
      `<rect x="44" y="40.5" width="3.5" height="16" rx="1.5" fill="#111a28" opacity=".7"/>`;   // weight belt
    const armBack = A('rot', 36, 51, 10, 1, Math.PI, L(36, 51, 28, 60, SUIT2, 4.4) + C(27, 61, 2.6, SKIN));
    const armFront = A('rot', 33, 47, 14, 1, 0, L(33, 47, 15, 55, SUIT2, 4.6) + C(13.5, 55.6, 2.8, SKIN));
    const head = C(23, 44, 10, SUIT) +                                                       // hood
      E(18.5, 46, 6.5, 7.5, SKIN) +                                                          // face
      `<rect x="11" y="38.5" width="15" height="9" rx="4" fill="#bfeaff" stroke="#1d2a3a" stroke-width="1.8"/>` + // mask
      `<path d="M13 40.5 L17 40.5" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".9"/>` +
      C(17, 43.3, 2.2, INK) + C(16.3, 42.5, .8, '#fff') +                                     // eye behind the glass
      C(16, 51.5, 2.6, '#3a3f47') + C(15.4, 51.5, 1.2, '#5b6470') +                         // mouthpiece
      `<path d="M28 39 Q31 33 27 30" stroke="#1d2a3a" stroke-width="1.6" fill="none"/>`;      // mask strap
    return svg(bub + legs + armBack + tank + body + hose + head + armFront);
  }

  // ---------------- THE CAST ----------------
  const ART = {
    fish: fish({ c: '#ff9a3c', b: '#ffd27a', f: '#ff7a2f', stripes: [[-.15, .16, 'rgba(255,255,255,.55)'], [.35, .14, 'rgba(255,255,255,.55)']], cheek: true }),
    clownfish: fish({ c: '#ff7b1c', f: '#ff7b1c', tail: 'round', rx: 27, ry: 16, cheek: true,
      stripes: [[-.42, .24, '#fff', INK], [.12, .22, '#fff', INK], [.78, .14, '#fff', INK]], tailDeco: '' }),
    angelfish: fish({ c: '#2f5fc4', f: '#ffd23a', dc: '#2f5fc4', ac: '#2f5fc4', tail: 'round', dorsal: 'long', anal: 'long', rx: 24, ry: 21,
      stripes: [[-.3, .08, '#ffd23a'], [.05, .08, '#ffd23a'], [.4, .08, '#ffd23a'], [.75, .08, '#ffd23a']] }),
    tang: fish({ c: '#2f7de1', f: '#1c3f9e', tc: '#ffd23a', rx: 27, ry: 20, cheek: true, top: '#1c3f9e', bands: [[-.1, .22, '#1c3f9e']] }),
    parrotfish: fish({ c: '#3cc4a0', b: '#9be6c9', f: '#ff8fb6', tail: 'moon', mouth: 'beak', rx: 30, ry: 17,
      stripes: [[-.35, .05, '#ff8fb6'], [0, .05, '#ff8fb6'], [.35, .05, '#ff8fb6']] }),
    butterflyfish: fish({ c: '#ffd84a', f: '#ffd84a', tail: 'round', rx: 23, ry: 21, cheek: true,
      stripes: [[-.18, .1, INK]], spots: [[.5, -.15, 4, INK]] }),
    salmon: fish({ c: '#c9d3db', top: '#6f8796', b: '#f2f5f7', f: '#8a9aa6', rx: 33, ry: 13, bands: [[.1, .25, '#f4a0aa']],
      spots: [[-.1, -.55, 1.3, '#3a4a55'], [.2, -.5, 1.3, '#3a4a55'], [.45, -.4, 1.3, '#3a4a55'], [0, -.3, 1.2, '#3a4a55']] }),
    tuna: fish({ c: '#c8d6e3', top: '#1f3d73', b: '#eef3f8', f: '#1f3d73', tail: 'moon', tc: '#1f3d73', rx: 33, ry: 15, bands: [[-.05, .12, '#ffd23a']],
      over: [0, 1, 2].map(i => P(`M${72 + i * 3.5} ${40 + i * 1.5} l2 -3 l1 3Z M${72 + i * 3.5} ${60 - i * 1.5} l2 3 l1 -3Z`, '#ffd23a')).join('') }),
    barracuda: fish({ c: '#c5ced6', top: '#6f808c', b: '#eef2f5', f: '#6f808c', mouth: 'teeth', rx: 38, ry: 9, eye: 2.6,
      stripes: [[-.2, .05, '#6f808c'], [.05, .05, '#6f808c'], [.3, .05, '#6f808c'], [.55, .05, '#6f808c']] }),
    swordfish: fish({ c: '#5a6f8a', b: '#dfe6ee', f: '#4a5c74', tail: 'moon', dorsal: 'tri', rx: 31, ry: 12, cx: 56, bill: 24, billC: '#4a5c74' }),
    sailfish: fish({ c: '#3a6fb5', b: '#e6eef7', f: '#2b4f8f', tail: 'moon', dorsal: 'sail', rx: 30, ry: 11, cx: 56, bill: 20, billC: '#2b4f8f',
      stripes: [[-.3, .04, '#9cc3f0'], [-.05, .04, '#9cc3f0'], [.2, .04, '#9cc3f0'], [.45, .04, '#9cc3f0']] }),
    marlin: fish({ c: '#2c5aa0', b: '#e8eef6', f: '#20467f', tail: 'moon', dorsal: 'tall', rx: 32, ry: 13, cx: 56, bill: 22, billC: '#20467f',
      stripes: [[-.25, .05, '#8fc0ff'], [.05, .05, '#8fc0ff'], [.35, .05, '#8fc0ff']] }),
    'flying fish': fish({ c: '#4a86c5', b: '#e4eef8', f: '#3a6ea8', rx: 27, ry: 9, tail: 'flag', pect: false,
      back: A('rot', 40, 46, 22, 2, 0, P('M40 46 Q58 14 84 18 Q66 36 50 48 Z', 'rgba(150,205,255,.85)')),
      over: A('rot', 40, 52, 22, 2, .4, P('M40 52 Q60 28 86 32 Q66 46 50 54 Z', 'rgba(170,215,255,.9)')) }),
    lionfish: lionfish(),
    pufferfish: puffer(),
    boxfish: boxfish(),
    sunfish: sunfish(),
    anglerfish: angler(),
    flounder: flounder(),
    blobfish: blobfish(),
    'sea dragon': seaDragon(),
    'mantis shrimp': mantisShrimp(),
    'horseshoe crab': horseshoeCrab(),
    mermaid: mermaid(),
    diver: diver(),

    shark: shark({}),
    hammerhead: shark({ c: '#8c9aa8', head: 'hammer' }),
    'whale shark': shark({ c: '#3f5f8a', b: '#dce6f0', head: 'blunt',
      spots: [[30, 40, 1.6], [38, 44, 1.6], [46, 40, 1.6], [54, 44, 1.6], [62, 42, 1.6], [70, 46, 1.4], [34, 50, 1.4], [42, 52, 1.6], [50, 49, 1.6], [58, 51, 1.6], [66, 50, 1.4]] }),

    whale: whale({ c: '#5b8fd0', b: '#cfe2f6', grooves: true, cheek: true, dorsal: 'small' }),
    humpback: whale({ c: '#3d5a7a', b: '#dce6ef', grooves: true, flip: 2, flc: '#e4ecf2', dorsal: 'small',
      over: [[18, 36], [24, 33], [30, 32]].map(([x, y]) => C(x, y, 1.8, '#2c4560')).join('') }),
    orca: whale({ c: '#1d2733', b: '#f4f6f8', dorsal: 'tall', eyeAt: [22, 48], eyeR: 2.8,
      patch: E(30, 42, 7, 3.5, '#f4f6f8') + E(66, 42, 7, 3, '#9aa6b2') }),
    beluga: whale({ c: '#eaf2f7', b: '#ffffff', shape: 'melon', eyeAt: [24, 48], cheek: true, fc: '#d6e2ea', flc: '#d6e2ea' }),
    'sperm whale': whale({ c: '#7a7f8f', b: '#a9aebb', shape: 'box', eyeAt: [34, 46], eyeR: 2.8, dorsal: 'small',
      over: `<path d="M8 60 Q24 62 40 58" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>` }),
    narwhal: whale({ c: '#8fb8e0', b: '#d8e8f6', eyeAt: [24, 48], spots: [[50, 40, 2.5, '#6a95c4'], [60, 44, 2, '#6a95c4'], [42, 38, 2, '#6a95c4'], [68, 48, 2, '#6a95c4']],
      back: `<path d="M12 44 L-14 30" stroke="#f1e2b8" stroke-width="4.5" stroke-linecap="round"/><path d="M4 40 l-3 -4 M-4 36 l-3 -4" stroke="#d8c690" stroke-width="1.5"/>` }),
    dolphin: whale({ c: '#8ab0cf', b: '#e6f0f8', shape: 'dolphin', dorsal: 'curve' }),

    seal: seal({ c: '#9aa7b4', b: '#d4dbe2', spots: [[40, 40, 2.5], [52, 44, 2], [62, 40, 2.2], [70, 46, 2]] }),
    'sea lion': seal({ c: '#9b6b43', b: '#b98a5f', ear: true, fc: '#7d5232' }),
    walrus: seal({ c: '#b98a72', b: '#cfa48c', fat: true, fc: '#9c705a', eyeX: 23, eyeR: 3, over: walrusOver() }),
    manatee: seal({ c: '#8c9696', b: '#a7b0b0', fat: true, paddle: true, eyeR: 2.6, spots: [[44, 44, 1.5], [56, 42, 1.5]] }),
    otter: otter(),
    'polar bear': polarBear(),
    penguin: svg(A('rot', 82, 50, 14, 1, 0, P('M80 48 L94 44 L92 52 Z', '#2a3340') + P('M80 52 L94 60 L90 54 Z', '#ff9a3c')) +
      P('M12 50 C12 38 30 34 50 36 C66 38 78 44 84 50 C78 56 66 62 50 64 C30 66 12 62 12 50 Z', '#2a3340') +
      P('M18 54 C30 62 60 62 80 52 C66 60 40 66 18 58 Z', '#fff') + E(40, 56, 26, 6, '#fff') +
      P('M10 48 L0 51 L10 53 Z', '#ff9a3c') + C(18, 46, 6, '#fff') + eye(18, 46, 2.8) + cheek(22, 54) +
      A('rot', 44, 48, 34, 1, .5, P('M44 48 Q56 58 66 70 Q50 64 40 52 Z', '#1d252f'))),
    duck: floatBird({ c: '#a87a55', b: '#e8d6c0', head: '#2f8a4a', beak: 'M16 40 Q8 40 6 44 Q12 46 18 44 Z', wc: '#8a6040', tc: '#2a2a2a',
      headDeco: P('M22 50 Q30 52 38 50', 'none', 'stroke="#fff" stroke-width="2.5"') }),
    puffin: floatBird({ c: '#22262e', b: '#ffffff', head: '#22262e', beak: 'M16 36 L4 42 L17 46 Z', bc: '#ff7a2f', wc: '#1a1d24', tc: '#1a1d24',
      headDeco: E(28, 42, 8, 7, '#f4f4f4') }),
    pelican: floatBird({ c: '#f4f1ea', b: '#ffffff', head: '#f4f1ea', beak: 'M20 40 L-10 44 Q4 56 20 48 Z', bc: '#ffb84a', wc: '#d9d4c8', tc: '#d9d4c8',
      headDeco: P('M28 28 Q34 24 36 30', 'none', 'stroke="#f2c14a" stroke-width="3"') }),
    seagull: flyBird({}),

    crab: crab({}),
    'hermit crab': hermit(),
    lobster: lobster({}),
    shrimp: shrimp({}),
    krill: shrimp({ c: '#ffb3a8', d: '#ff9486', small: true }),

    octopus: octopus({}),
    squid: squid({}),
    cuttlefish: cuttlefish({}),
    nautilus: nautilus(),
    jellyfish: jelly({}),

    eel: eelLike({ c: '#4fb36b', w: 17 }),
    moray: eelLike({ c: '#9bb83a', spots: '#3e5a1a', w: 18, mouthOpen: true }),
    'sea snake': seaSnake(),

    ray: ray({}),
    manta: ray({ c: '#263240', manta: true }),
    turtle: turtle(),
    seahorse: seahorse(),
    starfish: starfish(),
    urchin: urchin(),
    'sea cucumber': seaCucumber(),
    anemone: anemone(),
    'sea slug': seaSlug(),
    scallop: scallop(),
    clam: clam(),
    snail: snail(),
    coral: coral(),
    kelp: kelp(),
    pearl: svg(P('M14 66 Q50 96 86 66 Z', '#b9a6e0') + `<path d="M14 66 Q50 80 86 66" stroke="#9c86cc" stroke-width="3" fill="none"/>` +
      A('pulse', 50, 52, .04, 1, 0, C(50, 52, 20, '#f4efff', 'stroke="#d9cff0" stroke-width="2"') + C(43, 45, 6, '#fff'))),
  };

  // ---------------- runtime ----------------
  function html(e) { return e.indexOf('__ID__') < 0 ? e : e.replace(/__ID__/g, 'ow' + (++uid)); }
  function rig(root) {
    return [...root.querySelectorAll('[data-k]')].map(g => {
      const [ox, oy] = g.dataset.o.split(' ').map(Number);
      return { g, k: g.dataset.k, ox, oy, a: +g.dataset.a, f: +g.dataset.f, p: +g.dataset.p };
    });
  }
  function pose(parts, ph, s = 1) {
    for (const q of parts) {
      const v = Math.sin(ph * q.f + q.p) * q.a * s;
      let t;
      switch (q.k) {
        case 'rot': t = `rotate(${v.toFixed(2)} ${q.ox} ${q.oy})`; break;
        case 'sx': t = `translate(${q.ox} ${q.oy}) scale(${(1 + v).toFixed(3)} 1) translate(${-q.ox} ${-q.oy})`; break;
        case 'sy': t = `translate(${q.ox} ${q.oy}) scale(1 ${(1 - Math.abs(v)).toFixed(3)}) translate(${-q.ox} ${-q.oy})`; break;
        case 'pulse': t = `translate(${q.ox} ${q.oy}) scale(${(1 + v).toFixed(3)}) translate(${-q.ox} ${-q.oy})`; break;
        case 'ty': t = `translate(0 ${v.toFixed(2)})`; break;
        case 'tx': t = `translate(${v.toFixed(2)} 0)`; break;
      }
      q.g.setAttribute('transform', t);
    }
  }
  window.OceanArt = { ART, html, rig, pose };
})();
