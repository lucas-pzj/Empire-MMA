'use strict';
// ===================== LE MOTEUR DE COMBAT : au tour par tour, sans dessin =====================
// Chaque round fait 6 échanges. Les deux choisissent en même temps, puis ça se résout. Le même moteur sert aux combats joués et aux combats simulés.
// t = type : v vite, m moyen, g gros, T amenée, C saisie, G garde, X contre, S anti-lutte · z = zone : t tête, c corps, j jambes
const MV = {
  jab: {n: 'Jab-direct', h: 'Sûr, prépare la suite', hs: 'Sûr', f: 'poing', t: 'v', c: 4, z: 't', acc: 0.68, d: [3, 6], s: 'box', a: 'jabA', b: 'jab', l: 'gF'},
  combo: {n: 'Combo', h: 'Marque des points', hs: 'Des points', f: 'poing', t: 'm', c: 9, z: 't', acc: 0.56, d: [6, 12], s: 'box', a: 'dirA', b: 'dir', l: 'gN', x2: 1},
  cro: {n: 'Gros crochet', h: 'Peut éteindre', hs: 'Éteint', f: 'poing', t: 'g', c: 12, z: 't', acc: 0.4, d: [13, 23], s: 'box', ko: 1.1, a: 'croA', b: 'cro', l: 'gN'},
  low: {n: 'Low kick', h: 'Casse les appuis', hs: 'Appuis', f: 'pied', t: 'v', c: 6, z: 'j', acc: 0.66, d: [6, 12], s: 'kick', a: 'lowA', b: 'low', l: 'fN'},
  cor: {n: 'Au corps', h: 'Coupe le souffle', hs: 'Le souffle', f: 'pied', t: 'm', c: 8, z: 'c', acc: 0.56, d: [8, 15], s: 'kick', a: 'midA', b: 'mid', l: 'fN'},
  hig: {n: 'High kick', h: 'Rare. Définitif', hs: 'Définitif', f: 'pied', t: 'g', c: 13, z: 't', acc: 0.27, d: [18, 31], s: 'kick', ko: 1.2, a: 'higA', b: 'hig', l: 'fN'},
  cli: {n: 'Corps à corps', h: 'Coller, étouffer', hs: 'Étouffer', f: 'lutte', t: 'C', c: 7, acc: 0.52, s: 'lut', a: 'genA', b: 'cli'},
  ame: {n: 'Amenée au sol', h: 'Passe sous les gros coups', hs: 'Au tapis', f: 'lutte', t: 'T', c: 12, acc: 0.34, s: 'lut', a: 'ameA', b: 'ame'},
  sig: {n: 'Ton coup à toi', h: 'Une fois par round', hs: '1 par round', f: 'sig', t: 'g', c: 14},
  gar: {n: 'Garde haute', h: 'Encaisse et respire', hs: 'Respire', f: 'def', t: 'G', c: -13, p: 'bloc'},
  con: {n: 'Contrer', h: 'Punit les gros coups', hs: 'Punit', f: 'def', t: 'X', c: 3, p: 'recul'},
  spr: {n: 'Anti-lutte', h: 'Bloque les amenées', hs: 'Bloque', f: 'def', t: 'S', c: 3, p: 'touC'},
  // corps à corps
  gen: {n: 'Genou au corps', h: 'Vide ses poumons', f: 'cli', c: 8, z: 'c', acc: 0.6, d: [8, 14], s: 'kick', a: 'cliH', b: 'gen', l: 'kN'},
  cou: {n: 'Coude', h: 'Ça coupe', f: 'cli', c: 9, z: 't', acc: 0.48, d: [8, 16], s: 'box', cut: 0.3, a: 'couA', b: 'cou', l: 'eN'},
  dir: {n: 'Petits coups', h: 'Use la garde', f: 'cli', c: 4, z: 't', acc: 0.7, d: [2, 5], s: 'box', a: 'dirA', b: 'corA', l: 'gN'},
  prj: {n: 'Projection', h: 'Direct au sol, bien placé', f: 'cli', c: 12, s: 'lut', a: 'prjA', b: 'prj'},
  col: {n: 'Coller à la cage', h: 'Marque et respire', f: 'cli', c: -5, s: 'lut'},
  sor: {n: 'Se dégager', h: 'Reprendre ses distances', f: 'cli', c: 5, s: 'lut'},
  // au sol, dessus
  gnp: {n: 'Frapper', h: 'Régulier, usant', f: 'top', c: 7, z: 't', acc: 0.6, d: [4, 9], s: 'lut', a: 'gpA', b: 'gpX', l: 'gN', ar: 1},
  gro: {n: 'Gros coudes', h: 'Fort, mais ça ouvre', f: 'top', c: 11, z: 't', acc: 0.46, d: [9, 17], s: 'lut', cut: 0.24, a: 'gcA', b: 'gcX', l: 'eN', ar: 1},
  pas: {n: 'Passer la garde', h: 'Mieux placé, plus dangereux', f: 'top', c: 8, s: 'sol'},
  sou: {n: 'Soumission', h: 'Meilleure si t’es bien placé', f: 'top', c: 9, s: 'sol'},
  ten: {n: 'Contrôler', h: 'Marque et respire', f: 'top', c: -6, s: 'lut'},
  lev: {n: 'Le laisser debout', h: 'Retour à la boxe', f: 'top', c: 2, s: 'car'},
  // au sol, dessous
  rel: {n: 'Se relever', h: 'Pied à terre, cage au dos', f: 'bot', c: 10, s: 'lut'},
  ren: {n: 'Renverser', h: 'Passer dessus', f: 'bot', c: 10, s: 'sol'},
  sob: {n: 'Piège de jambes', h: 'Triangle ou clé', f: 'bot', c: 9, s: 'sol'},
  ser: {n: 'Fermer la garde', h: 'Coller, faire siffler', f: 'bot', c: -4, s: 'sol'},
  pro: {n: 'Protéger le visage', h: 'Encaisse et respire', f: 'bot', c: -8, s: 'tet'},
  cod: {n: 'Coudes d’en bas', h: 'Ça agace, ça coupe', f: 'bot', c: 6, z: 't', acc: 0.42, d: [3, 8], s: 'box', cut: 0.22, l: 'eN'},
  // soumission en cours : celui qui serre, celui qui résiste
  srr: {n: 'Serrer', h: 'À fond. Ça coûte', f: 'sA', c: 12}, aju: {n: 'Ajuster', h: 'Moins fort, mieux verrouillé', f: 'sA', c: 5}, lac: {n: 'Lâcher', h: 'Garder la position', f: 'sA', c: 0},
  mai: {n: 'Décoller ses mains', h: 'Lent et sûr', f: 'sB', c: 8}, exp: {n: 'Exploser', h: 'Tout, ou rien', f: 'sB', c: 16}, tie: {n: 'Tenir jusqu’au gong', h: 'Mâchoire serrée', f: 'sB', c: 2}, tap: {n: 'Taper', h: 'Vivre pour se rebattre', f: 'sB', c: 0}
};
for (const k in MV) MV[k].k = k;
const GRID = {deb: ['jab', 'combo', 'cro', 'low', 'cor', 'hig', 'cli', 'ame', 'sig', 'gar', 'con', 'spr'], cli: ['gen', 'cou', 'dir', 'prj', 'col', 'sor'], top: ['gnp', 'gro', 'pas', 'sou', 'ten', 'lev'], bot: ['rel', 'ren', 'sob', 'cod', 'ser', 'pro'], sA: ['srr', 'aju', 'lac'], sB: ['mai', 'exp', 'tie', 'tap']};
// le coup signature de chaque style
const SIGS = {
  foie: {n: 'Crochet au foie', h: 'Plie en deux', z: 'c', t: 'm', acc: 0.5, d: [13, 21], s: 'box', liv: 1, a: 'corA', b: 'cor', l: 'gN'}, coude: {n: 'Coude retourné', h: 'Coupe et sonne', z: 't', t: 'g', acc: 0.4, d: [15, 25], s: 'kick', ko: 1.15, cut: 0.45, a: 'couA', b: 'cou', l: 'eN'},
  suplex: {n: 'Suplex', h: 'Vol sans escale', t: 'T', acc: 0.42, s: 'lut', dm: [8, 15], gp: 2, a: 'prjA', b: 'prj'}, guillo: {n: 'Guillotine sautée', h: 'Étrangler debout', t: 'T', acc: 0.42, s: 'sol', sub: 1, a: 'genA', b: 'cli'},
  hanche: {n: 'Projection de hanche', h: 'Au sol, déjà placé', t: 'T', acc: 0.46, s: 'lut', dm: [5, 10], gp: 2, a: 'prjA', b: 'prj'}, retourne: {n: 'Coup de pied retourné', h: 'Le talon dans les côtes', z: 'c', t: 'g', acc: 0.42, d: [17, 27], s: 'kick', liv: 1, a: 'retA', b: 'ret', l: 'fN'},
  jambe: {n: 'Roulade, clé de jambe', h: 'Personne la voit venir', t: 'T', acc: 0.4, s: 'sol', sub: 2, a: 'ameA', b: 'ame'}, mandale: {n: 'La mandale', h: 'Main ouverte, zéro respect', z: 't', t: 'm', acc: 0.56, d: [9, 15], s: 'box', hum: 1, a: 'baiA', b: 'bai', l: 'gN'}
};
for (const k in SIGS) SIGS[k].k = k;
const mvOf = (f, m) => m === 'sig' ? Object.assign({f: 'sig', c: 14, sg: 1, k: 'sig'}, SIGS[f.p.sig] || SIGS.mandale) : MV[m];
const SUBN = [['l’étranglement bras-tête', 'la guillotine'], ['la clé de bras', 'l’étranglement bras-tête'], ['la clé de bras', 'le triangle de bras'], ['la clé de bras', 'le triangle'], ['l’étranglement arrière']];
const POSN = ['dans sa garde', 'en demi-garde', 'en contrôle latéral', 'en position montée', 'dans son dos'];

// ---------- Préparer les deux combattants ----------
function fighterS(p, o) {
  o = o || {}; const s = Object.assign({}, p.st), fo = o.forme == null ? 0 : o.forme;   // forme de -12 à +12 : le camp, la pesée, le mental
  for (const k in s) s[k] = clamp(s[k] + fo * (k === 'car' ? 1.2 : k === 'men' ? 0.5 : 0.6), 5, 99); const dr = o.dope || 0; if (dr) { s.pui = clamp(s.pui + 9 * dr); s.car = clamp(s.car + 11 * dr); }
  const tk = tkFx(p); for (const T of [tk.st, o.pl || {}]) for (const k in T) s[k] = clamp(s[k] + T[k], 5, 99);
  const mx = clamp(100 + (o.so || 0) + tk.so, 55, 116);
  return {p, st: s, mv: tk.mv, so: mx, smx: mx, gd: 70, tete: 0, corps: 0, jambes: 0, stun: 0, cut: 0, nez: 0, o1: 0, o2: 0, exp: 0, set: 0, sig: 1, rp: 0, pts: [], hist: [], sc: {tch: 0, ten: 0, ame: 0, amt: 0, ctl: 0, kd: 0, sub: 0}, plan: null, fm: o.men || 0, hd: o.hd || 0, thr: o.thr || 0, vul: o.vul || null};
}
function newFight(a, b, o) {
  o = o || {}; const F = {a: a.tete != null ? a : fighterS(a), b: b.tete != null ? b : fighterS(b), rds: o.rds || 3, per: o.soft ? 4 : 6, soft: o.soft ? 1 : 0, len: o.soft ? 180 : 300, r: 1, ex: 0, pos: 'deb', top: null, gp: 0, still: 0, sub: null, over: null, log: [], kg: o.kg || 70, jud: o.jud || 0, foule: o.foule == null ? 50 : o.foule, amb: 0, max: 0, nocage: o.nocage || 0, norule: o.norule || 0};
  F.s = [F.a, F.b]; F.fem = a.g === 'f' || (a.p && a.p.g === 'f'); return F;
}
const DMG = 1.74;
const spd = {v: 3, m: 2, g: 1, T: 2.200, C: 2, G: 5, X: 5, S: 5};
const tired = f => f.so < 14 ? 0.74 : f.so < 30 ? 0.86 : f.so < 45 ? 0.95 : 1;
const defS = (f, M) => M.s === 'kick' ? f.st.kick * 0.5 + f.st.tet * 0.3 + f.st.box * 0.2 : f.st.box * 0.55 + f.st.tet * 0.45;
function soAdd(f, v) { f.so = clamp(f.so + v, 0, Math.max(20, f.smx - f.corps * 0.34)); }

// ---------- Un coup porté ----------
function hitIt(F, i, M, o) {
  o = o || {}; const a = F.s[i], b = F.s[1 - i], z = M.z, big = M.t === 'g'; let acc = M.acc + (a.st[M.s] - defS(b, M)) / 165 + (o.acc || 0) + (a.mv && a.mv[M.k] ? a.mv[M.k].acc : 0);
  acc *= tired(a) * (o.am || 1); if (a.stun) acc -= 0.14; if (b.stun) acc += 0.2; if (b.exp) acc += 0.1; if (a.set && M.f !== 'top') acc += 0.08; if (M.s === 'kick') acc -= a.jambes / 420; acc += b.jambes / 520;
  a.sc.ten++; const lo = a.hist.slice(-6, -1).filter(x => x === M.k).length; acc -= lo * 0.055;   // toujours le même coup : l'autre le voit venir
  // une jambe qui revient trop souvent finit sur un tibia
  if (M.k === 'low' && lo > 1 && !b.stun && !o.by && chance(clamp(0.1 + (lo - 1) * 0.13 + (b.st.kick - 50) / 400 + (b.st.tet - 50) / 500, 0.05, 0.6))) { a.jambes += rnd(9, 15); soAdd(a, -4); b.rp += 1.5; return {k: 'rate', i, m: M.k, chk: 1}; }
  if (!chance(clamp(acc, 0.05, 0.94))) { if (big) a.exp = 2; return {k: 'rate', i, m: M.k, sg: M.sg, by: o.by}; }
  a.sc.tch++; let d = rnd(M.d[0], M.d[1]) * DMG * (0.6 + a.st.pui / 128) * (0.7 + a.so / 330) * (o.dm || 1) * (F.kg > 90 ? 1.1 : F.kg < 58 ? 0.93 : 1) * (F.soft ? 0.86 : 1) * (a.mv && a.mv[M.k] ? 1 + a.mv[M.k].dm : 1), bl = 0;
  if (z === 't' && F.pos !== 'sol') { const g = o.blk ? 0.62 : 0.3; bl = b.gd / 100 * g; d *= 1 - bl; b.gd = clamp(b.gd - d * (o.blk ? 1.1 : 0.8)); }
  const R = {k: 'touche', i, m: M.k, sg: M.sg, z, d, blk: o.blk && z === 't', by: o.by}; a.rp += d * (R.blk ? 0.5 : 1); F.amb += d * 0.5; F.max = Math.max(F.max, d);
  if (b.thr && F.r >= b.thr && z !== 'j' && d > 3 && chance(0.6)) { R.ko = 1; b.tete += d; F.amb += 8; F.over = {w: i, how: F.pos === 'sol' ? 'TKO' : 'KO', m: M.k, sg: M.sg, faux: 1}; return R; }
  if (z === 't') {
    b.tete += d; const imp = d * (1 + b.tete / 95) * (b.stun ? 1.38 : 1) * (M.ko || 1) * (b.so < 20 ? 1.12 : 1), th = 14 + b.st.men * 0.215 + (F.fem ? 2.500 : 0) - (F.kg > 90 ? 2.500 : 0), p = clamp((imp - th) / 44, 0, 0.86);
    if (d > 9) { if (chance(0.3)) b[chance(0.5) ? 'o1' : 'o2']++; if (chance(0.16)) b.nez = Math.min(3, b.nez + 1); } b.o1 = Math.min(3, b.o1); b.o2 = Math.min(3, b.o2); if (chance((M.cut || 0.03) * (d > 6 ? 1 : 0.4))) { b.cut = Math.min(4, b.cut + 1); R.cut = b.cut; }
    if (chance(p)) { const nk = chance(0.36 + (imp - th) / 80); a.rp += 12; a.sc.kd++; F.amb += 20; if (nk || F.pos === 'sol') { if (F.pos === 'sol' && !nk && b.tete < 74) { b.stun = 2; R.son = 1; } else { R.ko = 1; F.over = {w: i, how: F.pos === 'sol' ? 'TKO' : 'KO', m: M.k, sg: M.sg}; } } else { R.kd = 1; b.stun = 2; b.kd = (b.kd || 0) + 1; F.pos = 'sol'; F.top = i; F.gp = 1; F.sub = null; if (b.kd > 2) { R.ko = 1; F.over = {w: i, how: 'TKO', m: M.k, sg: M.sg}; } } }
    else if (!R.blk && chance(clamp((imp - th * 0.62) / 34, 0, 0.55))) { b.stun = Math.max(b.stun, 1); R.son = 1; a.rp += 3; F.amb += 6; }
    if (!F.over && b.tete >= 118) { R.ko = 1; F.over = {w: i, how: 'TKO', m: M.k, sg: M.sg}; }
  } else if (z === 'c') {
    b.corps += d * 1.05; soAdd(b, -d * 0.75); if (chance(clamp((d * (M.liv ? 1.35 : 0.8) + b.corps * 0.25 - 27 - b.st.car * 0.13) / 62, 0, 0.6))) { R.ko = 1; R.foie = 1; F.amb += 22; F.over = {w: i, how: 'TKO', m: M.k, sg: M.sg, corps: 1}; } else if (d > 13) { R.plie = 1; b.stun = Math.max(b.stun, 1); }
  } else { b.jambes += d * 0.95; if (b.jambes >= 128 && chance(0.4)) { R.ko = 1; F.over = {w: i, how: 'TKO', m: M.k, jambes: 1}; } else if (b.jambes > 48) R.boite = 1; }
  if (M.hum) { b.fm -= 6; F.amb += 10; R.hum = 1; } if (M.k === 'jab') a.set = 2; return R;
}
// ---------- Emmener au sol ----------
function takeIt(F, i, M, o) {
  o = o || {}; const a = F.s[i], b = F.s[1 - i]; a.sc.amt++; let acc = M.acc + (a.st[M.s] * (M.s === 'sol' ? 0.6 : 1) + (M.s === 'sol' ? a.st.lut * 0.4 : 0) - (b.st.lut * 0.8 + b.st.car * 0.2)) / 125 + (o.acc || 0); acc *= tired(a) * (o.am || 1); acc += b.jambes / 420 + (b.stun ? 0.16 : 0) + (b.exp ? 0.12 : 0) + (a.set ? 0.06 : 0) - (a.stun ? 0.12 : 0) - a.hist.slice(-4, -1).filter(x => x === 'ame').length * 0.06;
  if (!chance(clamp(acc, 0.04, 0.92))) return {k: 'defend', i, m: M.k, sg: M.sg};
  if (M.sub) { F.pos = 'sol'; F.top = M.sub === 1 ? 1 - i : i; F.gp = 0; F.sub = {by: i, k: M.sub === 1 ? 'la guillotine' : 'la clé de jambe', pr: 40 + (a.st.sol - b.st.sol) * 0.25 + rnd(0, 14)}; a.sc.sub++; a.rp += 4; F.amb += 12; return {k: 'attrape', i, m: M.k, sg: M.sg, s: F.sub.k}; }
  a.sc.ame++; a.rp += 4; F.amb += 6; F.pos = 'sol'; F.top = i; F.gp = M.gp || (chance(0.25 + (a.st.lut - b.st.lut) / 220) ? 1 : 0); F.still = 0; const R = {k: 'amene', i, m: M.k, sg: M.sg}; if (M.dm) { const d = rnd(M.dm[0], M.dm[1]) * (0.6 + a.st.pui / 128); b.tete += d * 0.6; b.corps += d * 0.7; a.rp += d * 0.6; R.d = d; if (d > 14) { b.stun = 1; R.son = 1; } } return R;
}

// ---------- Un échange ----------
function fStep(F, ma, mb) {
  if (F.over) return []; const L = [], K = [ma, mb]; F.s.forEach((f, i) => { f.hist.push(K[i]); if (f.hist.length > 40) f.hist.shift(); });
  if (F.sub) stepSub(F, K, L); else if (F.pos === 'deb') stepDeb(F, K, L); else if (F.pos === 'cli') stepCli(F, K, L); else stepSol(F, K, L);
  for (const f of F.s) { if (f.exp) f.exp--; if (f.set) f.set--; if (f.stun && !F.fresh) f.stun--; f.gd = clamp(f.gd + 5); soAdd(f, 1.600 + f.st.car * 0.026); } F.fresh = 0; F.amb *= 0.985; F.foule = clamp(F.foule + (F.amb > 0 ? L.reduce((s, r) => s + (r.kd || r.ko ? 26 : r.son ? 9 : r.d > 9 ? 5 : r.k === 'amene' ? 4 : 0), 0) : 0) - 1.600);
  F.ex++; return L;
}
const payC = (f, M) => { if (M.c > 0) soAdd(f, -M.c * (1.12 - f.st.car / 420)); };
function stepDeb(F, K, L) {
  const M = [mvOf(F.a, K[0]), mvOf(F.b, K[1])], pas = m => ['G', 'X', 'S'].includes(m.t); M.forEach((m, i) => { payC(F.s[i], m); if (m.sg) F.s[i].sig = 0; if (m.t === 'G') { soAdd(F.s[i], 11); F.s[i].gd = clamp(F.s[i].gd + 26); } });
  if (pas(M[0]) && pas(M[1])) { F.still++; F.foule = clamp(F.foule - 4); L.push({k: 'rien', i: 0, siff: F.still > 1}); return; } F.still = 0;
  const sp = i => spd[M[i].t] + F.s[i].so / 90 + rnd(0, 1.300) - (F.s[i].stun ? 1 : 0), ord = pas(M[0]) ? [1] : pas(M[1]) ? [0] : sp(0) >= sp(1) ? [0, 1] : [1, 0]; let stop = 0;
  for (const i of ord) {
    if (F.over || F.pos !== 'deb') break; const j = 1 - i, m = M[i], n = M[j], a = F.s[i], b = F.s[j]; let acc = 0, dm = 1, blk = 0; if (i !== ord[0] && stop) { acc -= stop; }
    if (n.t === 'G') { blk = 1; if (m.z === 'j' || m.z === 'c') acc += 0.12; if (m.t === 'T' || m.t === 'C') acc += 0.17; }
    else if (n.t === 'S') { if (m.t === 'T') acc -= 0.36; else if (m.t === 'C') acc -= 0.24; else { acc += 0.1; dm = 1.140; } }
    else if (n.t === 'X') { acc += {v: -0.08, m: -0.12, g: -0.2, T: 0.13, C: 0.13}[m.t]; }
    else { if (n.t === 'g') { if (m.t === 'T') acc += 0.18; if (m.t === 'v') acc += 0.1; } if (n.s === 'kick' && m.t === 'T') acc += 0.09; if (n.t === 'T' && m.z === 't') { acc -= 0.04; dm = 1.200; } }
    let r; if (m.t === 'T') r = takeIt(F, i, m, {acc}); else if (m.t === 'C') r = grabIt(F, i, m, acc); else r = hitIt(F, i, m, {acc, dm, blk}); L.push(r); if (F.over) break;
    // au corps, trois fois de suite : la jambe reste dans les mains de l'autre
    if (r.k === 'rate' && m.k === 'cor' && a.hist.slice(-6, -1).filter(x => x === 'cor').length > 1 && !b.stun && chance(0.42 + (b.st.lut - 50) / 300)) { F.pos = 'sol'; F.top = j; F.gp = chance(0.4) ? 1 : 0; b.rp += 4; b.sc.ame++; b.sc.amt++; L.push({k: 'reprend', i: j, jb: 1}); break; }
    if (r.k === 'touche') { if (m.x2 && !r.kd && chance(0.45)) L.push(Object.assign(hitIt(F, i, Object.assign({}, m, {d: [2, 5], acc: 0.7}), {blk}), {x2: 1})); if (r.d > 7 || m.t === 'v') stop = r.son || r.kd ? 0.5 : r.d > 10 ? 0.22 : 0.1; }
    // la défense qui punit
    if (n.t === 'X' && F.pos === 'deb') { const pc = {v: 0.3, m: 0.44, g: 0.66, T: 0.16, C: 0.16}[m.t] + (r.k === 'rate' ? 0.14 : -0.1) + (b.st.tet - 50) / 260; if (!b.stun && chance(pc)) { const cm = m.t === 'g' ? MV.cro : MV.combo; L.push(Object.assign(hitIt(F, j, Object.assign({}, cm, {acc: 0.76, x2: 0}), {dm: m.t === 'g' ? 1.320 : 1.040}), {ctr: 1})); } }
    if (n.t === 'S' && r.k === 'defend') { soAdd(a, -7); if (chance(0.3 + (b.st.lut - a.st.lut) / 200)) { F.pos = 'sol'; F.top = j; F.gp = chance(0.35) ? 1 : 0; b.rp += 4; b.sc.ame++; L.push({k: 'reprend', i: j}); } else if (chance(0.18 + b.st.sol / 500)) { F.pos = 'sol'; F.top = i; F.gp = 0; F.sub = {by: j, k: 'la guillotine', pr: 38 + (b.st.sol - a.st.sol) * 0.25 + rnd(0, 12)}; b.sc.sub++; L.push({k: 'attrape', i: j, m: 'sig', s: 'la guillotine'}); } else if (chance(0.4)) L.push(Object.assign(hitIt(F, j, Object.assign({}, MV.gen, {acc: 0.66}), {}), {ctr: 1})); }
  }
}
function grabIt(F, i, m, acc) { const a = F.s[i], b = F.s[1 - i]; const p = m.acc + (a.st.lut - b.st.lut) / 190 + acc + (b.stun ? 0.14 : 0); if (!chance(clamp(p * tired(a), 0.08, 0.93))) return {k: 'defend', i, m: 'cli'}; F.pos = 'cli'; F.top = i; a.rp += 1.500; return {k: 'saisit', i, m: 'cli'}; }
function stepCli(F, K, L) {
  const M = K.map(k => MV[k]); M.forEach((m, i) => { payC(F.s[i], m); if (m.c < 0) soAdd(F.s[i], -m.c); }); const ord = chance(0.5 + (F.top === 0 ? 0.12 : -0.12)) ? [0, 1] : [1, 0]; let act = 0;
  for (const i of ord) {
    if (F.over || F.pos !== 'cli') break; const j = 1 - i, m = M[i], n = M[j], a = F.s[i], b = F.s[j], lead = F.top === i ? 0.07 : -0.04;
    if (m.z) { act = 1; L.push(hitIt(F, i, m, {acc: lead + (n.k === 'col' ? -0.13 : n.k === 'prj' ? 0.08 : 0)})); }
    else if (m.k === 'prj') { act = 1; const r = takeIt(F, i, Object.assign({}, MV.prj, {acc: 0.36, dm: [4, 9], gp: chance(0.55) ? 2 : 1}), {acc: lead + (n.k === 'col' ? -0.12 : n.z ? 0.07 : 0)}); L.push(r); if (r.k === 'defend' && chance(0.22)) { F.pos = 'sol'; F.top = j; F.gp = 0; b.rp += 4; L.push({k: 'reprend', i: j}); } }
    else if (m.k === 'col') { if (chance(0.55 + (a.st.lut - b.st.lut) / 170 + (n.k === 'sor' ? -0.05 : 0.05))) { F.top = i; a.rp += 2.200; a.sc.ctl += 50; L.push({k: 'colle', i}); } else L.push({k: 'collepas', i}); }
    else if (m.k === 'sor') { act = 1; if (chance(0.5 + (a.st.lut * 0.6 + a.st.car * 0.4 - b.st.lut) / 150 + (n.k === 'col' ? -0.2 : 0.08))) { F.pos = 'deb'; F.top = null; L.push({k: 'sort', i}); } else L.push({k: 'sortpas', i}); }
  }
  F.still = act ? 0 : F.still + 1; if (!F.over && F.pos === 'cli' && F.still > 1) { F.pos = 'deb'; F.top = null; F.still = 0; F.foule = clamp(F.foule - 6); L.push({k: 'arbitre', i: 0}); }
}
function stepSol(F, K, L) {
  const t = F.top, u = 1 - t, a = F.s[t], b = F.s[u], mt = MV[K[t]], mb = MV[K[u]], ks = b.stun ? 0.4 : 1; [[a, mt], [b, mb]].forEach(([f, m]) => { payC(f, m); if (m.c < 0) soAdd(f, -m.c); }); a.sc.ctl += 50; a.rp += 0.8 + F.gp * 0.6; let act = 0, pB = 0;
  // celui du dessous tente sa chance
  const df = {rel: b.st.lut * 0.6 + b.st.car * 0.4 - a.st.lut, ren: b.st.sol * 0.6 + b.st.lut * 0.4 - a.st.lut * 0.6 - a.st.sol * 0.4, sob: b.st.sol - a.st.sol * 0.8 - 10}[mb.k];
  if (df != null) { act = 1; pB = ({rel: 0.44, ren: 0.27, sob: 0.31}[mb.k] + df / 135 - F.gp * {rel: 0.05, ren: 0.04, sob: 0.1}[mb.k] + (({ten: {rel: -0.2, ren: -0.13, sob: -0.1}, gro: {rel: 0.1, ren: 0.15, sob: 0.1}, pas: {rel: 0.05, ren: 0.05, sob: 0.03}, sou: {rel: 0.04, ren: 0.08, sob: -0.05}, gnp: {rel: -0.03, ren: 0, sob: 0.02}, lev: {rel: 0.6, ren: 0, sob: 0}}[mt.k] || {})[mb.k] || 0)) * tired(b) * ks; }
  // celui du dessus
  if (mt.z) { act = 1; const pk = [0.95, 1.05, 1.18, 1.36, 1.2][F.gp], q = {pro: 0.42, ser: 0.62, rel: 1.18, ren: 1.08, sob: 1.08, cod: 1}[mb.k]; L.push(hitIt(F, t, mt, {dm: pk * q, acc: F.gp * 0.035 + (mb.k === 'pro' ? -0.06 : mb.k === 'ser' ? -0.08 : 0)})); if (!F.over && b.stun > 1 && b.tete > 52 && chance(0.16 + b.tete / 420)) { F.over = {w: t, how: 'TKO', m: mt.k}; L.push({k: 'stop', i: t}); } }
  else if (mt.k === 'pas') { act = 1; if (F.gp < 4 && chance(clamp((0.46 + (a.st.sol * 0.5 + a.st.lut * 0.5 - b.st.sol) / 120 + ({ser: -0.16, rel: -0.04, ren: 0.05, pro: 0.18, cod: 0.05, sob: -0.02}[mb.k] || 0)) * tired(a) + (b.stun ? 0.2 : 0), 0.06, 0.93))) { F.gp = Math.min(4, F.gp + 1); a.rp += 3; L.push({k: 'passe', i: t, g: F.gp}); } else L.push({k: 'passepas', i: t}); }
  else if (mt.k === 'sou') { act = 1; if (chance(clamp((0.29 + F.gp * 0.095 + (a.st.sol - b.st.sol) / 120 + ({ser: -0.05, rel: 0.06, ren: 0.02, pro: 0.1, cod: 0.06, sob: 0.02}[mb.k] || 0)) * tired(a) + (b.stun ? 0.15 : 0), 0.04, 0.85))) { F.sub = {by: t, k: pick(SUBN[F.gp]), pr: 38 + F.gp * 6 + (a.st.sol - b.st.sol) * 0.25 + rnd(0, 14)}; a.sc.sub++; a.rp += 4; F.amb += 9; L.push({k: 'attrape', i: t, s: F.sub.k}); return; } L.push({k: 'souspas', i: t}); if (F.gp > 0 && chance(0.2)) F.gp--; }
  else if (mt.k === 'ten') { L.push({k: 'tient', i: t}); a.rp += 1; }
  else if (mt.k === 'lev') { act = 1; if (pB < 1) { F.pos = 'deb'; F.top = null; L.push({k: 'leve', i: t}); return; } }
  if (F.over || F.pos !== 'sol') return; if (b.stun > 1 && ['rel', 'ren', 'sob'].includes(mb.k)) pB *= 0.6;
  if (mb.k === 'cod') { act = 1; L.push(hitIt(F, u, mb, {acc: -F.gp * 0.05})); }
  else if (df != null) {
    if (chance(clamp(pB, 0.03, 0.9))) { if (mb.k === 'rel') { F.pos = chance(0.3) ? 'cli' : 'deb'; F.top = F.pos === 'cli' ? t : null; b.rp += 2; F.amb += 4; L.push({k: 'releve', i: u, c: F.pos === 'cli'}); } else if (mb.k === 'ren') { F.top = u; F.gp = 0; b.rp += 6; F.amb += 10; b.sc.ame++; L.push({k: 'renverse', i: u}); } else { F.sub = {by: u, k: pick(['le triangle', 'la clé de bras']), pr: 36 + (b.st.sol - a.st.sol) * 0.25 + rnd(0, 14)}; b.sc.sub++; b.rp += 4; F.amb += 10; L.push({k: 'attrape', i: u, s: F.sub.k}); } }
    else { L.push({k: {rel: 'relevepas', ren: 'renversepas', sob: 'souspas'}[mb.k], i: u}); if (chance(0.2) && F.gp < 4) { F.gp++; L.push({k: 'passe', i: t, g: F.gp, off: 1}); } }
  } else if (mb.k === 'ser' && mt.k !== 'gro') { if (F.gp > 0 && F.gp < 3 && chance(0.26 + b.st.sol / 330)) { F.gp--; L.push({k: 'recolle', i: u}); } }
  F.still = act ? 0 : F.still + 1; if (F.still > 1) { F.pos = 'deb'; F.top = null; F.still = 0; F.foule = clamp(F.foule - 5); L.push({k: 'arbitre', i: 0}); }
}
function stepSub(F, K, L) {
  const s = F.sub, i = s.by, a = F.s[i], b = F.s[1 - i], x = K[i], y = K[1 - i], ma = MV[x], mb = MV[y]; payC(a, ma); payC(b, mb); a.rp += 2; const df = (a.st.sol - b.st.sol * 0.8 - b.st.tet * 0.2) / 7;
  if (y === 'tap') { F.over = {w: i, how: 'SUB', s: s.k, tap: 1}; L.push({k: 'tape', i, s: s.k}); return; }
  if (x === 'lac') { F.sub = null; if (F.pos !== 'sol') { F.pos = 'sol'; } L.push({k: 'lache', i}); return; }
  let up = x === 'srr' ? rnd(19, 35) + df : rnd(9, 18) + df * 0.7; up *= tired(a) * (a.so < 8 ? 0.6 : 1);
  if (y === 'mai') up -= (rnd(10, 22) + b.st.sol * 0.07) * tired(b) * (x === 'aju' ? 0.72 : 1); else if (y === 'exp') { if (chance(clamp((0.34 + (b.st.lut * 0.5 + b.st.pui * 0.5 - a.st.sol) / 150 - s.pr / 420 - (x === 'aju' ? 0.13 : 0)) * tired(b), 0.05, 0.75))) { F.sub = null; const o = chance(0.5); if (F.top === i && o) { F.top = 1 - i; F.gp = 0; } else if (o) F.gp = 1; else { F.pos = 'deb'; F.top = null; } b.rp += 4; F.amb += 12; L.push({k: 'explose', i: 1 - i}); return; } up += 9; } else up *= 0.86;
  s.pr = clamp(s.pr + up, 0, 120); F.amb += 3;
  if (s.pr >= 100) { L.push({k: 'serre', i, s: s.k, pr: 100}); F.lock = 1; return; }
  if (s.pr <= 6) { F.sub = null; if (F.top !== i) { if (chance(0.5)) F.gp = 1; } L.push({k: 'degage', i: 1 - i}); return; } L.push({k: x === 'srr' ? 'serre' : 'ajuste', i, s: s.k, pr: s.pr});
}
// au bout de l'étranglement : taper, ou s'endormir par fierté
function lockEnd(F, tap) { const s = F.sub; F.lock = 0; F.over = {w: s.by, how: 'SUB', s: s.k, tap: tap ? 1 : 0}; }

// ---------- Fin de round, juges ----------
const roundOver = F => !F.over && F.ex >= F.per;
function endRound(F) {
  const d = F.a.rp - F.b.rp, L = [0, 1, 2].map(j => { const x = d + gauss() * 4.500 + (j < Math.abs(F.jud) ? 22 * Math.sign(F.jud) : 0); return x > 0 ? [10, x > 42 ? 8 : 9] : [x < -42 ? 8 : 9, 10]; }); F.log.push(L); F.a.pts.push(F.a.rp); F.b.pts.push(F.b.rp);
  F.a.rp = F.b.rp = 0; F.sub = null; F.pos = 'deb'; F.top = null; F.still = 0; F.ex = 0; F.lock = 0;
  if (F.r >= F.rds) { const T = [0, 1, 2].map(j => F.log.reduce((s, r) => [s[0] + r[j][0], s[1] + r[j][1]], [0, 0])), a = T.filter(t => t[0] > t[1]).length, b = T.filter(t => t[1] > t[0]).length; F.over = {w: a > b ? 0 : b > a ? 1 : -1, how: 'DEC', T, una: a === 3 || b === 3, r: F.r}; return true; }
  F.r++; for (const f of F.s) { f.stun = 0; f.sig = 1; f.exp = f.set = 0; soAdd(f, 24 + f.st.car * 0.16); f.gd = clamp(f.gd + 22); } return false;
}
// le médecin regarde les coupures entre deux rounds
function docStop(F) { for (const i of [0, 1]) if (F.s[i].cut >= 3 && chance((F.s[i].cut - 2) * 0.16)) { F.over = {w: 1 - i, how: 'MED', r: F.r - 1}; return true; } return false; }

// ---------- L'instinct : ce que choisit un combattant que tu ne contrôles pas ----------
const STYW = {boxe: {jab: 1.4, combo: 1.5, cro: 1.3, low: 0.5, cor: 0.6, hig: 0.3, ame: 0.25, cli: 0.6, con: 1.3}, muay: {low: 1.5, cor: 1.5, hig: 1.3, cli: 1.4, ame: 0.3, gen: 1.6, cou: 1.5}, lutte: {ame: 2.1, cli: 1.6, combo: 0.8, hig: 0.2, low: 0.6, spr: 1.3, gnp: 1.4, prj: 1.6}, jjb: {ame: 1.7, cli: 1.3, cro: 0.6, hig: 0.4, sou: 2, sob: 2, pas: 1.4, ren: 1.5}, judo: {cli: 2.1, prj: 2.3, ame: 1.1, hig: 0.3, sou: 1.3}, kara: {low: 1.1, cor: 1.4, hig: 1.7, con: 1.7, ame: 0.3, cli: 0.4, jab: 1.1}, sambo: {ame: 1.6, cli: 1.4, cro: 1.3, sou: 1.5, sob: 1.5, gro: 1.3}, rue: {cro: 1.7, combo: 1.4, jab: 0.8, gar: 0.8, con: 0.7, cli: 1.1, gro: 1.6, cou: 1.4}};
const PLANS = {   // les consignes du coin
  boxe: {n: 'Boxe-le', h: 'À distance, propre', w: {jab: 2.4, combo: 2.2, con: 1.2, ame: 0.1, cli: 0.2, lev: 2, rel: 1.5}}, jambes: {n: 'Coupe les jambes', h: 'Low kick, low kick', w: {low: 4, cor: 2, ame: 0.2, cli: 0.3, lev: 2, rel: 1.5}},
  sol: {n: 'Emmène-le au sol', h: 'Amenée, contrôle', w: {ame: 4, cli: 1.6, prj: 3, ten: 1.2, gnp: 1.4, pas: 1.6, rel: 0.6, ren: 1.8}}, soum: {n: 'Cherche la soumission', h: 'Patiente, puis serre', w: {ame: 2.4, sou: 4, pas: 2.4, sob: 3, srr: 1.6, gnp: 0.5}},
  finis: {n: 'Finis-le !', h: 'Tout. Maintenant', w: {cro: 3.4, combo: 1.8, hig: 1.8, sig: 4, gro: 3, gar: 0.1, con: 0.2, jab: 0.5, srr: 2}}, garde: {n: 'Garde haute, respire', h: 'Récupérer du souffle', w: {gar: 5, con: 1.4, spr: 1.2, jab: 1, cro: 0.1, hig: 0.1, ame: 0.2, ten: 2, col: 3, pro: 2, ser: 2}}, contre: {n: 'Attends-le', h: 'Contrer ses gros coups', w: {con: 5, spr: 1.2, jab: 1.2, cro: 0.3, ame: 0.4}}, lutte: {n: 'Attention, il plonge', h: 'Bloquer les amenées', w: {spr: 5, jab: 1.4, gen: 1.6, sor: 2, rel: 2.5, ame: 0.2}}
};
function aiPick(F, i, o) {
  o = o || {}; const f = F.s[i], g = F.s[1 - i], s = f.st, sw = STYW[f.p.sty] || {}, W = {}, tr = f.p.tr; let set;
  if (F.lock && F.sub.by !== i) return 'tap';
  if (F.sub) { if (F.sub.by === i) { W.srr = 5 + F.sub.pr / 14; W.aju = f.so < 30 ? 7 : 4; W.lac = f.so < 10 ? 5 : F.sub.pr < 14 ? 2 : 0.05; } else { W.mai = 6; W.exp = F.sub.pr > 60 ? 6 : 2.500; W.tie = F.per - F.ex <= 1 ? 8 : 1; W.tap = F.sub.pr > 92 ? 3 : 0; } set = Object.keys(W); }
  else if (F.pos === 'deb') {
    Object.assign(W, {jab: 7 + s.box * 0.12, combo: 3 + s.box * 0.13, cro: 1.500 + s.pui * 0.07 + s.box * 0.03, low: 1 + s.kick * 0.11, cor: 1 + s.kick * 0.08, hig: s.kick * 0.045, cli: 1 + s.lut * 0.04, ame: s.lut * 0.12, gar: 3, con: 1 + s.tet * 0.05, spr: 1.500 + (['lutte', 'judo', 'sambo', 'jjb'].includes(g.p.sty) ? 3.500 : 0), sig: f.sig ? 4 : 0});
    const gr = (s.lut * 0.5 + s.sol * 0.5) - (g.st.lut * 0.5 + g.st.sol * 0.5), sk = Math.max(s.box, s.kick) - Math.max(g.st.box, g.st.kick); W.ame *= clamp(1 + gr / 28 - sk / 50, 0.2, 2.6); W.cli *= clamp(1 + gr / 40, 0.4, 2);
    if (f.so < 34) { W.gar *= 4; W.cro *= 0.4; W.hig *= 0.2; W.ame *= 0.5; W.sig *= 0.3; W.con *= 1.8; } if (f.so < 16) { W.gar *= 2; W.combo *= 0.4; } if (f.so > 88) W.gar *= 0.35;
    if (g.stun || g.exp) { W.cro *= 2.6; W.combo *= 1.9; W.hig *= 1.5; W.sig *= 1.8; W.gar *= 0.2; W.con *= 0.2; } if (f.stun) { W.gar *= 3.4; W.cli *= 3.6; W.ame *= 1.5; W.cro *= 0.5; W.spr *= 1.4; } if (g.jambes > 38) W.low *= 1.7; if (g.corps > 38) W.cor *= 1.7;
    // il apprend tes habitudes
    const h = g.hist.slice(-6), n = x => h.filter(q => x.includes(q)).length, iq = s.tet / 70; if (n(['ame', 'cli']) > 1) W.spr *= 1 + iq * 1.8; if (n(['cro', 'hig', 'combo']) > 2) { W.con *= 1 + iq * 1.5; W.ame *= 1 + iq * 0.5; } if (n(['gar', 'con', 'spr']) > 2) { W.low *= 1.6; W.cor *= 1.6; W.ame *= 1.3; W.con *= 0.3; } if (n(['low', 'cor']) > 2) W.con *= 1.3;
    if (tr === 'tete' || tr === 'gueule') { W.gar *= 0.4; W.cro *= 1.5; } set = Object.keys(W);
  } else if (F.pos === 'cli') {
    Object.assign(W, {gen: 2 + s.kick * 0.07, cou: 2 + s.box * 0.05, dir: 4, prj: s.lut * 0.12 + (s.lut > g.st.lut ? 4 : 0), col: 2 + (F.top === i ? 3 : 0), sor: 2 + Math.max(0, g.st.lut - s.lut) * 0.18 + (Math.max(s.box, s.kick) > s.lut + 8 ? 4 : 0)}); if (f.so < 30) { W.col *= 3; W.prj *= 0.5; } if (f.stun) { W.col *= 3; W.sor *= 0.4; }
  } else if (F.top === i) {
    Object.assign(W, {gnp: 7, gro: 2 + s.pui * 0.04, pas: F.gp < 4 ? 3 + s.sol * 0.06 : 0, sou: F.gp ? 1 + s.sol * 0.07 + F.gp * 1.500 : 1, ten: 2, lev: Math.max(0, Math.max(s.box, s.kick) - s.lut) * 0.12 * (s.sol < g.st.sol ? 1.8 : 0.6)}); if (f.so < 30) { W.ten *= 4; W.gro *= 0.3; } if (g.stun) { W.gro *= 3; W.gnp *= 2; W.ten = 0.2; W.pas *= 0.3; W.lev = 0; } if (F.gp > 2) W.gro *= 1.6;
  } else { Object.assign(W, {rel: 5 + s.lut * 0.05, ren: 2 + s.sol * 0.05, sob: F.gp < 2 ? s.sol * 0.075 : 0.5, cod: 2, ser: 2 + (F.gp < 2 ? 2 : 0), pro: 1 + F.gp}); if (f.stun) { W.pro *= 5; W.ser *= 3; W.rel *= 0.4; } if (f.so < 26) { W.pro *= 2; W.ser *= 2; W.rel *= 0.6; } }
  for (const k in W) W[k] *= sw[k] || 1; const late = F.r === F.rds && F.log.length && F.log.reduce((q, r) => q + r.reduce((z, j) => z + j[i] - j[1 - i], 0), 0) < 0; if (late) for (const k of ['cro', 'hig', 'sig', 'sou', 'gro', 'ame']) if (W[k]) W[k] *= 1.7;
  if (f.plan && !o.free) { const P = PLANS[f.plan].w; for (const k in W) W[k] *= P[k] != null ? P[k] : 0.7; }
  if (f.thr && F.r >= f.thr) { if (F.pos === 'deb') { W.gar = 0; W.con = 0; W.spr = 0; } }   // il s'est vendu : il se découvre
  let T = 0; for (const k in W) T += Math.max(0, W[k]); let x = Math.random() * T; for (const k in W) { x -= Math.max(0, W[k]); if (x <= 0) return k; } return Object.keys(W)[0];
}
// ce que le coin croit voir venir
const famOf = k => ({jab: 'poing', combo: 'poing', cro: 'gros', low: 'pied', cor: 'pied', hig: 'gros', sig: 'gros', cli: 'lutte', ame: 'lutte', gar: 'def', con: 'contre', spr: 'def', gen: 'frappe', cou: 'frappe', dir: 'frappe', prj: 'proj', col: 'def', sor: 'sort', gnp: 'frappe', gro: 'gros', pas: 'passe', sou: 'soum', ten: 'def', lev: 'sort', rel: 'releve', ren: 'renverse', sob: 'soum', cod: 'frappe', ser: 'def', pro: 'def', srr: 'serre', aju: 'ajuste', lac: 'def', mai: 'def', exp: 'explose', tie: 'def', tap: 'def'}[k] || 'poing');

// ---------- Un combat entier sans l'afficher ----------
function simFight(a, b, o) {
  const F = newFight(a, b, o); let g = 0; while (!F.over && g++ < 200) { fStep(F, aiPick(F, 0), aiPick(F, 1)); if (F.lock) lockEnd(F, 1); if (F.over) { F.over.r = F.over.r || F.r; F.over.t = clockOf(F, F.ex - 1); break; } if (roundOver(F)) { if (endRound(F)) break; if (docStop(F)) break; } } return F;
}
const clockOf = (F, ex) => { const s = Math.max(4, Math.round(F.len - (ex + 0.5) * (F.len / F.per) - (hsh('' + F.a.tete + F.b.so) % 23))); return Math.floor((F.len - s) / 60) + ':' + String((F.len - s) % 60).padStart(2, '0'); };
const HOWN = {KO: 'K.-O.', TKO: 'K.-O. technique', SUB: 'soumission', DEC: 'décision', MED: 'arrêt du médecin', COIN: 'jet de l’éponge', DQ: 'disqualification'};
function howTxt(o) { if (!o) return ''; if (o.how === 'DEC') return o.w < 0 ? 'match nul' : 'décision ' + (o.una ? 'unanime' : 'partagée'); return HOWN[o.how] + (o.how === 'SUB' ? ' (' + String(o.s).replace(/^(la |le |l’)/, '') + ')' : '') + ', ' + (o.r === 1 ? '1er' : o.r + 'e') + ' round'; }
