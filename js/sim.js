'use strict';
// ===================== LE MONDE ET LE MOIS : classements, propositions, argent, humeurs =====================
const staffLv = k => S && S.staff[k] ? S.staff[k].lv : 0;
const mine = () => (S.f && !S.f.ret ? [S.f] : []).concat(S.crew);
const managed = p => p.self || coachJ() && (!p.mate && S.crew.includes(p));   // ceux dont tu choisis les combats
const gymTr = () => S.gym ? GYM[S.gym.lv].tr : S.home === 'club' ? 0.4 : 0;

// ---------- Les classements : dix places et une ceinture, par ligue et par catégorie ----------
function roster(lg, cls) {
  const W = S.wld[lg] = S.wld[lg] || {}; if (W[cls]) return W[cls]; const L = lgO(lg), A = [];
  for (let i = 0; i < 11; i++) { const q = L.q[1] - (L.q[1] - L.q[0]) * Math.pow(i / 10, 0.82) + rnd(-1.5, 1.5), nat = lg === 'tri' ? (chance(0.86) ? 'fr' : pick(NATK)) : L.nat && chance(0.42) ? L.nat : pick(NATK), p = mkFighter({cls, q, nat, age: ri(23, 34)}); p.lg = lg; A.push(p); } return W[cls] = A;
}
// la liste affichée : les autres, avec les tiens glissés à leur place ; 0 = la ceinture
function rankList(lg, cls) { const N = lg === 'moi' ? orgRank(cls) : roster(lg, cls).slice(), M = mine().filter(p => p.lg === lg && p.cls === cls && p.rk != null).sort((a, b) => a.rk - b.rk), out = N.filter(p => !M.includes(p)); for (const p of M) out.splice(Math.min(p.rk, out.length), 0, p); return out.slice(0, 11); }
const rkTx = r => r == null ? 'non classé' : r === 0 ? 'champion' : 'n° ' + r, rkP = p => p.rk == null ? 'non classé' + (p.g === 'f' ? 'e' : '') : p.rk === 0 ? 'champion' + (p.g === 'f' ? 'ne' : '') : 'n° ' + p.rk;
// les autres vivent aussi : de temps en temps, deux classés se battent
function worldMonth(R) {
  for (const l in S.wld) for (const c in S.wld[l]) { const A = S.wld[l][c]; if (!chance(0.55)) continue; const i = ri(0, Math.max(0, A.length - 2)), a = A[i], b = A[i + 1]; if (!a || !b || S.sched.some(x => x.foe === a.id || x.foe === b.id)) continue; const up = chance(clamp(0.5 + (rate(b) - rate(a)) / 60, 0.12, 0.88)); if (up) { A[i] = b; A[i + 1] = a; b.w++; a.l++; b.str = Math.max(1, (b.str || 0) + 1); a.str = -1; if (i === 0 && LG[l] && LG[l].lv > 2 && chance(0.4)) R.news.push(nm(b) + ' prend la ceinture des ' + clsL(c) + ' ' + lgIn(l) + '.'); } else { a.w++; b.l++; a.str = Math.max(1, (a.str || 0) + 1); b.str = -1; } }
  const pris = new Set(S.sched.concat(S.off).map(x => x.foe)); if (S.t % 12 === 0) for (const l in S.wld) for (const c in S.wld[l]) S.wld[l][c].forEach((p, i, A) => { p.age++; if (p.age > 37 && !pris.has(p.id) && chance(0.4)) { const L = lgO(l); const q = mkFighter({cls: c, q: L.q[0] + (L.q[1] - L.q[0]) * rnd(0.1, 0.5), age: ri(21, 26)}); q.lg = l; A.splice(i, 1); A.push(q); } else for (const k of ['car', 'men']) if (p.age > 33) p.st[k] = clamp(p.st[k] - 2, 10); });
  const keep = new Set(S.sched.map(x => x.foe).concat(S.off.map(x => x.foe), S.nem ? [S.nem.id] : [], S.rvl ? [S.rvl.id] : [], Object.keys(S.duel || {}).filter(k => S.t - S.duel[k].t < 14))); for (const k in S.foes) if (!keep.has(k) && !(S.gala && S.gala.card.some(x => x.a.id === k || x.b.id === k))) delete S.foes[k];
}

// ---------- Les propositions de combat ----------
const nFights = p => (p.w || 0) + (p.l || 0) + (p.d || 0), busyP = p => S.sched.some(x => x.p === p.id), sched0 = p => S.sched.find(x => x.p === p.id) || null;
const drawK = p => clamp(0.75 + (p.hy || 0) / 130 + Math.log10(Math.max(60, p.fans)) / 7 + (S.hype || 0) / 260, 0.8, 2.6);   // ce que ton nom vaut sur une affiche
function purseFor(p, lg, foe, title) { const L = lgO(lg), k = clamp((rate(p) - L.q[0]) / Math.max(8, L.q[1] - L.q[0]), 0, 1); let b = (L.p[0] + (L.p[1] - L.p[0]) * Math.pow(k, 1.5)) * drawK(p) * rnd(0.88, 1.14) * (p.lc && p.lc.lg === lg ? p.lc.k || 1 : 1); if (p.rk != null && p.lg === lg) b *= 1.05 + (10 - p.rk) * 0.05; if (p.rk === 0) b *= 1.7; if (title) b *= 1.7; if (lg === 'mono') b *= 1 + Math.max(0, Math.log10(Math.max(1, p.fans)) - 5) * 0.8; const r = b > 20000 ? 1000 : b > 2000 ? 100 : b > 200 ? 50 : 10; return Math.round(b / r) * r; }
function mkOffer(p, lg, foe, o) { o = o || {}; const b = o.b == null ? purseFor(p, lg, foe, o.title) : o.b; if (!foe.lg || !(S.wld[foe.lg] && S.wld[foe.lg][foe.cls] && S.wld[foe.lg][foe.cls].includes(foe))) S.foes[foe.id] = foe; return Object.assign({id: uid(), k: 'fight', p: p.id, foe: foe.id, lg, cls: p.cls, in: o.in == null ? (LG[lg] && LG[lg].lv > 1 ? ri(1, 3) : ri(0, 2)) : o.in, b, wb: Math.round(b * 0.6 / 10) * 10, rds: o.title ? 5 : 3, title: o.title ? 1 : 0, exp: S.t + 1, kind: lgO(lg).kind}, o.x || {}); }
function foeFor(p, lg) {
  const r = rate(p), L = lgO(lg); if (lg === 'quart') return mkFighter({cls: p.cls, q: clamp(r + rnd(-7, 3), 18, isAm(p) ? 52 : 36), nat: 'fr', tot: ri(0, 4), age: ri(18, 31)}); if (lg === 'region') return mkFighter({cls: p.cls, q: clamp(r + rnd(-6, 6) + (p.raw > 0 ? 6 : 0), 28, 50), nat: chance(0.9) ? 'fr' : pick(NATK)});
  const N = roster(lg, p.cls); if (p.lg !== lg || p.rk == null) { if (chance(0.45)) return mkFighter({cls: p.cls, q: L.q[0] + rnd(-5, 3), nat: L.nat && chance(0.5) ? L.nat : undefined}); return N[ri(8, 10)]; } const i = p.rk; if (i === 0) return N[ri(0, 2)]; const j = clamp(chance(0.72) ? i - ri(1, 3) : i + ri(0, 2), i <= 2 && (p.str || 0) > 1 ? 0 : 1, 10); return N[j];
}
// le contrat de ligue arrive au bout : prolonger, ou partir libre
function leagueEnd(p) { const lg = p.lc.lg; p.lc.left = 0; if (S.flags['le' + p.id] === S.t) return; S.flags['le' + p.id] = S.t; const L = LG[lg]; if (!L) { p.lc = null; return; } pushModal({who2: bossP(lg), cat: 'act', title: 'Fin de contrat', sub: L.n, text: bub(bossP(lg), esc(pick(L.boss.hi))) + '<p>' + (p.self ? 'Ton contrat' : 'Le contrat ' + deB(nm(p))) + ' ' + lgIn(lg) + ' est terminé.</p>', choices: [{l: 'Rempiler pour 4 combats', s: 'Bourses en hausse de 15 %', f: () => { p.lc = {lg, n: 4, left: 4, k: (p.lc.k || 1) * 1.15, g: {}}; return ok('Le même stylo. Le même café. Un chiffre un peu plus joli.', {happy: 3}); }}, {l: 'Partir libre', s: p.rk === 0 ? 'La ceinture reste là-bas' : 'D’autres ligues appelleront', f: () => { if (p.rk === 0) loseBelt(p); p.top = topLv(p); p.lg = null; p.rk = null; p.lc = null; return ok('Plus de badge, plus de polo. Le téléphone est très léger.', {stress: -4}); }}]}); }
// Une ligue ne signe que quelqu'un qui a fait ses preuves à l'étage du dessous
const topLv = p => Math.max(p.top || 0, p.lg && LG[p.lg] ? LG[p.lg].lv : 0);
function lgNeed(p, l) { if (isAm(p)) return 'Passe pro d’abord'; const v = LG[l].lv, t = topLv(p), w = p.w || 0; if (t >= v) return ''; if (v < 3) return w < 4 - (p.hot ? 1 : 0) ? (p.hot ? 'Trois' : 'Quatre') + ' victoires d’abord' : ''; if (v === 3) return (t >= 2 && w >= 6) || w >= 10 ? '' : t >= 2 ? 'Six victoires d’abord' : 'Passe d’abord par une ligue nationale'; return (t >= 3 && w >= 9) || (t >= 2 && w >= 12) || w >= 16 ? '' : t >= 3 ? 'Neuf victoires d’abord' : 'Passe d’abord par une ligue internationale'; }
const offOk = (o, p) => o.k === 'fight' && isAm(p) && o.lg !== 'quart' ? false : o.k !== 'con' || !p || !LG[o.lg] || o.lg === 'moi' || !lgNeed(p, o.lg);
function offersMonth(init) {
  for (const p of mine()) if (p.lg && p.lg !== 'moi') p.top = topLv(p);
  S.off = S.off.filter(o => o.exp >= S.t && AP(o.p) && (o.foe ? AP(o.foe) : 1) && offOk(o, AP(o.p))); const mm = staffLv('mm');
  for (const p of mine()) {
    if (p.lc && p.lc.left <= 0 && !busyP(p) && managed(p)) leagueEnd(p);
    if (!managed(p) || p.off > 0 || busyP(p) || S.off.filter(o => o.p === p.id).length > 2) continue; const r = rate(p), n = nFights(p), ex = p.con2;
    if (p.lg) { const L = lgO(p.lg); if (p.lg === 'moi') continue; if (S.t - (p.lf || 0) >= 1 && chance(0.6 + mm * 0.05)) { let foe = foeFor(p, p.lg), t = 0; if (foe && p.rk != null && (p.rk === 0 || (p.rk <= 3 && (p.str || 0) >= 2 && chance(0.6)))) { t = 1; if (p.rk !== 0) foe = roster(p.lg, p.cls)[0]; } if (foe && foe.id !== p.id && !S.sched.some(x => x.foe === foe.id)) S.off.unshift(mkOffer(p, p.lg, foe, {title: t})); } if (p.lc && p.lc.left <= 0 && p.rk !== 0 && !busyP(p)) S.off = S.off.filter(o => o.p !== p.id || o.k === 'con'); }
    else {
      if (isAm(p)) proCall(p); const amat = isAm(p), k = init ? 1 : 0.72 + mm * 0.05 + S.sk.reseau / 500; if (chance(k)) S.off.unshift(mkOffer(p, amat ? 'quart' : 'region', foeFor(p, amat ? 'quart' : 'region'), init ? {in: 1} : {})); if (!isAm(p) && (n >= 2 || p.pro) && chance(0.32 + S.sk.reseau / 300)) S.off.unshift(mkOffer(p, 'region', foeFor(p, 'region')));
      if (!isAm(p) && p.w >= 3 && p.w > p.l) { const C = LK.filter(l => LG[l].lv > 1 && !lgNeed(p, l) && r >= LG[l].q[0] - 4 - (S.bos[l] - 50) / 25 && r < LG[l].q[1] + 8 && !S.off.some(o => o.k === 'con' && o.p === p.id && o.lg === l)); if (C.length && chance(0.3 + mm * 0.05 + (p.str > 2 ? 0.16 : 0) + S.hype / 300)) { const l = C.sort((a, b) => LG[b].lv - LG[a].lv + rnd(-0.8, 0.8))[0]; S.off.unshift({id: uid(), k: 'con', p: p.id, lg: l, exp: S.t + 2}); } }
    }
  }
  // le parking, pour ceux qui ont une réputation de ce côté-là
  if (S.f && !S.f.ret && !busyP(S.f) && !(S.f.off > 0) && (S.louche > 8 || S.links.cla) && !S.off.some(o => o.k === 'park') && chance(0.3)) S.off.push(parkOffer(S.f)); if (S.off.length > 14) S.off.length = 14;
}
function parkOffer(p) { const foe = mkFighter({cls: p.cls, q: clamp(rate(p) + rnd(-6, 9), 24, 74), sty: pick(['rue', 'rue', 'boxe', 'sambo', 'muay']), nat: 'fr'}); foe.b = foe.b || pick(NICK_H); const b = Math.round((900 + rate(p) * rate(p) * 1.6) * (S.links.cla ? 1.25 : 1) / 50) * 50; return mkOffer(p, 'quart', foe, {in: 0, b, x: {k: 'park', wb: 0, kind: 'parking', rds: 3, exp: S.t}}); }

// ---------- Le mois tourne ----------
function rent() { return S.gym ? Math.round(GYM[S.gym.lv].r * CITIES[S.city].r) : 0; } const staffPay = () => sum(Object.values(S.staff), x => x.pay);
const HOUSE = [{n: 'Ta chambre d’enfant', p: 0, r: 0, h: 0, d: 'Un poster décollé, un radiateur tiède, ta mère qui entre sans frapper.'}, {n: 'Un studio', p: 900, r: 460, h: 3, d: 'Dix-huit mètres carrés. Le lit est aussi la table.'}, {n: 'Un vrai appartement', p: 5200, r: 980, h: 6, d: 'Une porte entre la cuisine et le salon. Le luxe.'}, {n: 'Une maison avec jardin', p: 260000, r: 700, h: 10, d: 'Un barbecue, une haie, un voisin qui taille la sienne.'}, {n: 'Une villa', p: 1900000, r: 5200, h: 15, d: 'Une piscine que personne n’ose utiliser en premier.'}];
const CARSN = [{n: 'Le bus', p: 0, d: 'Ligne 12. Le chauffeur te demande tes résultats.'}, {n: 'Une citadine fatiguée', p: 2400, d: 'Trois portes, dont deux qui ouvrent.'}, {n: 'Un break sportif', p: 21000, d: 'Il y a de la place pour quatre sacs et un rêve.'}, {n: 'Un gros 4×4', p: 88000, d: 'Ne quitte jamais la ville. Impressionne le parking.'}, {n: 'Une allemande noire', p: 210000, d: 'Tu l’entends arriver. Tes voisins aussi, à 5 h.'}, {n: 'Une italienne jaune', p: 640000, d: 'Deux places, zéro coffre, beaucoup de regards.'}];
const lifeCost = () => 260 + HOUSE[S.house].r + S.kids.length * 180 + (S.love && S.love.ma ? 120 : 0) + Math.round(S.hype * 6);
const gymIn = () => S.gym ? Math.round(S.gym.adh * COTIS) : 0;
const netWorth = () => S.cash + (S.gym ? GYM[S.gym.lv].p * 0.7 : 0) + (S.org ? [0, 8000, 90000, 900000, 9000000, 70000000][S.org.lv] : 0) + HOUSE[S.house].p * 0.9 - (S.debt ? S.debt.a : 0);
function nextMonth() {
  if (!S || Q.length || S.over) return null; S.sched = S.sched.filter(x => AP(x.p) && AP(x.foe)); const mineF = S.sched.find(x => x.t <= S.t && x.p === 'moi'); if (mineF && S.f && S.f.off > 0) { pushModal(medOut(mineF)); return null; } if (mineF) { pushModal(mustFight(mineF)); return null; } if (S.gala && S.gala.t <= S.t) { pushModal(mustGala()); return null; }
  const R = {t: S.t, d: dateStr(), news: [], res: []}, cash0 = S.cashStart == null ? S.cash : S.cashStart;
  // les combats de la bande où tu n'étais pas
  for (const x of S.sched.filter(q => q.t <= S.t)) { const p = AP(x.p); if (p.off > 0) { S.sched = S.sched.filter(q => q !== x); if (x.nem && S.nem) S.nem.st = 'final'; R.news.push(nm(p) + ' déclare forfait : ' + (p.offx || 'blessure') + '.'); } else autoFight(x, R); }
  crewMonth(R); worldMonth(R); gymMonth(R); orgMonth(R); orgMonth2(R);
  // l'argent
  if (gymIn()) earn(gymIn(), 'adh'); if (rent()) spend(rent(), 'loyer'); if (staffPay()) spend(staffPay(), 'equipe'); spend(lifeCost(), 'vie'); for (const s of S.spons.slice()) { earn(s.m, 'spons'); if (--s.left <= 0) { S.spons = S.spons.filter(q => q !== s); R.news.push('Fin de contrat avec ' + s.n + '.'); } } dealsMonth(R);
  if (S.debt) { const d = S.debt, it = d.a * d.r / 12, pp = Math.min(d.a + it, d.pay); spend(pp, 'pret'); d.a = Math.max(0, d.a + it - pp); if (d.a < 1) { S.debt = null; note('Prêt remboursé jusqu’au dernier centime.'); } }
  selfMonth(R); lifeMonth(R); dramaMonth(R); careerMonth();
  S.hype = clamp(S.hype * (0.9 + staffLv('cm') * 0.008)); S.resp = clamp(S.resp + (22 - S.resp) * 0.016); S.stress = clamp(S.stress + (13 + S.hype * 0.14 + (S.gym ? 2 + S.gym.lv * 3.5 : 0) + (S.org ? 3 + S.org.lv * 4.5 : 0) + (S.cash < 0 ? 26 : S.cash < 300 ? 8 : 0) + S.crew.length * 0.7 + S.kids.length * 2 - S.stress) * 0.2); S.happy = clamp(S.happy + (54 + HOUSE[S.house].h * 0.6 - S.happy) * 0.1 - Math.max(0, S.stress - 70) * 0.12); S.health = clamp(S.health + (S.stress > 78 ? -3 : 1)); S.louche = clamp(S.louche - 1.3 - staffLv('jur') * 0.35);
  fansUp(S.fans * (S.used.post ? 0.004 : -0.012) + S.hype * 1.1);
  if (S.cash >= 1e6) ach('million'); S.neg = S.cash < 0 ? (S.neg || 0) + 1 : 0;
  R.dc = Math.round(S.cash - cash0); R.mon = Object.assign({}, S.mon); S.last = {dc: R.dc, mon: R.mon, d: R.d}; S.mon = {}; S.hist.cash.push(Math.round(S.cash)); S.hist.fans.push(S.fans); for (const k of ['cash', 'fans']) if (S.hist[k].length > 60) S.hist[k].shift();
  tick(); offersMonth(); feedMonth(); if (chance(0.6)) newSms(); S.news = {d: dateStr(), t: NEWSM[S.m] && chance(0.75) ? NEWSM[S.m] : R.news.length && chance(0.5) ? R.news[0] : fresh(NEWS)}; pushMonth(R); return R;
}
function tick() { S.t++; S.m++; if (S.m > 11) { S.m = 0; S.y++; } if (S.t % 12 === 0) { S.age++; for (const p of mine()) p.age++; S.fam.bro.age++; } S.used = {}; S.wk = 4; S.cashStart = S.cash; S.pros = S.pros.filter(p => !p.exp || p.exp > S.t); checkGoal(); }

// ---------- Les objectifs : une liste par métier, celle de ton départ d'abord ----------
const goalK = () => S.job || S.start;
const goalNow = () => { const k = goalK(), i = S.goal[k] || 0; return GOALS[k][i] || null; };
function checkGoal() { if (!S) return; for (let n = 0; n < 3; n++) { const g = goalNow(); if (!g) return; const [v, m] = g.v(); if (v < m) return; S.goal[goalK()] = (S.goal[goalK()] || 0) + 1; note('Objectif atteint : ' + g.t + fx(Object.assign({}, g.r))); sfx('ok'); logm('Objectif atteint : ' + g.t + '.'); } }

// ---------- La bande au fil du mois ----------
const growK = p => { const o = rate(p); return clamp((p.pot + 6 - o) / 30, 0.05, 1.35) * (p.age < 22 ? 1.15 : p.age < 28 ? 1 : p.age < 32 ? 0.75 : p.age < 35 ? 0.5 : 0.25) * ({bosseur: 1.28, flemme: 0.74}[p.tr] || 1); };
function gain(p, k, v) { const lim = Math.min(97, p.pot + (STY[p.sty].b[k] > 5 ? 12 : 4)), b = p.st[k]; if (b < lim) p.st[k] = Math.min(lim, Math.round((b + v * clamp((lim - b) / 26, 0.12, 1.2)) * 10) / 10); return p.st[k] - b; }
function crewMonth(R) {
  for (const p of S.crew.slice()) {
    if (p.off > 0) { p.off--; p.fat = clamp(p.fat - 24); if (!p.off) { note(nm(p) + ' est de retour.'); p.offx = null; } } else {
      const g = growK(p) * (1 + gymTr() * 0.3), ord = p.ord && p.ord !== 'auto' && p.ord !== 'repos' ? [p.ord, p.ord, TRN[p.ord].s2] : p.ord === 'repos' ? [] : [pick(TRK), pick(TRK), pick(Object.keys(STY[p.sty].b).filter(k => TRN[k] && STY[p.sty].b[k] > 0).concat(['car']))];
      for (const k of ord) gain(p, k, g * 0.62 * (1 + (['box', 'kick'].includes(k) ? staffLv('frap') : ['lut', 'sol'].includes(k) ? staffLv('lutt') : staffLv('prep')) * 0.09)); p.fat = clamp(p.fat + (p.ord === 'repos' ? -34 : p.tr === 'bosseur' ? 1 : -7) - staffLv('kine') * 2.5); if (p.ord === 'repos') p.mood = clamp(p.mood + 4);
      if (!busyP(p) && chance((p.tr === 'verre' ? 0.045 : 0.018) + Math.max(0, p.fat - 60) / 700)) { hurtP(p, 1); R.news.push(nm(p) + ' s’est blessé' + (p.g === 'f' ? 'e' : '') + ' à l’entraînement : ' + p.offx + '.'); }
    }
    p.forme = clamp(p.forme + (50 - p.forme) * 0.3); p.hy = clamp((p.hy || 0) * 0.84); p.mood = clamp(p.mood + (57 - p.mood) * 0.13 + rnd(-3, 3)); p.rel = clamp(p.rel + (52 + memSum(p) * 0.4 - p.rel) * 0.045 + ({parano: -0.6, fidele: 0.7}[p.tr] || 0)); p.fans = Math.max(20, Math.round(p.fans * (1 + (p.hy - 14) / 2600)));
    if (p.age > 33 && chance(0.12)) for (const k of ['car', 'kick']) p.st[k] = clamp(p.st[k] - 1, 10); if (p.tr === 'clown') for (const q of S.crew) if (q !== p) q.mood = clamp(q.mood + 1.5); if (p.rel >= 95) ach('fam');
    const idle = S.t - Math.max(p.lf || 0, p.t0); if (managed(p) && !p.mate && !(p.off > 0) && idle === (p.tr === 'ambi' ? 4 : 6)) touch(p, {rel: -8, mood: -9}, idle + ' mois sans un seul combat', -10);
    if (p.prom && S.t >= p.prom.by) { touch(p, {rel: -24, mood: -20}, 'T’avais promis ' + p.prom.x + '. T’as pas tenu', -26); R.news.push(nm(p) + ' n’a pas oublié ta promesse. Toi, si.'); p.prom = null; }
    // au club de Josy, c'est elle qui trouve les combats
    if (p.mate && !busyP(p) && !(p.off > 0) && S.t - (p.lf || 0) >= 2 && chance(0.34)) { const am = isAm(p), l = p.lg || (am ? 'quart' : 'region'), foe = foeFor(p, l); if (foe) { const o = mkOffer(p, l, foe, {in: 1}); S.sched.push({id: o.id, p: p.id, foe: foe.id, lg: l, cls: p.cls, t: S.t + 1, b: o.b, wb: o.wb, rds: 3, title: 0, kind: o.kind, mate: 1}); } }
  }
}
const INJ = [['une côte fêlée', 1], ['l’arcade recousue', 1], ['la main gonflée', 1], ['le nez de travers', 1], ['la main cassée', 2], ['une épaule qui grince', 2], ['le genou en vrac', 3], ['la mâchoire cassée', 3], ['les ligaments du genou', 5]];
function hurtP(p, lv) { const L = INJ.filter(i => lv >= 4 ? i[1] >= 3 : lv >= 3 ? i[1] >= 2 && i[1] <= 3 : lv >= 2 ? i[1] <= 2 : i[1] === 1), i = pick(L), m = Math.max(1, i[1] - (staffLv('kine') > 2 && i[1] > 1 ? 1 : 0)); p.off = Math.max(p.off || 0, m); p.offx = i[0]; return m; }
function selfMonth(R) {
  const p = S.f; if (!p) return; if (p.ret) return; if (p.off > 0) { p.off--; p.fat = clamp(p.fat - 26); if (!p.off) { note('Le médecin a signé : tu peux reprendre.'); p.offx = null; } } p.fat = clamp(p.fat - 15 - staffLv('kine') * 2.5); p.forme = clamp(p.forme + (50 - p.forme) * 0.3); p.hy = clamp((p.hy || 0) * 0.84); p.mood = S.happy; p.fans = S.fans; if (p.age > 33 && chance(0.12)) for (const k of ['car', 'kick']) p.st[k] = clamp(p.st[k] - 1, 10);
}
// ---------- Ta salle ----------
function gymMonth(R) {
  if (!S.gym) return; const g = S.gym, G = GYM[g.lv], tgt = G.adh * clamp(0.3 + S.hype / 160 + S.resp / 260 + (S.flags.paul ? 0.06 : 0) + S.belts.length * 0.05 + (S.links.ff ? 0.05 : 0), 0.2, 1) * CITIES[S.city].sc; g.adh = Math.max(4, Math.round(g.adh + (tgt - g.adh) * 0.2 + rnd(-2, 3) * (1 + g.lv))); g.adh = Math.min(g.adh, G.adh);
}
// ---------- Ta ligue ----------
function orgMonth(R) { const o = S.org; if (!o) return; o.pr = clamp(o.pr - (S.t - (o.last || 0) > 3 ? 1.4 : 0.25)); if (o.tv) { earn(o.tv.m, 'tv'); if (--o.tv.left <= 0) { R.news.push('Le contrat télé avec ' + o.tv.n + ' est terminé.'); o.tv = null; } } const lv = ORGL.reduce((m, x, i) => o.pr >= x.pr ? i : m, 0); if (lv > o.lv) { o.lv = lv; note(o.n + ' : ' + ORGL[lv].n.toLowerCase() + ' !'); logm(o.n + ' passe au niveau « ' + ORGL[lv].n.toLowerCase() + ' ».'); if (lv === 5) { ach('top'); } } else if (lv < o.lv && o.pr < ORGL[o.lv].pr - 6) o.lv--; }
const mkOrg = (n, c) => ({n: n || 'Coq Fighting', c: c || '#c4500a', lv: 0, pr: 3, tv: null, bel: {}, ros: [], hist: [], last: -1, since: S.t});
