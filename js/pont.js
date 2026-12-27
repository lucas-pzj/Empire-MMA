'use strict';
// ===================== LE PONT : quand ce jeu tourne dans « Empire », la grande partie =====================
// Une seule vie pour les huit jeux : la caisse, l'âge, la santé, le moral, le stress et la date viennent d'Empire.
// Ce fichier est le même dans les huit jeux, et ne fait rien quand on joue au jeu seul.
const PONT = (function () {
  const X = window.MEGA, ME = window.FAM8_K; if (!X) return null;
  const H = FAM8._H, AV = ME === 'noc' ? 'endWeek' : 'nextMonth', q = () => ME === 'ban' ? queue : Q, clp = (v, a, b) => Math.max(a, Math.min(b, v)), OLD = ['ban', 'ff', 'cla'].includes(ME);
  let IN = 0; const val = (f, d) => { try { const v = f(); return v == null || v !== v ? d : v; } catch (e) { return d; } }, strip = s => String(s || '').replace(/<[^>]+>/g, '');
  const gmOff = () => { if (ME === 'ban') return; try { if (GM && GM.stop) GM.stop(); } catch (e) {} try { GM = null; } catch (e) {} const g = document.getElementById('game'); if (g) { g.hidden = true; } document.body.classList.remove('lock'); };
  // une seule tête, la même dans les huit mondes
  if (OLD && X.tete) { const f0 = window.face, f1 = window.faceMe, T = (z, o) => X.tete().replace(/<svg[^>]*?viewBox/, `<svg class="face" width="${z}" height="${z}" style="border-radius:28%" aria-hidden="true" viewBox`); if (f0) window.face = function (p, z, o) { return p && S && p.n === S.name + ' ' + S.sur && p.age === S.age && ME !== 'ban' ? T(z || 46) : f0.apply(this, arguments); }; if (f1) window.faceMe = z => T(z || 52); }
  // la trésorerie propre à la boîte, à part de ta poche
  const tres = () => val(() => ME === 'ban' ? (S.bank ? S.bank.cash * S.bank.own : 0) : ME === 'ff' ? (S.co ? S.co.cash : 0) : ME === 'cla' ? S.sale + S.off : 0, 0);
  const depot = a => { a = Math.round(a); if (!a) return; if (ME === 'ban' && S.bank) S.bank.cash += a; else if (ME === 'ff' && S.co) S.co.cash += a; else if (ME === 'cla') S.sale = Math.max(0, S.sale + a); else S.cash += a; };
  const couple = n => { if (ME === 'ban') S.partner = n ? {n, mega: 1, rel: 72, looks: 60, sex: 'F'} : {n: '…', mega: 1, rel: 72, looks: 60, sex: 'F'}; else if (ME === 'ff' || ME === 'cla') { S.partner = n ? 'mega' : 'seul'; S.married = false; } };
  function set(h) {
    if (!S) return; for (const k of ['cash', 'health', 'happy', 'stress', 'age']) if (h[k] != null) S[k] = h[k]; if (h.fans != null && typeof S.fans === 'number') S.fans = Math.max(S.fans, Math.round(h.fans)); S.name = h.name; if (ME === 'ban') { if (S.family) S.family.sur = h.sur; S.pregnant = false; } else S.sur = h.sur;
    couple(h.love); if (S.fam && S.fam.bro && h.bro) { Object.assign(S.fam.bro, {n: h.bro.n, g: h.bro.g, age: h.bro.age}); S.fam.bro.rel = clp(h.bro.rel, 0, 100); S.fam.mum.rel = clp(h.mum, 0, 100); } if (ME === 'cla' && S.mum) S.mum.rel = clp(h.mum, 0, 100); if (typeof S.house === 'number') S.house = Math.min(3, h.home || 0);
    if (h.nb > 1 && typeof S.wk === 'number' && h.neuf) S.wk = Math.max(1, S.wk - Math.min(2, h.nb - 1)); if (S.over && !h.mort) S.over = false;
  }
  // la valeur de la boîte seule : ta maison compte dans ta vie, pas ici
  const nw = () => { const h = S.house, n = typeof h === 'number'; if (n) S.house = 0; const v = val(() => H.nw(), S.cash) - S.cash; if (n) S.house = h; return Math.round(v); };
  const get = () => ({cash: S.cash, health: S.health, happy: S.happy, stress: S.stress, fans: typeof S.fans === 'number' ? S.fans : null, bro: S.fam && S.fam.bro ? S.fam.bro.rel : null, mum: S.fam && S.fam.mum ? S.fam.mum.rel : ME === 'cla' && S.mum ? S.mum.rel : null, own: val(() => H.own(), false) ? 1 : 0, org: String(val(() => H.org(), '') || '').slice(0, 28), st: strip(val(() => H.st(), '')).slice(0, 70), worth: nw(), jail: val(() => H.jail(), 0), heat: Math.round(val(() => H.heat(), 0)), over: S.over ? 1 : 0, pend: q().length, q: q().slice(0, 4).map(m => strip(m.title || 'À voir')), tres: Math.round(tres()), gm: val(() => typeof GM !== 'undefined' && !!GM, false) ? 1 : 0});
  // personne n'est là pour décider : les équipes choisissent, plutôt prudemment
  function auto(all) {
    let n = 0; const RIS = /risqu|illégal|blanch|refus|braqu|menac|truqu|doper|corrom|enveloppe|vendre la|tout vendre|quitter|démission|retraite|arrêter tout|divorc/i;
    while (q().length && n++ < 60) {
      const m = q()[0]; if (m.full || !m.choices || !m.choices.length) { q().shift(); continue; } const C = m.choices.map((c, i) => [c, i]).filter(([c]) => !(typeof c.dis === 'function' ? val(() => c.dis(), true) : c.dis) && !c.live && !c.hot || m.choices.length === 1); let P = C.filter(([c]) => !RIS.test(strip(c.l) + ' ' + strip(typeof c.s === 'string' ? c.s : c.sub || ''))); if (!P.length) P = C;
      if (!P.length) { q().shift(); continue; } const i = P[Math.floor(Math.random() * Math.min(2, P.length))][1]; try { choose(i); } catch (e) { q().shift(); } if (ME !== 'ban' && typeof GM !== 'undefined' && GM) gmOff(); if (q()[0] === m && n > 40) q().shift();
    } gmOff(); return n;
  }
  const ym = () => ME === 'ban' ? curDate().getUTCFullYear() * 12 + curDate().getUTCMonth() : S.y * 12 + S.m;
  // un mois passe, décidé par Empire
  function month(h, cible) {
    if (!S) return null; if (q().length) auto(); set(h); const c0 = S.cash, t0 = tres(); IN = 1; try {
      if (ME === 'noc') { let n = 0; while (ym() < cible && n++ < 6) { auto(); if (typeof NT !== 'undefined') NT = null; const w0 = S.t; try { goNight(1); } catch (e) { console.error('pont', e); } if (S.t === w0) endWeek(null); if (ym() < cible) auto(); Q = Q.filter(m => !m.full); } }
      else { window[AV](); if (ym() < cible - 1 || ym() > cible + 1) date(cible); }
    } catch (e) { console.error('pont ' + ME, e); } IN = 0; if (ME === 'ban' && queue.length) queue = queue.filter(m => !/^(📅|🗓️)/.test(m.title || '')); if (typeof S.wk === 'number' && h.nb > 1) S.wk = Math.max(1, S.wk - Math.min(2, h.nb - 1)); const r = get(); r.dc = Math.round(S.cash - c0); r.dt = Math.round(tres() - t0); s0(); return r;
  }
  function date(v) { if (ME === 'ban') { while (ym() < v) S.week++; } else if (ME === 'noc') { let n = 0; while (ym() < v && n++ < 900) { S.t++; setDate(); } } else { const d = v - ym(); S.t += Math.max(0, d); S.y = Math.floor(v / 12); S.m = v % 12; } }
  // les mois tenus par un gérant : on rattrape la date d'un coup
  function jump(v, a) { if (!S) return; date(v); if (a) depot(a); S.used = ME === 'ban' ? S.used : {}; s0(); }
  const LK = {h: [1, 1, 0, 0, 4, 3], f: [9, 7, 6, 6, 10, 8]};   // les jeux dessinés à l'ancienne ont leurs propres têtes
  function start(sp, h) {
    const o = Object.assign({name: h.name, sur: h.sur, g: h.g, look: h.look, diff: h.diff, city: 'lyon'}, sp.o || {}), old = LK[h.g][h.sk] || 0, nm = sp.nm || ''; IN = 1;
    try {
      if (ME === 'ban') { startSex = h.g === 'f' ? 'F' : 'M'; startLook = old; startSur = h.sur; startDiff = ['facile', 'normal', 'difficile'][h.diff]; startStudy = false; startMode = 'libre'; startScen = null; newGame(h.name, o.origin || 'debrouillard'); queue = []; S.y0 = X.y0; S.story = null; showTop(); const sibs = S.family.sibs; if (sibs) S.family.sibs = []; if (sp.bank) { S.cash = 1e6; startBank(1e6, 1, 'detail'); S.bank.name = nm || 'Banque ' + h.sur; if (sp.lv) { S.bank.lines[0].units = 5; S.bank.lines[0].clients *= 6; S.bank.cash = 3.5e6; if (S.bank.brand) S.bank.brand.notor = 40; } } if (typeof ensureStory === 'function') ensureStory(S); }
      else { if (OLD) o.look = old; if (nm) Object.assign(o, {nm, label: nm, org: nm, gym: nm, brandName: nm, netName: nm}); newGame(o); S.look = OLD ? old : h.look; if (S.diff !== undefined || ME === 'pla') S.diff = h.diff; if (ME !== 'noc') { S.y = X.y0; S.m = X.m0; } VIEW = 'game'; Q = []; if (sp.lv) boost(sp.lv); S.tab = 'home'; }
      if (S.flags) for (const k of ['maj1', 'maj2', 'nv2']) S.flags[k] = 1;
    } catch (e) { console.error('départ ' + ME, e); IN = 0; throw e; }
    IN = 0; const r = get(); r.age = S.age; s0(); if (sp.garde) return r; set(h); s0(); render(); return get();
  }
  // une boîte rachetée arrive avec des murs, des gens et des clients
  function boost(lv) {
    if (ME === 'sap') { S.shops[0].k = Math.min(3, 1 + lv); S.shops[0].prop = 78; S.shops[0].vit = 60; S.shops[0].r = Math.round(SH[S.shops[0].k].r * CITIES[S.shops[0].c].r); S.shops[0].emp = SH[S.shops[0].k].cap; for (const l of S.lots) l.n = Math.round((l.n || 10) * (1 + lv * 1.5)); S.debt = null; S.indep = 1; }
    else if (ME === 'mec') { if (!S.shops.length) { S.met = null; S.col = null; S.gk = 'big'; S.goal = {i: 0}; S.shops.push(mkShop(1, S.city, {vit: 48, eq: ['pneu'], t0: S.t})); if (!S.crew.length) S.crew.push(crewize(mkStar('gege'), {rel: 60, role: 'meca', at: S.shops[0].id, pay: 1650})); S.flags.s_gege = 1; } const s = S.shops[0]; s.k = Math.min(3, 1 + lv); s.prop = 78; s.r = Math.round(SH[s.k].r * CITIES[s.c].r); s.emp = SH[s.k].cap; S.debt = null; }
    else if (ME === 'noc') { const c = S.clubs[0]; if (c) { c.prop = 82; c.snd = Math.max(c.snd || 0, 1 + lv); c.lgt = Math.max(c.lgt || 0, 1 + lv); if (lv > 1) c.k = 2; } S.debt = null; }
    else if (ME === 'mma') { if (S.gym) { S.gym.lv = Math.min(3, lv); S.gym.adh = Math.round(GYM[S.gym.lv].adh * 0.6); } S.resp = clp(S.resp + 14, 0, 100); }
    else if (ME === 'pla') { S.hq = Math.min(HQ.length - 1, lv); S.cred = clp(S.cred + 18, 0, 100); S.fame = clp(S.fame + 12, 0, 100); for (let i = 0; i < 2 + lv; i++) { const p = mkArtist({lvl: Math.min(2, lv)}); if (i < 2) signArtist(p, {pct: 30, adv: 0, n: 24}, 1); else S.pros.unshift(p); } }
    else if (ME === 'cla') { S.sale = Math.round(9000 * lv); S.debt = null; if (S.flags) S.flags.pere = 0; for (const k of GKEYS) S.gangs[k].war = false; S.heat = 16; S.dos = 6; S.mum.know = 30; }
    else if (ME === 'ff' && S.co) S.co.cash += 26000 * lv;
  }
  // ---------- Branchement ----------
  const s0 = window.save, n0 = window[AV];
  window.save = function () { const r = s0.apply(this, arguments); if (!IN && S) try { X.sync(ME, get()); } catch (e) {} return r; };
  window[AV] = ME === 'noc' ? function () { const a = S ? S.m : 0, r = n0.apply(this, arguments); if (!IN && S && S.m !== a) setTimeout(() => X.next(ME, 1), 60); return r; } : function () { if (IN) return n0.apply(this, arguments); if (S && !q().length) setTimeout(() => X.next(ME), 0); return null; };
  // ce qui se passe dans la grande partie disparaît d'ici : amour, logement, sauvegardes, difficulté
  const HID = /^\W*(sauvegardes?|difficulté|l’univers partagé|l’amour|chez vous|le couple|amour et famille|la vie en vrai|ta vie en vrai|pays|tes parties|nouvelle partie|amour|emplacements|récupérer une partie|les parties|mode histoire|défis?( entre potes)?)\b/i, st = document.createElement('style');
  st.textContent = '[data-id="logement"],[data-id="voiture"],[data-id="draguer"],[data-id="restoamour"],[data-id="mariage"],[data-id="famille"],[data-id="sortir"],[data-id="diner"],[data-id="foyer"],[data-id="bebe"],[data-id="retraite"],[data-a="house"],[data-a="car"],[data-a="link"],[data-a="newgame"],[data-a="import"],[data-a="export"],claude-share,.cache8{display:none!important}'; document.head.appendChild(st);
  const trie = () => { for (const c of document.querySelectorAll('#app section.card,#app details.sec')) { const t = c.querySelector('h3,summary'); if (t && HID.test(t.textContent.trim()) || c.querySelector('.fam8x')) c.classList.add('cache8'); } }; new MutationObserver(trie).observe(document.getElementById('app'), {childList: true, subtree: true});
  return window.PONT8 = {start, month, jump, auto, get, set, depot, tres, vis: b => { if (b) { render(); trie(); if (ME === 'ban') showTop(); else showModal(); } else { try { if (typeof mxStop === 'function') mxStop(); } catch (e) {} try { if (typeof jukeStop === 'function') jukeStop(); } catch (e) {} } }, bruit: m => { try { toast(m); } catch (e) {} }, pret: () => !!S, save: () => s0(), _S: () => S};
})();
