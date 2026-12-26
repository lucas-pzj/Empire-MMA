'use strict';
// ===================== CŒUR : OUTILS, ÉTAT, ARGENT, SAUVEGARDES =====================
let S = null;          // la partie en cours
let SLOT = 1;          // emplacement de sauvegarde actif
let Q = [];            // file des fenêtres (événements, menus)
let NOTES = [];        // messages courts à afficher
let VIEW = 'start';    // écran affiché : start ou game

const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const chance = p => Math.random() < p;
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
const sum = (a, f) => a.reduce((s, x) => s + (f ? f(x) : x), 0);
const uid = () => Math.random().toString(36).slice(2, 9);
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])); }
function hsh(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; }
// hasard rejouable : la même graine donne toujours le même son, le même visage, la même pochette
function rng(seed) { let a = hsh(seed) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const NF0 = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 0});
const NF1 = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 1});
const NF2 = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 2});
function fmt(n) {
  n = +n || 0; const a = Math.abs(n), s = n <= -0.5 ? '−' : '';
  if (a >= 1e9) return s + NF2.format(a / 1e9) + ' Md€';
  if (a >= 1e6) return s + NF2.format(a / 1e6) + ' M€';
  return s + NF0.format(Math.round(a)) + ' €';
}
const sfmt = n => (n >= 0.5 ? '+' : '') + fmt(n);
const nb = n => NF0.format(Math.round(n || 0));
// grands nombres : 12 400, 340 k, 2,4 M
function big(n) { n = +n || 0; const a = Math.abs(n); if (a >= 1e9) return NF2.format(n / 1e9) + ' Md'; if (a >= 1e6) return NF1.format(n / 1e6) + ' M'; if (a >= 1e5) return NF0.format(n / 1e3) + ' k'; return NF0.format(Math.round(n)); }
const cap1 = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
// « de Lyon », « d’Olympe », « du Comptable », « des Zéro », « aux Zéro »
const de = s => /^Les /.test(s) ? 'des ' + s.slice(4) : /^Le /.test(s) ? 'du ' + s.slice(3) : /^[aeiouhéèêâîïôûAEIOUHÉÈÊÂÎÏÔÛ]/.test(s) ? 'd’' + s : 'de ' + s;
const aL = s => /^Les /.test(s) ? 'aux ' + s.slice(4) : /^Le /.test(s) ? 'au ' + s.slice(3) : 'à ' + s;
const aLb = s => aL(esc(s)).replace(/^(aux|au|à) (.*)$/, '$1 <b>$2</b>'), deB = s => de(esc(s)).replace(/^(des |du |de |d’)(.*)$/, '$1<b>$2</b>');
const plur = (n, a, b) => n + ' ' + (n > 1 ? b || a + 's' : a);
// accords : {il|elle} selon la personne, {il|elle|ils} pour un duo
const DUO1 = {Il: 'L’un des deux', il: 'l’un des deux', lui: 'eux', Lui: 'Eux', le: 'les', son: 'leur', sa: 'leur', ses: 'leurs', Son: 'Leur', Sa: 'Leur', Ses: 'Leurs'};
const gx = (p, s) => String(s).replace(/\{([^{}|]*)\|([^{}|]*)(?:\|([^{}|]*))?\}/g, (m, a, b, c) => p && p.duo ? (c != null ? c : DUO1[a] || a) : p && p.g === 'f' ? b : a);
const me = s => gx({g: S ? S.g : 'h'}, s);

function dateStr() { return cap1(MOIS[S.m]) + ' ' + S.y; }
function note(t) { if (t) NOTES.push(t); }
function logm(t) { S.log.unshift({d: dateStr(), t}); if (S.log.length > 140) S.log.pop(); }
function ach(k) { if (!S || S.ach[k]) return; const a = ACH.find(x => x[0] === k); if (!a) return; S.ach[k] = S.t + 1; note('Succès : ' + a[1]); logm('Succès : ' + a[1]); }
function pushModal(m) { if (m) Q.push(m); }
const stat = (k, n) => { S.stat[k] = (S.stat[k] || 0) + (n == null ? 1 : n); return S.stat[k]; };
const since = k => S.t - (S.seen[k] == null ? -99 : S.seen[k]);

// ---------- L'argent ----------
const poor = a => S.cash >= a ? false : 'Il te manque ' + fmt(a - S.cash);
function pay(a) { S.cash -= Math.round(a); }
function earn(a, k) { a = Math.round(a); S.cash += a; if (k) S.mon[k] = (S.mon[k] || 0) + a; return a; }
function spend(a, k) { a = Math.round(a); S.cash -= a; if (k) S.mon[k] = (S.mon[k] || 0) - a; return a; }

// ---------- Effets : applique et renvoie un petit résumé lisible ----------
const FXN = {hype: 'hype', resp: 'respect', happy: 'moral', stress: 'stress', health: 'santé', tchatche: 'tchatche', oeil: 'œil', coaching: 'coaching', reseau: 'réseau'}, SKP = ['tchatche', 'oeil', 'coaching', 'reseau'];
// plus une jauge est haute, plus elle est dure à monter ; un stress déjà bas ne descend plus beaucoup
const softG = (k, b, v) => k === 'hype' && v > 0 ? v * Math.max(0.22, 1 - b / 125) : (k === 'happy' || k === 'resp') && v > 0 ? v * Math.max(0.16, 1 - Math.max(0, b - 38) / 72) : k === 'stress' && v < 0 ? v * clamp(b / 52, 0.3, 1) : v;
function fx(o) {
  const c = []; if (!o) return '';
  if (o.cash) { S.cash += Math.round(o.cash); S.mon.div = (S.mon.div || 0) + Math.round(o.cash); c.push(sfmt(o.cash)); }
  for (const k in FXN) if (o[k]) {
    const T = SKP.includes(k) ? S.sk : S, b = T[k]; T[k] = clamp(T[k] + softG(k, b, o[k])); const d = Math.round(T[k] - b);
    if (d) c.push(FXN[k] + ' ' + (d > 0 ? '+' : '−') + Math.abs(d));
  }
  if (o.louche) { const b = S.louche; S.louche = clamp(S.louche + o.louche * (o.louche > 0 ? 1 - staffLv('jur') * 0.07 : 1)); const d = Math.round(S.louche - b); if (d) c.push('soupçons ' + (d > 0 ? '+' : '−') + Math.abs(d)); }
  if (o.fans) { const d = fansUp(o.fans); if (Math.abs(d) >= 1) c.push((d > 0 ? '+' : '−') + big(Math.abs(d)) + ' abonnés'); }
  return c.length ? ' (' + c.map(x => x.replace(/ /g, '\u00a0')).join(', ') + ')' : '';
}
// tes abonnés à toi : au début ça double vite, ensuite ça se mérite
function fansUp(n) { const b = S.fans; S.fans = Math.round(clamp(S.fans + (n > 0 ? n * clamp(1 - Math.log10(Math.max(100, S.fans)) / 8.2, 0.12, 1) : n), 20, 6e7)); if (S.f) S.f.fans = S.fans; if (S.fans >= 1e5) ach('k100'); if (S.fans >= 1e6) ach('m1'); return S.fans - b; }
const ok = (t, o) => me(t) + fx(o);
const chipT = x => String(x || '').replace(/^\s*\(|\)\s*$/g, '').replace(/\)\s*\(/g, ' · ');
// ce qui arrive à quelqu'un, et ce qu'il en retient
function touch(p, o, mem, v) {
  if (!p) return ''; const c = [];
  for (const k of ['rel', 'mood', 'fat', 'ego', 'hy', 'forme']) if (o && o[k]) { let d = o[k]; if (p.self && k === 'rel') continue; if (p.self && k === 'mood') { const b = S.happy; S.happy = clamp(S.happy + d * 0.6); const r = Math.round(S.happy - b); if (r) c.push('moral ' + (r > 0 ? '+' : '−') + Math.abs(r)); continue; } if (k === 'rel' && d < 0 && p.tr === 'jaloux') d *= 1.4; const b = p[k] || 0; p[k] = clamp(b + d); const r = Math.round(p[k] - b); if (r && k !== 'ego') c.push({rel: 'lien', mood: 'humeur', fat: 'fatigue', hy: 'buzz', forme: 'forme'}[k] + ' ' + (r > 0 ? '+' : '−') + Math.abs(r)); }
  if (o && o.fans) { const f = Math.round(o.fans); if (p.self) { const d = fansUp(f); c.push((d >= 0 ? '+' : '−') + big(Math.abs(d)) + ' abonnés'); } else { p.fans = clamp(p.fans + f, 20, 6e7); c.push((f > 0 ? '+' : '−') + big(Math.abs(f)) + ' abonnés'); } }
  if (mem && !p.self) recall(p, mem, v || 0);
  return c.length ? ' (' + (p.self ? 'Toi' : esc(nm(p)).replace(/ /g, '\u00a0')) + ' : ' + c.map(x => x.replace(/ /g, '\u00a0')).join(', ') + ')' : '';
}
// un souvenir qui revient ne s'empile pas : il se rafraîchit, un peu plus fort
function recall(p, x, v) { if (!p.mem) p.mem = []; if (p.tr === 'jaloux' && v < 0) v *= 1.4; const o = p.mem.findIndex(m => m.x === x); if (o >= 0) { const m = p.mem.splice(o, 1)[0]; m.v = Math.round(clamp(m.v * Math.max(0.25, 1 - (S.t - m.t) / 40) * 0.6 + v, -45, 45)); m.t = S.t; m.n = (m.n || 1) + 1; p.mem.unshift(m); return; } p.mem.unshift({t: S.t, x, v: Math.round(v)}); if (p.mem.length > 9) { let i = p.mem.length - 1, w = i; for (; i > 0; i--) if (Math.abs(p.mem[i].v) < Math.abs(p.mem[w].v)) w = i; p.mem.splice(w, 1); } }
const memSum = p => sum(p.mem || [], m => m.v * Math.max(0.25, 1 - (S.t - m.t) / 40));

// ---------- Nouvelle partie ----------
function baseState(o) {
  S = {v: VERSION, gid: Math.random().toString(36).slice(2, 10) + Date.now().toString(36), name: o.name || 'Lucas', sur: o.sur || 'Royer', g: o.g || 'h', look: o.look || 0, start: o.start, job: o.start, vault: {}, city: o.city || 'romans',
    y: START_YEAR, m: 0, t: 0, age: 20, cash: 400, debt: null, fans: 140, hype: 3, resp: 10, happy: 64, stress: 16, health: 88, louche: 0,
    sk: {tchatche: 18, oeil: 18, coaching: 14, reseau: 8}, wk: 4, used: {}, f: null, crew: [], pros: [], out: [], wld: {}, foes: {}, off: [], sched: [], gala: null, org: null, gym: null, gymN: o.gym || 'La Poissonnerie', home: 'club',
    riv: {}, bos: {}, staff: {}, spons: [], links: {}, deal: {}, sms: [], feed: [], log: [], ach: {}, flags: {}, seen: {}, stat: {}, mon: {}, last: null, hist: {cash: [], fans: []}, goal: {}, news: null, nem: null, plot: null, belts: [], lost: [],
    fam: {mum: {rel: 70, alive: 1}, bro: {n: '', g: 'h', age: 15, rel: 62, path: 0}}, love: null, kids: [], house: 0, car: 0, over: false, savedAt: 0, tab: 'home'};
  for (const k of RGK) S.riv[k] = {rel: 46, pow: RG[k].pow, beef: 0}; for (const k of LK) S.bos[k] = 50; S.fam.bro.g = chance(0.6) ? 'h' : 'f'; S.fam.bro.n = pick(S.fam.bro.g === 'h' ? NAT.fr.h : NAT.fr.m); return S;
}
// les potes d'entraînement du club de Josy
function clubMates(n) { const L = shuf(STK.filter(k => STARS[k].lvl === 0)).slice(0, 2); for (const k of L) { S.flags['s_' + k] = 1; S.crew.push(crewize(mkStar(k), {mate: 1, rel: ri(44, 60)})); } while (S.crew.length < n) { const p = mkFighter({q: ri(28, 40), age: ri(19, 27), nat: 'fr'}); p.pot = ri(58, 84); S.crew.push(crewize(p, {mate: 1, rel: ri(42, 58)})); } }
function newGame(o) {
  baseState(o); const c = CITIES[S.city].n;
  if (o.start === 'f') { S.age = 20; S.cash = 380; S.f = mkSelf(o); clubMates(4); logm('Un sac de sport, un protège-dents trop grand, et une adresse : La Poissonnerie, ' + aV(S.city) + '.'); }
  else if (o.start === 'o') { S.age = 27; S.cash = 4200; S.sk.tchatche = 38; S.sk.reseau = 24; S.home = 'gymnase'; S.org = mkOrg(o.org || 'Coq Fighting'); orgFix(S.org, S); clubMates(2); logm('Quatre-vingts chaises pliantes, une cage louée, un micro qui siffle. ' + S.org.n + ' est né ' + aV(S.city) + '.'); }
  else if (o.start === 'g') { S.age = 34; S.cash = 2200; S.sk.coaching = 42; S.sk.oeil = 34; S.resp = 18; S.gym = {lv: 0, adh: 12, since: 0}; salFix(S.gym); clubMates(2); S.crew.forEach(p => { p.mate = 0; p.con = {pct: 15, n: 8, left: 8, t0: 0}; }); S.pros = [mkProspect({lvl: 0}), mkProspect({lvl: 0})]; logm('Josy t’a donné les clés, la balance à thon et un conseil : « Baisse jamais le chauffage. Y en a pas. »'); }
  else { S.age = 24; S.cash = 1300; S.sk.tchatche = 46; S.sk.reseau = 20; S.home = 'kebab'; const p = mkFriend(); S.crew.push(p); p.con = {pct: 20, n: 99, left: 99, t0: 0}; S.flags.pote = p.id; agFix(S); S.wk = BAT(); logm('Tu connais ' + nm(p) + ' depuis la maternelle. ' + gx(p, '{Il|Elle}') + ' a les mains, toi t’as la tchatche.'); }
  for (const p of S.crew) lkOf(p); if (S.f) S.f.fans = S.fans; offersMonth(true); S.news = {d: dateStr(), t: pick(NEWS0)}; S.hist.cash.push(Math.round(S.cash)); S.hist.fans.push(S.fans); firstSms(); feedStart(); return S;
}

// ---------- Compatibilité des sauvegardes ----------
function ensure(o) {
  if (!o || typeof o !== 'object' || !o.name || !Array.isArray(o.crew) || !o.fam || !o.wld) return null;
  const d = {sk: {tchatche: 18, oeil: 18, coaching: 14, reseau: 8}, staff: {}, links: {}, deal: {}, riv: {}, bos: {}, foes: {}, wld: {}, goal: {}, sms: [], feed: [], log: [], ach: {}, flags: {}, seen: {}, stat: {}, mon: {}, used: {}, hist: {cash: [], fans: []}, pros: [], out: [], off: [], sched: [], belts: [], lost: [], spons: [], kids: []};
  for (const k in d) { if (o[k] == null) o[k] = d[k]; else if (typeof d[k] === 'object' && !Array.isArray(d[k])) o[k] = Object.assign({}, d[k], o[k]); }
  for (const k of RGK) if (!o.riv[k]) o.riv[k] = {rel: 46, pow: RG[k].pow, beef: 0}; for (const k of LK) if (o.bos[k] == null) o.bos[k] = 50; if (o.wk == null) o.wk = 4; if (o.louche == null) o.louche = 0; if (!o.gid) o.gid = 'p' + hsh(o.name + o.sur + o.start);
  splitOld(o.f); const sv = S; S = o; try { jobFix(o); } finally { S = sv; } for (const p of o.crew) splitOld(p); o.off = o.off.filter(q => offOk(q, q.p === 'moi' ? o.f : o.crew.find(p => p.id === q.p))); return o;
}

// ---------- Sauvegardes (navigateur + compte) ----------
const SKEY = n => 'empire-mma-slot-' + n, SLOTKEY = 'empire-mma-slot';
// En ligne : une copie par emplacement, jamais écrite tant qu'on n'a pas réussi à lire ce qui s'y trouve déjà.
const CLOUD = {db: null, id: null, state: 'off', timer: null, tslot: 0, saves: {}, ok: {}, busy: {}, next: {}, last: {}, wiped: {}, s0: 0};
try { SLOT = Math.min(NSLOT, Math.max(1, +localStorage.getItem(SLOTKEY) || 1)); } catch (e) {}
function summary(o) {
  if (!o) return null; const q = o.f, t = q ? (o.start === 'f' || !(o.gym || o.org) ? 'Combattant' + (o.g === 'f' ? 'e' : '') + ', ' + (q.w || 0) + '-' + (q.l || 0) : '') : '';
  return {name: o.name + ' ' + o.sur, who: o.name + ' ' + o.sur, age: o.age, date: cap1(MOIS[o.m]) + ' ' + o.y, cash: o.cash, st: t || (o.org ? o.org.n : o.gym ? o.gymN : 'Manager') + ' · ' + o.crew.length + ' dans la bande', savedAt: o.savedAt || 0, over: !!o.over};
}
function localRead(n) { try { const t = localStorage.getItem(SKEY(n)); return t ? ensure(JSON.parse(t)) : null; } catch (e) { return null; } }
function readSlot(n) { const a = localRead(n), b = CLOUD.saves[n] || null; if (a && b) return (b.savedAt || 0) > (a.savedAt || 0) ? b : a; return a || b; }
let SAVKO = 0;   // sauvegardes refusées d'affilée : on prévient, puis on le redit de temps en temps
function save() {
  if (!S) return; S.savedAt = Date.now(); const json = JSON.stringify(S);
  try { localStorage.setItem(SKEY(SLOT), json); localStorage.setItem(SLOTKEY, String(SLOT)); SAVKO = 0; } catch (e) { if (!CLOUD.ok[SLOT] && SAVKO++ % 8 === 0) toast('Mémoire du navigateur pleine ou bloquée : va dans « Moi » et copie un code de sauvegarde'); }
  CLOUD.saves[SLOT] = null;
  if (CLOUD.ok[SLOT]) { CLOUD.wiped[SLOT] = null; clearTimeout(CLOUD.timer); const slot = CLOUD.tslot = SLOT; CLOUD.timer = setTimeout(() => { CLOUD.tslot = 0; cloudWrite(slot, json); }, 1200); }
}
const cdoc = n => CLOUD.db.doc('data/users/' + CLOUD.id + '/slot' + n);
const cdel = n => { CLOUD.last[n] = null; try { cdoc(n).delete().catch(() => {}); } catch (e) {} };
// une seule écriture à la fois par emplacement ; la dernière version demandée passe ensuite
function cloudWrite(n, json, again) {
  if (!CLOUD.db || !CLOUD.ok[n] || CLOUD.last[n] === json) return;
  if (CLOUD.busy[n]) { CLOUD.next[n] = json; return; }
  CLOUD.busy[n] = 1;
  pack(json).then(b => cdoc(n).set(b)).then(() => { CLOUD.last[n] = json; CLOUD.state = 'on'; }, e => {
    CLOUD.state = 'err'; if (!again && !CLOUD.next[n] && !(e && /invalid|quota/.test(e.code))) setTimeout(() => { if (!CLOUD.busy[n] && !CLOUD.next[n] && !CLOUD.wiped[n]) cloudWrite(n, json, 1); }, 2500 + Math.random() * 2500);
  }).then(() => { CLOUD.busy[n] = 0; const x = CLOUD.next[n]; CLOUD.next[n] = null; if (x === 'DEL') cdel(n); else if (x) cloudWrite(n, x); });
}
function wipeSlot(n) {
  const o = readSlot(n); try { localStorage.removeItem(SKEY(n)); } catch (e) {}
  CLOUD.saves[n] = null; CLOUD.next[n] = null; if (o) CLOUD.wiped[n] = o.gid; if (CLOUD.tslot === n) clearTimeout(CLOUD.timer);
  if (CLOUD.ok[n]) { if (CLOUD.busy[n]) CLOUD.next[n] = 'DEL'; else cdel(n); }
}
// compressé quand le navigateur sait faire : une longue partie prend trois fois moins de place
async function pack(json) {
  const t = Date.now(); if (typeof CompressionStream === 'undefined' || typeof DecompressionStream === 'undefined') return {json, t};
  try {
    const b = new Uint8Array(await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let x = '';
    for (let i = 0; i < b.length; i += 8192) x += String.fromCharCode.apply(null, b.subarray(i, i + 8192));
    return {z: btoa(x), t};
  } catch (e) { return {json, t}; }
}
async function unpack(d) {
  if (d.json) return ensure(JSON.parse(d.json));
  const x = atob(d.z), b = new Uint8Array(x.length); for (let i = 0; i < x.length; i++) b[i] = x.charCodeAt(i);
  return ensure(JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text()));
}
const enc64 = o => btoa(unescape(encodeURIComponent(JSON.stringify(o))));
function dec64(c) { try { return JSON.parse(decodeURIComponent(escape(atob(String(c).replace(/\s+/g, ''))))); } catch (e) { return null; } }
const exportCode = () => enc64(S), importCode = c => ensure(dec64(c));
