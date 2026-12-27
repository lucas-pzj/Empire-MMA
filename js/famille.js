'use strict';
// ===================== LA FAMILLE : ce qui relie les douze Empire entre eux =====================
// Le même fichier dans les douze jeux. Chaque jeu laisse une « carte » de sa partie en cours dans la mémoire du navigateur ;
// les onze autres la lisent. Rien d'autre ne circule : ni argent, ni sauvegarde.
const FAM8 = (function () {
  const KS = ['ban', 'ff', 'cla', 'pla', 'mma', 'sap', 'mec', 'noc', 'agr', 'piz', 'imm', 'mil'], ME = window.FAM8_K, CK = k => 'empire-fam-' + k, IK = k => 'empire-fam-recu-' + k;
  const G1 = ['ban', 'ff', 'cla', 'mma'];   // frères et sœurs entre eux ; les huit autres aussi ; entre les deux : cousins
  const jget = q => { try { return JSON.parse(localStorage.getItem(q) || 'null'); } catch (e) { return null; } }, jset = (q, v) => { try { localStorage.setItem(q, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = a => a[Math.floor(Math.random() * a.length)], ch = p => Math.random() < p, es = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const txt = (s, n) => String(s == null ? '' : s).replace(/[<>"`]/g, '').replace(/\s+/g, ' ').trim().slice(0, n || 40), num = v => isFinite(+v) ? +v : 0;
  const has = f => { try { return !!f(); } catch (e) { return false; } }, val = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const FE = /(a|e|ée|ie|ine|elle|ette|ah|ès|anon|arah)$/i, HE = /^(pierre|antoine|baptiste|maxime|philippe|alexandre|guillaume|christophe|jules|luca|sacha|moussa|théo|hugo|raphaël|mathis|gustave|maurice|serge|claude|patrice|fabrice)$/i;
  const gOf = n => { const f = String(n || '').trim().split(/[\s-]/)[0]; return HE.test(f) ? 'h' : FE.test(f) ? 'f' : 'h'; };
  let dev = null; try { dev = localStorage.getItem('empire-appareil'); if (!dev) { dev = Math.random().toString(36).slice(2, 10); localStorage.setItem('empire-appareil', dev); } } catch (e) {}

  // ---------- Lire une sauvegarde sans carte (parties d'avant la mise à jour) ----------
  const SLOTS = {ban: ['empire-bancaire-v1', 'empire-bancaire-v1-s2', 'empire-bancaire-v1-s3', 'empire-bancaire-v1-s4', 'empire-bancaire-v1-s5']};
  for (const [k, n] of [['ff', 'fastfood'], ['cla', 'bitume'], ['pla', 'platine'], ['mma', 'mma'], ['sap', 'sape'], ['mec', 'mecanique'], ['noc', 'nocturne'], ['imm', 'immo'], ['agr', 'agricole'], ['piz', 'pizza'], ['mil', 'militaire']]) SLOTS[k] = [1, 2, 3].map(i => 'empire-' + n + '-slot-' + i);
  function readSave(k, o) {
    if (!o || typeof o !== 'object' || !o.name || o.over || (k !== 'ban' && o.story) || o.defi) return null;
    const nm = txt(o.name + ' ' + (k === 'ban' ? (o.family && o.family.sur) || '' : o.sur || ''), 34), b = {k, nm, g: o.g || (o.sex ? o.sex === 'F' ? 'f' : 'h' : gOf(o.name)), age: num(o.age) || 26, at: num(o.savedAt), gid: txt(o.gid || nm, 40), st: '', star: [], news: [], svg: '', own: 0, w: num(o.cash), org: ''};
    const S = (own, org, w) => { b.own = own ? 1 : 0; b.org = txt(org, 30); b.w += w || 0; };
    try {
      if (k === 'ban') S(o.bank, o.bank && o.bank.name, o.bank ? Math.max(0, num(o.bank.cash)) : 0);
      else if (k === 'ff') { const c = o.co, u = c && c.units && c.units.length; S(u, c && c.brand && c.brand.name, u ? num(c.cash) + u * 2e5 : 0); }
      else if (k === 'cla') S(o.net, o.net && o.net.name, num(o.sale) + num(o.off));
      else if (k === 'pla') S(!o.job, o.label);
      else if (k === 'mma') S(o.org || o.gym || o.ag, (o.org && o.org.n) || (o.gym && o.gymN) || (o.ag && o.ag.n));
      else if (k === 'mil') S(0, '', 0); else if (k === 'imm') S(o.biens && o.biens.length, o.ag && o.ag.nm); else if (k === 'noc') S(o.clubs && o.clubs.length, o.nm); else if (k === 'agr') S(o.par && o.par.length, o.nm); else S(o.shops && o.shops.length, o.nm);
    } catch (e) {}
    return b;
  }
  const szOf = v => cl(Math.floor(Math.log10(Math.max(1e4, num(v))) - 3), 1, 5);
  // une carte peut venir d'un code collé : on ne garde que ce qu'on attend
  function cleanCard(c, k) {
    if (!c || c.k !== k || !c.nm) return null; const o = {k, nm: txt(c.nm, 34), g: c.g === 'f' ? 'f' : 'h', age: cl(Math.round(num(c.age)) || 26, 12, 120), org: txt(c.org, 30), own: c.own ? 1 : 0, w: num(c.w), st: txt(c.st, 70), at: num(c.at), gid: txt(c.gid, 60), dev: txt(c.dev, 12), sk: txt(c.sk, 40), sc: num(c.sc), sn: num(c.sn), svg: typeof c.svg === 'string' && /^<svg/.test(c.svg) && c.svg.length < 40000 ? c.svg : ''};
    o.star = (Array.isArray(c.star) ? c.star : []).slice(0, 3).map(s => ({n: txt(s && s.n, 24), g: s && s.g === 'f' ? 'f' : 'h', age: cl(num(s && s.age) || 24, 18, 80), svg: s && typeof s.svg === 'string' && /^<svg/.test(s.svg) ? s.svg : ''})).filter(s => s.n);
    o.news = (Array.isArray(c.news) ? c.news : []).slice(0, 4).map(n => ({id: txt(n && n.id, 40), q: txt(n && n.q, 10), at: num(n && n.at)})).filter(n => FTX8.news[n.q]); o.sz = szOf(o.w); return o;
  }
  function card(k) {
    let c = cleanCard(jget(CK(k)), k); if (c && c.dev === dev && c.sk) { let t = null; try { t = localStorage.getItem(c.sk); } catch (e) {} if (!t) c = null; }
    if (c) return c; let b = null; for (const q of SLOTS[k]) { const r = readSave(k, jget(q)); if (r && (!b || r.at > b.at)) { b = r; b.sk = q; } } if (b) { b.dev = dev; b.sz = szOf(b.w); } return b;
  }
  const rel = k => { const c = typeof k === 'string' ? card(k) : k; return c ? c : null; };
  const sib = (a, b) => G1.includes(a) === G1.includes(b), lien = (c, my) => sib(c.k, my || ME) ? c.g === 'f' ? 'ta sœur' : 'ton frère' : c.g === 'f' ? 'ta cousine' : 'ton cousin';
  const C1 = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '', fir = n => String(n).split(' ')[0], orgOf = c => c.org || FTX8.jeux[c.k].m;
  const img = (svg, z, c, nm) => svg ? `<img class="famim" width="${z}" height="${z}" alt="" src="data:image/svg+xml,${encodeURIComponent(/xmlns=/.test(svg) ? svg : svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')).replace(/'/g, '%27')}">` : `<span class="famim fami" style="width:${z}px;height:${z}px;--c:${c};font-size:${Math.round(z * 0.46)}px">${es(fir(nm || '?').charAt(0).toUpperCase())}</span>`;
  const pic = (c, z) => img(c.svg, z, FTX8.jeux[c.k].c, c.nm);

  // ---------- Textes ----------
  function T(s, a, b, x) {
    const g = (c, t) => t.replace(/\[([^\[\]\/]*)\/([^\[\]]*)\]/g, (_, p, q) => c && c.g === 'f' ? q : p); s = g(a, s).replace(/<<([^|>]*)\|([^>]*)>>/g, (_, p, q) => H.g() === 'f' ? q : p);
    const m = {n: a && '<b>' + es(fir(a.nm)) + '</b>', o: a && es(orgOf(a)), r: a && lien(a), R: a && C1(lien(a)), n2: b && '<b>' + es(fir(b.nm)) + '</b>', r2: b && lien(b), R2: b && C1(lien(b)), p: x && x.p ? '<b>' + es(x.p) + '</b>' : '', N: x && x.N}; return s.replace(/\{(n2|r2|R2|n|o|r|R|p|N)\}/g, (_, q) => m[q] == null ? '' : m[q]);
  }
  const strip = s => String(s).replace(/<[^>]+>/g, '');

  // ---------- Les douze jeux : comment chacun reçoit la famille ----------
  const E1 = (o, m) => { const r = {}; for (const k in o) if (m[k] && o[k]) r[m[k]] = (r[m[k]] || 0) + o[k]; return r; };
  const okE = {moral: 'happy', stress: 'stress', health: 'health', cash: 'cash'};
  const newer = (extra, x) => Object.assign({
    fx: o => fx(E1(o, Object.assign({}, okE, extra))), nw: () => netWorth(), face: () => face(meP(), 48), pface: p => face(p, 48), st: () => summary(S).st, cash: a => earn(a, 'deal'), heat: () => S.louche || S.fisc || 0, kids: () => S.kids ? S.kids.length : 0, mar: () => S.love && S.love.ma ? 1 : 0, jail: () => 0,
    modal: m => ({title: m.t, cat: 'gala', who2: m.who ? {id: 'fam-' + m.who.k, n: m.who.nm, b: m.who.nm, g: m.who.g, age: m.who.age, mood: 62, lk: {}, famsvg: pic(m.who, 50)} : null, sub: m.who ? C1(lien(m.who)) : '', ic: m.who ? null : 'users', text: `<p>${m.x}</p>`, res: m.res, choices: (m.c || []).map(c => ({l: c.l, s: c.s, f: c.f && (() => conv(c.f()))}))}),
    push: m => { Q.push(m); }, open: m => open1(m), g: () => S.g || 'h', nat: k => typeof LNK !== 'undefined' && LNK[k] ? 1 : 0
  }, x || {});
  const older = (map, x) => Object.assign({
    fx: o => fx(E1(o, Object.assign({}, okE, map))), nw: () => netWorth(), face: () => face(me(), 48), pface: p => face(p, 48), st: () => strip(summary(S).status), cash: a => { S.cash += Math.round(a); }, heat: () => S.heat || 0, kids: () => S.kids.length, mar: () => S.married ? 1 : 0,
    modal: m => ({e: '👪', cat: 'life', title: m.t, text: (m.who ? `<div class="famh">${pic(m.who, 54)}<span><b>${es(m.who.nm)}</b><small>${es(C1(lien(m.who)))}</small></span></div>` : '') + `<p>${m.x}</p>`, choices: (m.c || [{l: 'Continuer'}]).map(c => ({l: strip(c.l), s: c.s, f: c.f && (() => conv(c.f()))}))}),
    push: m => { Q.push(m); }, open: m => open1(m), nat: () => 0
  }, x || {});
  const crewG = (s, q, o) => { const p = mkCrew(Object.assign({g: s.g, age: s.age, q}, o || {})); p.b = s.n; p.n = s.n; p.exp = S.t + (ME === 'noc' ? 20 : 5); S.pros.unshift(p); return 1; };
  const HOSTS = {
    imm: {fx: o => strip(fx(E1(o, {moral: 'happy', stress: 'stress', health: 'health', cash: 'cashf', rep: 'resp', buzz: 'hype', heat: 'louche'}))), nw: () => netWorth(), face: () => TETES[S.look].svg, pface: p => p.svg || GENS[p.f].svg, st: () => summary(S).st, cash: a => earn(a), heat: () => S.louche, kids: () => S.kids.length, mar: () => S.love && S.love.ma ? 1 : 0, jail: () => S.jail > 0 ? 1 : 0, own: () => S.biens.length > 0, org: () => S.ag ? S.ag.nm : S.biens.length ? 'Immo ' + S.sur : '',
      modal: m => ({t: m.t, im: m.who ? pic(m.who, 54) : '', x: (m.who ? `<p class="mu">${es(m.who.nm)}, ${es(lien(m.who))}</p>` : '') + `<p>${m.x}</p>`, c: m.c ? m.c.map(c => [c.l, c.s || '', () => c.f ? conv(c.f()) : null]) : null}), push: m => { Q.push(m); }, open: m => { Q.push(m); setTimeout(montre, 0); }, g: () => S.g || 'h', nat: () => 0,
      stars: () => S.crew.slice().sort((a, b) => b.loy - a.loy), join: s => { const c = mkC({b: 14}); Object.assign(c, {n: s.n, g: s.g, f: visage(s.g, Math.max(18, s.age - 8), s.age + 8)}); S.pros.unshift(c); return 'T’attend dans les recommandés, onglet Affaires.'; }},
    ban: {fx: o => { const m = E1(o, Object.assign({}, okE, {rep: 'rep', buzz: 'rep', heat: 'heat'})); mod(m); const N = {happy: 'humeur', stress: 'stress', health: 'santé', rep: 'réputation', heat: 'soupçons', cash: ''}; const L = Object.entries(m).filter(([, v]) => Math.abs(v) >= 1).map(([k, v]) => k === 'cash' ? (v > 0 ? '+' : '−') + fmt(Math.abs(v)) : N[k] + ' ' + (v > 0 ? '+' : '−') + Math.abs(Math.round(v))); return L.length ? ' (' + L.join(', ') + ')' : ''; },
      nw: () => netWorth(), face: () => window.faceMe(48), pface: p => window.faceP(p, 48), st: () => S.bank ? 'PDG de ' + S.bank.name : S.job && JOBS[S.job] ? JOBS[S.job].t : 'Sans emploi', cash: a => { S.cash += a; }, heat: () => S.heat || 0, kids: () => S.kids.length, mar: () => S.married ? 1 : 0, jail: () => S.prison > 0 ? 1 : 0, own: () => !!S.bank, org: () => S.bank ? S.bank.name : '',
      modal: m => ({title: (m.who ? '' : '👪 ') + es(m.t), face: m.who ? pic(m.who, 44) : '', text: (m.who ? `<p class="muted">${es(m.who.nm)}, ${es(lien(m.who))}</p>` : '') + `<p>${m.x}</p>`, choices: (m.c || [{l: 'Continuer'}]).map(c => ({l: c.l, sub: c.s, f: c.f ? () => conv(c.f()) : null}))}),
      push: m => openModal(m), open: m => openModal(m), busy: () => queue.length, g: () => S.sex === 'F' ? 'f' : 'h', tm: () => Math.floor(S.week / 4.345), sur: () => (S.family && S.family.sur) || '', nat: () => 0, skey: () => slotKey(SLOT), ach: () => [Object.keys(META.ach).length, ACH.length],
      stars: () => (S.friends || []).slice().sort((a, b) => b.rel - a.rel), join: s => { if (S.friends.length >= 6) return 0; S.friends.push({id: uid(), n: fir(s.n), type: s.k === 'pla' || s.k === 'noc' ? 'artiste' : 'famille', d: 'Arrive tout droit de chez ' + s.o, rel: 58, bornW: S.week - s.age * 52, sex: s.g === 'f' ? 'F' : 'M'}); return 'Entre dans ton cercle d’amis, onglet Vie.'; }},
    ff: older({rep: 'rep', heat: 'heat', buzz: 'rep'}, {jail: () => S.crime.prison > 0 ? 1 : 0, own: () => !!(S.co && S.co.units.length), org: () => S.co && S.co.brand ? S.co.brand.name : S.co && S.co.units.length ? BR(S.co.units[0].br).n : '', g: () => (LOOKS[S.look || 0] || LOOKS[0])[0],
      stars: () => Object.values(S.ppl).filter(p => ['crew', 'contact', 'mgr'].includes(p.role)).sort((a, b) => (b.rel || 0) - (a.rel || 0)), join: s => { const p = mkPerson('contact', {g: s.g, n: s.n, age: s.age, met: 'arrive de chez ' + s.o, sinceC: S.t}); p.rel = 60; vivify(p); return 'Attend ton appel dans ton carnet d’adresses, onglet Équipe.'; }}),
    cla: older({rep: 'resp', heat: 'heat', buzz: 'pop'}, {jail: () => S.law.prison > 0 ? 1 : 0, own: () => !!S.net, org: () => S.net ? S.net.name : '', g: () => S.g || (LOOKS[S.look || 0] || LOOKS[0])[0], heat: () => S.heat || 0,
      stars: () => S.net ? S.net.crew.slice().sort((a, b) => b.loy - a.loy) : [], join: s => { if (!S.net || S.net.crew.length >= crewMax()) return 0; mkCrew(rnd(['secu', 'nego', 'compta']), 2, {g: s.g, n: s.n, age: s.age, loy: 74}); return 'Rejoint ton équipe proche.'; }}),
    pla: newer({rep: 'cred', buzz: 'hype', heat: 'fisc'}, {own: () => !S.job, org: () => S.job ? '' : S.label, stars: () => S.art.filter(p => !p.self).sort((a, b) => b.fans - a.fans), join: s => { if (S.car) return 0; const p = mkArtist({g: s.g, lvl: 1, b: s.n}); p.b = s.n; p.exp = S.t + 5; S.pros.unshift(p); return 'T’attend dans tes repérés. On dit que ça chante.'; }}),
    mma: newer({rep: 'resp', buzz: 'hype', heat: 'louche'}, {own: () => !!(S.org || S.gym || S.ag), org: () => S.org ? S.org.n : S.gym ? S.gymN : S.ag && S.ag.n ? S.ag.n : '', stars: () => S.crew.slice().sort((a, b) => (b.rel || 0) - (a.rel || 0)), join: s => { if (coachJ && !coachJ()) return 0; const p = mkFighter({g: s.g, n: s.n, q: 40, age: cl(s.age, 18, 30)}); p.n = s.n; p.b = s.n; p.pot = 66; p.exp = S.t + 5; lkOf(p); S.pros.unshift(p); return 'T’attend dans tes repérés, déjà en short.'; }}),
    sap: newer({rep: 'resp', buzz: 'hype', heat: 'louche'}, {own: () => S.shops.length > 0, org: () => S.shops.length || S.brand ? S.brand ? S.brand.n : S.shops[0].nm || S.nm : '', stars: () => S.crew.slice().sort((a, b) => (b.rel || 0) - (a.rel || 0)), join: s => !S.indep ? 0 : crewG(s, 50) && 'T’attend dans tes repérés, onglet La bande.'}),
    mec: newer({rep: 'resp', buzz: 'hype', heat: 'louche'}, {own: () => S.shops.length > 0 || S.met === 'noir' || S.met === 'herit', org: () => S.shops.length ? S.shops[0].nm || S.nm : S.met === 'herit' ? S.nm : '', stars: () => S.crew.slice().sort((a, b) => (b.rel || 0) - (a.rel || 0)), join: s => S.met === 'app' ? 0 : crewG(s, 50) && 'T’attend dans tes repérés.'}),
    noc: newer({rep: 'resp', buzz: 'hype', heat: 'louche'}, {tm: () => Math.floor(S.t / 4.345), own: () => S.clubs.length > 0, org: () => S.clubs.length ? S.nm : '', stars: () => S.crew.slice().sort((a, b) => (b.rel || 0) - (a.rel || 0)), join: s => crewG(s, 48, {main: 'org'}) && 'T’attend dans les repérés, onglet La bande.'}),
    agr: newer({rep: 'resp', buzz: 'vil', heat: 'louche'}, {own: () => S.par.length > 0, org: () => S.par.length ? S.nm : '', stars: () => S.crew.slice().sort((a, b) => (b.rel || 0) - (a.rel || 0)), join: s => crewG(s, 50) && 'T’attend dans tes repérés, bottes aux pieds.'}),
    piz: newer({rep: 'resp', buzz: 'hype', heat: 'louche'}, {own: () => S.shops.length > 0, org: () => S.shops.length ? S.nm : '', stars: () => S.crew.slice().sort((a, b) => (b.rel || 0) - (a.rel || 0)), join: s => !S.shops.length ? 0 : crewG(s, 48) && 'T’attend dans La bande, tablier plié sur le bras.'})
  };
  // le soldat : pas de boîte, pas de rue, mais une bande et un uniforme
  HOSTS.mil = newer({}, {fx: o => fx(E1(o, {moral: 'moral', stress: 'fat', health: 'sante', rep: 'note', buzz: 'coh', heat: 'louche', cash: 'cash'})), nw: () => S.cash, nat: () => 0, own: () => false, org: () => unitO().s, st: () => S.over ? ({sante: S.g === 'f' ? 'Réformée' : 'Réformé', justice: S.g === 'f' ? 'Radiée' : 'Radié'}[S.over] || 'À la retraite') + ', ' + unitO().s : summary(S).st, jail: () => S.arr > 0 ? 1 : 0, mar: () => S.love && S.love.st === 2 ? 1 : 0, cash: a => earn(a, 'div'),
    stars: () => S.crew.filter(p => !p.bl).sort((a, b) => b.rel - a.rel), pface: p => face(p, 48), join: s => { if (S.crew.length >= 7 || S.ox) return 0; const p = mkCrew({g: s.g}); p.n = s.n; S.crew.push(p); return 'A signé ce matin. Rejoint ta bande, onglet La bande.'; }});
  const H = Object.assign({busy: () => Q.length, tm: () => S.t, sur: () => S.sur || '', skey: () => SKEY(SLOT), ach: () => [Object.keys(S.ach || {}).length, ACH.length]}, HOSTS[ME] || {});
  const conv = r => !r ? null : typeof r === 'string' ? r : r.t ? H.modal(r) : r;
  const on = () => { try { return !!(S && !S.over && !(ME !== 'ban' && S.story) && !S.defi && S.name); } catch (e) { return false; } };
  const L = () => { const l = S.lien || (S.lien = {}); for (const k of ['met', 'rel', 'vu', 'deal', 'gu', 'used']) l[k] = l[k] || {}; if (l.t == null) { l.t = -9; l.m = H.tm(); } l.news = l.news || []; return l; };
  const relK = k => L().rel[k] == null ? 55 : L().rel[k], relUp = (k, d) => { L().rel[k] = cl(relK(k) + d, 0, 100); };
  const coin = sz => { const b = [180, 520, 1500, 4200, 12000][sz - 1]; return Math.round(Math.min(b, Math.max(140, val(H.nw, 0) * 0.02)) / 10) * 10; };
  const family = () => KS.filter(k => k !== ME).map(card).filter(Boolean);

  // ---------- Ma carte, à chaque sauvegarde ----------
  let lastSig = '', lastSvg = '';
  const fini = () => { try { return ME === 'mil' && !!(S && S.over && S.name && !S.defi); } catch (e) { return false; } };
  function publish() {
    if (!on() && !fini()) return; if (fini() && !L().fin) { const q = {sante: 'reforme', justice: 'radie'}[S.over] || 'retraite'; L().fin = 1; L().news.unshift({id: q + '-' + H.tm(), q, m: H.tm(), at: Date.now()}); } const o = L(), w = Math.round(val(H.nw, S.cash)), a = val(H.ach, [0, 0]), sig = [S.name, S.age, w, H.tm(), SLOT, val(H.org, ''), o.news.length, S.look, S.over].join('|'); if (sig === lastSig) return; lastSig = sig;
    const f = val(H.face, ''); if (f) lastSvg = f; const c = {k: ME, nm: (S.name + ' ' + H.sur()).trim(), g: H.g(), age: S.age, org: val(H.org, ''), own: has(H.own) ? 1 : 0, w, st: strip(val(H.st, '')), at: Date.now(), gid: S.gid || S.name + H.sur() + (S.start || S.origin || ''), dev, sk: H.skey(), svg: lastSvg, sc: a[0], sn: a[1], news: o.news,
      star: val(() => H.stars().filter(p => p && (p.b || p.n) && !p.duo && !/^(Les|Le|La) |&| et /.test(p.b || p.n)).slice(0, 3).map(p => ({n: p.b || p.n, g: p.g || (p.sex === 'F' ? 'f' : 'h'), age: p.age || 25, svg: val(() => H.pface(p), '')})), [])};
    if (!jset(CK(ME), c)) { c.star = []; jset(CK(ME), c); }
  }
  // ce qui change chez moi devient une nouvelle chez les autres
  function gossip() {
    const o = L(), w = val(H.nw, 0), mil = ME === 'mil', n = {ox: mil && S.ox ? 1 : 0, bl: mil ? S.med[0] : 0, me: mil ? S.med[1] + S.med[2] + S.med[3] : 0, mo: mil ? S.morts.length : 0, sz: szOf(w), own: has(H.own) ? 1 : 0, jail: val(H.jail, 0), hot: val(H.heat, 0) > 70 ? 1 : 0, neg: S.cash < 0 ? 1 : 0, kids: val(H.kids, 0), mar: val(H.mar, 0), top: w > 5e7 ? 1 : 0}, p = o.snap; o.snap = n; if (!p) return;
    const add = q => { const m = H.tm(); if (o.news.some(x => x.q === q && m - x.m < 14)) return; o.news.unshift({id: q + '-' + m + '-' + Math.random().toString(36).slice(2, 6), q, m, at: Date.now()}); o.news.length = Math.min(o.news.length, 4); };
    if (mil && p.mo != null) { if (n.mo > p.mo) add('deuil'); else if (n.bl > p.bl) add('blesse'); else if (n.me > p.me) add('medaille'); else if (n.ox && !p.ox) add('opex'); }
    if (n.top && !p.top) add('sommet'); else if (n.sz > p.sz && n.sz > (o.szx || 0)) { o.szx = n.sz; add('haut'); } if (n.neg && !p.neg) add('bas'); if (n.own && !p.own) add('patron'); if (n.jail && !p.jail) add('taule'); if (!n.jail && p.jail) add('libre'); if (n.hot && !p.hot) add('chaud'); if (n.kids > p.kids) add('bebe'); if (n.mar && !p.mar) add('mariage');
  }
  function send(k, q) { const a = jget(IK(k)) || []; const L1 = Array.isArray(a) ? a.slice(-5) : []; L1.push({q, from: ME, at: Date.now(), id: Math.random().toString(36).slice(2, 9)}); jset(IK(k), L1); }

  // ---------- Les événements ----------
  const eff = (e, sz) => { e = Object.assign({}, e || {}); if (e.cashp) { e.cash = (e.cash || 0) + e.cashp * Math.round(Math.min(900, Math.max(30, Math.max(0, S.cash) * 0.06))); delete e.cashp; } return H.fx(e); };
  const res = (who, x, e) => ({t: 'En famille', who, x: x + '<span class="famfx">' + es(eff(e).trim()) + '</span>'});
  const natR = c => ({k: c.k, nm: c.nm, org: orgOf(c), own: c.own, sz: c.sz, age: c.age, g: c.g, star: c.star.map(s => ({n: s.n, g: s.g, lk: null, lv: 0}))});
  function meet(c) {
    const o = L(); o.met[c.k] = H.tm() + 1; o.t = H.tm();
    if (H.nat(c.k)) { if (S.links[c.k]) return null; const m = linkMake(natR(c)); m.text = `<p class="mut sm">Dans la famille, c’est ${es(lien(c))}.</p>` + (m.text || ''); return m; }
    const A = FTX8.arr[ME] && FTX8.arr[ME][c.k]; if (!A) return null;
    return H.modal({t: A.t, who: c, x: T(A.x, c), c: [{l: strip(T(A.a[0], c)), s: strip(T(A.a[1], c)), f: () => { o.deal[c.k] = 1; relUp(c.k, 10); return res(c, T(A.a[2], c), A.a[3]); }}, {l: strip(T(A.b[0], c)), f: () => { relUp(c.k, 1); return res(c, T(A.b[1], c), A.b[2]); }}]});
  }
  function newsEv(c, n) {
    const o = L(); o.vu[c.k + n.id] = 1; o.t = H.tm(); let x = FTX8.news[n.q]; if (typeof x === 'object') x = x[c.k]; const bad = ['bas', 'taule', 'chaud', 'opex', 'blesse', 'deuil', 'reforme', 'radie'].includes(n.q);
    const dur = ['blesse', 'deuil', 'reforme'].includes(n.q), C = dur ? [{l: 'Y aller, tout de suite', s: 'Tu laisses tout en plan', f: () => { send(c.k, 'soutien'); relUp(c.k, 16); return res(c, T(n.q === 'deuil' ? 'Vous avez marché jusqu’au canal. {n} a dit un prénom. Puis une histoire, avec ce prénom dedans. Une histoire drôle. Vous avez ri, et ça a mal tourné, et tu es resté<<|e>>.' : 'Tu as mis du temps à trouver la bonne porte. {n} a fait une blague. Elle n’était pas drôle. Tu as ri quand même, et tu as gardé sa main.', c), {moral: 3, stress: 3, rep: 3}); }}, {l: 'Écrire une lettre', s: 'Tu n’as pas les mots. Tu écris quand même', f: () => { send(c.k, 'soutien'); relUp(c.k, 9); return res(c, T('Trois lignes, après onze brouillons. [Il/Elle] l’a gardée pliée dans sa poche. Tu ne le sauras que des années plus tard.', c), {moral: 2, stress: 1}); }}] : bad ? [{l: 'Être là', s: 'Tu y passes la soirée', f: () => { send(c.k, 'soutien'); relUp(c.k, 10); return res(c, T('Vous n’avez rien réglé. Vous avez mangé, ri une fois, et lavé une casserole à deux. [Il/Elle] t’a raccompagné<<|e>> jusqu’au coin de la rue.', c), {moral: 5, stress: 2, rep: 2}); }}, {l: 'Lui faire la leçon', s: 'Quelqu’un doit le dire', f: () => { send(c.k, 'lecon'); relUp(c.k, -8); return res(c, T('Tu avais raison sur tout. Ça n’a aidé personne. Mamie a raccroché la première.', c), {rep: 2, stress: 3}); }}]
      : [{l: 'L’appeler tout de suite', s: 'Et crier très fort', f: () => { send(c.k, 'bravo'); relUp(c.k, 7); return res(c, T('Vous avez crié tous les deux. Un voisin a crié aussi, sans savoir pourquoi.', c), {moral: 8}); }}, {l: 'Le raconter à tout le monde', s: '« C’est ma famille »', f: () => { relUp(c.k, 2); return res(c, T('Tu as commencé par « je ne veux pas me vanter ». Tu voulais te vanter.', c), {buzz: 5, rep: 2}); }}, {l: 'Bouder un peu', s: 'Juste un soir', f: () => { relUp(c.k, -4); return res(c, 'Une soirée entière. Le lendemain, tu as travaillé deux fois plus.', {stress: 4, rep: 4}); }}];
    return H.modal({t: n.q === 'deuil' ? 'Une assiette de plus' : n.q === 'reforme' ? 'Sur le quai' : n.q === 'opex' ? 'Une bougie à la fenêtre' : bad ? 'Mauvaise nouvelle' : 'Des nouvelles de la famille', who: c, x: T(x, c), c: C});
  }
  function inbox() {
    const a = jget(IK(ME)); if (!Array.isArray(a) || !a.length) return null; const m = a.shift(); jset(IK(ME), a); const c = m && KS.includes(m.from) && card(m.from), R = m && FTX8.recu[m.q]; if (!c || !R) return null; L().t = H.tm(); relUp(c.k, m.q === 'lecon' ? -3 : 5);
    return H.modal({t: R.t, who: c, x: T(R.x, c), c: [{l: m.q === 'blague' ? 'Préparer sa vengeance' : 'Garder le sourire', f: () => { if (m.q === 'blague' && ch(0.5)) send(c.k, 'blague'); return res(c, T(R.r, c), R.e); }}]});
  }
  function guest(c) {
    const o = L(), s = c.star.find(s => !o.gu[c.k + s.n]); if (!s) return null; o.gu[c.k + s.n] = 1; o.tg = H.tm(); const go = () => { let r = 0; try { r = H.join({n: s.n, g: s.g, age: s.age, k: c.k, o: orgOf(c)}); } catch (e) { console.error(e); } relUp(c.k, 6); return res(c, r ? T('{p} pose son sac chez toi. ', c, null, {p: s.n}) + es(r) : T('Il n’y a plus de place chez toi. {p} a dormi sur ton canapé, a refait ta cuisine, et est [reparti/repartie] sans un mot.', Object.assign({}, c, {g: s.g}), null, {p: s.n}), {moral: 4}); };
    return H.modal({t: s.n + ', de passage', who: c, x: `<span class="famg">${img(s.svg, 64, FTX8.jeux[c.k].c, s.n)}</span>${T('{R} {n} veut te confier quelqu’un. ', c)}${T(FTX8.invite[c.k], c, null, {p: s.n})}`, c: [{l: strip('Prendre ' + s.n), s: 'Quelqu’un de l’autre jeu arrive dans le tien', f: go}, {l: 'Pas en ce moment', f: () => { relUp(c.k, -2); return res(c, T('« Je garde {p} au chaud, alors. »', c, null, {p: s.n}), {stress: -1}); }}]});
  }
  function lifeEv(F) {
    const o = L(), P = FTX8.vie.map((v, i) => i).filter(i => !(H.tm() - (o.vu['v' + i] == null ? -99 : o.vu['v' + i]) < 30) && (F.length > 1 || !/\{[rR]2\}|\{n2\}/.test(FTX8.vie[i].x))); if (!P.length) return null;
    const i = rnd(P), v = FTX8.vie[i], a = rnd(F), b = rnd(F.filter(x => x !== a)) || null; o.vu['v' + i] = H.tm(); o.t = H.tm();
    return H.modal({t: v.t, who: a, x: T(v.x, a, b, {N: F.length + 1}), c: v.c.map(q => ({l: strip(T(q[0], a, b)), s: strip(T(q[1], a, b)), f: () => { relUp(a.k, q[4] || 0); if (b) relUp(b.k, (q[4] || 0) / 2); if (q[5]) send(a.k, q[5]); return res(a, T(q[2], a, b), q[3]); }}))});
  }
  function refresh(F) {   // les jeux qui avaient déjà un lien gardent le leur, tenu à jour
    if (typeof LNK === 'undefined' || !S.links) return; for (const c of F) { const l = S.links[c.k]; if (!l) continue; L().met[c.k] = L().met[c.k] || 1; Object.assign(l, {nm: c.nm, org: orgOf(c), own: c.own, sz: c.sz, age: c.age, g: c.g}); if (c.star.length && !(l.star && l.star.length)) l.star = natR(c).star; }
  }
  function month() {
    if (!on()) return; const o = L(), m = H.tm(); if (o.lm === m) return; o.lm = m; o.used = {}; gossip(); const F = family(); refresh(F);
    let got = 0; for (const c of F) { const A = o.deal[c.k] && FTX8.arr[ME] && FTX8.arr[ME][c.k]; if (!A) continue; const e = A.a[4], k = relK(c.k) > 75 ? 1.25 : relK(c.k) < 25 ? 0.5 : 1; if (e.c) got += coin(c.sz) * e.c * k; quiet(e); } if (got) H.cash(Math.round(got)); o.got = Math.round(got);
    if (H.busy() > 3 || val(H.jail, 0) || !F.length) return publish(); let ev = null; const gap = m - o.t, un = F.filter(c => !o.met[c.k] && !(H.nat(c.k) && S.links[c.k]) && (H.nat(c.k) || FTX8.arr[ME] && FTX8.arr[ME][c.k]));
    try {
      if (gap >= 1) ev = inbox();
      if (!ev && un.length && m - o.m >= 1 && gap >= 3) ev = meet(rnd(un));
      if (!ev && gap >= 2) { const N = []; for (const c of F) if (o.met[c.k]) for (const n of c.news) if (!o.vu[c.k + n.id]) N.push([c, n]); if (N.length && ch(0.6)) ev = newsEv(...N.sort((a, b) => b[1].at - a[1].at)[0]); }
      if (!ev && gap >= 2 && m - (o.tg == null ? -4 : o.tg) >= 9 && ch(0.3)) { const G = F.filter(c => o.met[c.k] && c.star.some(s => !o.gu[c.k + s.n])); if (G.length) ev = guest(rnd(G)); }
      const M = F.filter(c => o.met[c.k]); if (!ev && gap >= 4 && M.length && ch(0.25)) ev = lifeEv(M);
    } catch (e) { console.error('famille', e); ev = null; }
    if (ev) H.push(ev); publish();
  }
  // les petits effets de chaque mois, sans message
  function quiet(e) { const m = ME === 'mil' ? {moral: 'moral', stress: 'fat', heat: 'louche', rep: 'note', buzz: 'coh', health: 'sante'} : {moral: 'happy', stress: 'stress', heat: ME === 'pla' ? 'fisc' : {ban: 'heat', ff: 'heat', cla: 'heat'}[ME] || 'louche', rep: {ban: 'rep', ff: 'rep', pla: 'cred'}[ME] || 'resp', buzz: {ban: 'rep', ff: 'rep', cla: 'pop'}[ME] || 'hype'}; for (const k in m) if (e[k] && typeof S[m[k]] === 'number') { const v = S[m[k]] + e[k]; S[m[k]] = ME === 'cla' && m[k] === 'resp' ? Math.max(0, v) : cl(v, 0, Math.max(100, S[m[k]])); } }

  // ---------- L'écran ----------
  function tel(k) {
    if (!on() || H.busy()) return; const c = card(k), o = L(); if (!c) return; const f = s => String(s).replace(/[&<>]/g, ''), d = o.used[k];
    H.open(H.modal({t: 'Appeler ' + f(fir(c.nm)), who: c, x: d ? 'Vous vous êtes déjà parlé ce mois-ci. Mamie dit que le téléphone, ça use.' : T(relK(k) > 70 ? '« J’allais t’appeler ! » C’est faux. C’est gentil.' : relK(k) < 30 ? 'Ça sonne longtemps. Quelqu’un décroche, soupire, et ne raccroche pas. C’est un début.' : '« Allô ? Attends, je sors. » On entend une porte, du vent, puis {n}.', c),
      c: d ? [{l: 'Le mois prochain'}] : FTX8.tel.map(q => ({l: q[0], s: q[1], f: () => { o.used[k] = 1; relUp(k, q[4]); if (q[5]) send(k, q[5]); return res(c, T(rnd(q[2]), c), q[3]); }})).concat([{l: 'Raccrocher'}])}));
  }
  const euro = v => { const a = Math.abs(v), s = v < 0 ? '−' : ''; return s + (a >= 1e9 ? (a / 1e9).toFixed(a >= 1e11 ? 0 : 1).replace('.', ',') + ' Md€' : a >= 1e6 ? (a / 1e6).toFixed(a >= 1e8 ? 0 : 1).replace('.', ',') + ' M€' : a >= 1e4 ? Math.round(a / 1e3) + ' k€' : Math.round(a).toLocaleString('fr-FR') + ' €'); };
  function html() {
    if (window.MEGA) return '<i class="fam8x"></i>'; if (!on()) return ''; const o = L(), F = family(), A = KS.filter(k => k !== ME && !F.some(c => c.k === k));
    const row = c => { const r = relK(c.k), met = o.met[c.k] || H.nat(c.k) && S.links[c.k], dl = o.deal[c.k] && FTX8.arr[ME] && FTX8.arr[ME][c.k]; return `<div class="famr">${pic(c, 48)}<span class="famt"><b>${es(c.nm)}</b><small>${es(C1(lien(c)))}, ${es(c.st || orgOf(c))}</small>${met ? `<i class="famb" role="img" aria-label="Entente ${Math.round(r)} sur 100"><u style="width:${r}%"></u></i>` : ''}${dl ? `<small class="famd">${es(strip(T(dl.a[1], c)))}</small>` : ''}</span>${met ? `<button type="button" class="famc" onclick="FAM8.tel('${c.k}')" ${o.used[c.k] ? 'disabled' : ''}>${o.used[c.k] ? 'Appelé' : 'Appeler'}</button>` : '<em class="famn">Débarque bientôt</em>'}</div>`; };
    return `<div class="fam8"><p class="famp">${F.length ? 'Personne n’a le même nom de famille. Mamie dit que c’est la faute de la mairie. Tes autres parties d’Empire vivent ici, et ce qui se passe là-bas se sait ici.' : 'Tes frères, sœurs et cousins vivent dans les autres Empire. Lance une partie dans un autre jeu, et quelqu’un débarquera ici.'}</p>${F.map(row).join('')}${A.length && F.length ? `<p class="famp">Pas encore dans la famille : ${A.map(k => FTX8.jeux[k].n.replace('Empire ', '')).join(', ')}. Lance ces jeux pour agrandir la famille.</p>` : ''}${o.got ? `<p class="famp">Vos accords t’ont rapporté <b>${euro(o.got)}</b> le mois dernier.</p>` : ''}</div>`;
  }
  // ---------- Branchement ----------
  function start() {
    if (!ME || !HOSTS[ME] || window.MEGA) return; const st = document.createElement('style'); st.textContent = `.famim{border-radius:14px;flex:none;object-fit:cover;display:inline-block}.fami{display:inline-grid;place-items:center;background:var(--c);color:#fff;font-weight:700}.famr{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid color-mix(in srgb,currentColor 15%,transparent)}.famt{flex:1;min-width:0;line-height:1.3}.famt b{display:block}.famt small{display:block;opacity:.78;font-size:14px}.famb{display:block;height:5px;border-radius:3px;background:color-mix(in srgb,currentColor 16%,transparent);margin:6px 0 4px;overflow:hidden}.famb u{display:block;height:100%;border-radius:3px;background:#e0486e}.famc{flex:none;min-height:44px;padding:0 14px;border-radius:12px;border:1px solid color-mix(in srgb,currentColor 28%,transparent);background:transparent;color:inherit;font:inherit;font-weight:600;cursor:pointer}.famc:disabled{opacity:.5}.famn{flex:none;font-size:13px;opacity:.75;max-width:80px;text-align:right}.famp{margin:0 0 8px;opacity:.85;font-size:15px}.famr+.famp{margin-top:10px}.famh{display:flex;gap:12px;align-items:center;margin-bottom:10px}.famh b,.famh small{display:block}.famg{float:right;margin:0 0 6px 12px}.famfx{display:block;margin-top:8px;font-weight:600}.famfx:empty{display:none}`; document.head.appendChild(st);
    const s0 = window.save, AV = ME === 'noc' ? 'endWeek' : 'nextMonth', n0 = window[AV]; if (typeof s0 === 'function') window.save = function () { const r = s0.apply(this, arguments); try { publish(); } catch (e) { console.error('famille', e); } return r; };
    if (typeof n0 === 'function') window[AV] = function () { const a = on() ? H.tm() : null, r = n0.apply(this, arguments); try { if (on() && H.tm() !== a) { month(); s0(); } } catch (e) { console.error('famille', e); } return r; };
    const f0 = window.face; if (typeof f0 === 'function') window.face = function (p, z, o) { if (p && p.famsvg) return p.famsvg; if (p && typeof p.id === 'string' && /^ln(ban|ff|cla|pla|mma|sap|mec|noc|agr|piz|imm|mil)$/.test(p.id)) { const c = card(p.id.slice(2)); if (c && c.svg && c.nm === (p.n || p.b)) return pic(c, z || 46); } return f0.apply(this, arguments); };
  }
  start();
  return {html, tel, card, family, month, publish, readSave, cleanCard, pic, img, lien, euro, KS, CK, IK, SLOTS, sib, meet, guest, lifeEv, newsEv, inbox, send, dev, _H: H};
})();
