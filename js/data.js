'use strict';
// ===================== LES DONNÉES DU MONDE =====================
const VERSION = 1, NSLOT = 3, START_YEAR = 2027;
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

// ---------- Villes : taille du public local et niveau des loyers ----------
const CITIES = {
  romans: {n: 'Romans-sur-Isère', sc: 0.82, r: 0.62}, valence: {n: 'Valence', sc: 0.88, r: 0.72}, paris: {n: 'Paris', sc: 1.25, r: 1.5}, marseille: {n: 'Marseille', sc: 1.22, r: 1.05}, lyon: {n: 'Lyon', sc: 1.1, r: 1.1}, lille: {n: 'Lille', sc: 1.05, r: 0.95},
  toulouse: {n: 'Toulouse', sc: 1.05, r: 0.95}, bordeaux: {n: 'Bordeaux', sc: 1, r: 1.05}, nantes: {n: 'Nantes', sc: 1, r: 0.95}, strasbourg: {n: 'Strasbourg', sc: 0.98, r: 0.9}, rennes: {n: 'Rennes', sc: 0.98, r: 0.9}, montpellier: {n: 'Montpellier', sc: 1, r: 0.95}, nice: {n: 'Nice', sc: 0.95, r: 1.15}, grenoble: {n: 'Grenoble', sc: 0.95, r: 0.9}
};
const CKEYS = Object.keys(CITIES), aV = c => 'à ' + CITIES[c].n;

// ---------- Les huit qualités d'un combattant ----------
const STN = {box: 'Poings', kick: 'Pieds', lut: 'Lutte', sol: 'Sol', car: 'Cardio', pui: 'Puissance', men: 'Menton', tet: 'Mental'}, SKK = Object.keys(STN);
// ---------- Les styles ----------
const STY = {
  boxe: {n: 'Boxe', h: 'Boxeur|Boxeuse', d: 'Des mains, des esquives, et un foie adverse en danger', b: {box: 14, kick: -10, lut: -8, sol: -10, pui: 4}, sig: 'foie'},
  muay: {n: 'Muay-thaï', h: 'Boxeur thaï|Boxeuse thaï', d: 'Tibias, genoux, coudes : tout ce qui dépasse sert', b: {kick: 14, box: 4, lut: -8, sol: -10}, sig: 'coude'},
  lutte: {n: 'Lutte', h: 'Lutteur|Lutteuse', d: 'Soulever les gens, puis les reposer fort', b: {lut: 15, sol: 4, kick: -12, box: -6}, sig: 'suplex'},
  jjb: {n: 'Jiu-jitsu', h: 'Grappler|Grappleuse', d: 'Plier les gens dans le mauvais sens, avec politesse', b: {sol: 16, lut: 4, kick: -10, box: -8}, sig: 'guillo'},
  judo: {n: 'Judo', h: 'Judoka|Judoka', d: 'Quinze ans de mercredis après-midi, et des chutes parfaites', b: {lut: 10, sol: 8, kick: -12, box: -6, tet: 3}, sig: 'hanche'},
  kara: {n: 'Karaté', h: 'Karatéka|Karatéka', d: 'À distance, précis, avec un petit cri', b: {kick: 12, tet: 6, lut: -8, sol: -10, box: 2}, sig: 'retourne'},
  sambo: {n: 'Sambo', h: 'Sambiste|Sambiste', d: 'Une veste, un short, et ta cheville dans sa poche', b: {lut: 8, sol: 8, pui: 4, kick: -8, box: -4}, sig: 'jambe'},
  rue: {n: 'Bagarre', h: 'Bagarreur|Bagarreuse', d: 'Aucune technique, aucune peur, une très bonne droite', b: {pui: 12, men: 10, box: 5, lut: -4, sol: -8, car: -4}, sig: 'mandale'}
};
const STYK = Object.keys(STY), styN = p => { const a = STY[p.sty].h.split('|'); return p.g === 'f' ? a[1] : a[0]; };

// ---------- Les catégories de poids ----------
const CLS = {
  h57: {n: 'Mouches', kg: 57, g: 'h'}, h61: {n: 'Coqs', kg: 61, g: 'h'}, h66: {n: 'Plumes', kg: 66, g: 'h'}, h70: {n: 'Légers', kg: 70, g: 'h'}, h77: {n: 'Mi-moyens', kg: 77, g: 'h'}, h84: {n: 'Moyens', kg: 84, g: 'h'}, h93: {n: 'Mi-lourds', kg: 93, g: 'h'}, h120: {n: 'Lourds', kg: 120, g: 'h'},
  f52: {n: 'Pailles', kg: 52, g: 'f'}, f57: {n: 'Mouches', kg: 57, g: 'f'}, f61: {n: 'Coqs', kg: 61, g: 'f'}, f66: {n: 'Plumes', kg: 66, g: 'f'}
};
const CLK = Object.keys(CLS), clsL = k => CLS[k].n.toLowerCase() + (CLS[k].g === 'f' ? ' femmes' : ''), clsG = g => CLK.filter(k => CLS[k].g === g);

// ---------- Les ligues ----------
const LG = {
  quart: {n: 'Combats amateurs', s: 'Amateur', v: 'près de chez toi', lv: 0, q: [22, 33], p: [0, 60], c: '#6f8a5c', kind: 'gymnase', fan: 40, d: 'Un tapis, trente parents, un arbitre qui est aussi le facteur.'},
  region: {n: 'Galas régionaux', s: 'Régional', v: 'dans ta région', lv: 1, q: [32, 46], p: [350, 1500], c: '#a05a2c', kind: 'gymnase', fan: 260, d: 'Des gymnases pleins, une buvette, et un speaker qui se trompe de prénom.'},
  tri: {n: 'Ligue Tricolore', s: 'Tricolore', v: 'Paris', lv: 2, q: [46, 63], p: [2200, 11000], c: '#1f4fb2', kind: 'salle', fan: 2600, d: 'La ligue française. Fumigènes bleu-blanc-rouge, retransmission à 23 h 40.', boss: {n: 'Didier Paillette', g: 'h', age: 54, lk: {sk: 1, hr: 'cote', hc: 'blond', br: 'non', gl: 'non', top: 'costard', tc: '#1f4fb2', ch: 'non'}, hi: ['« Je t’adore. C’est combien ? »', '« Le public veut du rêve. Toi, t’es disponible samedi. »', '« On se tutoie, on se fait la bise, on signe. Dans cet ordre. »'], bio: 'Ancien présentateur télé. Il sourit même au téléphone.'}},
  zel: {n: 'Żelazo', s: 'Żelazo', v: 'Varsovie', pays: 'Pologne', lv: 3, q: [56, 73], p: [9000, 42000], c: '#8a2433', kind: 'arene', fan: 9000, nat: 'pl', d: 'Vingt mille Polonais qui chantent. On n’entend pas le gong, on le devine.', boss: {n: 'Agnieszka Stal', g: 'f', age: 47, lk: {sk: 0, hr: 'carre', hc: 'blond', br: 'non', gl: 'non', top: 'blazer', tc: '#2c2a33', ch: 'fine'}, hi: ['« Je ne plaisante pas. Quand je plaisante, je préviens. »', '« Tu as peur ? Bien. Ça se vend. »'], bio: 'Elle a rempli un stade un mardi, sous la neige.'}},
  cro: {n: 'Crown & Cage', s: 'Crown & Cage', v: 'Londres', pays: 'Angleterre', lv: 3, q: [55, 72], p: [9500, 40000], c: '#5b2a86', kind: 'arene', fan: 8500, nat: 'uk', d: 'De la bière, des chants, et un duc au premier rang.', boss: {n: 'Sir Nigel Crump', g: 'h', age: 66, lk: {sk: 0, hr: 'chauve', hc: 'gris', br: 'mous', gl: 'rondes', top: 'costard', tc: '#5b2a86', ch: 'non'}, hi: ['« Splendide. Vraiment. Personne n’est mort. »', '« Le contrat est en latin. C’est une tradition. »'], bio: 'Parapluie, chapeau, et des clauses écrites en 1911.'}},
  sel: {n: 'Selva', s: 'Selva', v: 'Rio', pays: 'Brésil', lv: 3, q: [57, 74], p: [7500, 38000], c: '#1f8a5b', kind: 'arene', fan: 11000, nat: 'br', d: 'Tout le monde a une ceinture noire, même le monsieur des glaces.', boss: {n: 'Dona Fátima', g: 'f', age: 59, lk: {sk: 3, hr: 'boucle', hc: 'noir', br: 'non', gl: 'non', top: 'blouse', tc: '#1f8a5b', ch: 'perles', er: 2}, hi: ['« Mange d’abord. On parlera d’argent après. »', '« J’ai élevé neuf champions. Dont deux à moi. »'], bio: 'Elle t’embrasse, puis elle divise ta bourse par deux.'}},
  tai: {n: 'Taiko', s: 'Taiko', v: 'Tokyo', pays: 'Japon', lv: 3, q: [57, 74], p: [11000, 46000], c: '#c23a5e', kind: 'arene', fan: 9500, nat: 'jp', d: 'Un silence religieux, puis un feu d’artifice à l’intérieur.', boss: {n: 'Maître Kuroda', g: 'h', age: 71, lk: {sk: 1, hr: 'chauve', hc: 'blanc', br: 'bouc', gl: 'non', top: 'gilet', tc: '#2c2a33', ch: 'non'}, hi: ['Il s’incline. Tu t’inclines. Il s’incline encore. La bourse baisse.', '« Le public n’applaudit pas. Il réfléchit. »'], bio: 'Personne ne l’a jamais vu cligner des yeux.'}},
  dun: {n: 'Dune', s: 'Dune', v: 'Dubaï', pays: 'Émirats', lv: 3, q: [58, 75], p: [16000, 70000], c: '#c98f1f', kind: 'arene', fan: 7000, nat: 'ma', d: 'La cage est dorée, la clim aussi. Le public arrive au troisième combat.', boss: {n: 'Nadia Qasim', g: 'f', age: 41, lk: {sk: 2, hr: 'queue', hc: 'noir', br: 'non', gl: 'fine', top: 'blazer', tc: '#c98f1f', ch: 'fine'}, hi: ['« Le combat est à 21 h 04. Pas 21 h 05. »', '« J’ai fait atterrir des avions. Vous, vous tomberez à l’heure. »'], bio: 'Ancienne pilote de ligne. Tout part à l’heure, même les K.-O.'}},
  mono: {n: 'Monolith', s: 'Monolith', v: 'Las Vegas', pays: 'États-Unis', lv: 4, q: [70, 91], p: [32000, 260000], c: '#3b3b44', kind: 'arene', fan: 60000, nat: 'us', d: 'La plus grosse ligue du monde. Tout y est grand, sauf les parts.', boss: {n: 'Preston Vault', g: 'h', age: 52, lk: {sk: 0, hr: 'degrade', hc: 'gris', br: 'b3', gl: 'soleil', top: 'costard', tc: '#1b1b1f', ch: 'non', gri: 1}, hi: ['« Je voulais acheter un hôtel. On m’a vendu une ligue. J’ai gardé les deux. »', '« Tu es une famille, pour nous. Une famille sous contrat. »', '« Combien pour ne plus jamais entendre parler de toi ? »'], bio: 'Milliardaire. Il achète des ligues comme on achète des chaussettes.'}}
};
const LK = Object.keys(LG), LKF = ['zel', 'cro', 'sel', 'tai', 'dun'];
const lgO = k => k === 'moi' ? Object.assign({n: 'Ta ligue', s: 'Ta ligue', v: '', lv: 0, q: [30, 60], p: [300, 5000], c: '#c4500a', kind: 'salle', fan: 500, d: ''}, S && S.org ? {n: S.org.n, s: S.org.n, c: S.org.c || '#c4500a', lv: Math.min(4, S.org.lv), v: CITIES[S.city].n} : {}) : k === 'duel' ? {n: 'Le grand soir', s: 'Grand soir', v: '', lv: 2, q: [30, 90], p: [4000, 900000], c: '#8c1f2c', kind: 'arene', fan: 9000, d: ''} : LG[k];
const lgIn = k => ({quart: 'chez les amateurs', region: 'dans les galas régionaux', tri: 'à la Ligue Tricolore', zel: 'au Żelazo', cro: 'au Crown & Cage', sel: 'à la Selva', tai: 'au Taiko', dun: 'au Dune', mono: 'au Monolith', duel: 'pour le grand soir'}[k] || 'chez ' + lgO(k).n);

// ---------- Les salles rivales ----------
const RG = {
  brut: {n: 'Team Brutus', v: 'Marseille', pow: 62, b: 'Rocco Brutus', g: 'h', age: 44, c: '#b3202e', lk: {sk: 1, hr: 'chauve', hc: 'noir', br: 'barbe', gl: 'non', top: 'debardeur', tc: '#b3202e', ch: 'maille'}, d: 'Chez eux, l’échauffement fait déjà des blessés.', hi: ['« Ton gars, là, il m’a souri. J’ai pas aimé. »', '« J’ai rien contre toi. J’ai juste rien pour. »', '« On va se croiser. J’ai fait exprès. »']},
  pres: {n: 'Académie Prestige', v: 'Paris 16e', pow: 74, b: 'Charles-Henri Dorval', g: 'h', age: 49, c: '#1f4fb2', lk: {sk: 0, hr: 'cote', hc: 'chatain', br: 'non', gl: 'fine', top: 'blazer', tc: '#1d234e', ch: 'non'}, d: 'Serviettes chaudes, voiturier, et les combattants des autres.', hi: ['« Votre petit est charmant. Il est sous contrat jusqu’à quand ? »', '« Je ne vole personne. J’améliore des vies. La mienne, surtout. »']},
  cave: {n: 'Les Caves', v: 'Lille', pow: 56, b: 'Ingrid Dubuisson', g: 'f', age: 38, c: '#3f4a3a', lk: {sk: 0, hr: 'crete', hc: 'rouge', br: 'non', gl: 'non', top: 'cuir', tc: '#23253a', ch: 'maille', tat: 'barre'}, d: 'Deuxième sous-sol, pas de réseau, pas de pitié, très bonne soupe.', hi: ['« J’ai vu ton combat. J’ai ri. Au bon moment, rassure-toi. »', '« Descends nous voir. Remonter, c’est autre chose. »']}
};
// les salles rivales, avec le bon article
const laR = k => ({brut: 'la Team Brutus', pres: 'l’Académie Prestige', cave: 'les Caves'})[k], auR = k => ({brut: 'à la Team Brutus', pres: 'à l’Académie Prestige', cave: 'aux Caves'})[k], duR = k => ({brut: 'de la Team Brutus', pres: 'de l’Académie Prestige', cave: 'des Caves'})[k];
const RGK = Object.keys(RG);
const rgP = k => ({id: 'rg' + k, b: '', n: RG[k].b, g: RG[k].g, age: RG[k].age, mood: 46, lk: RG[k].lk}), bossP = k => { const b = LG[k] && LG[k].boss; return b ? {id: 'lb' + k, n: b.n, g: b.g, age: b.age, mood: 62, lk: b.lk} : null; };

// ---------- Prénoms, noms et surnoms, par pays ----------
const NAT = {
  fr: {f: '🇫🇷', h: ['Enzo', 'Mathis', 'Ibrahim', 'Yanis', 'Hugo', 'Nolan', 'Moussa', 'Karim', 'Kévin', 'Dylan', 'Sékou', 'Amine', 'Rayan', 'Thomas', 'Jordan', 'Malik', 'Bilal', 'Théo', 'Ismaël', 'Florian', 'Loïc', 'Marvin', 'Steven', 'Teddy', 'Brahim', 'Gaël'], m: ['Inès', 'Fatou', 'Léa', 'Manon', 'Sarah', 'Aminata', 'Chloé', 'Yasmine', 'Jade', 'Océane', 'Kenza', 'Mariam', 'Nour', 'Assia', 'Maëva', 'Awa', 'Élodie', 'Priscilla'], n: ['Martin', 'Diallo', 'Benali', 'Moreau', 'Traoré', 'Lefèvre', 'Nguyen', 'Da Silva', 'Roux', 'Konaté', 'Mercier', 'Haddad', 'Faure', 'Girard', 'Camara', 'Blanchard', 'Cissé', 'Lopez', 'Bakari', 'Kowalski', 'Rossi', 'Sylla', 'Vidal', 'Lemoine', 'Belkacem', 'Fofana']},
  pl: {f: '🇵🇱', h: ['Marcin', 'Tomasz', 'Kuba', 'Piotr', 'Szymon', 'Paweł', 'Bartek'], m: ['Kasia', 'Ola', 'Zuzanna', 'Magda'], n: ['Nowak', 'Wójcik', 'Zieliński', 'Kamiński', 'Mazur', 'Król', 'Wilk', 'Dudek']},
  uk: {f: '🇬🇧', h: ['Liam', 'Callum', 'Terry', 'Jack', 'Connor', 'Reece', 'Duncan'], m: ['Molly', 'Ellie', 'Shannon', 'Paige'], n: ['Hughes', 'Barker', 'O’Neill', 'Murphy', 'Stone', 'Whitlock', 'Gallagher', 'Pike']},
  br: {f: '🇧🇷', h: ['Thiago', 'Rafael', 'Edson', 'Wanderley', 'Caio', 'Diego', 'Gilberto'], m: ['Larissa', 'Bruna', 'Jéssica', 'Camila'], n: ['Souza', 'Oliveira', 'Barbosa', 'Nascimento', 'Ferreira', 'Rocha', 'Teixeira', 'Machado']},
  jp: {f: '🇯🇵', h: ['Kenta', 'Ryo', 'Daichi', 'Haruto', 'Takeshi', 'Yuji', 'Shingo'], m: ['Ayaka', 'Rina', 'Miyu', 'Sakura'], n: ['Tanaka', 'Sato', 'Yamamoto', 'Kobayashi', 'Mori', 'Ishii', 'Fujita', 'Okada']},
  us: {f: '🇺🇸', h: ['Tyrell', 'Chase', 'Marcus', 'Brock', 'Cody', 'Darnell', 'Austin'], m: ['Brianna', 'Kayla', 'Jasmine', 'Rhonda'], n: ['Jackson', 'Miller', 'Reyes', 'Walker', 'Brooks', 'Carter', 'Hayes', 'Sullivan']},
  ge: {f: '🇬🇪', h: ['Giorgi', 'Levan', 'Irakli', 'Zurab', 'Vakhtang'], m: ['Nino', 'Tamar', 'Eka'], n: ['Beridze', 'Kapanadze', 'Lomidze', 'Gelashvili', 'Tsiklauri', 'Maisuradze']},
  ng: {f: '🇳🇬', h: ['Emeka', 'Tunde', 'Chidi', 'Femi', 'Obinna'], m: ['Ngozi', 'Amara', 'Funke'], n: ['Okafor', 'Adeyemi', 'Eze', 'Balogun', 'Nwosu', 'Okonkwo']},
  mx: {f: '🇲🇽', h: ['Alejandro', 'Brandon', 'Julián', 'Kiko', 'Ramón'], m: ['Ximena', 'Lupita', 'Alexa'], n: ['Ramírez', 'Moreno', 'Vega', 'Castillo', 'Aguilar', 'Ríos']},
  ma: {f: '🇲🇦', h: ['Anas', 'Zakaria', 'Ayoub', 'Othmane', 'Soufiane'], m: ['Salma', 'Hajar', 'Imane'], n: ['El Amrani', 'Bennani', 'Ouazzani', 'Tazi', 'Lahlou', 'Berrada']},
  ie: {f: '🇮🇪', h: ['Paddy', 'Cillian', 'Eoin', 'Declan'], m: ['Aoife', 'Niamh', 'Sinéad'], n: ['Kelly', 'Byrne', 'Doyle', 'Nolan', 'Flynn', 'Keane']},
  kz: {f: '🇰🇿', h: ['Daniyar', 'Timur', 'Askar', 'Nurlan'], m: ['Aigerim', 'Dana', 'Zhanna'], n: ['Akhmetov', 'Omarov', 'Suleimenov', 'Bekov', 'Karimov']}
};
const NATK = Object.keys(NAT);
const NICK_H = ['Le Bélier', 'Double Dose', 'Sans Rendez-Vous', 'La Perceuse', 'Le Fax', 'Le Marteau', 'Code Barre', 'L’Armoire', 'Le Facteur', 'Pneu Crevé', 'Tonton Foudre', 'La Dentelle', 'Tractopelle', 'Le Silencieux', 'Le Croque-Mitaine', 'Béton Armé', 'Poids Lourd Léger', 'Le Notaire', 'Coup de Froid', 'Le Radiateur', 'Dernier Métro', 'Courant d’Air', 'La Tenaille', 'Monsieur Dimanche', 'Le Percepteur', 'Clé de Douze', 'Pas de Réseau', 'Le Vigile', 'Rouleau Compresseur', 'Le Fantôme', 'Trois Grammes', 'L’Orage', 'Sac de Sable', 'Le Couperet', 'Mauvais Réveil', 'La Pelleteuse'];
const NICK_F = ['La Tronçonneuse', 'Sans Préavis', 'La Comète', 'Double Dose', 'La Guêpe', 'Coup de Froid', 'La Faucheuse', 'Mauvais Réveil', 'La Tenaille', 'Verglas', 'La Reine Mère', 'Pas de Réseau', 'L’Aiguille', 'Tempête', 'La Perceuse', 'La Concierge', 'Sirène d’Alarme', 'Kérosène', 'La Dentiste', 'Poison Lent'];

// ---------- Les salles d'entraînement ----------
const GYM = [
  {n: 'La Poissonnerie', p: 0, r: 450, cap: 3, adh: 40, tr: 0, d: 'Du carrelage, des crochets, une balance à thon. Ça sent encore le merlu les jours d’orage.'},
  {n: 'Le hangar', p: 14000, r: 1100, cap: 5, adh: 100, tr: 1, d: 'Tôle ondulée, rideau de fer coincé, zéro voisin. Le paradis.'},
  {n: 'La vraie salle', p: 85000, r: 3200, cap: 8, adh: 260, tr: 2, d: 'Une cage à toi, des miroirs, et des gens qui paient pour souffrir.'},
  {n: 'Le complexe', p: 420000, r: 9500, cap: 12, adh: 700, tr: 3, d: 'Deux étages, un sauna, un écran qui juge ton sommeil.'},
  {n: 'Le centre de performance', p: 2600000, r: 38000, cap: 18, adh: 1700, tr: 4, d: 'Une cabine à moins cent dix, trois kinés, une plante heureuse.'},
  {n: 'Le Colisée', p: 19000000, r: 160000, cap: 28, adh: 4500, tr: 5, d: 'Ta salle, ta cage, tes gradins. On vient de loin juste pour voir l’échauffement.'}
];
const COTIS = 46;
// ---------- Les gens que tu embauches ----------
const STAFF = {
  frap: {n: 'Coach de frappe', f: 'Coach de frappe', ic: 'gant', sal: 1900, d: 'Poings et pieds montent plus vite, pour toute la salle'},
  lutt: {n: 'Coach de lutte', f: 'Coach de lutte', ic: 'cage', sal: 1900, d: 'Lutte et sol montent plus vite, pour toute la salle'},
  prep: {n: 'Préparateur physique', f: 'Préparatrice physique', ic: 'gym', sal: 2100, d: 'Cardio, puissance, et des pesées moins dramatiques'},
  kine: {n: 'Kiné', f: 'Kiné', ic: 'doc', sal: 2300, d: 'Fatigue et blessures passent plus vite'},
  soig: {n: 'Soigneur', f: 'Soigneuse', ic: 'heal', sal: 1500, d: 'Referme les coupures, reste calme quand personne ne l’est'},
  cm: {n: 'Community manager', f: 'Community manager', ic: 'phone', sal: 1900, d: 'Tes vidéos pètent plus souvent, tes bourdes moins'},
  mm: {n: 'Matchmaker', f: 'Matchmaker', ic: 'tick', sal: 2600, d: 'Trouve de meilleurs combats et des affiches qui font vendre'},
  jur: {n: 'Avocat', f: 'Avocate', ic: 'shield', sal: 3400, d: 'Contrats plus solides, commission moins curieuse'}
};
const RKEYS = Object.keys(STAFF);

// ---------- Les salles de gala ----------
const VEN = [
  {k: 'mjc', n: 'La MJC', cap: 160, p: 9, c: 350, lv: 0, kind: 'gymnase', d: 'Le judo libère le tapis à 19 h. Le piano reste.'},
  {k: 'gym', n: 'Le gymnase Jean-Moulin', cap: 620, p: 14, c: 1500, lv: 0, kind: 'gymnase', d: 'Un panier de basket au-dessus de la cage. Ça fait partie du charme.'},
  {k: 'fetes', n: 'La salle des fêtes', cap: 1300, p: 20, c: 4200, lv: 1, kind: 'salle', d: 'Il y avait un mariage hier. Il reste des dragées.'},
  {k: 'palais', n: 'Le Palais des sports', cap: 4200, p: 29, c: 19000, lv: 1, kind: 'salle', d: 'De vrais gradins, de vrais vestiaires, une vraie acoustique de piscine.'},
  {k: 'zenith', n: 'Le Zénith', cap: 6800, p: 38, c: 62000, lv: 2, kind: 'salle', d: 'Des lumières, des loges, un traiteur qui te vouvoie.'},
  {k: 'bercy', n: 'L’Accor Arena', cap: 16000, p: 56, c: 290000, lv: 3, kind: 'arene', d: 'Seize mille personnes. Ta mère a demandé une place près des toilettes.'},
  {k: 'def', n: 'Paris La Défense Arena', cap: 40000, p: 62, c: 900000, lv: 4, kind: 'arene', d: 'La cage a l’air d’un timbre-poste. Les écrans font huit étages.'},
  {k: 'stade', n: 'Le Stade de France', cap: 78000, p: 66, c: 2400000, lv: 5, kind: 'arene', d: 'Personne n’a jamais fait ça ici. Il pleuvra peut-être.'},
  {k: 'spodek', n: 'Le Spodek, à Katowice', cap: 11000, p: 34, c: 160000, lv: 3, kind: 'arene', ab: 'Pologne', d: 'Une soucoupe volante remplie de chanteurs polonais.'},
  {k: 'rio', n: 'Le Maracanãzinho, à Rio', cap: 11800, p: 30, c: 190000, lv: 3, kind: 'arene', ab: 'Brésil', d: 'On danse pendant les pauses. Et pendant les combats.'},
  {k: 'dub', n: 'La grande arène de Dubaï', cap: 17000, p: 74, c: 460000, lv: 4, kind: 'arene', ab: 'Émirats', d: 'Le premier rang est en marbre. Il est vide, mais il est en marbre.'},
  {k: 'o2', n: 'L’O2, à Londres', cap: 19000, p: 64, c: 480000, lv: 4, kind: 'arene', ab: 'Angleterre', d: 'Ils boivent, ils chantent, ils connaissent les règles. Mieux que l’arbitre.'},
  {k: 'sait', n: 'La Saitama Super Arena', cap: 33000, p: 60, c: 700000, lv: 5, kind: 'arene', ab: 'Japon', d: 'Trente-trois mille personnes et pas un bruit. Puis tout d’un coup, tous les bruits.'},
  {k: 'msg', n: 'Le Madison Square Garden', cap: 19500, p: 120, c: 1100000, lv: 5, kind: 'arene', ab: 'États-Unis', d: 'New York. Les fantômes de tous les boxeurs du monde sont au balcon.'}
];
const VI = k => VEN.findIndex(v => v.k === k);
const ORGL = [{n: 'Galas de quartier', pr: 0}, {n: 'Galas régionaux', pr: 12}, {n: 'Ligue nationale', pr: 30}, {n: 'Ligue européenne', pr: 50}, {n: 'Ligue mondiale', pr: 72}, {n: 'La plus grosse ligue du monde', pr: 90}];

// ---------- S'entraîner ----------
const TRN = {
  box: {n: 'Les poings', ic: 'gant', s2: 'pui', d: 'Sac, corde, pattes d’ours'}, kick: {n: 'Les pieds', ic: 'cage', s2: 'car', d: 'Paos, boucliers, tibias en colère'}, lut: {n: 'La lutte', ic: 'hand', s2: 'pui', d: 'Amenées, défenses, oreilles en chou-fleur'}, sol: {n: 'Le sol', ic: 'scale', s2: 'tet', d: 'Clés, étranglements, excuses'},
  car: {n: 'Le cardio', ic: 'heart', s2: 'tet', d: 'Côtes, escaliers, regrets'}, pui: {n: 'La muscu', ic: 'gym', s2: 'men', d: 'Soulever, reposer, manger'}, tet: {n: 'La tête et la vidéo', ic: 'film', s2: 'car', d: 'Regarder, comprendre, respirer'}
};
const TRK = Object.keys(TRN);
const TRT = {
  box: ['Trois cents directs. Le trois cent unième, le sac a répondu.', 'Tes mains commencent à arriver avant ton idée.', 'Josy a compté tes erreurs à voix haute. En patois.'], kick: ['Le bouclier a cédé. Le stagiaire derrière aussi.', 'Tu as tapé la barre au lieu du pao. La barre va bien.', 'Ton tibia a cessé de se plaindre. Il boude.'], lut: ['Dix amenées, onze chutes. Le compte est bizarre, mais il est bon.', 'Tu connais maintenant l’odeur exacte de ce tapis.', 'On t’a soulevé, posé, soulevé, posé. Comme un carton.'],
  sol: ['Tu as tapé quatorze fois. Tu n’as plus d’ego, mais une bien meilleure garde.', 'Quelqu’un t’a étranglé avec ton propre bras. Tu as pris des notes.', 'Une heure dans la garde d’un comptable ceinture marron. Terrifiant.'], car: ['Onze montées de l’escalier. À la douzième, l’escalier a gagné.', 'Tu as couru jusqu’au kebab. Tu n’y es pas entré. Double victoire.', 'Tes poumons ont demandé une réunion.'], pui: ['Le pneu a bougé. Toi aussi, mais dans l’autre sens.', 'Tu as soulevé Bébé. Bébé n’était pas prévenu.', 'Ton tee-shirt a rendu les armes.'], tet: ['Quatre heures de vidéo. Tu as vu la faille à la troisième. Tu as vérifié pendant une heure.', 'Tu respires par le ventre. Un chat t’imite.', 'Tu as rêvé de ton adversaire. Il était très fatigué.']
};
const JOBS = [['Tu portes un canapé au cinquième. L’ascenseur était en panne, pas toi.', 430], ['Videur au Macumba. Tu as refusé un ministre. Il avait des sandales.', 460], ['Inventaire dans un magasin de bricolage. 11 402 vis. Tu en as rêvé.', 390], ['Livraison à vélo, sous la pluie. Un client a laissé 20 centimes et un sourire.', 370], ['Figurant dans une série : « Bagarreur 3 ». Tu es tombé trop bien. On t’a coupé.', 480], ['Tu tiens la friteuse un samedi soir. C’est un sport de combat.', 400], ['Père Noël au centre commercial. Un enfant t’a mis un low kick. Propre.', 420], ['Déménagement d’un piano. Le piano a gagné aux points.', 450]];

// ---------- Objectifs, selon ton départ ----------
const GOALS = {
  f: [
    {t: 'Ton premier combat', d: 'Accepte une proposition dans l’onglet Combat, puis monte dans la cage.', v: () => [S.stat.fight || 0, 1], r: {cash: 150, happy: 5}}, {t: 'Une première victoire', d: 'N’importe comment. Même aux points, même moche.', v: () => [S.f ? S.f.w : 0, 1], r: {cash: 250, hype: 4}},
    {t: '1 000 abonnés', d: 'Poste une vidéo. Ton cousin compte déjà pour trois.', v: () => [S.fans, 1000], r: {cash: 300, resp: 3}}, {t: 'Trois victoires', d: 'Les galas régionaux commencent à retenir ton nom.', v: () => [S.f ? S.f.w : 0, 3], r: {cash: 700, resp: 4}},
    {t: 'Un K.-O. ou une soumission', d: 'Gagner avant la décision. Les juges te remercient.', v: () => [S.f ? S.f.ko + S.f.sb : 0, 1], r: {cash: 500, hype: 6}}, {t: 'Signer une vraie ligue', d: 'La Ligue Tricolore, ou mieux.', v: () => [S.f && S.f.lg ? 1 : 0, 1], r: {cash: 2500, happy: 10}},
    {t: 'Entrer dans le top 5', d: 'De ta ligue, dans ta catégorie.', v: () => [S.f && S.f.lg && S.f.rk != null && S.f.rk <= 5 ? 1 : 0, 1], r: {cash: 6000, resp: 6}}, {t: 'Une ceinture', d: 'Elle pèse quatre kilos. Tu ne les sentiras pas.', v: () => [S.belts.length, 1], r: {cash: 15000, hype: 12}},
    {t: 'Combattre à l’étranger', d: 'Varsovie, Rio, Tokyo, Londres ou Dubaï.', v: () => [S.stat.ab || 0, 1], r: {cash: 12000, resp: 6}}, {t: '100 000 abonnés', d: 'On te reconnaît à la boulangerie.', v: () => [S.fans, 1e5], r: {cash: 15000, hype: 8}},
    {t: 'Ta propre salle', d: 'Dans l’onglet Business. Ton nom sur le mur.', v: () => [S.gym ? 1 : 0, 1], r: {cash: 8000, happy: 10}}, {t: 'Le Monolith', d: 'Las Vegas. La plus grosse ligue du monde.', v: () => [S.f && S.f.lg === 'mono' ? 1 : 0, 1], r: {cash: 50000, resp: 10}},
    {t: 'Champion du monde', d: 'La ceinture du Monolith, ou celle de ta ligue si elle est devenue plus grosse.', v: () => [S.stat.world || 0, 1], r: {cash: 300000, hype: 25}}, {t: 'Ta propre ligue', d: 'Monter un gala, puis dix, puis un empire.', v: () => [S.org ? S.org.lv : 0, 3], r: {cash: 200000, resp: 10}}, {t: 'La plus grosse ligue du monde', d: 'Preston Vault t’appelle « monsieur » ou « madame ». Il a les dents serrées.', v: () => [S.org ? S.org.lv : 0, 5], r: {cash: 3000000, happy: 20}}
  ],
  o: [
    {t: 'Ton premier gala', d: '« Monter un gala » sur l’accueil : une salle, une affiche, un prix. Puis vis la soirée.', v: () => [S.stat.gala || 0, 1], r: {cash: 600, happy: 6}}, {t: 'Finir une soirée dans le vert', d: 'Que la buvette ne soit pas ta seule recette.', v: () => [S.stat.galaok || 0, 1], r: {cash: 900, resp: 4}}, {t: 'Trois galas', d: 'Le speaker connaît enfin ton prénom.', v: () => [S.stat.gala || 0, 3], r: {cash: 1500, hype: 5}},
    {t: 'Une soirée complète', d: 'Plus une chaise. Même les bancales.', v: () => [S.stat.full || 0, 1], r: {cash: 2500, resp: 5}}, {t: 'Des galas qui comptent', d: 'Atteindre le niveau régional.', v: () => [S.org ? S.org.lv : 0, 1], r: {cash: 4000, hype: 6}}, {t: 'Remettre une ceinture', d: 'Un combat pour le titre de ta ligue.', v: () => [S.stat.titre || 0, 1], r: {cash: 6000, resp: 6}},
    {t: 'Ligue nationale', d: 'Didier Paillette commence à transpirer.', v: () => [S.org ? S.org.lv : 0, 2], r: {cash: 25000, hype: 8}}, {t: 'Passer à la télé', d: 'Signer un diffuseur.', v: () => [S.org && S.org.tv ? 1 : 0, 1], r: {cash: 30000, resp: 6}}, {t: 'L’Accor Arena', d: 'Seize mille personnes, une cage, ton nom.', v: () => [S.stat.v_bercy || 0, 1], r: {cash: 90000, hype: 12}},
    {t: 'Un gala à l’étranger', d: 'Varsovie, Rio, Londres, Tokyo, Dubaï ou New York.', v: () => [S.stat.galaab || 0, 1], r: {cash: 120000, resp: 8}}, {t: 'Ligue mondiale', d: 'Le Monolith a mis ta photo sur une cible.', v: () => [S.org ? S.org.lv : 0, 4], r: {cash: 700000, hype: 15}}, {t: 'La plus grosse ligue du monde', d: 'Il n’y a plus personne au-dessus. Il y a du vent.', v: () => [S.org ? S.org.lv : 0, 5], r: {cash: 3000000, happy: 20}}
  ],
  g: [
    {t: 'Trois personnes dans la bande', d: 'Déniche des gens qui n’ont pas peur du carrelage.', v: () => [S.crew.length, 3], r: {cash: 500, happy: 5}}, {t: 'Premier combat d’un de tes gars', d: 'Trouve-lui un adversaire, puis sois dans le coin.', v: () => [S.stat.cfight || 0, 1], r: {cash: 400, resp: 3}}, {t: 'Première victoire de la salle', d: 'La serviette sur l’épaule, le cœur dans les chaussettes.', v: () => [S.stat.cwin || 0, 1], r: {cash: 700, hype: 5}},
    {t: '30 adhérents', d: 'Des gens normaux, qui paient, et qui saignent un peu.', v: () => [S.gym ? S.gym.adh : 0, 30], r: {cash: 900, resp: 3}}, {t: 'Le hangar', d: 'Onglet Business. Le merlu te manquera.', v: () => [S.gym ? S.gym.lv : 0, 1], r: {cash: 2500, happy: 8}}, {t: 'Dix victoires', d: 'Toute la bande réunie.', v: () => [S.stat.cwin || 0, 10], r: {cash: 4000, resp: 6}},
    {t: 'Placer quelqu’un en ligue', d: 'La Ligue Tricolore, ou mieux.', v: () => [S.crew.some(p => p.lg) ? 1 : 0, 1], r: {cash: 6000, hype: 6}}, {t: 'La vraie salle', d: 'Avec une cage qui t’appartient.', v: () => [S.gym ? S.gym.lv : 0, 2], r: {cash: 15000, happy: 8}}, {t: 'Former un champion', d: 'Une ceinture accrochée chez toi.', v: () => [S.belts.length, 1], r: {cash: 25000, resp: 10}},
    {t: 'Le complexe', d: 'Un sauna. Un vrai. Personne ne sort avant dix minutes.', v: () => [S.gym ? S.gym.lv : 0, 3], r: {cash: 60000, hype: 8}}, {t: 'Quelqu’un au Monolith', d: 'De ton carrelage à Las Vegas.', v: () => [S.crew.some(p => p.lg === 'mono') ? 1 : 0, 1], r: {cash: 120000, resp: 10}}, {t: 'Un champion du monde', d: 'Formé chez toi.', v: () => [S.stat.world || 0, 1], r: {cash: 400000, hype: 20}}, {t: 'Le Colisée', d: 'Ta salle. Tes gradins. Ton nom au milieu.', v: () => [S.gym ? S.gym.lv : 0, 5], r: {cash: 2000000, happy: 20}}
  ],
  m: [
    {t: 'Trouver un combat', d: 'Onglet Combat, ou « Trouver un combat » sur l’accueil.', v: () => [S.stat.cfight || 0, 1], r: {cash: 300, happy: 4}}, {t: 'Une première victoire', d: 'Tu cries plus fort que tout le monde.', v: () => [S.stat.cwin || 0, 1], r: {cash: 500, hype: 5}}, {t: 'Négocier trois contrats', d: 'Avec le stylo derrière l’oreille.', v: () => [S.stat.nego || 0, 3], r: {cash: 900, tchatche: 4}},
    {t: 'Un deuxième poulain', d: 'Il faut un plan B. Lui dis pas que c’est un plan B.', v: () => [S.crew.length, 2], r: {cash: 1200, resp: 3}}, {t: 'Signer une vraie ligue', d: 'La Ligue Tricolore, ou mieux.', v: () => [S.crew.some(p => p.lg) ? 1 : 0, 1], r: {cash: 4000, hype: 6}}, {t: 'Un sponsor', d: 'N’importe lequel. Même les matelas.', v: () => [S.spons.length, 1], r: {cash: 2500, reseau: 4}},
    {t: 'Dix victoires', d: 'Toute l’écurie réunie.', v: () => [S.stat.cwin || 0, 10], r: {cash: 8000, resp: 6}}, {t: 'Une ceinture', d: 'Ton pote pleure. Toi aussi. C’est la clim.', v: () => [S.belts.length, 1], r: {cash: 20000, happy: 12}}, {t: 'Combattre à l’étranger', d: 'Passeport, chargeur, chaussettes.', v: () => [S.stat.ab || 0, 1], r: {cash: 15000, resp: 6}},
    {t: 'Cinq personnes dans l’écurie', d: 'Le Bosphore t’a gardé la table du fond.', v: () => [S.crew.length, 5], r: {cash: 20000, reseau: 5}}, {t: 'Quelqu’un au Monolith', d: 'Preston Vault connaît ton numéro.', v: () => [S.crew.some(p => p.lg === 'mono') ? 1 : 0, 1], r: {cash: 120000, resp: 10}}, {t: 'Un champion du monde', d: 'Et toi derrière, avec la serviette.', v: () => [S.stat.world || 0, 1], r: {cash: 400000, hype: 20}}, {t: 'Ta propre ligue', d: 'Monter un gala, puis dix, puis un empire.', v: () => [S.org ? S.org.lv : 0, 3], r: {cash: 250000, happy: 15}}
  ]
};

// ---------- Succès ----------
const ACH = [
  ['c1', 'Premier sang', 'Faire un combat'], ['v1', 'Bras levé', 'Gagner un combat'], ['ko1', 'Extinction des feux', 'Gagner par K.-O.'], ['sb1', 'Nœud papillon', 'Gagner par soumission'], ['ko10', 'Fermeture générale', '10 K.-O. dans ta carrière'], ['rapide', 'Pas eu le temps de s’asseoir', 'Gagner en moins d’une minute'], ['remonte', 'Mort-vivant', 'Gagner après être allé au tapis'],
  ['inv5', 'Zéro à droite', '5 victoires, aucune défaite'], ['inv10', 'Toujours zéro', '10 victoires, aucune défaite'], ['cein', 'Quatre kilos d’or', 'Gagner une ceinture'], ['def3', 'Pas touche', 'Défendre sa ceinture 3 fois'], ['deux', 'Double menton', 'Des ceintures dans deux catégories ou deux ligues'], ['monde', 'Le toit', 'Être champion du monde'], ['dodo', 'Trop fier pour taper', 'Refuser de taper'], ['eponge', '1,20 €', 'Jeter l’éponge pour sauver quelqu’un'],
  ['conf', 'La chaise a volé', 'Une conférence de presse qui part en vrille'], ['punch', 'Langue de vipère', 'Gagner 5 conférences de presse'], ['regard', 'Il a cligné', 'Gagner un face-à-face'], ['serv', 'La serviette', 'Passer la pesée à cent grammes près'], ['raté', 'Trois cents grammes', 'Rater une pesée'], ['bluff', 'Quelqu’un dans le couloir', 'Réussir un bluff en négo'],
  ['viral', 'Ça a pété', 'Une vidéo virale'], ['k100', 'Tout le quartier', '100 000 abonnés'], ['m1', 'Tout le pays', '1 million d’abonnés'], ['gala1', 'Rideau', 'Organiser un gala'], ['full', 'Plus une chaise', 'Un gala complet'], ['amb', 'La salle a tremblé', 'Une ambiance à 95 sur 100'], ['bercy', 'Bercy, c’est ici', 'Un gala à l’Accor Arena'], ['ab', 'Passeport', 'Organiser ou combattre à l’étranger'], ['top', 'Plus personne au-dessus', 'La plus grosse ligue du monde'],
  ['salle', 'Ton nom sur le mur', 'Avoir ta salle'], ['colis', 'Ave', 'Ouvrir le Colisée'], ['bande', 'Une vraie bande', '6 personnes avec toi'], ['fam', 'Comme à la maison', 'Un lien de 95 avec quelqu’un'], ['trahi', 'Coup de poignard', 'Te faire trahir'], ['pardon', 'Rancune en vacances', 'Pardonner une trahison'], ['nem', 'Dossier classé', 'En finir avec ton grand rival'],
  ['truq', 'La valise', 'Truquer un combat'], ['dope', 'Des vitamines', 'Prendre un raccourci'], ['prop', 'Mains propres', 'Une ceinture sans jamais tricher'], ['park', 'Niveau -2', 'Gagner un combat clandestin'], ['lien1', 'Univers partagé', 'Brancher un autre Empire'], ['lien4', 'Conseil de famille', 'Brancher les quatre autres Empire'], ['million', 'Sept chiffres', 'Avoir 1 million'], ['retr', 'Les gants au clou', 'Prendre ta retraite de combattant']
];

// ---------- À la une ----------
const NEWS0 = ['Le MMA est le sport qui monte en France. Les dentistes confirment.', 'Une ancienne poissonnerie transformée en club de combat. Les riverains : « On y perd en rouget. »'];
const NEWS = ['Un arbitre se trompe de vainqueur et lève les deux bras. Personne n’a osé le corriger.', 'Étude : 8 supporters sur 10 pensent pouvoir « tenir un round ». Les 2 autres ont essayé.', 'Un combattant demande sa compagne en mariage dans la cage. Elle répond : « Le gong a sonné. »', 'Pénurie de vaseline dans le Nord : trois galas reportés, deux portes grincent.', 'Un juge note le combat 10-9 pour la buvette.', 'Record : une pesée dure quatre heures à cause d’un sandwich oublié dans un short.', 'Le mot « cage » entre au programme de CM2. Les canaris s’inquiètent.', 'Un speaker perd sa voix en plein gala. Le public annonce les combats en chœur.', 'Un supporter se fait tatouer la date d’un combat annulé.', 'Deux combattants s’excusent mutuellement pendant quinze minutes. Match nul.', 'Un coach lance l’éponge par erreur en faisant la vaisselle à la télé.', 'Une ligue teste le combat en chaussons. « Pour les voisins », explique l’organisateur.', 'Le protège-dents d’une star vendu 4 000 € aux enchères. L’acheteur ne souhaite pas être cité.', 'Un combattant invaincu depuis onze ans. Il n’a pas combattu depuis onze ans.', 'La commission rappelle que « la mandale » n’est pas une technique homologuée. Le public n’est pas d’accord.', 'Un drone filme un gala, prend un high kick et finit son vol au vestiaire.', 'Un maire interdit de crier « Finis-le ! » après 22 h.', 'Une grand-mère de 81 ans obtient sa ceinture bleue. Son petit-fils refuse la revanche.', 'La plus longue poignée de main de l’histoire du MMA : quatre minutes. Il cherchait une faille.', 'Un sac de frappe porte plainte. Affaire classée, le sac a fait appel.', 'Un gala annulé faute d’adversaire. Et faute de cage. Et faute de gala.', 'Un combattant perd par K.-O. technique contre la porte du vestiaire.', 'Un juge avoue : il notait la musique d’entrée depuis 2014.', 'La fédération rappelle que l’arbitre n’est pas « un adversaire bonus ».', 'Un combat arrêté pour cause de fou rire. Personne ne veut dire pourquoi.', 'Une salle propose un abonnement « juste pour le vestiaire ». Complet jusqu’en juin.', 'Il s’entraîne trois ans pour un combat de neuf secondes. « Je ne regrette que la troisième. »', 'Un commentateur s’endort en direct. L’audience monte.', 'Des jumeaux se croisent dans la cage. Leur mère a jeté l’éponge à la pesée.', 'Un entraîneur vend sa méthode en douze volumes. Le douzième dit : « Lève tes mains. »', 'Un combattant change de catégorie pendant le repas de Noël.', 'Bagarre générale à un tournoi d’échecs. Le MMA condamne ces violences.', 'Un monsieur de 60 ans porte les panneaux des rounds. Il a déjà un fan-club.', 'On a retrouvé le protège-dents du champion. Il était dans la bouche du vaincu.', 'Une cage livrée sans porte. Le gala dure depuis deux jours.'];
const NEWSM = {0: 'Janvier : les salles de sport débordent. En février, on entendra de nouveau les néons.', 1: 'Saint-Valentin : un couple s’offre des protège-dents assortis.', 5: 'Fête de la musique : un gala interrompu par une chorale. La chorale a gagné.', 6: 'Canicule : un gala en plein air, une cage à 51 degrés, trois œufs cuits sur le tapis.', 8: 'La rentrée du MMA : dix-sept galas en trois semaines, seize ambulances.', 11: 'Noël : les gants de MMA, cadeau préféré des petits frères. Les grands frères se méfient.'};
