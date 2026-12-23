'use strict';
// ===================== DÉMARRAGE, CLOUD, RECHARGEMENT =====================
window.addEventListener('error', e => { try { toast('Oups : ' + (e.message || 'erreur inconnue')); } catch (x) {} });
document.getElementById('metaux').innerHTML = METALS;
function boot(data) {
  try {
    if (data && data.s) { const o = ensure(data.s); if (o) { S = o; SLOT = data.slot || SLOT; } }
    if (!S) { const o = readSlot(SLOT); if (o) S = o; }
  } catch (e) { S = null; }
  VIEW = S && !(data && data.view === 'start') ? 'game' : 'start'; if (data && data.ng) Object.assign(NG, data.ng);
  if (S && !S.tab) S.tab = 'home'; CLOUD.s0 = S ? S.savedAt || 0 : 0;
  render();
  initCloud();
}
async function initCloud() {
  if (!window.claude || !window.claude.use) return;
  CLOUD.state = 'loading';
  const to = setTimeout(() => { if (CLOUD.state === 'loading') CLOUD.state = 'off'; }, 10000);
  try {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]), id = db && user ? await user.id() : null;
    if (!db || !id) CLOUD.state = 'off';
    else { CLOUD.db = db; CLOUD.id = id; cloudMerge(await Promise.all([1, 2, 3].map(cloudRead))); }
  } catch (e) { CLOUD.state = 'off'; }
  clearTimeout(to);
}
// attend la réponse sûre du compte, pas une vieille copie ; null si elle n'arrive pas
function cloudRead(n) {
  return new Promise(res => {
    let off = null, done = false; const fin = v => { if (done) return; done = true; if (off) off(); res(v); };
    setTimeout(() => fin(null), 60000);
    try {
      off = cdoc(n).onSnapshot(s => { if (s.metadata && s.metadata.fromCache) return; if (!s.exists) fin({o: null}); else unpack(s.data()).then(o => fin(o ? {o} : null), () => fin(null)); }, () => fin(null));
      if (done && off) off();
    } catch (e) { fin(null); }
  });
}
const whenIdle = f => { const a = document.activeElement; if (GM || Q.length || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) setTimeout(() => whenIdle(f), 400); else f(); };
function cloudMerge(got) {
  const live = VIEW === 'game' && S, N3 = [1, 2, 3], str = o => JSON.stringify(o); let moved = 0, ahead = null;
  N3.forEach(n => { const g = got[n - 1]; if (!g) return; CLOUD.ok[n] = 1; if (g.o && g.o.gid === CLOUD.wiped[n]) { if (!localRead(n)) cdel(n); } else CLOUD.saves[n] = g.o; });
  N3.forEach(n => {
    if (!CLOUD.ok[n]) return; const cur = live && n === SLOT, a = cur ? S : localRead(n), c = CLOUD.saves[n];
    if (!a) return; if (!c) { cloudWrite(n, str(a)); return; }
    if (a.gid !== c.gid && !c.over) {   // deux parties différentes au même endroit : on garde les deux
      const m = N3.find(k => CLOUD.ok[k] && !localRead(k) && !CLOUD.saves[k]); if (!m) { CLOUD.ok[n] = 0; return; }
      try { localStorage.setItem(SKEY(m), str(a)); localStorage.removeItem(SKEY(n)); if (cur) localStorage.setItem(SLOTKEY, String(m)); } catch (e) {}
      if (cur) { SLOT = m; moved = n; } cloudWrite(m, str(a)); return;
    }
    if (a.gid === c.gid && a.savedAt === c.savedAt) { CLOUD.saves[n] = null; CLOUD.last[n] = str(a); return; }
    if (a.gid === c.gid && c.savedAt > (cur ? CLOUD.s0 : a.savedAt || 0) && (!cur || a.savedAt === CLOUD.s0 || c.t > a.t)) { if (cur) { ahead = c; CLOUD.ok[n] = 0; } return; }
    CLOUD.saves[n] = null; cloudWrite(n, str(a));
  });
  if (N3.some(n => CLOUD.ok[n]) || ahead) CLOUD.state = 'on'; else CLOUD.state = 'off';
  if (ahead) { const n = SLOT; whenIdle(() => { if (SLOT === n && VIEW === 'game') { jukeStop(); S = ahead; CLOUD.ok[n] = 1; CLOUD.saves[n] = null; try { localStorage.setItem(SKEY(n), str(S)); } catch (e) {} render(); toTop(); toast('Partie plus avancée récupérée depuis ton compte'); } else { CLOUD.saves[n] = ahead; CLOUD.ok[n] = 1; } }); return; }
  if (moved) toast('Ton autre partie est à l’emplacement ' + moved + ', celle-ci passe au ' + SLOT);
  if (VIEW === 'start') {
    const best = N3.filter(n => CLOUD.saves[n]).sort((a, b) => (CLOUD.saves[b].savedAt || 0) - (CLOUD.saves[a].savedAt || 0))[0], fresh = str(NG) === NG0;
    if (!NG.slot && readSlot(SLOT)) NG.slot = N3.find(n => !readSlot(n));
    whenIdle(() => { if (VIEW !== 'start') return; if (!S && best && fresh && str(Object.assign({}, NG, {slot: undefined})) === NG0) { SLOT = best; S = readSlot(best); VIEW = 'game'; try { localStorage.setItem(SLOTKEY, String(best)); } catch (e) {} render(); toTop(); toast('Partie récupérée depuis ton compte'); } else render(true); });
  } else if (!GM && !Q.length) render(true);
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'hidden') return;
  if (S && VIEW === 'game' && CLOUD.ok[SLOT]) { clearTimeout(CLOUD.timer); CLOUD.tslot = 0; cloudWrite(SLOT, JSON.stringify(S)); }
  try { jukeStop(); } catch (e) {}
});
try { if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => ({slot: SLOT, s: S, ng: NG, view: VIEW})); } catch (e) {}
{
  const hot = window.claude && window.claude.hot;
  if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});
}
