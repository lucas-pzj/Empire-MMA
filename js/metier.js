'use strict';
// ===================== UN MÉTIER À LA FOIS =====================
// f : combattant · g : patron de salle · o : promoteur · m : manager. On n'entraîne et on ne gère les autres que dans les métiers g et m.
const METN = {f: 'Combattant|Combattante', g: 'Patron de salle|Patronne de salle', o: 'Promoteur|Promotrice', m: 'Manager|Manageuse'};
const jobIs = k => !!S && S.job === k, coachJ = () => !S || S.job === 'g' || S.job === 'm';
const toMates = o => { for (const p of o.crew) p.mate = 1; };
// Anciennes parties : ce qui n'est plus de ton métier part au coffre, rien n'est perdu
function jobFix(o) {
  if (!o.job) { o.job = o.start === 'f' ? (o.f && !o.f.ret ? 'f' : o.org ? 'o' : o.gym ? 'g' : 'm') : o.start; }
  const V = o.vault = o.vault || {}; if (o.job !== 'g' && o.gym) { V.gym = o.gym; o.gym = null; if (o.job === 'f') o.home = 'club'; } if (o.job !== 'o' && o.org) { V.org = o.org; o.org = null; o.gala = null; }
  if (o.job !== 'f' && o.f && !o.f.ret) { o.f.ret = 1; o.f.rt = o.t; o.sched = o.sched.filter(x => x.p !== 'moi'); o.off = o.off.filter(x => x.p !== 'moi'); } if (o.job === 'f' || o.job === 'o') { const N = o.crew.filter(p => !p.mate).map(p => p.id); toMates(o); o.off = o.off.filter(x => !N.includes(x.p)); }
  if (o.job === 'm') agFix(o); else if (o.ag) { V.ag = o.ag; o.ag = null; } if (o.gym) salFix(o.gym); if (o.org) orgFix(o.org, o);
}
function setJob(k) {
  const V = S.vault = S.vault || {}; if (S.gym) V.gym = S.gym; if (S.org) V.org = S.org; if (S.ag) V.ag = S.ag; S.ag = null; S.gym = S.org = S.gala = null; S.job = k; S.staff = k === 'g' ? S.staff : {}; S.av = null; S.tab = 'home';
  if (k === 'g' || k === 'm') { for (const p of S.crew) { p.mate = 0; p.con = p.con || {pct: 12, n: 8, left: 8, t0: S.t}; p.lf = S.t; } } else { toMates(S); S.off = S.off.filter(o => o.p === 'moi'); }
  if (k === 'g') { S.home = 'club'; S.gym = V.gym || {lv: 0, adh: 14, since: S.t}; V.gym = null; ach('salle'); } if (k === 'm') { S.home = 'kebab'; S.ag = V.ag || null; V.ag = null; agFix(S); if (S.crew.length < 2) S.pros.push(mkProspect({lvl: scoutLvl()})); S.wk = BAT(); } if (k === 'o') { S.home = 'gymnase'; S.org = V.org || mkOrg('Coq Fighting'); V.org = null; orgFix(S.org, S); CSUB = 'gala'; } if (k === 'f') { S.home = 'club'; CSUB = 'cbt'; }
  logm('Nouveau métier : ' + METN[k].split('|')[S.g === 'f' ? 1 : 0].toLowerCase() + '.');
}
const nameIn = (id, ph) => `<label class="fld">Le nom<input type="text" id="${id}" data-k="n" maxlength="16" placeholder="${esc(ph)}" autocomplete="off"></label>`;
function lifeModal() {
  const V = S.vault || {}; return {who2: meP(), cat: 'gala', title: 'Ta deuxième vie', text: '<p>Lundi matin. Pas de sac, pas de gong. Le café refroidit. Tu as encore envie d’une cage, mais de l’autre côté.</p><p class="mut sm">Un seul métier à la fois.</p>', choices: [
    {l: S.g === 'f' ? 'Patronne de salle' : 'Patron de salle', s: V.gym ? 'Récupérer ' + S.gymN : 'Josy te tend les clés. « Baisse jamais le chauffage. Y en a pas. »', f: () => { setJob('g'); return {scene: 1, cat: 'gala', title: S.gymN, res: ok('Ton premier élève met ses gants à l’envers. Tu souris. Tu avais fait pareil.', {happy: 10, coaching: 14})}; }},
    {l: S.g === 'f' ? 'Promotrice' : 'Promoteur', s: V.org ? 'Reprendre ' + V.org.n : 'Ta ligue, tes combattants, tes affiches', f: () => V.org ? (setJob('o'), 'Les chaises pliantes n’ont pas bougé.') : {who2: meP(), cat: 'gala', title: 'Ta ligue', text: nameIn('ln', 'Coq Fighting'), choices: [{l: 'Déposer les statuts', s: 'Onze formulaires', f: v => { setJob('o'); S.org.n = (v.n || '').trim().slice(0, 16) || 'Coq Fighting'; S.org.pr = clamp(3 + legS(S.f || {w: 0}) / 60, 3, 28); S.org.lv = ORGL.reduce((m, x, i) => S.org.pr >= x.pr ? i : m, 0); return {scene: 1, cat: 'gala', title: S.org.n, res: ok('Ton nom de combattant ouvre des portes. Certaines grincent.'.replace('combattant', S.g === 'f' ? 'combattante' : 'combattant'), {happy: 8, tchatche: 10})}; }}]}},
    {l: S.g === 'f' ? 'Manageuse' : 'Manager', s: 'Un téléphone, une table au kebab, des poulains', f: () => { setJob('m'); return {scene: 1, cat: 'gala', title: 'Table du fond', res: ok('Le patron du Bosphore t’apporte un thé. « C’est ton bureau, maintenant. Tu consommes. »', {happy: 8, tchatche: 12})}; }}]};
}
