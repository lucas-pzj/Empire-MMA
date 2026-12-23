'use strict';
// ===================== LES COMBATTANTS EN MOUVEMENT : un squelette simple, des poses, et les dégâts qui se voient =====================
// Angles en degrés : 0 = vers l'avant, 90 = vers le bas, -90 = vers le haut, 180 = vers l'arrière. t = buste (0 = droit), h = tête.
const RAD = Math.PI / 180, dirA = a => [Math.cos(a * RAD), Math.sin(a * RAD)], dirT = t => [Math.sin(t * RAD), -Math.cos(t * RAD)];
const LEN = {tr: 43, ua: 21, fa: 20, th: 27, sh: 27};

// ---------- La tête : la même que dans les portraits, tournée vers l'adversaire, avec les coups qu'elle a pris ----------
function fhead(p, o) {
  o = o || {}; const L = p.lk || {}, sk = SKN[L.sk || 0], H1 = HRC[L.hc] || HRC.noir, hc = H1[0], md = o.mood == null ? 55 : o.mood, d = o.dm || {}, tu = o.tu == null ? 5 : o.tu, hair = (HAIR[L.hr] || HAIR.ras)(hc, hc);
  const hb = (HRC[{rose: 'brun', bleu: 'noir', vert: 'noir', violet: 'noir', rouge: 'noir'}[L.hc] || (L.hc === 'platine' && L.sk > 2 ? 'noir' : L.hc)] || H1)[0];
  let s = `<g ${L.hr === 'queue' ? 'transform="translate(120 0) scale(-1 1)"' : ''}>${hair[0]}</g><circle cx="37" cy="64" r="4.800" fill="${sk[1]}"/><ellipse cx="60" cy="62" rx="23.500" ry="28" fill="${sk[0]}"/>`;
  if ((d.t || 0) > 55) s += `<path d="M36.800 60a23.500 28 0 0 0 46.400 0q1 26-23.200 30-24-4-23.200-30z" fill="#c43a2e" opacity="${clamp((d.t - 55) / 260, 0, 0.17)}"/>`;
  s += {b3: `<path d="M36.600 63c0 34 46.800 34 46.800 0-2 12-9 8-13.500 8H50c-4.500 0-11.500 4-13.400-8z" fill="${hb}" opacity=".26"/>`, barbe: `<path d="M36.600 62c0 36 46.800 36 46.800 0-2 12-9 11-13.500 11H50c-4.500 0-11.500 1-13.400-11z" fill="${hb}"/>`, bouc: `<path d="M51.500 82q8.500 4.400 17 0l-2.300 6.500q-6.200 4.500-12.400 0z" fill="${hb}"/>`}[L.br] || '';
  let f = '';   // tout ce qui suit le regard
  // l'œil qui gonfle : une bosse violette, puis une fente
  if (d.o1 > 0) f += `<ellipse cx="69.700" cy="62.500" rx="${7 + d.o1 * 2.200}" ry="${5.500 + d.o1 * 2}" fill="#7c3a63" opacity="${0.24 + d.o1 * 0.13}"/>`;
  if (d.o2 > 0) f += `<ellipse cx="50.300" cy="62.500" rx="${7 + d.o2 * 2}" ry="${5.500 + d.o2 * 1.800}" fill="#7c3a63" opacity="${0.24 + d.o2 * 0.13}"/>`;
  const br = o.ko ? 'M44.500 52.500h11M64.500 52.500h11' : md < 36 ? 'M44.500 51l11 4.500M75.500 51l-11 4.500' : md > 78 ? 'M44.500 52.500q5.500-3.500 11 0M64.500 52.500q5.500-3.500 11 0' : 'M44.500 52l11 2M75.500 52l-11 2';
  f += `<path d="${br}" stroke="${L.hc === 'gris' || L.hc === 'blanc' ? '#7b7672' : hc}" stroke-width="2.900" stroke-linecap="round" fill="none"/>`;
  const eye = (x, sw) => o.ko ? `<path d="M${x - 3.500} 58.500l7 7M${x + 3.500} 58.500l-7 7" stroke="#2a1a14" stroke-width="2.600" stroke-linecap="round"/>` : sw >= 2 || o.shut ? `<path d="M${x - 4.500} 63q4.500-2.500 9 0" stroke="#2a1a14" stroke-width="2.800" stroke-linecap="round" fill="none"/>` : `<circle cx="${x}" cy="62" r="${sw ? 2.700 : 3.500}" fill="#2a1a14"/>`;
  f += eye(50.300, d.o2 || 0) + eye(69.700, d.o1 || 0);
  if (L.frk) f += `<g fill="#b5683c" opacity=".7">${[[44.600, 69], [48.500, 70.800], [71.500, 70.800], [75.400, 69]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="1.200"/>`).join('')}</g>`;
  if (L.tat === 'etoile') f += '<path d="M74 66l1.200 2.400 2.600.4-1.900 1.800.5 2.600-2.400-1.200-2.400 1.200.5-2.600-1.900-1.800 2.600-.4z" fill="#1d2550"/>'; else if (L.tat === 'barre') f += '<path d="M44 68v6M47 68v6" stroke="#1d2550" stroke-width="1.600"/>';
  if (L.br === 'mous') f += `<path d="M47.500 72q6-5.500 12.500-2.200 6.500-3.300 12.500 2.200-6.500 2-12.500 0-6 2-12.500 0z" fill="${hb}"/>`;
  const lip = L.br === 'barbe' ? '#e9a08f' : '#7a2e22';
  f += o.ko ? `<ellipse cx="60" cy="78" rx="5" ry="4" fill="#7a2e22"/>` : o.hurt ? `<ellipse cx="60" cy="77.500" rx="6.500" ry="5.500" fill="#7a2e22"/><path d="M54.500 75.500h11" stroke="#fff" stroke-width="2.400"/>` : md >= 78 ? `<path d="M50 73.500q10 11 20 0z" fill="#fff" stroke="#7a2e22" stroke-width="2.200" stroke-linejoin="round"/>` : md < 36 ? `<path d="M51 79q9-6 18 0" stroke="${lip}" stroke-width="3.200" fill="none" stroke-linecap="round"/>` : `<path d="M52 76.500h16" stroke="${lip}" stroke-width="3.200" stroke-linecap="round"/>`;
  if (d.nez) f += `<path d="M58 69v${4 + d.nez * 3}M62 69v${3 + d.nez * 2}" stroke="#c21f26" stroke-width="2.200" stroke-linecap="round"/>`;
  if (d.cut) f += `<path d="M65 49.500l7 2.500" stroke="#c21f26" stroke-width="3" stroke-linecap="round"/><path d="M70 52q2.500 6 1 ${6 + d.cut * 6}" stroke="#c21f26" stroke-width="${1.600 + d.cut * 0.7}" stroke-linecap="round" fill="none"/>`;
  s += `<g transform="translate(${tu} 0)">${f}</g>`; const cov = L.hat === 'bandana'; s += cov ? '' : hair[1];
  if (L.er) s += `<circle cx="37" cy="71" r="2.400" fill="#f4c531"/>`; return s;
}

// ---------- Les poses ----------
const PZ = {
  garde: {t: 9, h: 5, aF: [58, -66], aN: [80, -78], lF: [58, 101], lN: [96, 130]},
  bloc: {t: 14, h: 15, aF: [28, -98], aN: [44, -104], lF: [54, 106], lN: [92, 132]},
  recul: {t: -4, h: 0, aF: [64, -50], aN: [84, -66], lF: [66, 98], lN: [84, 116]},
  jabA: {t: 5, h: 5, aF: [72, -62], aN: [82, -78], lF: [60, 102], lN: [98, 130]}, jab: {t: 15, h: 12, x: 9, aF: [-4, -4], aN: [66, -84], lF: [48, 98], lN: [104, 134]},
  dirA: {t: 0, h: 4, aF: [58, -70], aN: [112, -48], lF: [62, 104], lN: [94, 126]}, dir: {t: 21, h: 16, x: 13, aF: [66, -72], aN: [-5, -3], lF: [44, 98], lN: [112, 140]},
  croA: {t: -6, h: 2, aF: [52, -76], aN: [150, 20], lF: [64, 108], lN: [90, 124]}, cro: {t: 26, h: 20, x: 17, aF: [80, -60], aN: [-20, 34], lF: [42, 96], lN: [116, 142]},
  corA: {t: 16, h: 12, aF: [50, -80], aN: [118, 20], lF: [42, 122], lN: [84, 140]}, cor: {t: 34, h: 24, x: 15, aF: [44, -86], aN: [28, 2], lF: [30, 118], lN: [98, 150]},
  lowA: {t: 4, h: 2, aF: [40, -60], aN: [100, 40], lF: [66, 96], lN: [122, 150]}, low: {t: -13, h: -4, x: 10, aF: [56, -66], aN: [136, 110], lF: [78, 92], lN: [48, 30]},
  midA: {t: 0, h: 2, aF: [40, -60], aN: [110, 30], lF: [70, 96], lN: [118, 160]}, mid: {t: -27, h: -12, x: 10, aF: [60, -60], aN: [150, 130], lF: [84, 92], lN: [4, -4]},
  higA: {t: 2, h: 2, aF: [30, -60], aN: [120, 60], lF: [72, 94], lN: [112, 170]}, hig: {t: -44, h: -24, x: 12, aF: [70, -30], aN: [160, 150], lF: [92, 90], lN: [-36, -42]},
  genA: {t: 6, h: 6, aF: [6, -24], aN: [16, -16], lF: [62, 100], lN: [112, 140]}, gen: {t: -9, h: 0, x: 5, aF: [8, 10], aN: [18, 16], lF: [82, 94], lN: [-14, 104]},
  couA: {t: 0, h: 4, aF: [20, -40], aN: [140, -10], lF: [60, 102], lN: [96, 128]}, cou: {t: 24, h: 16, x: 8, aF: [40, -60], aN: [-14, 158], lF: [46, 98], lN: [110, 138]},
  retA: {t: 24, h: 10, aF: [100, 40], aN: [80, 20], lF: [70, 110], lN: [80, 120]}, ret: {t: -58, h: -34, x: 14, aF: [130, 100], aN: [150, 140], lF: [92, 90], lN: [-8, -10]},
  baiA: {t: -8, h: 0, aF: [56, -60], aN: [172, 150], lF: [62, 104], lN: [94, 126]}, bai: {t: 16, h: 14, x: 12, aF: [70, -60], aN: [-14, -10], lF: [46, 98], lN: [108, 136]},
  supA: {t: 14, h: 10, aF: [60, -40], aN: [110, 10], lF: [40, 124], lN: [80, 144]}, sup: {t: 30, h: 22, x: 20, y: 17, aF: [70, -30], aN: [-10, -4], lF: [30, 130], lN: [150, 172]},
  ameA: {t: 34, h: 6, aF: [66, -10], aN: [80, 6], lF: [30, 128], lN: [78, 146]}, ame: {t: 76, h: 58, x: 30, aF: [22, 2], aN: [34, 12], lF: [34, 142], lN: [132, 168]},
  spr: {t: 62, h: 34, x: -8, aF: [74, 40], aN: [86, 52], lF: [136, 158], lN: [150, 170]},
  cli: {t: 13, h: 16, aF: [6, -34], aN: [22, -22], lF: [62, 104], lN: [100, 126]}, cliH: {t: 4, h: 4, aF: [16, -20], aN: [34, -10], lF: [66, 100], lN: [92, 122]},
  prjA: {t: 26, h: 20, aF: [10, -10], aN: [20, 0], lF: [44, 118], lN: [90, 136]}, prj: {t: -30, h: -14, aF: [-60, -80], aN: [-40, -60], lF: [60, 104], lN: [98, 122]},
  touT: {t: -17, h: -32, x: -9, aF: [70, -14], aN: [98, -6], lF: [70, 92], lN: [84, 112]}, touC: {t: 31, h: 26, x: -7, aF: [84, 24], aN: [96, 34], lF: [54, 112], lN: [88, 128]}, touJ: {t: 15, h: 12, x: -4, aF: [60, -50], aN: [84, -60], lF: [84, 68], lN: [90, 122]},
  son: {t: -7, h: -14, aF: [86, 62], aN: [104, 78], lF: [44, 124], lN: [72, 136]},
  chuA: {t: -42, h: -52, x: -10, aF: [120, 80], aN: [140, 110], lF: [40, 100], lN: [56, 112]}, plat: {t: -91, h: -90, aF: [196, 172], aN: [150, 178], lF: [6, 12], lN: [-4, 20]},
  gen0: {t: 12, h: 10, aF: [80, 40], aN: [94, 60], lF: [40, 100], lN: [92, 176]},
  vic: {t: -5, h: -10, aF: [-76, -84], aN: [-104, -96], lF: [72, 92], lN: [98, 100]}, tri: {t: 24, h: 34, aF: [78, 60], aN: [92, 80], lF: [74, 94], lN: [94, 100]}, cal: {t: 0, h: 0, aF: [84, 60], aN: [98, 74], lF: [82, 92], lN: [94, 98]},
  // au sol : celui du dessus, puis celui du dessous
  gaT: {t: 38, h: 26, aF: [66, 40], aN: [92, 10], lF: [58, 172], lN: [82, 176]}, gaB: {t: -84, h: -64, aF: [-52, -118], aN: [-70, -128], lF: [-52, 38], lN: [-34, 52]},
  deT: {t: 50, h: 36, aF: [60, 50], aN: [86, 22], lF: [52, 176], lN: [96, 178]}, deB: {t: -86, h: -62, aF: [-48, -112], aN: [-66, -126], lF: [-30, 70], lN: [-6, 46]},
  coT: {t: 80, h: 62, aF: [64, 20], aN: [92, 14], lF: [128, 166], lN: [150, 174]}, coB: {t: -90, h: -80, aF: [-40, -140], aN: [-60, -150], lF: [-38, 74], lN: [-16, 84]},
  moT: {t: 22, h: 20, aF: [60, -10], aN: [80, -30], lF: [38, 158], lN: [58, 166]}, moB: {t: -90, h: -74, aF: [-46, -134], aN: [-64, -140], lF: [-40, 76], lN: [-24, 82]},
  dsT: {t: -16, h: 8, aF: [14, -24], aN: [30, -30], lF: [-6, 34], lN: [6, 46]}, dsB: {t: -24, h: 10, aF: [30, -130], aN: [44, -138], lF: [-24, 62], lN: [-10, 70]},
  // frapper au sol : le bras armé, puis le bras qui tombe
  gpA: {aN: [-118, -60]}, gpX: {aN: [36, 40]}, gcA: {aN: [-128, 40]}, gcX: {aN: [24, 150]}
};
// une pose peut n'indiquer que ce qui change : le reste vient de la pose de base
const mixP = (a, b) => Object.assign({x: 0, y: 0}, a, b), lerp = (a, b, k) => a + (b - a) * k;
function lerpP(a, b, k) { const o = {}; for (const q of ['t', 'h', 'x', 'y']) o[q] = lerp(a[q] || 0, b[q] || 0, k); for (const q of ['aF', 'aN', 'lF', 'lN']) o[q] = [lerp(a[q][0], b[q][0], k), lerp(a[q][1], b[q][1], k)]; return o; }

// ---------- Calculer les articulations ----------
function joints(P, k) {
  const T = dirT(P.t), R = [-T[1], T[0]], hip = [0, 0], add = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l], w = k.w || 1, z = LEN;   // R = vers l'avant du buste
  const sh = add(hip, T, z.tr), J = {hip, sh, T, R}; J.sF = add(add(sh, R, 6 * w), T, -3); J.sN = add(add(sh, R, -6 * w), T, -4); J.hF = add(hip, R, 4 * w); J.hN = add(hip, R, -4 * w);
  J.eF = add(J.sF, dirA(P.aF[0]), z.ua); J.gF = add(J.eF, dirA(P.aF[1]), z.fa); J.eN = add(J.sN, dirA(P.aN[0]), z.ua); J.gN = add(J.eN, dirA(P.aN[1]), z.fa);
  J.kF = add(J.hF, dirA(P.lF[0]), z.th); J.fF = add(J.kF, dirA(P.lF[1]), z.sh); J.kN = add(J.hN, dirA(P.lN[0]), z.th); J.fN = add(J.kN, dirA(P.lN[1]), z.sh);
  const hd = dirT(P.h); J.hd = add(add(sh, T, 6), hd, 18.500);
  const low = Math.max(J.fF[1] + 5, J.fN[1] + 5, J.kF[1] + 7 * w, J.kN[1] + 7 * w, 12 * w, J.sh[1] + 13 * w, J.hd[1] + 17, J.eF[1] + 5, J.eN[1] + 5, J.gF[1] + 6, J.gN[1] + 6), dy = -low - (P.y || 0);
  for (const q of ['hip', 'sh', 'sF', 'sN', 'hF', 'hN', 'eF', 'gF', 'eN', 'gN', 'kF', 'fF', 'kN', 'fN', 'hd']) J[q] = [J[q][0] + (P.x || 0), J[q][1] + dy]; return J;
}
const pt = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1), segP = (...a) => 'M' + a.map(pt).join('L');

// ---------- Un combattant dessiné ----------
// c = {sh: couleur du short, gl: couleur des gants, w: carrure, f: femme}
function mkFig(p, c) {
  const L = p.lk || {}, sk = SKN[L.sk || 0], w = c.w || 1, id = 'fg' + (++UIDN), f = p.g === 'f', far = sk[1], shd = c.sh2 || 'rgba(0,0,0,.24)', el = document.createElementNS('http://www.w3.org/2000/svg', 'g'), P0 = (n, col, sw) => `<path data-p="${n}" stroke="${col}" stroke-width="${(sw * w).toFixed(1)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const tat = c.tat ? `<path data-p="tat" stroke="#24305c" stroke-width="${(3 * w).toFixed(1)}" fill="none" stroke-dasharray="1.500 3" opacity=".75"/>` : '';
  el.innerHTML = P0('aFu', far, 11.500) + P0('aFf', far, 10) + '<g data-p="gF"></g>' + P0('lFt', far, 15.500) + P0('lFs', far, 11.500) + P0('fF', far, 8) + P0('sF', c.sh, 18.500) + P0('sFd', shd, 18.500) + `<path data-p="to" fill="${sk[0]}"/><path data-p="tos" fill="${sk[1]}" opacity=".42"/>` + (f ? `<path data-p="br" fill="${c.sh}"/>` : `<path data-p="pec" stroke="${sk[1]}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>`) + `<path data-p="ble" fill="#8e3b5c" opacity="0"/>` + P0('lNt', sk[0], 16.500) + P0('lNs', sk[0], 12.500) + `<path data-p="bJ" stroke="#8e3b5c" stroke-width="${(9 * w).toFixed(1)}" fill="none" stroke-linecap="round" opacity="0"/>` + P0('fN', sk[0], 8.500) + P0('sN', c.sh, 20) + `<path data-p="cei" stroke="${c.ce || '#fff'}" stroke-width="4.200" fill="none" stroke-linecap="round"/>` + `<path data-p="nk" stroke="${sk[1]}" stroke-width="${(12.500 * Math.sqrt(w)).toFixed(1)}" stroke-linecap="round"/>` + '<g data-p="hd"></g>' + `<path data-p="aNo" stroke="${sk[1]}" stroke-width="${(15 * w).toFixed(1)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>` + P0('aNu', sk[0], 12.500) + P0('aNf', sk[0], 11) + tat + '<g data-p="gN"></g>';
  const Q = {}; el.querySelectorAll('[data-p]').forEach(n => { Q[n.dataset.p] = n; }); const gl = (z, d) => `<circle r="${z}" fill="${c.gl}"/><circle r="${z}" fill="rgba(0,0,0,${d})"/><path d="M${-z * 0.2} ${-z * 0.85}Q${z * 0.9} ${-z * 0.6} ${z * 0.85} ${z * 0.35}" stroke="rgba(255,255,255,.5)" stroke-width="1.800" fill="none" stroke-linecap="round"/>`; Q.gF.innerHTML = gl(7.400 * Math.sqrt(w), 0.22); Q.gN.innerHTML = gl(8.200 * Math.sqrt(w), 0);
  const F = {el, p, c, cur: mixP(PZ.garde), x: 0, dir: 1, dm: {}, hs: '', J: null, w};
  F.head = o => { const k = JSON.stringify([o, F.dm]); if (k === F.hs) return; F.hs = k; Q.hd.innerHTML = `<g transform="scale(.66) translate(-60 -62)">${fhead(p, Object.assign({dm: F.dm}, o))}</g>`; };
  F.set = P => {
    F.cur = P; const J = F.J = joints(P, {w}), a = (n, k, v) => Q[n].setAttribute(k, v), T = J.T, R = J.R, m = (q, r, t) => [q[0] + R[0] * r + T[0] * t, q[1] + R[1] * r + T[1] * t], md = (x, y, k) => [lerp(x[0], y[0], k), lerp(x[1], y[1], k)];
    a('aFu', 'd', segP(J.sF, J.eF)); a('aFf', 'd', segP(J.eF, J.gF)); a('gF', 'transform', `translate(${pt(J.gF)})`); a('lFt', 'd', segP(J.hF, J.kF)); a('lFs', 'd', segP(J.kF, J.fF)); a('lNt', 'd', segP(J.hN, J.kN)); a('lNs', 'd', segP(J.kN, J.fN));
    const foot = (k, f1) => { const d = [f1[0] - k[0], f1[1] - k[1]], n = Math.hypot(d[0], d[1]) || 1, u = [d[0] / n, d[1] / n], v = u[1] > 0.45 ? [1, 0] : [-u[1] * (u[0] >= 0 ? -1 : 1), u[0] * (u[0] >= 0 ? -1 : 1)]; const q = Math.abs(u[1]) > 0.45 ? v : [u[1], -Math.abs(u[0])]; return segP([f1[0] + u[0] * 1.500, f1[1] + u[1] * 1.500], [f1[0] + q[0] * 9 + u[0] * 1.500, f1[1] + q[1] * 9 + u[1] * 1.500]); };
    a('fF', 'd', foot(J.kF, J.fF)); a('fN', 'd', foot(J.kN, J.fN)); a('sF', 'd', segP(m(J.hF, 0, 2), md(J.hF, J.kF, 0.62))); a('sFd', 'd', segP(m(J.hF, 0, 2), md(J.hF, J.kF, 0.62))); a('sN', 'd', segP(m(J.hN, 1, 2), md(J.hN, J.kN, 0.64)));
    const wS = 15.500 * w, wH = (f ? 11.500 : 11) * w, s = J.sh, h = J.hip; a('to', 'd', `M${pt(m(h, -wH, -3))}Q${pt(m(h, -wH * 0.98, 16))} ${pt(m(s, -wS, -7))}Q${pt(m(s, -wS * 0.8, 3.500))} ${pt(m(s, -4, 4))}L${pt(m(s, 4, 4))}Q${pt(m(s, wS * 0.8, 3))} ${pt(m(s, wS * 0.92, -8))}Q${pt(m(h, wH * (w > 1.15 ? 1.45 : 1.04), 15))} ${pt(m(h, wH, -3))}Z`);
    a('tos', 'd', `M${pt(m(h, -wH, -3))}Q${pt(m(h, -wH * 0.98, 16))} ${pt(m(s, -wS, -7))}Q${pt(m(s, -wS * 0.8, 3.500))} ${pt(m(s, -5, 3))}Q${pt(m(s, -wS * 0.36, -16))} ${pt(m(h, -wH * 0.3, 0))}Z`);
    if (f) a('br', 'd', `M${pt(m(s, -wS * 0.97, -10))}L${pt(m(s, wS * 0.95, -8.500))}L${pt(m(s, wS * 0.86, -20))}L${pt(m(s, -wS * 0.88, -21))}Z`); else a('pec', 'd', `M${pt(m(s, wS * 0.86, -13))}Q${pt(m(s, wS * 0.3, -19))} ${pt(m(s, -1, -13))}M${pt(m(h, wH * 0.85, 15))}L${pt(m(h, wH * 0.2, 14))}M${pt(m(h, wH * 0.82, 9))}L${pt(m(h, wH * 0.2, 8))}`);
    a('ble', 'd', `M${pt(m(h, wH * 0.95, 10))}Q${pt(m(h, wH * 1.02, 20))} ${pt(m(s, wS * 0.75, -20))}Q${pt(m(s, 0, -24))} ${pt(m(h, 0, 12))}Z`); a('bJ', 'd', segP(md(J.hN, J.kN, 0.8), md(J.kN, J.fN, 0.4)));
    a('cei', 'd', segP(m(h, -wH, 3), m(h, wH, 3))); a('nk', 'd', segP(m(s, 0.5, 0), md(J.sh, J.hd, 0.5))); a('hd', 'transform', `translate(${pt(J.hd)}) rotate(${(P.h * 0.86).toFixed(1)})`);
    a('aNo', 'd', segP(md(J.sN, J.eN, 0.25), J.eN, md(J.eN, J.gN, 0.75))); a('aNu', 'd', segP(J.sN, J.eN)); a('aNf', 'd', segP(J.eN, J.gN)); if (c.tat) a('tat', 'd', segP(md(J.sN, J.eN, 0.12), md(J.sN, J.eN, 0.9))); a('gN', 'transform', `translate(${pt(J.gN)})`);
    el.setAttribute('transform', `translate(${F.x.toFixed(1)} 0) scale(${(F.dir * (F.k || 1)).toFixed(3)} ${(F.k || 1).toFixed(3)})`);
  };
  F.hurt = d => { F.dm = {t: Math.round(d.tete || 0), o1: d.o1 || 0, o2: d.o2 || 0, cut: d.cut || 0, nez: d.nez || 0}; Q.ble.setAttribute('opacity', clamp((d.corps - 30) / 130, 0, 0.42)); Q.bJ.setAttribute('opacity', clamp((d.jambes - 25) / 120, 0, 0.55)); };
  F.head({mood: 45}); F.set(mixP(PZ.garde)); return F;
}
// carrure selon la catégorie : de la mouche au lourd
const buildK = kg => clamp(0.8 + (kg - 52) / 68 * 0.52, 0.8, 1.32), sizeK = kg => clamp(0.92 + (kg - 52) / 68 * 0.16, 0.92, 1.08);
// une image fixe : le même corps, sans animation (affiches, écrans, boutons)
function figStill(p, pose, x, y, k, c) { const F = mkFig(p, Object.assign({sh: '#c4500a', gl: '#1c1a1f', w: 1}, c || {})); F.k = k; F.dir = (c && c.dir) || 1; F.x = 0; F.head({mood: c && c.mood != null ? c.mood : 60}); F.set(mixP(PZ.garde, PZ[pose])); return `<g transform="translate(${x} ${y})">${F.el.outerHTML}</g>`; }
