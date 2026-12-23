'use strict';
// ===================== LE MOTEUR DE MUSIQUE : tout est fabriqué par le jeu, sans aucun fichier son =====================
// Chaque son a une graine : la même graine redonne toujours la même instru et la même voix.
const AU = {c: null, m: null, an: null, nb: null, mus: true, fx: true};
try { AU.mus = localStorage.getItem('empire-mma-mus') !== '0'; AU.fx = localStorage.getItem('empire-mma-fx') !== '0'; } catch (e) {}
const SR = 44100, OAC = typeof window !== 'undefined' ? window.OfflineAudioContext || window.webkitOfflineAudioContext : null;
// à appeler pendant un geste : les téléphones refusent le son avant
function auGo(music) {
  if (typeof window === 'undefined') return null; const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
  try {
    if (navigator.audioSession) navigator.audioSession.type = music || JK.t ? 'playback' : 'ambient';
    if (!AU.c) {
      const c = AU.c = new A(), k = c.createDynamicsCompressor(); k.threshold.value = -10; k.ratio.value = 5; k.attack.value = 0.004; k.release.value = 0.16;
      AU.m = c.createGain(); AU.m.gain.value = 0.9; AU.an = c.createAnalyser(); AU.an.fftSize = 256; AU.an.smoothingTimeConstant = 0.72; AU.m.connect(k); k.connect(AU.an); AU.an.connect(c.destination);
      AU.nb = noiseBuf(c, 1.5);
    }
    if (AU.c.state !== 'running') AU.c.resume();
    return AU.c;
  } catch (e) { AU.c = null; return null; }
}
function noiseBuf(c, s, seed) { const b = c.createBuffer(1, Math.ceil(c.sampleRate * s), c.sampleRate), d = b.getChannelData(0), r = seed ? rng(seed) : Math.random; for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1; return b; }
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
let TANH = null; const tanhC = () => { if (!TANH) { TANH = new Float32Array(1024); for (let i = 0; i < 1024; i++) TANH[i] = Math.tanh((i / 511.5 - 1) * 2.4); } return TANH; };

// ---------- Les instruments : c = contexte, o = sortie, t = instant, f = fréquence, d = durée, v = volume ----------
function tone(c, o, t, f, d, v, type, a, to) { if (f > 17500) return; const x = c.createOscillator(), g = c.createGain(); x.type = type || 'sine'; x.frequency.setValueAtTime(f, t); if (to) x.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (a || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); x.connect(g); g.connect(o); x.start(t); x.stop(t + d + 0.02); return x; }
function hiss(c, o, t, d, v, type, f, q) { const s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = c._nb || AU.nb; s.loop = true; l.type = type || 'highpass'; l.frequency.value = f || 3000; l.Q.value = q || 0.7; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(l); l.connect(g); g.connect(o); s.start(t, (t * 7.31) % 1); s.stop(t + d + 0.02); }
function ksBuf(c, f, d, damp) { const n = Math.ceil(SR * d), b = c.createBuffer(1, n, SR), y = b.getChannelData(0), N = Math.max(2, Math.round(SR / f)), r = rng('ks' + Math.round(f)); let p = 0; for (let i = 0; i < N; i++) { const w = r() * 2 - 1; p = p * 0.45 + w * 0.55; y[i] = p; } for (let i = N; i < n; i++) y[i] = damp * 0.5 * (y[i - N] + y[Math.max(0, i - N - 1)]); return b; }
function sawPad(c, o, t, f, d, v, det, lp, at, rel, env) { const l = c.createBiquadFilter(), g = c.createGain(); l.type = 'lowpass'; l.Q.value = 0.8; if (env) { l.frequency.setValueAtTime(env[0], t); l.frequency.exponentialRampToValueAtTime(env[1], t + env[2]); } else l.frequency.value = lp; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.setValueAtTime(v, Math.max(t + at, t + d - rel)); g.gain.linearRampToValueAtTime(0.0001, t + d + rel); for (const k of det) { const x = c.createOscillator(); x.type = 'sawtooth'; x.frequency.value = f; x.detune.value = k; x.connect(l); x.start(t); x.stop(t + d + rel + 0.02); } l.connect(g); g.connect(o); }
const INS = {
  piano: {n: 'Piano triste', k: 'ch', f: (c, o, t, f, d, v) => { for (const [r, g, k] of [[1, 1, 1.9], [2.002, 0.4, 1.3], [3.004, 0.17, 0.9], [4.01, 0.08, 0.5]]) tone(c, o, t, f * r, Math.min(3, k * Math.pow(260 / f, 0.35)), v * g * 0.34, 'sine', 0.003); hiss(c, o, t, 0.02, v * 0.03, 'bandpass', 2400, 1); }},
  cloche: {n: 'Cloches glacées', k: 'arp', f: (c, o, t, f, d, v) => { f *= 2; const x = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(), g = c.createGain(); x.frequency.value = f; m.frequency.value = f * 3.51; mg.gain.setValueAtTime(f * 1.7, t); mg.gain.exponentialRampToValueAtTime(1, t + 0.5); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.2, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3); m.connect(mg); mg.connect(x.frequency); x.connect(g); g.connect(o); x.start(t); m.start(t); x.stop(t + 1.35); m.stop(t + 1.35); }},
  guitare: {n: 'Guitare de plage', k: 'arp', f: (c, o, t, f, d, v) => { const s = c.createBufferSource(), g = c.createGain(), k = 'g' + Math.round(f); c._ks = c._ks || {}; s.buffer = c._ks[k] || (c._ks[k] = ksBuf(c, f, 1.5, 0.994)); g.gain.setValueAtTime(v * 0.62, t); g.gain.setTargetAtTime(0, t + Math.max(0.2, d * 1.4), 0.09); s.connect(g); g.connect(o); s.start(t); s.stop(t + 1.5); }},
  flute: {n: 'Flûte louche', k: 'lead', f: (c, o, t, f, d, v) => { f *= 2; const x = c.createOscillator(), y = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), g = c.createGain(); x.type = 'triangle'; x.frequency.setValueAtTime(f * 0.985, t); x.frequency.linearRampToValueAtTime(f, t + 0.05); y.frequency.value = f * 2; const yg = c.createGain(); yg.gain.value = 0.16; l.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.011, t + 0.3); l.connect(lg); lg.connect(x.frequency); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.24, t + 0.05); g.gain.setValueAtTime(v * 0.24, t + Math.max(0.06, d - 0.06)); g.gain.linearRampToValueAtTime(0.0001, t + d + 0.05); x.connect(g); y.connect(yg); yg.connect(g); g.connect(o); for (const q of [x, y, l]) { q.start(t); q.stop(t + d + 0.07); } hiss(c, o, t, Math.min(0.16, d), v * 0.05, 'bandpass', f * 2, 2); }},
  cordes: {n: 'Violons de série télé', k: 'pad', f: (c, o, t, f, d, v) => sawPad(c, o, t, f, d, v * 0.085, [-9, 0, 8], 2100, 0.12, 0.2)},
  orgue: {n: 'Orgue de cathédrale', k: 'ch', f: (c, o, t, f, d, v) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.13, t + 0.012); g.gain.setValueAtTime(v * 0.13, t + Math.max(0.02, d - 0.05)); g.gain.linearRampToValueAtTime(0.0001, t + d + 0.08); for (const [r, a] of [[0.5, 0.6], [1, 1], [2, 0.7], [3, 0.35], [4, 0.28], [6, 0.12]]) { const x = c.createOscillator(), h = c.createGain(); x.frequency.value = f * r; h.gain.value = a; x.connect(h); h.connect(g); x.start(t); x.stop(t + d + 0.1); } g.connect(o); }},
  laser: {n: 'Synthé laser', k: 'arp', f: (c, o, t, f, d, v) => sawPad(c, o, t, f, Math.min(0.22, d), v * 0.15, [-12, 11], 0, 0.004, 0.09, [6200, 620, 0.2])},
  choeur: {n: 'Chœurs du dimanche', k: 'pad', f: (c, o, t, f, d, v) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.34, t + 0.16); g.gain.setValueAtTime(v * 0.34, t + Math.max(0.17, d - 0.15)); g.gain.linearRampToValueAtTime(0.0001, t + d + 0.22); for (const [F, q, a] of [[680, 7, 1], [1120, 9, 0.6], [2650, 11, 0.22]]) { const b = c.createBiquadFilter(), h = c.createGain(); b.type = 'bandpass'; b.frequency.value = F; b.Q.value = q; h.gain.value = a; for (const k of [-10, 9]) { const x = c.createOscillator(); x.type = 'sawtooth'; x.frequency.value = f; x.detune.value = k; x.connect(b); x.start(t); x.stop(t + d + 0.25); } b.connect(h); h.connect(g); } g.connect(o); }},
  boite: {n: 'Boîte à musique', k: 'arp', f: (c, o, t, f, d, v) => { f *= 2; tone(c, o, t, f, 0.9, v * 0.24, 'sine', 0.002); tone(c, o, t, f * 2.76, 0.28, v * 0.09, 'sine', 0.002); tone(c, o, t, f * 5.4, 0.1, v * 0.05, 'sine', 0.001); }},
  cuivres: {n: 'Cuivres de péplum', k: 'stab', f: (c, o, t, f, d, v) => sawPad(c, o, t, f, d * 0.8, v * 0.105, [-8, 0, 7], 0, 0.03, 0.08, [420, 2700, 0.09])},
  rhodes: {n: 'Piano électrique', k: 'ch', f: (c, o, t, f, d, v) => { const x = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(), g = c.createGain(); x.frequency.value = f; m.frequency.value = f; mg.gain.setValueAtTime(f * 1.3, t); mg.gain.exponentialRampToValueAtTime(f * 0.15, t + 0.7); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.26, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.1); m.connect(mg); mg.connect(x.frequency); x.connect(g); g.connect(o); x.start(t); m.start(t); x.stop(t + 2.15); m.stop(t + 2.15); tone(c, o, t, f * 14, 0.07, v * 0.016, 'sine', 0.001); }},
  harpe: {n: 'Harpe de spa', k: 'arp', f: (c, o, t, f, d, v) => { const s = c.createBufferSource(), g = c.createGain(), l = c.createBiquadFilter(), k = 'h' + Math.round(f); c._ks = c._ks || {}; s.buffer = c._ks[k] || (c._ks[k] = ksBuf(c, f * 2, 1.7, 0.9975)); l.type = 'lowpass'; l.frequency.value = 3400; g.gain.value = v * 0.5; s.connect(l); l.connect(g); g.connect(o); s.start(t); s.stop(t + 1.7); }}
};
const IKEYS = Object.keys(INS);
const DR = {
  kick: (c, o, t, v, k) => { tone(c, o, t, k || 165, 0.28, 0.95 * v, 'sine', 0.002, 46); hiss(c, o, t, 0.012, 0.22 * v, 'highpass', 2200); },
  snare: (c, o, t, v) => { hiss(c, o, t, 0.18, 0.5 * v, 'highpass', 1700); tone(c, o, t, 210, 0.11, 0.42 * v, 'triangle', 0.002, 150); },
  clap: (c, o, t, v) => { for (const a of [0, 0.011, 0.023]) hiss(c, o, t + a, 0.03, 0.34 * v, 'bandpass', 1500, 1.1); hiss(c, o, t + 0.032, 0.17, 0.36 * v, 'bandpass', 1500, 0.7); hiss(c, o, t + 0.02, 0.1, 0.16 * v, 'highpass', 5200); },
  rim: (c, o, t, v) => { tone(c, o, t, 1720, 0.03, 0.3 * v, 'triangle', 0.001); tone(c, o, t, 860, 0.045, 0.24 * v, 'square', 0.001); },
  snap: (c, o, t, v) => { hiss(c, o, t, 0.022, 0.4 * v, 'bandpass', 2700, 3); hiss(c, o, t + 0.009, 0.1, 0.2 * v, 'bandpass', 2100, 2.4); },
  hat: (c, o, t, v) => hiss(c, o, t, 0.04, 0.4 * v, 'highpass', 7600), ohat: (c, o, t, v) => hiss(c, o, t, 0.22, 0.29 * v, 'highpass', 6900), shk: (c, o, t, v) => hiss(c, o, t, 0.06, 0.25 * v, 'bandpass', 7000, 0.9),
  conga: (c, o, t, v) => tone(c, o, t, 330, 0.17, 0.42 * v, 'sine', 0.002, 205), congb: (c, o, t, v) => tone(c, o, t, 235, 0.22, 0.45 * v, 'sine', 0.002, 150), tom: (c, o, t, v) => tone(c, o, t, 150, 0.26, 0.5 * v, 'sine', 0.002, 82),
  spr: (c, o, t, v) => { tone(c, o, t, 620, 0.07, 0.13 * v, 'triangle', 0.004, 980); tone(c, o, t + 0.08, 940, 0.06, 0.11 * v, 'triangle', 0.004, 600); }
};
// noms des kits et des basses, par style
const KITS = {
  trap: ['Le classique', 'La mitraillette', 'Le minimal'], drill: ['Le verglas', 'Le hachoir', 'La cage d’escalier'], boom: ['Le poussiéreux', 'Le bancal', 'Le balai'], plan: ['Le coton', 'Le pouls', 'La pluie'],
  afro: ['Le soleil', 'Le marché', 'La piste'], jers: ['Le ressort', 'Le sommier', 'La trotteuse'], club: ['Le quatre temps', 'Le hangar', 'La tribu'], rnb: ['Le satin', 'Le claquement', 'Le velours']
};
const BASS = {
  trap: ['L’enclume', 'La sirène', 'Le caoutchouc'], drill: ['La glissade', 'Le toboggan', 'Le tremblement'], boom: ['La contrebasse', 'Le pas de loup', 'La cave'], plan: ['Le fond de l’eau', 'L’écho', 'Le souffle'],
  afro: ['Le hamac', 'Le rebond', 'La braise'], jers: ['Le pogo', 'Le sprint', 'Le plancher'], club: ['Le contretemps', 'Le rouleau', 'Le néon'], rnb: ['La caresse', 'La marche lente', 'Le canapé']
};
const PTN = {   // k grosse caisse, s caisse claire, h charley, o ouvert, p percus : pas de 0 à 15, une ligne par mesure
  trap: [{k: [[0, 7, 10], [0, 10, 13]], s: [[8], [8]], h: 2, r: 0.5}, {k: [[0, 3, 10], [0, 6, 10, 11]], s: [[8], [8, 15]], h: 1, r: 0.9}, {k: [[0, 10], [0, 11]], s: [[8], [8]], h: 4, r: 0.3, o: [14], sn: 'rim'}],
  drill: [{k: [[0, 6], [2, 10]], s: [[8], [12]], h: 'd', r: 0.7}, {k: [[0, 3, 10], [0, 7, 14]], s: [[8], [12]], h: 'd', r: 1, p: [5, 13]}, {k: [[0, 10], [3, 8]], s: [[8], [14]], h: 'd', r: 0.4, sn: 'rim'}],
  boom: [{k: [[0, 7, 10], [0, 2, 10]], s: [[4, 12], [4, 12]], h: 2, sw: 0.16}, {k: [[0, 3, 9], [0, 7, 10, 11]], s: [[4, 12], [4, 12, 15]], h: 2, sw: 0.22, o: [14]}, {k: [[0, 10], [0, 8]], s: [[4, 12], [4, 12]], h: 1, sw: 0.18, sn: 'rim', shk: 1}],
  plan: [{k: [[0, 10], [0, 7]], s: [[8], [8]], h: 2, r: 0.2, soft: 1}, {k: [[0, 4, 8, 12], [0, 4, 8, 12]], s: [[8], [8]], h: 4, soft: 1, o: [6, 14]}, {k: [[0], [0, 11]], s: [[8], [8]], h: 1, soft: 1, sn: 'rim', shk: 1}],
  afro: [{k: [[0, 4, 8, 12], [0, 4, 8, 12]], s: [[3, 6, 11, 14], [3, 6, 11, 14]], h: 0, shk: 1, sn: 'rim', p: [2, 7, 10, 15]}, {k: [[0, 6, 8], [0, 6, 8, 14]], s: [[4, 12], [4, 12]], h: 0, shk: 1, sn: 'snare', p: [3, 5, 10, 13]}, {k: [[0, 4, 8, 12], [0, 4, 8, 12]], s: [[3, 6, 10, 12], [3, 6, 10, 14]], h: 2, sn: 'clap', p: [1, 7, 9, 15]}],
  jers: [{k: [[0, 4, 8, 11, 14], [0, 4, 8, 11, 14]], s: [[4, 12], [4, 12]], h: 2, sn: 'clap', o: [2, 10], spr: 1}, {k: [[0, 4, 8, 11, 14], [0, 3, 6, 11, 14]], s: [[4, 12], [4, 12]], h: 1, sn: 'clap', spr: 2}, {k: [[0, 3, 6, 9, 12], [0, 4, 8, 11, 14]], s: [[8], [8, 12]], h: 2, sn: 'snare', o: [14]}],
  club: [{k: [[0, 4, 8, 12], [0, 4, 8, 12]], s: [[4, 12], [4, 12]], h: 0, sn: 'clap', o: [2, 6, 10, 14], shk: 1}, {k: [[0, 4, 8, 12], [0, 4, 8, 12]], s: [[4, 12], [4, 12]], h: 1, sn: 'clap', o: [2, 6, 10, 14], p: [3, 6, 11, 14]}, {k: [[0, 4, 8, 12], [0, 4, 8, 12]], s: [[12], [12]], h: 0, sn: 'clap', shk: 1, o: [2, 10], tm: 1, p: [2, 5, 7, 10, 13]}],
  rnb: [{k: [[0, 7, 10], [0, 6, 10]], s: [[4, 12], [4, 12]], h: 2, sn: 'snap', soft: 1}, {k: [[0, 3, 10], [0, 7, 10]], s: [[4, 12], [4, 12]], h: 1, sn: 'clap', soft: 1, r: 0.3}, {k: [[0, 10], [0, 9]], s: [[4, 12], [4, 12]], h: 2, sn: 'rim', soft: 1, shk: 1, sw: 0.12}]
};
const PROGS = {min: [[0, 8, 3, 10], [0, 5, 8, 7], [0, 0, 8, 7], [0, 10, 8, 7], [0, 3, 10, 5], [0, 8, 10, 0]], sol: [[8, 10, 0, 0], [3, 10, 0, 8], [0, 8, 3, 10], [8, 3, 10, 0]]};
const triad = d => ({0: [0, 3, 7], 3: [3, 7, 10], 5: [5, 8, 12], 7: [7, 10, 14], 8: [8, 12, 15], 10: [10, 14, 17]}[d] || [d, d + 3, d + 7]);
const PENT = [0, 3, 5, 7, 10], NATU = [0, 2, 3, 5, 7, 8, 10];
const scaleAt = (sc, i) => sc[((i % sc.length) + sc.length) % sc.length] + 12 * Math.floor(i / sc.length);

// ---------- La partition d'un son ----------
const MST = {trap: [136, 146], drill: [140, 145], boom: [86, 94], plan: [122, 132], afro: [100, 108], jers: [136, 142], club: [124, 128], rnb: [68, 78]};   // style et tempo
function beatOf(t) {
  const st = MST[t.st] ? t.st : 'trap', r = rng('bt' + (t.seed || t.id)), q = MST[st], lead = {trap: ['cloche', 'piano', 'flute', 'choeur'], drill: ['cordes', 'piano', 'choeur', 'cloche'], boom: ['piano', 'rhodes', 'cuivres', 'orgue'], plan: ['cordes', 'choeur', 'harpe', 'rhodes'], afro: ['guitare', 'boite', 'flute', 'laser'], jers: ['cloche', 'laser', 'boite', 'choeur'], club: ['laser', 'piano', 'orgue', 'cuivres'], rnb: ['rhodes', 'guitare', 'harpe', 'choeur']}[st];
  const a = r(), b = r(), c = r(), d = r(), e = r();
  return {st, seed: String(t.seed || t.id), k: t.k != null ? t.k : Math.floor(a * 3), b: t.b != null ? t.b : Math.floor(b * 3), l: INS[t.l] ? t.l : lead[Math.floor(c * 4)], bpm: t.bpm || Math.round(q[0] + d * (q[1] - q[0])), root: t.root || 45 + Math.floor(e * 9), th: t.th || 'ego', prog: null};
}
function score(B) {
  const r = rng('sc' + B.seed), sun = ['afro', 'club', 'jers'].includes(B.st) || B.th === 'fete', P = sun ? PROGS.sol : PROGS.min, prog = B.prog || P[Math.floor(r() * P.length)], bar = 240 / B.bpm, st = bar / 16;
  return {bar, st, prog, dur: bar * 4, r};
}
// ---------- Batterie ----------
function drawDrums(c, o, B) {
  const X = score(B), r = rng('dr' + B.seed + B.k), P = PTN[B.st][B.k], sof = P.soft ? 0.72 : 1, sw = (P.sw || 0) * X.st * 2, at = (b, s) => b * X.bar + s * X.st + (s % 4 === 2 ? sw : s % 2 ? sw * 0.6 : 0) + 0.004;
  const bus = c.createGain(); bus.gain.value = 0.92; bus.connect(o); const wet = c.createGain(); wet.gain.value = P.soft ? 0.3 : 0.11; wet.connect(verb(c, o, 0.9));
  for (let b = 0; b < 4; b++) {
    const sn = P.sn || (['trap', 'drill'].includes(B.st) ? 'clap' : 'snare');
    for (const s of P.k[b % 2]) DR.kick(c, bus, at(b, s), (s === 0 ? 1 : 0.86) * sof, B.st === 'club' || B.st === 'jers' ? 190 : 150);
    for (const s of P.s[b % 2]) { DR[sn](c, bus, at(b, s), (s === 15 ? 0.4 : 1) * sof); DR[sn](c, wet, at(b, s), 0.8 * sof); if (sn === 'clap' && B.st === 'trap') DR.snare(c, bus, at(b, s), 0.5); }
    if (P.h === 'd') { for (const s of [0, 3, 6, 8, 11, 14]) DR.hat(c, bus, at(b, s), s % 8 ? 0.8 : 1.1); if (r() < P.r) { const s = r() < 0.5 ? 14 : 6; for (let i = 0; i < 6; i++) DR.hat(c, bus, at(b, s) + i * X.st / 3, 0.35 + i * 0.09); } }
    else if (P.h) { for (let s = 0; s < 16; s += P.h) DR.hat(c, bus, at(b, s), (s % 4 ? 0.62 : 1) * (0.85 + r() * 0.3) * sof); if (P.r && r() < P.r + (b % 2 ? 0.2 : 0)) { const s = [6, 10, 12, 14][Math.floor(r() * 4)], n = r() < 0.5 ? 4 : 6; for (let i = 0; i < n; i++) DR.hat(c, bus, at(b, s) + i * X.st * 2 / n, 0.4 + (i / n) * 0.5); } }
    for (const s of P.o || []) DR.ohat(c, bus, at(b, s), sof);
    if (P.shk) for (let s = 0; s < 16; s++) DR.shk(c, bus, at(b, s), (s % 4 === 2 ? 1.1 : s % 2 ? 0.55 : 0.8));
    for (const s of P.p || []) if (r() < 0.82) DR[P.tm ? 'tom' : r() < 0.5 ? 'conga' : 'congb'](c, bus, at(b, s), 0.7);
    if (P.spr) { DR.spr(c, bus, at(b, 2), 1); if (P.spr > 1) DR.spr(c, bus, at(b, 10), 0.8); }
  }
  if (B.st === 'boom') { const n = c.createBufferSource(), g = c.createGain(), l = c.createBiquadFilter(); n.buffer = c._nb; n.loop = true; l.type = 'bandpass'; l.frequency.value = 2600; l.Q.value = 0.4; g.gain.value = 0.011; n.connect(l); l.connect(g); g.connect(o); n.start(0); n.stop(X.dur); for (let i = 0; i < 26; i++) hiss(c, o, r() * X.dur, 0.004, 0.05 + r() * 0.1, 'highpass', 3200); }
}
// ---------- Basse ----------
function drawBass(c, o, B) {
  const X = score(B), r = rng('ba' + B.seed + B.b), P = PTN[B.st][B.k], sh = c.createWaveShaper(), g0 = c.createGain(), lp = c.createBiquadFilter(); sh.curve = tanhC(); lp.type = 'lowpass'; lp.frequency.value = ['trap', 'drill', 'jers'].includes(B.st) ? 900 : 620; g0.gain.value = 0.72; sh.connect(lp); lp.connect(g0); g0.connect(o); { const dr = c.createGain(), s2 = c.createWaveShaper(), hb = c.createBiquadFilter(), lb = c.createBiquadFilter(), gh = c.createGain(), as = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; as[i] = Math.tanh(x * 5 + 0.35) - 0.336; } dr.gain.value = 1.4; s2.curve = as; hb.type = 'highpass'; hb.frequency.value = 125; lb.type = 'lowpass'; lb.frequency.value = 1300; gh.gain.value = ['plan', 'rnb'].includes(B.st) ? 0.2 : 0.34; sh.connect(dr); dr.connect(s2); s2.connect(hb); hb.connect(lb); lb.connect(gh); gh.connect(o); }
  const N = (t, m, d, v, to) => { if (RN) RN.push([t, m, d]); const f = mtof(m), x = c.createOscillator(), g = c.createGain(); x.type = B.st === 'boom' || B.st === 'club' ? 'triangle' : 'sine'; x.frequency.setValueAtTime(f * 1.02, t); x.frequency.exponentialRampToValueAtTime(f, t + 0.03); if (to) { x.frequency.setValueAtTime(f, t + d * 0.55); x.frequency.exponentialRampToValueAtTime(mtof(to), t + d * 0.86); } g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.setTargetAtTime(v * 0.6, t + 0.05, 0.25); g.gain.setTargetAtTime(0.0001, t + d - 0.03, 0.02); x.connect(g); g.connect(sh); x.start(t); x.stop(t + d + 0.12); };
  const low = m => { while (m > 41) m -= 12; while (m < 29) m += 12; return m; };
  for (let b = 0; b < 4; b++) {
    const R0 = low(B.root + X.prog[b]), T0 = b * X.bar;
    if (['trap', 'drill', 'plan', 'rnb'].includes(B.st)) {
      const k = P.k[b % 2].slice(); if (B.b === 2 && k.length > 2) k.splice(1, 1);
      k.forEach((s, i) => { const nx = i < k.length - 1 ? k[i + 1] : 16, d = (nx - s) * X.st * (B.b === 2 ? 0.55 : 0.97), gl = B.st === 'drill' ? (r() < (B.b === 1 ? 0.75 : 0.5)) : B.b === 1 && i === k.length - 1; N(T0 + s * X.st + 0.004, R0 + (i && r() < 0.2 ? 7 : 0), Math.max(0.14, d), B.st === 'plan' || B.st === 'rnb' ? 0.6 : 0.92, gl ? R0 + (r() < 0.5 ? 12 : r() < 0.5 ? 7 : -5) : 0); });
    } else if (B.st === 'boom') { const L = B.b === 0 ? [[0, 0, 5], [6, 0, 2], [8, 7, 3], [12, 12, 2], [14, 10, 2]] : B.b === 1 ? [[0, 0, 3], [3, 3, 2], [6, 5, 2], [8, 7, 4], [13, 5, 2]] : [[0, 0, 9], [10, 0, 5]]; for (const [s, i, d] of L) N(T0 + s * X.st + 0.004, R0 + i, d * X.st * 0.92, 0.7); }
    else if (B.st === 'club') { if (B.b === 1) for (let s = 0; s < 16; s++) { if (s % 4) N(T0 + s * X.st, R0 + (s % 8 === 7 ? 12 : 0), X.st * 0.8, 0.58); } else for (const s of B.b ? [2, 3, 6, 10, 11, 14] : [2, 6, 10, 14]) N(T0 + s * X.st, R0 + (B.b === 2 && s === 14 ? 12 : 0), X.st * 1.7, 0.72); }
    else if (B.st === 'afro') { const L = B.b === 0 ? [[0, 0, 5], [6, 0, 2], [8, 7, 4], [14, 0, 2]] : B.b === 1 ? [[0, 0, 2], [3, 0, 2], [6, 12, 2], [8, 0, 2], [11, 7, 2], [14, 10, 2]] : [[0, 0, 7], [8, 0, 3], [11, 5, 4]]; for (const [s, i, d] of L) N(T0 + s * X.st, R0 + i, d * X.st * 0.9, 0.72); }
    else { const L = B.b === 0 ? P.k[b % 2] : B.b === 1 ? [0, 2, 4, 8, 11, 14] : [0, 8]; L.forEach((s, i) => N(T0 + s * X.st, R0 + (B.b === 1 && i % 3 === 2 ? 7 : 0), X.st * (B.b === 2 ? 7 : 2.4), 0.8)); }
  }
}
// ---------- Mélodie ----------
const RHY = {arp: [[0, 3, 6, 8, 11, 14], [0, 2, 4, 6, 8, 10, 12, 14], [0, 3, 6, 9, 12, 14], [0, 2, 3, 6, 8, 11, 12, 14], [0, 4, 6, 7, 10, 12, 15]], lead: [[0, 3, 6, 12], [0, 6, 8, 14], [0, 2, 6, 10], [0, 4, 7, 12]], stab: [[0, 3, 6], [0, 6, 7], [2, 5, 8, 14], [0, 3, 10]]};
function drawLead(c, o, B) {
  const X = score(B), r = rng('le' + B.seed + B.l), I = INS[B.l], bus = c.createGain(), wet = c.createGain(); bus.gain.value = 1; const hpL = c.createBiquadFilter(); hpL.type = 'highpass'; hpL.frequency.value = 95; bus.connect(hpL); hpL.connect(o); if (B.st === 'club' || B.st === 'jers') { const P9 = PTN[B.st][B.k]; for (let b = 0; b < 4; b++) for (const s of P9.k[b % 2]) { const t = b * X.bar + s * X.st; bus.gain.setTargetAtTime(0.34, t, 0.008); bus.gain.setTargetAtTime(1, t + 0.07, 0.06); } } wet.gain.value = {plan: 0.55, rnb: 0.4, boom: 0.16}[B.st] || 0.3; bus.connect(wet); wet.connect(verb(c, o, 1.5));
  const base = B.root + (B.root < 50 ? 12 : 0), P = (t, m, d, v) => { if (RN) RN.push([t, m, d]); I.f(c, bus, t + 0.004, mtof(m), d, v); };
  if (I.k === 'pad') { for (let b = 0; b < 4; b++) { const T3 = triad(X.prog[b]); for (const m of [T3[0] - 12, T3[0], T3[1], T3[2]]) P(b * X.bar, base + m, X.bar * 0.98, m === T3[0] - 12 ? 0.6 : 0.85); } const mo = [0, 6, 10, 12], idx = [4, 3, 5, 4]; for (let b = 0; b < 4; b++) mo.forEach((s, i) => { if (r() < 0.75) P(b * X.bar + s * X.st, base + 12 + scaleAt(PENT, idx[i] + (b % 2 ? Math.floor(r() * 3) - 1 : 0) - 2), X.st * 3.2, 0.7); }); return; }
  if (I.k === 'ch') { const pt = r() < 0.5 ? [0, 6, 10] : r() < 0.5 ? [0, 3, 8, 11] : [0, 8]; for (let b = 0; b < 4; b++) { const T3 = triad(X.prog[b]); pt.forEach((s, i) => { const n = i ? T3.slice(r() < 0.5 ? 1 : 0) : [T3[0] - 12].concat(T3); n.forEach((m, j) => P(b * X.bar + s * X.st + j * 0.008, base + m, X.st * 4.5, i ? 0.55 : 0.8)); }); } }
  const L = RHY[I.k === 'ch' ? 'lead' : I.k] || RHY.arp, rh = L[Math.floor(r() * L.length)]; let w = 2 + Math.floor(r() * 3); const mot = rh.map(() => { w += Math.floor(r() * 5) - 2; w = Math.max(-1, Math.min(7, w)); return w; });
  for (let b = 0; b < 4; b++) {
    const T3 = triad(X.prog[b]);
    rh.forEach((s, i) => {
      let k = mot[i]; if (b % 2 && i >= rh.length - 2) k += r() < 0.5 ? 1 : -2; let m = I.k === 'arp' && B.st !== 'jers' && i % 2 === 0 ? T3[Math.floor(i / 2) % 3] + (i > 3 ? 12 : 0) : scaleAt(PENT, k);
      if (i === 0) m = T3[(k + 9) % 3] + (I.k === 'lead' ? 0 : 12); const nx = i < rh.length - 1 ? rh[i + 1] : 16;
      if (I.k === 'stab') for (const q of T3) P(b * X.bar + s * X.st, base + q, X.st * Math.min(3, nx - s), i ? 0.75 : 1); else P(b * X.bar + s * X.st, base + m + (I.k === 'ch' ? 12 : 0), (nx - s) * X.st, (i % 3 ? 0.72 : 1) * (I.k === 'ch' ? 0.6 : 1));
    });
  }
}
function verb(c, o, s) { const k = 'v' + s; c._rv = c._rv || {}; if (c._rv[k]) return c._rv[k]; const n = Math.ceil(SR * s), b = c.createBuffer(2, n, SR), r = rng('ir'); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (r() * 2 - 1) * Math.pow(1 - i / n, 2.7) * (i < 260 ? i / 260 : 1); } const v = c.createConvolver(), l = c.createBiquadFilter(); v.buffer = b; l.type = 'lowpass'; l.frequency.value = 4800; v.connect(l); l.connect(o); c._rv[k] = v; return v; }

// ---------- Cuisson : une couche devient une boucle parfaite (la fin de la réverbe est repliée sur le début) ----------
const BAKED = new Map(), NOTED = new Map(); let RN = null;   // RN : le carnet où chaque instrument note ce qu'il joue
const bakeK = (kind, B, V) => [kind, B.seed, B.st, B.bpm, B.root, B.k, kind === 'lead' ? B.l : kind === 'bass' ? B.b : '', kind === 'voice' ? V.map(v => v.id).join('+') : ''].join('|');
const DROW = {kick: 0, snare: 1, clap: 1, rim: 1, snap: 1, hat: 2, ohat: 2, shk: 2}; for (const k in DR) { const f = DR[k]; DR[k] = function (c, o, t) { if (RN) RN.push([t, DROW[k] == null ? 3 : DROW[k], 0.03]); return f.apply(DR, arguments); }; }
function drawL(kind, c, o, B, V) { if (kind === 'drums') drawDrums(c, o, B); else if (kind === 'bass') drawBass(c, o, B); else if (kind === 'lead') drawLead(c, o, B); }
async function bake(kind, B, V) {
  const key = bakeK(kind, B, V);
  if (BAKED.has(key)) { const v = BAKED.get(key); BAKED.delete(key); BAKED.set(key, v); return v; }
  const X = score(B), D = X.dur * (kind === 'voice' ? 2 : 1), tail = 1.6, n = Math.round(X.dur * SR) * (kind === 'voice' ? 2 : 1), ch = kind === 'lead' || kind === 'voice' ? 2 : 1;
  const c = new OAC(ch, Math.ceil((D + tail) * SR), SR); c._nb = noiseBuf(c, 1.5, 'nz'); const o = c.createGain(); o.connect(c.destination);
  drawL(kind, c, o, B, V);
  const buf = await new Promise((res, rej) => { try { c.oncomplete = e => res(e.renderedBuffer); const p = c.startRendering(); if (p && p.then) p.then(res, rej); } catch (e) { rej(e); } });
  const out = (AU.c || c).createBuffer(ch, n, SR); for (let q = 0; q < ch; q++) { const s = buf.getChannelData(q), d = out.getChannelData(q); d.set(s.subarray(0, n)); for (let i = n; i < s.length && i - n < n; i++) d[i - n] += s[i]; }
  // chaque couche est ramenée au même niveau, pour que l'équilibre reste bon d'un son à l'autre
  let e = 0, pk = 0; const d0 = out.getChannelData(0); for (let i = 0; i < n; i += 3) { e += d0[i] * d0[i]; const a = Math.abs(d0[i]); if (a > pk) pk = a; } const rms = Math.sqrt(e / (n / 3)) || 1e-4, tg = {drums: 0.135, bass: 0.142, lead: 0.066, voice: 0.105}[kind], g = Math.min(tg / rms, 0.96 / (pk || 1)); for (let q = 0; q < ch; q++) { const d = out.getChannelData(q); for (let i = 0; i < n; i++) d[i] *= g; }
  BAKED.set(key, out); while (BAKED.size > 26) BAKED.delete(BAKED.keys().next().value); return out;
}
// ---------- Le lecteur : un son à la fois ----------
const JK = {t: null, src: [], g: {}, t0: 0, B: null, tok: 0, vol: null};
function layerStart(buf, g, at, off) { const s = AU.c.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(g); s.start(at, off || 0); return s; }
async function jukePlay(t, o) {
  o = o || {}; const c = auGo(true); if (!c || !OAC || !AU.mus) { if (!AU.mus) note('La musique est coupée dans les réglages.'); return false; } jukeStop(true); const tok = ++JK.tok, B = beatOf(t); JK.t = t; JK.B = B; JK.wait = true; jukeUi();
  try {
    const P = [bake('lead', B), bake('drums', B), bake('bass', B)], [L, D, A] = await Promise.all(P); if (tok !== JK.tok) return false;
    const X = score(B), vol = c.createGain(); vol.gain.value = o.vol || 0.95; vol.connect(AU.m); const G1 = k => { const g = c.createGain(); g.connect(vol); JK.g[k] = g; return g; }, t0 = c.currentTime + 0.09; JK.vol = vol; JK.t0 = t0; JK.g = {}; JK.X = X;
    const gl = G1('lead'), gd = G1('drums'), gb = G1('bass'); JK.src = [layerStart(L, gl, t0), layerStart(D, gd, t0), layerStart(A, gb, t0)]; const drop = t0 + X.bar * (o.now ? 0 : 1);
    if (!o.now) { for (const g of [gd, gb]) { g.gain.setValueAtTime(0.0001, t0); g.gain.setValueAtTime(0.0001, drop - 0.01); g.gain.linearRampToValueAtTime(1, drop); } }
    JK.wait = false; jukeUi();
    return true;
  } catch (e) { console.error(e); if (tok === JK.tok) { JK.t = null; JK.wait = false; jukeUi(); } return false; }
}
function jukeStop(quiet) { JK.tok++; const c = AU.c; if (JK.vol && c) { const v = JK.vol, s = JK.src; try { v.gain.cancelScheduledValues(c.currentTime); v.gain.setTargetAtTime(0, c.currentTime, 0.05); } catch (e) {} setTimeout(() => { s.forEach(x => { try { x.stop(); } catch (e) {} }); try { v.disconnect(); } catch (e) {} }, 320); } JK.t = null; JK.src = []; JK.vol = null; JK.g = {}; JK.wait = false; if (!quiet) jukeUi(); }
const jukeDuck = v => { if (JK.vol && AU.c) JK.vol.gain.setTargetAtTime(v, AU.c.currentTime, 0.25); };   // la musique passe derrière la conversation
const jukeToggle = t => JK.t && JK.t.id === t.id ? (jukeStop(), false) : (jukePlay(t), true);

// ---------- La musique d'entrée : chaque combattant a la sienne, toujours la même ----------
const walkOf = p => ({id: 'wk' + p.id, seed: 'wk' + p.id + (p.wk || ''), st: Object.keys(MST)[hsh('ws' + p.id + (p.wk || '')) % 7], t: 'Entrée', an: p.n});
function jukeUi() {}

// ---------- Les bruitages ----------
const crowdS = (d, v, hi) => { const c = AU.c, t = c.currentTime, g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.18); g.gain.setValueAtTime(v, t + d * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + d); g.connect(AU.m); for (const [f, q, a] of [[900, 0.7, 0.5], [1700, 1.4, 0.5], [hi ? 3100 : 420, 1.2, 0.35]]) { const s = c.createBufferSource(), b = c.createBiquadFilter(), h = c.createGain(), l = c.createOscillator(), lg = c.createGain(); s.buffer = AU.nb; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; h.gain.value = a; l.frequency.value = 3 + f / 700; lg.gain.value = a * 0.4; l.connect(lg); lg.connect(h.gain); s.connect(b); b.connect(h); h.connect(g); s.start(t, Math.random()); s.stop(t + d); l.start(t); l.stop(t + d); } };
const SFX = {
  tap: () => { tone(AU.c, AU.m, AU.c.currentTime, 1900, 0.03, 0.07, 'triangle', 0.001); hiss(AU.c, AU.m, AU.c.currentTime, 0.012, 0.06, 'highpass', 5000); },
  ok: () => { const t = AU.c.currentTime; tone(AU.c, AU.m, t, 660, 0.12, 0.13, 'triangle'); tone(AU.c, AU.m, t + 0.06, 990, 0.18, 0.12, 'triangle'); },
  bad: () => { const t = AU.c.currentTime; tone(AU.c, AU.m, t, 190, 0.22, 0.16, 'sawtooth', 0.004, 105); },
  cash: () => { const t = AU.c.currentTime; hiss(AU.c, AU.m, t, 0.06, 0.12, 'highpass', 2500); tone(AU.c, AU.m, t + 0.05, 1568, 0.3, 0.1, 'triangle'); tone(AU.c, AU.m, t + 0.12, 2093, 0.42, 0.1, 'triangle'); },
  metal: () => { const t = AU.c.currentTime; for (const [f, a] of [[1244, 0.1], [2489 * 1.01, 0.07], [3729 * 0.99, 0.05], [5200, 0.03]]) tone(AU.c, AU.m, t, f, 1.5, a, 'sine', 0.002); },
  fan: () => { const t = AU.c.currentTime; [[392, 0], [523, 0.13], [659, 0.26], [784, 0.39], [1047, 0.56]].forEach(([f, a], i) => { for (const d of [-7, 6]) { const x = tone(AU.c, AU.m, t + a, f, i === 4 ? 1.1 : 0.2, 0.055, 'sawtooth', 0.02); x.detune.value = d; } tone(AU.c, AU.m, t + a, f / 2, i === 4 ? 1 : 0.2, 0.07, 'triangle', 0.02); }); },
  scr: () => { const t = AU.c.currentTime; hiss(AU.c, AU.m, t, 0.09, 0.2, 'bandpass', 900, 2.4); hiss(AU.c, AU.m, t + 0.1, 0.13, 0.2, 'bandpass', 2100, 2.4); tone(AU.c, AU.m, t, 340, 0.22, 0.09, 'sawtooth', 0.004, 80); },
  cheer: () => crowdS(2.2, 0.26, 1), boo: () => crowdS(1.7, 0.2, 0), clap: () => { const t = AU.c.currentTime; for (let i = 0; i < 26; i++) hiss(AU.c, AU.m, t + Math.random() * 1.5, 0.02, 0.05, 'bandpass', 1100 + Math.random() * 1500, 1.2); },
  tape: () => { const c = AU.c, t = c.currentTime; tone(c, AU.m, t, 170, 0.09, 0.3, 'sine', 0.002, 70); hiss(c, AU.m, t, 0.035, 0.24, 'bandpass', 1900, 0.9); },
  pied: () => { const c = AU.c, t = c.currentTime; tone(c, AU.m, t, 130, 0.13, 0.36, 'sine', 0.002, 52); hiss(c, AU.m, t, 0.06, 0.34, 'bandpass', 1200, 0.8); },
  cogne: () => { const c = AU.c, t = c.currentTime; tone(c, AU.m, t, 150, 0.2, 0.5, 'sine', 0.002, 38); hiss(c, AU.m, t, 0.07, 0.42, 'bandpass', 900, 0.7); hiss(c, AU.m, t + 0.01, 0.05, 0.2, 'highpass', 4200); },
  bloc: () => { const c = AU.c, t = c.currentTime; tone(c, AU.m, t, 220, 0.05, 0.14, 'triangle', 0.002, 120); hiss(c, AU.m, t, 0.03, 0.14, 'bandpass', 700, 1); },
  woosh: () => { const c = AU.c, t = c.currentTime, s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = AU.nb; l.type = 'bandpass'; l.Q.value = 1.200; l.frequency.setValueAtTime(400, t); l.frequency.exponentialRampToValueAtTime(2600, t + 0.16); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.13, t + 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); s.connect(l); l.connect(g); g.connect(AU.m); s.start(t, Math.random()); s.stop(t + 0.24); },
  chute: () => { const c = AU.c, t = c.currentTime; tone(c, AU.m, t, 95, 0.3, 0.55, 'sine', 0.002, 34); hiss(c, AU.m, t, 0.12, 0.26, 'lowpass', 520); },
  serre: () => { const c = AU.c, t = c.currentTime; for (let i = 0; i < 4; i++) hiss(c, AU.m, t + i * 0.07, 0.06, 0.08, 'bandpass', 320 + i * 60, 3); },
  gong: () => { const c = AU.c, t = c.currentTime; for (const k of [0, 0.28, 0.56]) for (const [f, a] of [[820, 0.16], [1238, 0.1], [2010, 0.06], [2790, 0.03]]) tone(c, AU.m, t + k, f, 0.9, a, 'sine', 0.002); },
  cnt: () => tone(AU.c, AU.m, AU.c.currentTime, 520, 0.09, 0.13, 'square'), go: () => tone(AU.c, AU.m, AU.c.currentTime, 1040, 0.24, 0.13, 'square'), hit: () => { const t = AU.c.currentTime; hiss(AU.c, AU.m, t, 0.03, 0.1, 'bandpass', 2400, 1.2); }
};
function sfx(k) { if (!AU.fx || !AU.c || AU.c.state !== 'running' || !SFX[k]) return; try { SFX[k](); } catch (e) {} }
function auSet(k, v) { AU[k] = v; try { localStorage.setItem('empire-mma-' + k, v ? '1' : '0'); } catch (e) {} if (k === 'mus' && !v) jukeStop(); if (v) { auGo(); setTimeout(() => sfx('ok'), 100); } }
