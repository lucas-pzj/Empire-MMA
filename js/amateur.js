'use strict';
// ---------- Amateur, puis pro : pour toi et pour la bande ----------
// Tant que p.pro est vide, p.w / p.l / p.ko… sont le bilan amateur. Au passage pro, tout part dans p.am et le bilan repart de zéro.
const isAm = p => !!(p && (p.self || p.crew) && !p.pro);
const isSoft = x => x.lg === 'quart' && !x.park;
const amTot = k => S.f ? (S.f[k] || 0) + (S.f.am ? S.f.am[k] || 0 : 0) : 0;
const proBelts = () => S.belts.filter(b => !b.am).length;
const CUPS = [{n: 'Coupe de la région', q: 2, d: 'Un gymnase, une coupe, un vestiaire pour seize.'}, {n: 'Championnat de France amateur', q: 6, d: 'Un vrai dossard. Ta mère a pris sa journée.'}, {n: 'Championnat d’Europe amateur', q: 10, d: 'Un survêtement avec ton nom. Mal écrit.'}];
const kosb = r => (r.ko || 0) + (r.sb || 0);
// La manière compte : victoires, finitions, niveau, coupes
const readyPro = p => clamp((p.w || 0) * 8 + kosb(p) * 6 - (p.l || 0) * 7 + (rate(p) - 25) * 1.6 + (p.cups || 0) * 14);
const readyW = v => v < 35 ? 'trop tôt' : v < 60 ? 'ça se tente' : v < 82 ? 'prêt' : 'on t’attend';
const readyT = (v, g) => v < 60 || (g || S.g) !== 'f' ? readyW(v) : v < 82 ? 'prête' : 'on t’attend';
const proNo = p => busyP(p) ? 'Un combat est déjà signé' : p.off > 0 ? 'Blessure à soigner d’abord' : nFights(p) < 3 ? 'Trois combats amateurs d’abord' : (p.w || 0) < 2 ? 'Deux victoires d’abord' : false;
const cupNo = p => busyP(p) ? 'Un combat est déjà signé' : p.off > 0 ? 'Blessure à soigner d’abord' : (p.w || 0) < 2 ? 'Deux victoires d’abord' : noWk();
function goPro(p) {
  p.hot = readyPro(p) >= 82 ? 1 : 0; p.raw = readyPro(p) < 35 ? 3 : 0; p.am = {w: p.w || 0, l: p.l || 0, d: p.d || 0, ko: p.ko || 0, sb: p.sb || 0, cups: p.cups || 0}; p.w = p.l = p.d = p.ko = p.sb = 0; p.str = 0; p.pro = 1; p.proT = S.t;
  S.off = S.off.filter(o => o.p !== p.id || o.k !== 'fight'); logm((p.self ? 'Passage pro' : nm(p) + ' passe pro') + '. Bilan amateur : ' + recTx(p.am) + '.');
}
function firstPro(p, k) { goPro(p); const fo = foeFor(p, 'region'); if (fo) { const o = mkOffer(p, 'region', fo, {in: 1}); o.b = Math.round(o.b * k / 10) * 10; o.wb = Math.round(o.b * 0.6 / 10) * 10; S.off.unshift(o); } sfx('cheer'); }
function proModal(p) {
  p = p || S.f; const me1 = p.self, v = readyPro(p), k = v < 35 ? 1 : v < 60 ? 1.15 : v < 82 ? 1.4 : 1.8, t = s => gx(p, s);
  const go = r => { firstPro(p, k); return {who: me1 ? null : p.id, who2: me1 ? meP() : null, cat: 'gala', md: 90, title: 'Pro', sub: 'Bilan : 0-0', res: r + (me1 ? '<p>Une carte en plastique, une photo ratée, ton nom dessus. À côté, un mot : professionnel' + (S.g === 'f' ? 'le' : '') + '. Ton premier vrai contrat t’attend dans les propositions.</p>' : t('<p>{Il|Elle} a rangé la carte dans sa chaussette, « pour pas la perdre ». Un premier contrat vous attend dans les propositions.</p>'))}; };
  const tx = me1 ? (v < 35 ? 'Josy fait non de la tête. Tu peux y aller, mais tes trois premiers adversaires seront trop forts pour toi.' : v < 60 ? 'Josy hausse les épaules. Ça passe, ou ça casse un peu.' : v < 82 ? 'Josy a repassé ton short. C’est sa façon de dire oui.' : 'Trois promoteurs ont appelé Josy. Elle a raccroché trois fois, pour faire monter le prix.') : t(v < 35 ? '{Il|Elle} dit oui avant la fin de ta phrase. C’est bien le problème : ses trois premiers adversaires seront trop forts.' : v < 60 ? '{Il|Elle} hésite, regarde ses mains, puis toi. Ça se tente.' : v < 82 ? '{Il|Elle} est prêt{|e}. Même le sac de frappe a l’air d’accord.' : 'Les promoteurs demandent son numéro. {Il|Elle} fait semblant de ne pas le savoir.');
  return {who: me1 ? null : p.id, who2: me1 ? meP() : null, cat: 'act', title: 'Passer pro ?', sub: 'Bilan amateur : ' + recTx(p), text: `${gauge(p.g === 'f' ? 'Prête' : 'Prêt', v, 0, readyT(v, p.g))}<p>${tx}</p><div class="plan">${row('Bilan', 'repart à 0-0')}${row('Première bourse', k > 1 ? '+ ' + Math.round((k - 1) * 100) + ' %' : 'normale')}${row('Rounds', 'cinq minutes, petits gants')}</div><p class="mut">On ne redevient pas amateur.</p>`,
    choices: me1 ? [{l: 'Signer la licence avec Josy', s: 'Elle a apporté son propre stylo', hot: 1, dis: proNo(p), f: () => go(ok('Josy relit tout, deux fois. Puis elle signe en dessous, très fort. Le bureau garde la marque.', {resp: 5, happy: 6}))}, {l: 'La signer avec toute la bande', s: 'Dans la cage, téléphones levés', dis: proNo(p), f: () => { for (const q of S.crew) touch(q, {rel: 5, mood: 8}, 'Le soir où tu es passé pro'.replace('passé', S.g === 'f' ? 'passée' : 'passé')); return go(ok('Quelqu’un a ouvert du soda. Quelqu’un a glissé dessus. C’est la plus belle photo de l’année.', {hype: 6, happy: 9})); }}, {l: 'Rester amateur', s: 'Encore une coupe, encore un an, comme tu veux', f: () => null}]
      : [{l: 'Signer sa licence', s: 'Toi à gauche, le stylo au milieu', hot: 1, dis: proNo(p), f: () => go(ok('Vous signez tous les deux. Ta signature dépasse sur la sienne.', {resp: 2, happy: 3}) + touch(p, {rel: 9, mood: 16}, 'Le jour où tu m’as fait passer pro', 14))}, {l: 'Attendre encore', s: 'Une coupe de plus ne fait pas de mal', f: () => null}]};
}
function cupModal(p) {
  p = p || S.f; const i = Math.min(2, p.cups || 0), c = CUPS[i];
  return {who: p.self ? null : p.id, who2: p.self ? meP() : null, cat: 'act', title: c.n, text: `<p>${p.self ? c.d : c.d.replace('Ta mère', 'Sa mère').replace('ton nom', 'son nom')}</p><div class="plan">${row('Le mois prochain', 'demi-finale')}${row('Le mois d’après', 'finale, pour la ceinture')}${row('Bourse', 'une médaille')}</div>`, choices: [{l: p.self ? 'S’inscrire' : 'L’inscrire', s: 'Une semaine de paperasse, un certificat médical', hot: 1, dis: cupNo(p), f: () => { S.wk--; cupFight(p, i, 1, 1); return ok('Certificat tamponné. Le médecin a demandé « pourquoi ». Bonne question.', {happy: 3}) + (p.self ? '' : touch(p, {mood: 8, rel: 3})); }}, F0]};
}
function cupFight(p, i, st, wait) {
  const foe = mkFighter({cls: p.cls, q: clamp(rate(p) + CUPS[i].q - 5 + st * 2 + rnd(-3, 3), 24, 62), nat: i > 1 ? pick(NATK) : 'fr', tot: ri(3, 9), age: ri(18, 27)}), o = mkOffer(p, 'quart', foe, {in: wait, b: 0});
  takeOffer(o); const x = S.sched.find(q => q.id === o.id); if (x) { x.trn = st; x.cup = i; }
}
// Après un combat de coupe. Renvoie 1 si la ceinture tombe.
function cupDone(x, p, win, L) {
  const c = CUPS[x.cup]; if (!win) { L.push(row(c.n, x.trn > 1 ? 'médaille d’argent' : 'éliminé en demi-finale'.replace('éliminé', p.g === 'f' ? 'éliminée' : 'éliminé'))); return 0; }
  if (x.trn < 2) { L.push(row(c.n, 'en finale !')); cupFight(p, x.cup, 2, 1 + (p.off || 0)); return 0; }
  p.cups = (p.cups || 0) + 1; S.belts.unshift({lg: 'quart', am: 1, cls: x.cls, p: p.id, n: nm(p), y: S.y, cur: 0, def: 0, L: c.n}); L.push(row(c.n, 'gagnée'.replace('gagnée', x.cup ? 'gagné' : 'gagnée'))); return 1;
}
// On vient chercher ceux qui sont prêts
function proCall(p) {
  const v = readyPro(p), n = v >= 82 ? 2 : v >= 60 ? 1 : 0; if (!n || (p.ask || 0) >= n || proNo(p)) return; p.ask = n;
  if (!p.self) { pushModal({who: p.id, cat: 'act', title: 'Une vraie licence', text: gx(p, `<p>{Il|Elle} a posé ses médailles sur la table, une par une. « ${recTx(p)} chez les amateurs. Je veux passer pro. Avec toi. »</p>`), choices: [{l: 'En parler sérieusement', s: 'Passer pro', hot: 1, f: () => proModal(p)}, {l: '« Pas encore »', s: 'Le bouton reste sur sa page', f: () => gx(p, '{Il|Elle} ramasse ses médailles. Elles tintent beaucoup, pour si peu de médailles.') + touch(p, {mood: -7, rel: -2}, 'Tu m’as dit d’attendre pour passer pro', -4)}]}); return; }
  pushModal({who2: meP(), cat: 'act', title: 'L’homme en doudoune', text: `<p>Il est venu à tes ${nFights(p)} combats. Il n’a jamais applaudi. « ${recTx(p)}, ${kosb(p) > 1 ? 'et tu finis tes combats' : 'et tu gagnes sans faire de bruit'}. Tu vas te battre combien de temps pour un sandwich ? »</p>`, choices: [{l: 'En parler sérieusement', s: 'Passer pro', hot: 1, f: () => proModal(p)}, {l: 'Pas encore envie', s: 'Le bouton reste dans l’onglet Combat', f: () => 'Il hoche la tête. Il finit ton sandwich.'}]});
}
function amCard(f) {
  if (!isAm(f)) return ''; const v = readyPro(f), i = Math.min(2, f.cups || 0), J = f.mate;
  return card('Chez les amateurs', `${gauge(f.g === 'f' ? 'Prête pro' : 'Prêt pro', v, 0, readyT(v, f.g))}<p class="mut sm">${J ? 'Josy décidera du bon moment pour passer pro.' : 'Rounds de trois minutes, gros gants, moins de blessures. Et zéro oseille.'}</p>${J ? '' : `<div class="acts">${actB('cup', CUPS[i].n, 'Demi-finale, finale, ceinture', {k: f.id, dis: cupNo(f)})}${actB('pro', 'Passer pro', 'Bilan à 0-0, vraies bourses', {k: f.id, dis: proNo(f)})}</div>`}`);
}
// Anciennes parties : on sépare les deux bilans avec l'historique des combats
function splitOld(p) {
  if (!p || p.pro != null) return; const H = p.hist || [], A = H.filter(h => h.lg === 'quart' && !h.park), n0 = (p.w || 0) + (p.l || 0); if (!(p.lg || p.top || H.some(h => !h.park && h.lg !== 'quart') || n0 > 23 || (!p.self && (n0 > 5 || rate(p) > 36)))) { p.pro = 0; return; }
  const n = g => A.filter(g).length, a = {w: n(h => h.w > 0), l: n(h => h.w < 0), d: n(h => !h.w), ko: n(h => h.w > 0 && /^K/.test(h.h)), sb: n(h => h.w > 0 && /^sou/i.test(h.h)), cups: 0}; for (const k of ['w', 'l', 'd', 'ko', 'sb']) { a[k] = Math.min(a[k], p[k] || 0); p[k] = (p[k] || 0) - a[k]; } p.am = a; p.pro = 1;
}
