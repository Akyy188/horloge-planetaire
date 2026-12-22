/* Onglet « Duo » : ce qui rapproche deux personnes, le profil affiché (« toi ») et un autre profil du PC.
   S'appuie sur horloge_app.html (D, T, esc, memoire, SIGNES, ELEM, hm, w180, V, G, ACTIV, dePlanete, deNom)
   et sur les outils de pratiques.js (Pratiques.outils). Textes valables pour tous les liens : couple, famille, amis. */
'use strict';
const Duo = (() => {
  const O = Pratiques.outils;
  const maj = s => s.charAt(0).toUpperCase() + s.slice(1);
  const virg = x => x.toFixed(1).replace('.', ',');
  const signe = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
  const arrondi = x => Math.sign(x) * Math.round(Math.abs(x));           // symétrique : −0,5 → −1, comme +0,5 → +1
  const classeTon = t => t > 0 ? 'fav' : t < 0 ? 'evi' : 'neu';
  const badge = r => `<span class="badge ${classeTon(r[0])}">${r[1]}</span>`;
  const moi = () => (D && D.profil && D.profil.id) || '';
  const prenomDe = p => String((p && p.prenoms) || '').trim().split(/\s+/)[0] || 'cette personne';

  /* =====================================================================
     LES DONNÉES : la liste des profils, puis le thème et le jour de l'autre personne
     ===================================================================== */
  let version = 0;
  const listes = new Map(), themes = new Map(), jours = new Map();     // clé → réponse | {erreur} | null (en cours)
  async function lireJSON(url) {
    let r;
    try { r = await fetch(url); } catch (e) { throw Object.assign(new Error('Le serveur ne répond pas.'), {reessai: true}); }
    const j = await r.json().catch(() => null);
    if (!r.ok || !j || typeof j !== 'object' || 'erreur' in j)
      throw Object.assign(new Error((j && j.erreur) || 'Réponse illisible du serveur (' + r.status + ').'), {reessai: r.status >= 500 || !j});
    return j;
  }
  function demander(map, cle, url, lire = j => j) {          // une seule demande à la fois par clé ; on redessine à l'arrivée
    if (map.has(cle)) return;
    map.set(cle, null);
    lireJSON(url).then(j => map.set(cle, lire(j)), e => map.set(cle, {erreur: e.message || 'Erreur inconnue.', reessai: e.reessai !== false}))
      .finally(() => { while (map.size > 40) map.delete(map.keys().next().value); version++; Pratiques.redessiner(); });
  }
  const lireListe = j => Array.isArray(j.profils) ? j.profils : {erreur: 'Liste des profils illisible.'};
  const lireTheme = j => j.theme && j.theme.pos && j.profil ? j : {erreur: 'Thème illisible.'};
  const lireJour = j => Array.isArray(j.heures) ? j : {erreur: 'Heures illisibles.'};

  /* =====================================================================
     ASTROLOGIE : les contacts entre les deux thèmes (synastrie)
     ===================================================================== */
  const ASP = [[0, 'conjonction', 6], [60, 'sextile', 4], [90, 'carré', 5], [120, 'trigone', 5], [180, 'opposition', 6]];      // [angle, nom, écart permis]
  const POIDS = {Soleil: 3, Lune: 3, ASC: 2.5, Venus: 2.5, Mars: 2, Mercure: 2, Jupiter: 1.5, Saturne: 1.5, MC: 1, Uranus: .7, Neptune: .7, Pluton: .7};
  const LENTES = new Set(['Jupiter', 'Saturne', 'Uranus', 'Neptune', 'Pluton']);      // entre elles : une génération, pas un lien
  const TON_P = {Soleil: 'ton Soleil', Lune: 'ta Lune', Mercure: 'ton Mercure', Venus: 'ta Vénus', Mars: 'ton Mars', Jupiter: 'ton Jupiter', Saturne: 'ton Saturne',
    Uranus: 'ton Uranus', Neptune: 'ton Neptune', Pluton: 'ton Pluton', ASC: 'ton Ascendant', MC: 'ton Milieu du Ciel'};
  const LE_P = Object.fromEntries(Object.entries(TON_P).map(([k, v]) => [k, v.replace(/^ton (?=[AEIOUÉ])/, "l'").replace(/^ton /, 'le ').replace(/^ta /, 'la ')]));   // le Soleil, la Lune, l'Ascendant
  const DOM_TOI = {Soleil: 'ton identité', Lune: 'tes émotions', Mercure: 'ta façon de parler', Venus: "ta façon d'aimer", Mars: "ta façon d'agir", Jupiter: 'ta confiance',
    Saturne: 'ton sens des responsabilités', Uranus: 'ton besoin de liberté', Neptune: 'tes rêves', Pluton: 'ton intensité', ASC: 'ton allure', MC: 'tes ambitions'};
  const DOM_LUI = Object.fromEntries(Object.entries(DOM_TOI).map(([k, v]) => [k, v.replace(/^ton /, 'son ').replace(/^ta /, 'sa ').replace(/^tes /, 'ses ')]));
  const SATURNE = ["un lien sérieux et fidèle, qui se construit dans la durée", "l'un peut freiner ou juger l'autre : gardez de la légèreté"];
  const CLES = {                           // paires classiques (dans l'ordre alphabétique) : [en harmonie, en tension]
    'Lune|Soleil': ["l'un éclaire, l'autre accueille : le grand classique des liens qui durent", "vos rythmes diffèrent : l'un fonce quand l'autre a besoin de calme"],
    'Lune|Lune': ["vos émotions sont en phase : vous vous comprenez d'instinct", "vos besoins affectifs ne vont pas dans le même sens : dites-les"],
    'Soleil|Soleil': ["vous vous reconnaissez l'un dans l'autre", "deux caractères qui se mesurent : laissez chacun briller"],
    'Mars|Venus': ["de l'élan et l'envie de faire ensemble ; en amour, c'est l'étincelle", "désirs et envies qui se heurtent : beaucoup d'énergie, à canaliser"],
    'Venus|Venus': ["mêmes goûts, mêmes plaisirs : vous aimez les mêmes choses", "des goûts différents : faites découvrir à l'autre ce que vous aimez"],
    'Mercure|Mercure': ["vous parlez la même langue : les discussions coulent", "des malentendus possibles : reformulez avant de vous fâcher"],
    'Lune|Venus': ["de la tendresse : vous prenez soin l'un de l'autre", "l'affection ne s'exprime pas de la même façon chez vous deux"],
    'ASC|Soleil': ["l'un se sent vu et reconnu par l'autre, dès les premiers échanges", "des premières impressions qui piquent : apprenez à vous découvrir"],
    'ASC|Lune': ["vous vous sentez vite à l'aise ensemble", "l'un peut froisser l'autre sans le vouloir"],
    'Mars|Mars': ["la même énergie : à deux, vous passez vite à l'action", "deux énergies qui s'affrontent : évitez les rapports de force"],
    'ASC|ASC': ["vous abordez le monde de la même façon", "vous n'abordez pas les gens de la même façon"],
    'MC|MC': ["des ambitions qui vont dans le même sens", "des ambitions qui tirent chacune de leur côté"],
    'Saturne|Soleil': SATURNE, 'Lune|Saturne': SATURNE, 'Saturne|Venus': SATURNE,
  };
  function tonDe(n, a, b) {                // harmonie +1, tension −1, rencontre intense 0
    if (n !== 'conjonction') return n === 'sextile' || n === 'trigone' ? 1 : -1;
    const deux = [a, b];
    if (deux.includes('Saturne') || deux.includes('Pluton')) return -1;
    if (deux.includes('Venus') && deux.includes('Mars')) return 1;
    if (deux.includes('Mars') || deux.includes('Uranus')) return 0;
    return 1;
  }
  function contacts(nA, nB, lunesFloues) {   // nA, nB : positions des deux thèmes ; lunesFloues : [heure inconnue pour A, pour B]
    const out = [];
    for (const a of Object.keys(nA)) for (const b of Object.keys(nB)) {
      if (LENTES.has(a) && LENTES.has(b)) continue;
      const e = Math.abs(w180(nA[a] - nB[b])), x = ASP.find(([ang, , orbe]) => Math.abs(e - ang) <= orbe);
      if (!x) continue;
      const o = Math.abs(e - x[0]), flou = (a === 'Lune' && lunesFloues[0]) || (b === 'Lune' && lunesFloues[1]);
      out.push({a, b, n: x[1], o, ton: tonDe(x[1], a, b), flou, w: POIDS[a] * POIDS[b] / 9 * (1 - o / x[2] / 2) * (flou ? .5 : 1)});
    }
    return out.sort((x, y) => y.w - x.w);
  }
  const etat = c => c.ton > 0 ? 'en harmonie' : c.ton < 0 ? 'en tension' : 'unis';
  function sens(c) {                       // ce que le contact veut dire, en clair (une phrase, sans majuscule ni point)
    const t = CLES[[c.a, c.b].sort().join('|')];
    if (!c.ton) return t && c.a === c.b ? t[0] : `une rencontre intense entre ${DOM_TOI[c.a]} et ${DOM_LUI[c.b]}, qui ne laisse pas indifférent`;
    if (t) return t[c.ton > 0 ? 0 : 1];
    return `${DOM_TOI[c.a]} et ${DOM_LUI[c.b]} ${c.ton > 0 ? "s'accordent bien" : 'se heurtent parfois'}`;
  }
  const court = (c, pr, M) => `${M ? maj(TON_P[c.a]) : TON_P[c.a]} et ${LE_P[c.b]} ${deNom(pr)}`;      // « ta Lune et le Soleil de Léa »
  const detailContact = (c, pr) => `<b>${court(c, pr, true)}</b>, ${etat(c)}. ${maj(sens(c))}.
    <span class="calc">${c.n}, écart ${virg(c.o)}°${c.flou ? ' · Lune approximative (heure de naissance inconnue)' : ''}</span>`;
  /* somme des contacts → note de −2 à +2. Seuils réglés sur 6 000 paires de vrais thèmes (1940-2008) :
     environ 10 % à −2, 17 % à −1, 46 % à 0, 17 % à +1, 10 % à +2 (les harmonies sont un peu plus fréquentes que les tensions). */
  const SEUILS_ASTRO = [-1.4, -0.1, 2, 3.3];
  const noteAstro = s => SEUILS_ASTRO.filter(x => s >= x).length - 2;

  /* ---------- les éléments des deux thèmes ---------- */
  const ELEMS = ['feu', 'terre', 'air', 'eau'], LE_EL = {feu: 'le feu', terre: 'la terre', air: "l'air", eau: "l'eau"};
  function elements(pos) { const c = {feu: 0, terre: 0, air: 0, eau: 0}; O.ASTRES.forEach(a => c[SIGNES[O.signeDe(pos[a])][2]]++); return c; }
  const dominant = c => ELEMS.slice().sort((a, b) => c[b] - c[a])[0];      // à égalité : feu, terre, air, eau (comme l'onglet Thème)
  function relElements(x, y) {
    if (x === y) return [1, 'même élément', `Vous partagez ${LE_EL[x]} : vous fonctionnez de la même façon et vous vous comprenez vite… avec les mêmes angles morts.`];
    return {'air-feu': [1, 'complémentaires', "Le feu et l'air s'entretiennent : l'un donne l'élan, l'autre le souffle."],
      'eau-terre': [1, 'complémentaires', "La terre et l'eau se nourrissent : l'un apporte la stabilité, l'autre la sensibilité."],
      'eau-feu': [-1, 'opposés', "Le feu et l'eau se contrarient : l'un veut agir quand l'autre a besoin de ressentir. Chacun doit faire un pas."],
      'air-terre': [-1, 'opposés', "L'air et la terre ne parlent pas la même langue, les idées d'un côté, le concret de l'autre : ensemble, ça peut devenir une force."],
      'feu-terre': [0, 'voisins', "Le feu pousse, la terre construit : à deux, vous pouvez bâtir, en accordant vos rythmes."],
      'air-eau': [0, 'voisins', "L'air réfléchit, l'eau ressent : vous apprenez beaucoup l'un de l'autre."]}[[x, y].sort().join('-')];
  }

  /* =====================================================================
     CHINE et NOMBRES
     ===================================================================== */
  const REL_DUO = {'même signe': "vous vous comprenez sans parler, avec les mêmes qualités… et les mêmes travers",
    'grands amis': "même famille d'énergie, l'entente est naturelle", 'allié secret': "un soutien discret mais solide ; vous vous protégez l'un l'autre",
    'signes opposés': "vos façons de faire se heurtent ; la souplesse est la clé", 'petites frictions': "quelques agacements possibles, rien de grave",
    'entente neutre': "ni coup de pouce ni frein ; le lien dépend de vous"};
  const relDuo = r => [r[0], r[1] === 'allié secret' ? 'alliés secrets' : r[1]];       // l'étiquette, dite pour vous deux
  const VERBE_CN = ['perce', 'fait fondre', 'endigue', 'coupe', 'éteint'];      // Bois → Terre, Feu → Métal, Terre → Eau, Métal → Bois, Eau → Feu
  function relElemCN(a, b, pr) {           // a : ton élément, b : le sien (0 Bois, 1 Feu, 2 Terre, 3 Métal, 4 Eau) → [ton, badge, phrase, résumé]
    const le = i => O.artCN(O.ELEMENTS_CN[i][0]);
    const deux = (s, verbe, c) => s === a ? `Ton élément, ${le(s)}, ${verbe} celui ${deNom(pr)}, ${le(c)}` : `L'élément ${deNom(pr)}, ${le(s)}, ${verbe} le tien, ${le(c)}`;
    if (a === b) return [1, 'même élément', `Vous avez le même élément, ${le(a)} : la même énergie de fond.`, `même élément chinois, ${le(a)}`];
    if ((a + 1) % 5 === b || (b + 1) % 5 === a) {
      const [s, c] = (a + 1) % 5 === b ? [a, b] : [b, a];
      return [1, 'nourrit', `${deux(s, 'nourrit', c)} : l'un soutient naturellement l'autre.`, `${le(s)} nourrit ${le(c)}`];
    }
    const [s, c] = (a + 2) % 5 === b ? [a, b] : [b, a];
    return [-1, 'domine', `${deux(s, VERBE_CN[s], c)} : l'un peut prendre le dessus sans le vouloir. Laissez de la place à l'autre.`, `${le(s)} ${VERBE_CN[s]} ${le(c)}`];
  }
  const FAMILLES = [[[1, 5, 7], 'des esprits libres'], [[2, 4, 8], 'des bâtisseurs'], [[3, 6, 9], 'des cœurs créatifs']];
  const vieDe = iso => O.reduire(O.somme(O.chiffres(iso)), true);
  const famille = n => FAMILLES.find(f => f[0].includes(n > 9 ? O.reduire(n) : n));      // 11 → 2, 22 → 4, 33 → 6
  function relNombres(x, y) {
    if (x === y) return [1, 'même nombre', `Le même chemin de vie, ${x} : vous avancez dans la même direction.`];
    const fx = famille(x), fy = famille(y);
    if (fx === fy) return [1, 'même famille', `${x} et ${y} sont de la famille ${fx[1]} : vous vous comprenez sur l'essentiel.`];
    return [0, 'familles différentes', `${x} est de la famille ${fx[1]}, ${y} de celle ${fy[1]} : chacun apporte à l'autre ce qui lui manque.`];
  }
  const LIEN_TXT = {1: "un lien qui pousse à oser : vous vous lancez l'un l'autre", 2: "un lien d'écoute et de douceur : votre force, c'est de coopérer",
    3: "un lien joyeux et bavard : vous aimez rire, créer et sortir ensemble", 4: "un lien solide et concret : ensemble, vous construisez",
    5: "un lien vivant, qui bouge : nouveautés, voyages, liberté", 6: "un lien protecteur : le foyer, la famille, prendre soin l'un de l'autre",
    7: "un lien profond et discret : vous partagez des réflexions et des silences", 8: "un lien ambitieux : à deux, vous visez haut",
    9: "un lien généreux et ouvert : vous donnez beaucoup, aux autres aussi", 11: "un lien inspiré : l'un éveille l'autre à quelque chose de plus grand",
    22: "un lien de grands projets : ce que vous bâtissez ensemble peut durer", 33: "un lien de dévouement : vous vous aidez, et vous aidez les autres"};

  /* =====================================================================
     LA NOTE D'ENTENTE (ne dépend que des naissances)
     ===================================================================== */
  const ENTENTES = [['Lien à apprivoiser', 'evi', "Vos façons d'être se frottent souvent : ce lien demande de la patience et de l'humour, des deux côtés."],
    ['Lien exigeant', 'del', "Des affinités réelles, mais aussi des frictions : parler franchement vous fait grandir ensemble."],
    ['Lien équilibré', 'neu', "Un mélange d'affinités et de différences : chacun apporte à l'autre ce qui lui manque."],
    ['Belle entente', 'bon', "Vous vous comprenez facilement : le lien est naturel et vous porte."],
    ['Grande complicité', 'fav', "Presque tout vous rapproche : vous êtes en confiance l'un avec l'autre."]];
  /* note globale (−7 à +8) → niveau 0 à 4 ; sur les mêmes 6 000 paires : environ 10 %, 19 %, 42 %, 19 %, 10 % */
  const BANDES = [[-7, -3], [-2, -1], [0, 2], [3, 4], [5, 8]];
  function aiguille(S, niveau) {          // position de l'aiguille (−1 à +1), toujours dans la zone allumée de la jauge
    const [lo, hi] = BANDES[niveau], angle = 180 - 36 * (niveau + (S - lo + .5) / (hi - lo + 1));
    return O.borne((90 - angle) / 84, -1, 1);
  }
  function calculer(A, B, pr) {            // A, B : {naissance, theme} (le jour affiché, ou la réponse de /api/theme)
    const hA = O.heureConnue(A.theme), hB = O.heureConnue(B.theme), nA = O.natalPos(A), nB = O.natalPos(B);
    const cs = contacts(nA, nB, [!hA, !hB]), sa = O.somme(cs.map(c => c.ton * c.w)), astro = noteAstro(sa);
    const eA = elements(A.theme.pos), eB = elements(B.theme.pos), dA = dominant(eA), dB = dominant(eB), el = relElements(dA, dB);
    const cA = O.anneeChinoise(A.naissance), cB = O.anneeChinoise(B.naissance), rAn = O.relation(cA.animal, cB.animal);
    const rEl = relElemCN(O.elementDe(cA.tronc), O.elementDe(cB.tronc), pr);
    const jA = O.animalDuJour(A.naissance).animal, jB = O.animalDuJour(B.naissance).animal, rJ = O.relation(jA, jB);
    const chine = O.borne(arrondi(rAn[0] + .4 * (rEl[0] + rJ[0])), -2, 2);      // les animaux de l'année d'abord ; éléments et pilier du jour nuancent
    const vA = vieDe(A.naissance), vB = vieDe(B.naissance), nb = relNombres(vA, vB), lien = O.reduire(vA + vB, true);
    const S = 2 * astro + el[0] + chine + nb[0], niveau = BANDES.filter(x => S >= x[0]).length - 1;
    return {hA, hB, nA, nB, cs, sa, astro, eA, eB, dA, dB, el, cA, cB, rAn, rEl, jA, jB, rJ, chine, vA, vB, nb, lien, S, niveau, pos: aiguille(S, niveau)};
  }

  /* =====================================================================
     LES HEURES COMMUNES (le jour affiché ; les villes de vie peuvent différer)
     ===================================================================== */
  function croiser(dA, dB) {               // découpe la journée là où l'heure de l'un ou de l'autre change
    const out = [];
    for (const a of dA.heures) for (const b of dB.heures) {
      const d = Math.max(a.d, b.d, dA.t0), f = Math.min(a.f, b.f, dA.t1);
      if (f - d < 60e3) continue;
      const q = a.q === 'fav' && b.q === 'fav' ? (a.voc || b.voc ? 'neu' : 'fav') : a.q === 'evi' && b.q === 'evi' ? 'evi' : a.q === 'evi' || b.q === 'evi' ? 'del' : 'neu';
      out.push({d, f, a, b, q});
    }
    return out.sort((x, y) => x.d - y.d);
  }
  function moments(segs, q, tzB) {        // tranches de qualité q, ramenées à 7 h – 23 h (chez toi et chez l'autre), les tranches qui se touchent réunies
    const t7 = instantLocal(D.date, 7), t23 = instantLocal(D.date, 23), out = [];       // 7 h et 23 h à ton heure
    for (const x of segs) {
      if (x.q !== q || (q === 'neu' && (x.a.voc || x.b.voc))) continue;
      const d = Math.max(x.d, t7), f = Math.min(x.f, t23), m = out[out.length - 1];
      if (f <= d) continue;
      if (tzB && tzB !== TZ) { const h = partiesLocales((d + f) / 2, tzB).hour; if (h < 7 || h >= 23) continue; }   // l'autre dort à ce moment-là
      if (m && m.f === d) { m.f = f; m.s = Math.max(m.s, x.a.tot + x.b.tot); if (m.as.at(-1) !== x.a.pl) m.as.push(x.a.pl); if (m.bs.at(-1) !== x.b.pl) m.bs.push(x.b.pl); }
      else out.push({d, f, s: x.a.tot + x.b.tot, as: [x.a.pl], bs: [x.b.pl]});
    }
    return out.filter(m => m.f - m.d >= 15 * 60e3);
  }
  const planetes = l => l.map(dePlanete).join(' puis ');
  const activite = pl => `${ACTIV[pl].i} ${ACTIV[pl].t.toLowerCase()}`;
  const Q_TXT = {fav: 'favorable', neu: 'neutre', evi: 'avec attention'}, Q_DUO = {fav: 'bon pour vous deux', neu: 'neutre', evi: 'avec attention pour vous deux', del: "avec attention pour l'un de vous"};
  function frise(lignes, t0, t1) {         // lignes : [nom, [{d, f, q, titre}]]
    const pct = t => (t - t0) / (t1 - t0) * 100;
    const ici = O.estAujourdhui() && T >= t0 && T < t1 ? `<b class="dzici" style="left:${pct(T).toFixed(2)}%"></b>` : '';
    const reperes = [6, 12, 18].map(h => { const t = instantLocal(D.date, h); return `<em style="left:${pct(t).toFixed(2)}%">${h} h</em>`; }).join('');
    return `<div class="dzfrise">${lignes.map(([n, segs]) => `<div class="dzl"><span>${n}</span><div class="dzb">${segs.map(x => { const d = Math.max(x.d, t0), f = Math.min(x.f, t1);
      return f > d ? `<i class="${x.q}" style="left:${pct(d).toFixed(2)}%;width:${(pct(f) - pct(d)).toFixed(2)}%" title="${x.titre}"></i>` : ''; }).join('')}${ici}</div></div>`).join('')}
      <div class="dzl dzh"><span></span><div class="dzb">${reperes}</div></div></div>`;
  }
  function heures(jB, pr, R) {
    if (!jB) return `<div class="carte large"><h2>VOS HEURES COMMUNES</h2><p class="vide">Calcul des heures ${deNom(pr)}…</p></div>`;
    if (jB.erreur) return `<div class="carte large"><h2>VOS HEURES COMMUNES</h2>${panne(jB, 'jour')}</div>`;
    const segs = croiser(D, jB), titreH = (h, q) => `${hm(h.d)} – ${hm(h.f)} · heure ${dePlanete(h.pl)} · ${q}`;
    const ligneDe = d => d.heures.map(h => ({d: h.d, f: h.f, q: h.q, titre: titreH(h, Q_TXT[h.q] + (h.voc ? ', Lune en pause' : ''))}));
    const commun = segs.map(x => ({d: x.d, f: x.f, q: x.q, titre: `${hm(x.d)} – ${hm(x.f)} · ${Q_DUO[x.q]}`}));
    const tzB = jB.profil && jB.profil.tz;
    let bons = moments(segs, 'fav', tzB).sort((x, y) => y.s - x.s).slice(0, 3), fauteDeMieux = false;
    if (!bons.length) { bons = moments(segs, 'neu', tzB).filter(m => m.s > 0).sort((x, y) => y.s - x.s).slice(0, 2); fauteDeMieux = bons.length > 0; }
    const pires = moments(segs, 'evi', tzB).sort((x, y) => x.s - y.s).slice(0, 2);
    const seul = l => l.length === 1, h = l => (seul(l) ? 'heure ' : 'heures ') + planetes(l);
    const quoi = m => seul(m.as) && seul(m.bs) && m.as[0] === m.bs[0] ? `heure ${dePlanete(m.as[0])} pour vous deux · ${activite(m.as[0])}`
      : `${h(m.as)} pour toi${seul(m.as) ? ' (' + activite(m.as[0]) + ')' : ''}, ${planetes(m.bs)} pour ${pr}${seul(m.bs) ? ' (' + activite(m.bs[0]) + ')' : ''}`;
    const mauvais = m => { const l = [...new Set([...m.as, ...m.bs])]; return `${seul(l) ? 'heure ' + dePlanete(l[0]) + ', plus délicate' : 'heures ' + l.map(dePlanete).join(' et ') + ', plus délicates'} pour vous deux : prenez le temps de vous écouter`; };
    R.meilleur = bons[0] && !fauteDeMieux ? bons[0] : null;
    const villes = D.ville && jB.ville && D.ville !== jB.ville;
    const ailleurs = tzB && tzB !== TZ ? (() => { const e = decalageMin(Date.now(), tzB) - decalageMin(Date.now(), TZ), a = Math.abs(e);
      return e ? ` ${pr} vit à ${esc(jB.ville)}, ${Math.floor(a / 60) ? Math.floor(a / 60) + ' h' : ''}${a % 60 ? ' ' + (a % 60) + ' min' : ''} ${e > 0 ? 'en avance sur' : 'en retard sur'} toi : ses heures sont montrées ici à ton heure.` : ''; })() : '';
    return `<div class="carte large"><h2>VOS HEURES COMMUNES · ${O.estAujourdhui() ? "AUJOURD'HUI" : O.dateFr(D.date).toUpperCase()}</h2>
      ${frise([['Toi', ligneDe(D)], [pr, ligneDe(jB)], ['Ensemble', commun]], D.t0, D.t1)}
      <div class="dzcols"><div><h3>${fauteDeMieux ? 'Faute de mieux, les moments les plus calmes' : 'Les meilleurs moments à deux'}</h3>
        ${bons.length ? `<ul class="coche oui">${bons.map(x => `<li><b>${hm(x.d)} – ${hm(x.f)}</b> : ${quoi(x)}</li>`).join('')}</ul>` : `<p class="vide">Aucune heure n'est bonne pour vous deux en même temps ce jour-là, entre 7 h et 23 h.</p>`}</div>
        <div><h3>À vivre avec attention</h3>
        ${pires.length ? `<ul class="coche non">${pires.map(m => `<li><b>${hm(m.d)} – ${hm(m.f)}</b> : ${mauvais(m)}</li>`).join('')}</ul>` : '<p class="vide">Aucune heure ne demande plus d\'attention pour vous deux à la fois.</p>'}</div></div>
      <p class="note">Chaque heure est notée pour chacun de vous d'après son propre thème (comme dans l'onglet Horloge). Ligne « Ensemble » : vert, bon pour vous deux ; orange, avec attention pour vous deux ; jaune, avec attention pour l'un de vous. La roue propose, vous décidez.${villes ? ` Vos villes (${esc(D.ville)} et ${esc(jB.ville)}) n'ont pas le même lever de Soleil : vos heures sont décalées.` : ''}${ailleurs} Seules les heures entre 7 h et 23 h pour vous deux sont proposées, hors Lune en pause.</p></div>`;
  }

  /* =====================================================================
     L'AFFICHAGE
     ===================================================================== */
  const attente = t => `<div class="carte large"><p class="vide">${t}</p></div>`;
  const panne = (x, quoi) => `<p class="vide">${esc(x.erreur)}</p>${x.reessai ? `<button class="pilule dzbouton" data-dzreessai="${quoi}">Réessayer</button>` : ''}`;
  const invitation = () => `<div class="carte large dzvide"><h2>DUO · CE QUI VOUS RAPPROCHE</h2>
    <p>Cet onglet compare deux personnes : vos thèmes de naissance, vos signes chinois, vos nombres et les heures qui sont bonnes pour vous deux en même temps.</p>
    <p>Pour commencer, ajoute une autre personne (ta moitié, un parent, un ami…) avec sa date, son heure et sa ville de naissance.</p>
    <button class="pilule dzbouton" data-dzajout>＋ Ajouter une personne</button></div>`;
  const choix = (autres, autre) => `<div class="carte large dzchoix"><div class="dzqui"><b>Toi</b><span class="dzsym">⚭${V}</span>
      <label>avec <select id="dzAutre" aria-label="Personne à comparer">${autres.map(p => `<option value="${esc(p.id)}"${p.id === autre.id ? ' selected' : ''}>${esc((p.prenoms + ' ' + p.nom).trim())}</option>`).join('')}</select></label></div>
    <p class="note">Pour comparer deux autres personnes, choisis d'abord l'une d'elles avec le bouton de profil, en haut à gauche.</p></div>`;
  const sig = l => `${SIGNES[O.signeDe(l)][0] + V} ${SIGNES[O.signeDe(l)][1]}`;
  function naissance(x, toi) {             // « Toi : né le 3 mars 1990 à 8 h 15, à Lyon »
    const th = x.theme, h = O.heureConnue(th), f = x.profil && x.profil.genre === 'f';
    return `${toi ? 'toi' : esc(prenomDe(x.profil))}, ${f ? 'née' : 'né'} le ${O.dateFr(x.naissance)}${h ? ' à ' + esc(th.heure.replace(':', ' h ')) : ''}${th.lieu ? (h ? ', ' : ' ') + 'à ' + esc(th.lieu) : ''}`;
  }
  function contenu(B, jB) {
    const pr = esc(prenomDe(B.profil)), PR = esc(prenomDe(B.profil).toUpperCase()), R = calculer(D, B, pr), ent = ENTENTES[R.niveau];
    const hTxt = heures(jB, pr, R), fort = R.cs[0];
    const items = [];                      // ce qui rapproche (+) et ce qui demande des efforts (−)
    R.cs.filter(c => c.ton > 0).slice(0, 3).forEach(c => items.push([1 + c.w, 'Thèmes', court(c, pr, true), sens(c)]));
    R.cs.filter(c => c.ton < 0).slice(0, 2).forEach(c => items.push([-1 - c.w, 'Thèmes', court(c, pr, true), sens(c)]));
    if (R.el[0]) items.push([R.el[0], 'Éléments', R.dA === R.dB ? `même élément dominant, ${LE_EL[R.dA]}` : `${LE_EL[R.dA]} et ${LE_EL[R.dB]}, ${R.el[1]}`, '']);
    if (R.rAn[0]) items.push([R.rAn[0], 'Chine', `${O.artCN(ANIMAUX_NOM(R.cA.animal), false)} et ${O.artCN(ANIMAUX_NOM(R.cB.animal), false)}, ${relDuo(R.rAn)[1]}`, REL_DUO[R.rAn[1]]]);
    items.push([R.rEl[0] / 2, 'Chine', R.rEl[3], '']);
    if (R.rJ[0]) items.push([R.rJ[0] / 2, 'Chine', `pilier du jour, ${relDuo(R.rJ)[1]}`, REL_DUO[R.rJ[1]]]);
    if (R.nb[0]) items.push([R.nb[0], 'Nombres', `chemins de vie ${R.vA} et ${R.vB}, ${R.nb[1]}`, '']);
    const pour = items.filter(x => x[0] > 0).sort((x, y) => y[0] - x[0]), contre = items.filter(x => x[0] < 0).sort((x, y) => x[0] - y[0]);
    const li = (x, ok) => `<li><span class="${ok ? 'pos' : 'neg'}">${ok ? '👍' : '⚡'}</span><div><b>${x[1]}</b> — ${maj(x[2])}.${x[3] ? ' ' + maj(x[3]) + '.' : ''}</div></li>`;
    const heureInc = [!R.hA ? 'toi' : '', !R.hB ? pr : ''].filter(Boolean);
    const nbA = O.sensDe(R.vA), nbB = O.sensDe(R.vB, B.profil.genre === 'f'), cL = O.sensDe(R.lien, false)[1];
    const nPlus = R.cs.filter(c => c.ton > 0).length, nMoins = R.cs.filter(c => c.ton < 0).length;
    // né(e) avant le Nouvel An chinois : l'année affichée n'est pas celle de la naissance, on dit pourquoi
    const avantNA = (c, x, toi) => {
      const a = +x.naissance.slice(0, 4), na = O.nouvelAn(a), f = x.profil && x.profil.genre === 'f';
      if (c.an === a || !na) return '';
      const jourNA = O.dateFr(a + '-' + na).replace(/ \d{4}$/, '');
      return `<p class="note">${f ? 'Née' : 'Né'} le ${O.dateFr(x.naissance)}, avant le Nouvel An chinois du ${jourNA} : ${toi ? 'tu appartiens' : pr + ' appartient'} encore à l'année ${O.artCN(ANIMAUX_NOM(c.animal), true)}, commencée en ${c.an}.</p>`;
    };
    const cn = (c, qui) => `<div><small>${qui}</small><i>${O.ANIMAUX[c.animal][1]}</i><b>${O.ANIMAUX[c.animal][0]}</b><span>${deNom(O.ELEMENTS_CN[O.elementDe(c.tronc)][0])} · ${c.an}</span></div>`;
    return `
      <div class="carte large verdictJour" data-c="${ent[1]}">
        <div>${O.jauge(R.pos, R.niveau).replace('Climat du jour', "Note d'entente")}<p class="niveau">${ent[0]}</p></div>
        <div><h2>TOI ET ${PR} · VOTRE ENTENTE</h2>
          <p class="phrase">${ent[2]}</p>
          <p class="phrase">${fort ? `Le contact le plus fort entre vos thèmes : <b>${court(fort, pr)}</b>, ${etat(fort)}. ${maj(sens(fort))}.` : 'Peu de contacts serrés entre vos thèmes : un lien libre, qui se construit au quotidien.'}</p>
          ${R.meilleur ? `<p class="phrase">Votre meilleur moment à deux ${O.leJour()} : <b>${hm(R.meilleur.d)} – ${hm(R.meilleur.f)}</b>.</p>` : ''}
          <p class="note">Note d'entente ${signe(R.S)} (de −7 à +8) : thèmes ${signe(2 * R.astro)}, éléments ${signe(R.el[0])}, Chine ${signe(R.chine)}, nombres ${signe(R.nb[0])}. C'est une lecture symbolique, pas un jugement sur votre relation : un lien se vit plus qu'il ne se calcule.</p></div>
      </div>
      ${hTxt}
      <div class="colonne">
        <div class="carte"><h2>CE QUI VOUS RAPPROCHE</h2>${pour.length ? `<ul class="detail">${pour.map(x => li(x, true)).join('')}</ul>` : '<p class="vide">Pas d\'affinité marquée : votre lien se construit sur vos choix.</p>'}</div>
        <div class="carte"><h2>CE QUI DEMANDE DES EFFORTS</h2>${contre.length ? `<ul class="detail">${contre.map(x => li(x, false)).join('')}</ul>` : '<p class="vide">Aucune friction marquée entre vous.</p>'}</div>
        <div class="carte"><h2>VOS PILIERS</h2>
          <div class="dztab"><span></span><b>Toi</b><b>${pr}</b>
            <span>☉${V} Soleil</span><span>${sig(R.nA.Soleil)}</span><span>${sig(R.nB.Soleil)}</span>
            <span>☽${V} Lune</span><span>${sig(R.nA.Lune)}${R.hA ? '' : ' ≈'}</span><span>${sig(R.nB.Lune)}${R.hB ? '' : ' ≈'}</span>
            <span>Ascendant</span><span>${R.hA ? sig(R.nA.ASC) : '—'}</span><span>${R.hB ? sig(R.nB.ASC) : '—'}</span></div>
          ${heureInc.length ? O.badgeHeure(`Heure de naissance inconnue pour ${heureInc.join(' et ')} : pas d'Ascendant, et la Lune (≈) peut être décalée de quelques degrés.`) : ''}
          <p class="calc">${maj(naissance(D, true))} · ${naissance(B, false)}.</p></div>
        <div class="carte"><h2>VOS ÉLÉMENTS</h2>
          <div class="dzelem">${ELEMS.map(e => `<div><span><i style="height:${6 + R.eA[e] * 8}px;background:${ELEM[e]}"></i><i class="b" style="height:${6 + R.eB[e] * 8}px;background:${ELEM[e]}"></i></span><b>${R.eA[e]} · ${R.eB[e]}</b><small>${e}</small></div>`).join('')}</div>
          <p>Ton élément le plus fort : <b>${LE_EL[R.dA]}</b>. Celui ${deNom(pr)} : <b>${LE_EL[R.dB]}</b>. ${badge(R.el)} ${R.el[2]}</p>
          <p class="note">Dans chaque paire, barre de gauche : toi ; barre de droite : ${pr}. Sur 10 planètes chacun.</p></div>
      </div>
      <div class="colonne">
        <div class="carte"><h2>VOS THÈMES EN DIALOGUE</h2>
          ${R.cs.length ? `<ul class="detail">${R.cs.slice(0, 8).map(c => `<li><span class="${c.ton > 0 ? 'pos' : c.ton < 0 ? 'neg' : 'nul'}">${c.ton > 0 ? '👍' : c.ton < 0 ? '⚡' : '✨'}</span><div>${detailContact(c, pr)}</div></li>`).join('')}</ul>`
            : '<p class="vide">Peu de contacts serrés entre vos thèmes : un lien libre, qui se construit au quotidien.</p>'}
          <p class="note">${nPlus} harmonie${nPlus > 1 ? 's' : ''} et ${nMoins} tension${nMoins > 1 ? 's' : ''}${R.cs.length > 8 ? ' ; les 8 plus forts sont listés' : ''}. Écart permis : 6° (conjonction, opposition), 5° (trigone, carré), 4° (sextile). Les planètes lentes entre elles sont laissées de côté : elles marquent une génération, pas un lien.</p></div>
        <div class="carte"><h2>VOS SIGNES CHINOIS</h2>
          <div class="piliers">${cn(R.cA, 'Toi')}${cn(R.cB, pr)}</div>
          ${avantNA(R.cA, D, true)}${avantNA(R.cB, B, false)}
          <p><b>Animaux</b> ${badge(relDuo(R.rAn))} ${maj(REL_DUO[R.rAn[1]])}.</p>
          <p><b>Éléments</b> ${badge(R.rEl)} ${R.rEl[2]}</p>
          <p><b>Pilier du jour</b>, celui des liens proches : ${O.artCN(O.ANIMAUX[R.jA][0], false, true)} et ${O.artCN(O.ANIMAUX[R.jB][0], false, true)}. ${badge(relDuo(R.rJ))} ${maj(REL_DUO[R.rJ[1]])}.</p></div>
        <div class="carte"><h2>VOS NOMBRES</h2>
          <div class="dznb"><div><div class="nombre" style="--c:${nbA[1]}">${R.vA}</div><small>Toi</small><b>${nbA[0]}</b></div>
            <div><div class="nombre" style="--c:${nbB[1]}">${R.vB}</div><small>${pr}</small><b>${nbB[0]}</b></div>
            <div><div class="nombre" style="--c:${cL}">${R.lien}</div><small>Votre lien</small><b>${R.vA} + ${R.vB}</b></div></div>
          <p>${badge(R.nb)} ${R.nb[2]}</p>
          <p>Le nombre de votre lien est <b>${R.lien}</b>. ${maj(LIEN_TXT[R.lien])}.</p>
          <p class="calc">Chemin de vie : la somme des chiffres de la date de naissance, réduite à un chiffre (sauf 11, 22 et 33). Le nombre du lien réduit la somme des deux.</p></div>
      </div>`;
  }
  const ANIMAUX_NOM = i => O.ANIMAUX[i][0];

  function vue() {
    const z = O.zone();
    demander(listes, 'liste', '/api/profils', lireListe);
    const l = listes.get('liste');
    if (!l) { z.innerHTML = `<div class="pgrille deux">${attente('Chargement des profils…')}</div>`; return; }
    if (l.erreur) { z.innerHTML = `<div class="pgrille deux"><div class="carte large">${panne(l, 'liste')}</div></div>`; lier(); return; }
    const autres = l.filter(p => p && p.id && p.id !== moi());
    if (!autres.length) { z.innerHTML = `<div class="pgrille deux">${invitation()}</div>`; lier(); return; }
    const autre = autres.find(p => p.id === memoire.lire('duo:' + moi(), '')) || autres[0], id = encodeURIComponent(autre.id);
    demander(themes, autre.id, '/api/theme?profil=' + id, lireTheme);
    const vue = ((autre.vie && autre.vie.tz) || TZ_PC) !== TZ ? TZ : '', cleJ = autre.id + '|' + D.date + '|' + vue;   // autre fuseau : sa journée vue à ton heure
    demander(jours, cleJ, '/api/jour?date=' + D.date + '&profil=' + id + (vue ? '&fuseau=' + encodeURIComponent(vue) : ''), lireJour);
    const B = themes.get(autre.id), jB = jours.get(cleJ), pr = esc(prenomDe(autre));
    let html = choix(autres, autre);
    if (!B) html += attente(`Calcul du thème ${deNom(pr)}…`);
    else if (B.erreur) html += `<div class="carte large">${panne(B, 'theme')}</div>`;
    else html += contenu(B, jB);
    const deuxFemmes = D.profil && D.profil.genre === 'f' && autre.genre === 'f';
    z.innerHTML = `<div class="pgrille deux dzduo">${deuxFemmes ? html.replace(/\b([lL])'un\b/g, "$1'une").replace(/\b([cC])hacun\b/g, '$1hacune') : html}</div>`;
    z.dataset.dzAutre = autre.id;
    lier();
  }
  function lier() {
    const z = O.zone(), s = z.querySelector('#dzAutre');
    if (s) s.onchange = () => { memoire.ecrire('duo:' + moi(), s.value); s.blur(); Pratiques.redessiner(); };
    z.querySelectorAll('[data-dzreessai]').forEach(b => b.onclick = () => {
      const q = b.dataset.dzreessai, a = z.dataset.dzAutre;
      if (q === 'liste') listes.delete('liste'); else if (q === 'theme') themes.delete(a); else for (const k of [...jours.keys()]) if (k.startsWith(a + '|' + D.date + '|')) jours.delete(k);
      Pratiques.redessiner();
    });
    const aj = z.querySelector('[data-dzajout]');
    if (aj) aj.onclick = () => { if (typeof Profils !== 'undefined') Profils.menu(); };
  }
  return {vue, cle: () => version + '|' + memoire.lire('duo:' + moi(), ''), _test: {calculer, contacts, croiser, noteAstro, relElemCN, relNombres, relElements}};
})();
