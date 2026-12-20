/* Horloge planétaire — version téléphone.
 * Remplace le petit serveur Python (horloge_app.py) : répond dans le navigateur aux mêmes adresses /api/…
 * Calculs : portage JavaScript de astro_jour.py et horloge.py, éphémérides astronomy-engine (VSOP87 / ELP).
 * Données (profils, journal, image NASA) : stockage du téléphone, jamais envoyées ailleurs.
 */
(function () {
  'use strict';
  const AE = window.Astronomy;
  const J2000 = 2451545.0;

  /* ------------------------------------------------------------------ données fixes (astro_jour.py) */
  const SIGNES = ['Belier', 'Taureau', 'Gemeaux', 'Cancer', 'Lion', 'Vierge',
    'Balance', 'Scorpion', 'Sagittaire', 'Capricorne', 'Verseau', 'Poissons'];
  const ELEMENT = ['feu', 'terre', 'air', 'eau', 'feu', 'terre', 'air', 'eau', 'feu', 'terre', 'air', 'eau'];
  const BODIES = [['Soleil', 'Sun'], ['Lune', 'Moon'], ['Mercure', 'Mercury'], ['Venus', 'Venus'],
    ['Mars', 'Mars'], ['Jupiter', 'Jupiter'], ['Saturne', 'Saturn'],
    ['Uranus', 'Uranus'], ['Neptune', 'Neptune'], ['Pluton', 'Pluto']];
  const NOMS = BODIES.map(b => b[0]);
  const TRAD = ['Soleil', 'Lune', 'Mercure', 'Venus', 'Mars', 'Jupiter', 'Saturne'];
  const DOMICILE = ['Mars', 'Venus', 'Mercure', 'Lune', 'Soleil', 'Mercure',
    'Venus', 'Mars', 'Jupiter', 'Saturne', 'Saturne', 'Jupiter'];
  const EXALT = {Soleil: [0, 19], Lune: [1, 3], Mercure: [5, 15], Venus: [11, 27], Mars: [9, 28], Jupiter: [3, 15], Saturne: [6, 21]};
  const TRIPLICITE = {feu: ['Soleil', 'Jupiter', 'Saturne'], terre: ['Venus', 'Lune', 'Mars'],
    air: ['Saturne', 'Mercure', 'Jupiter'], eau: ['Venus', 'Mars', 'Lune']};
  const TERMES = [
    [['Jupiter', 6], ['Venus', 12], ['Mercure', 20], ['Mars', 25], ['Saturne', 30]],
    [['Venus', 8], ['Mercure', 14], ['Jupiter', 22], ['Saturne', 27], ['Mars', 30]],
    [['Mercure', 6], ['Jupiter', 12], ['Venus', 17], ['Mars', 24], ['Saturne', 30]],
    [['Mars', 7], ['Venus', 13], ['Mercure', 19], ['Jupiter', 26], ['Saturne', 30]],
    [['Jupiter', 6], ['Venus', 11], ['Saturne', 18], ['Mercure', 24], ['Mars', 30]],
    [['Mercure', 7], ['Venus', 17], ['Jupiter', 21], ['Mars', 28], ['Saturne', 30]],
    [['Saturne', 6], ['Mercure', 14], ['Jupiter', 21], ['Venus', 28], ['Mars', 30]],
    [['Mars', 7], ['Venus', 11], ['Mercure', 19], ['Jupiter', 24], ['Saturne', 30]],
    [['Jupiter', 12], ['Venus', 17], ['Mercure', 21], ['Saturne', 26], ['Mars', 30]],
    [['Mercure', 7], ['Jupiter', 14], ['Venus', 22], ['Saturne', 26], ['Mars', 30]],
    [['Mercure', 7], ['Venus', 13], ['Jupiter', 20], ['Mars', 25], ['Saturne', 30]],
    [['Venus', 12], ['Jupiter', 16], ['Mercure', 19], ['Mars', 28], ['Saturne', 30]],
  ];
  const CHALDEEN = ['Saturne', 'Jupiter', 'Mars', 'Soleil', 'Venus', 'Mercure', 'Lune'];
  const JOUR_SEMAINE = ['Lune', 'Mars', 'Mercure', 'Jupiter', 'Venus', 'Saturne', 'Soleil'];   // lundi..dimanche
  const NOM_JOUR = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  const ORBE_TRANSIT = {Soleil: 2, Lune: 3, Mercure: 2, Venus: 2, Mars: 2, Jupiter: 3, Saturne: 3};
  const ASPECTS = [[0, 'conj'], [60, 'sextile'], [90, 'carre'], [120, 'trigone'], [180, 'oppos']];

  /* ------------------------------------------------------------------ données fixes (horloge.py) */
  const USAGE = {
    Jupiter: ['💰', 'argent, demandes, investir'], Venus: ['💰', 'argent, accords, plaisir'],
    Mercure: ['✍️', 'contrats, messages, analyse'], Mars: ['💪', 'effort physique, trancher'],
    Saturne: ['⛔', 'ne rien lancer, ranger, finir'], Soleil: ['☀️', 'se montrer, autorite'],
    Lune: ['🌙', 'intuition, public, routine'],
  };
  const BENEF = ['Venus', 'Jupiter'], MALEF = ['Mars', 'Saturne'];
  const PTS_NATAUX = ['Soleil', 'Lune', 'Mercure', 'Venus', 'Mars', 'Jupiter', 'Saturne', 'ASC', 'MC'];
  const ANGLES = [1, 4, 7, 10], MAISONS_DURES = [6, 8, 12];
  const CIEL_LUNE = TRAD.slice(2).concat(['Soleil']);          // Mercure..Saturne puis Soleil

  /* ------------------------------------------------------------------ outils */
  const n360 = a => ((a % 360) + 360) % 360;
  const wrap180 = a => n360(a + 180) - 180;
  const signe = lon => Math.floor(n360(lon) / 30);
  const R = Math.PI / 180;
  const tAt = jd => AE.AstroTime.FromTerrestrialTime(jd - J2000);    // jour julien TT -> instant
  const jdDeMs = m => AE.MakeTime(new Date(m)).tt + J2000;            // millisecondes UTC -> jour julien TT
  const ms = jd => Math.round(tAt(jd).date.getTime());
  function arange(a, b, pas) { const n = Math.ceil((b - a) / pas), r = new Array(n); for (let i = 0; i < n; i++) r[i] = a + i * pas; return r; }

  class ErreurClaire extends Error { constructor(m, code) { super(m); this.code = code || 400; } }

  /* ---------- fuseaux horaires (Intl) ---------- */
  const TZ_APPAREIL = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; } })();
  const formats = new Map();
  function fmtTz(tz) {
    const k = tz || '';
    if (!formats.has(k)) formats.set(k, new Intl.DateTimeFormat('en-US', {timeZone: tz || undefined, hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short'}));
    return formats.get(k);
  }
  function fuseau(nom) {
    if (!nom) return null;
    try { fmtTz(nom).format(0); return nom; } catch (e) { formats.delete(nom); throw new ErreurClaire('Fuseau horaire inconnu : ' + nom + '.'); }
  }
  const JOURS_EN = {Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6};
  function parts(tz, m) {
    const o = {};
    for (const p of fmtTz(tz).formatToParts(new Date(m))) o[p.type] = p.value;
    return {y: +o.year, mo: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute, s: +o.second, wd: JOURS_EN[o.weekday]};
  }
  function decalageMin(tz, m) {
    const p = parts(tz, m);
    return Math.round((Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s) - Math.floor(m / 1000) * 1000) / 60000);
  }
  function localVersUtc(y, mo, d, h, mi, tz) {                         // heure murale du fuseau -> ms UTC
    const g = Date.UTC(y, mo - 1, d, h, mi);
    const o = decalageMin(tz, g);
    let t = g - o * 60000;
    const o2 = decalageMin(tz, t);
    if (o2 !== o) t = g - o2 * 60000;
    return t;
  }
  const deux = x => String(x).padStart(2, '0');
  function hm(jd, tz) { const p = parts(tz, tAt(jd).date.getTime()); return deux(p.h) + ':' + deux(p.mi); }
  function heureLocale(jd, tz) { return parts(tz, tAt(jd).date.getTime()).h; }
  function jourSemaine(jd, tz) { return parts(tz, tAt(jd).date.getTime()).wd; }
  function lendemain(iso) { const [y, m, d] = iso.split('-').map(Number); const x = new Date(Date.UTC(y, m - 1, d + 1)); return x.toISOString().slice(0, 10); }
  function jourSemaineIso(iso) { const [y, m, d] = iso.split('-').map(Number); return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; }
  function aujourdhui(tz) { const p = parts(tz, Date.now()); return p.y + '-' + deux(p.mo) + '-' + deux(p.d); }

  /* ------------------------------------------------------------------ astronomie (astro_jour.py) */
  function longitudes(jd, noms) {
    const t = tAt(jd), out = {};
    for (const [nom, k] of BODIES) {
      if (noms && !noms.includes(nom)) continue;
      out[nom] = n360(AE.Ecliptic(AE.GeoVector(AE.Body[k], t, true)).elon);
    }
    return out;
  }
  function serie(grille, noms) {                    // {nom: [longitudes]} sur une grille de jours juliens
    const F = {};
    for (const n of noms) F[n] = new Array(grille.length);
    grille.forEach((jd, i) => { const p = longitudes(jd, noms); for (const n of noms) F[n][i] = p[n]; });
    return F;
  }
  const siecles = jd => (jd - J2000) / 36525;
  function noeudMoyen(jd) { const T = siecles(jd); return n360(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T); }
  const obliquite = jd => 23.4392911 - 0.0130042 * siecles(jd);

  function anglesPlacidus(jd, lat, lonGeo) {
    const t = tAt(jd);
    const eps = obliquite(jd) * R, phi = lat * R;
    const ramc = n360(AE.SiderealTime(t) * 15 + lonGeo);
    const r = ramc * R;
    const mc = n360(Math.atan2(Math.sin(r), Math.cos(r) * Math.cos(eps)) / R);
    const asc = n360(Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) / R);
    const lonDepuisRa = ra => { ra *= R; return n360(Math.atan2(Math.sin(ra), Math.cos(ra) * Math.cos(eps)) / R); };
    function cuspide(offset, frac) {
      let ra = ramc + offset;
      for (let i = 0; i < 100; i++) {
        const lam = lonDepuisRa(ra) * R;
        const dec = Math.asin(Math.sin(eps) * Math.sin(lam));
        const x = Math.max(-1, Math.min(1, Math.tan(phi) * Math.tan(dec)));
        const nv = ramc + offset + frac * Math.asin(x) / R;
        if (Math.abs(nv - ra) < 1e-8) break;
        ra = nv;
      }
      return lonDepuisRa(ra);
    }
    const c11 = cuspide(30, 1 / 3), c12 = cuspide(60, 2 / 3), c2 = cuspide(120, 2 / 3), c3 = cuspide(150, 1 / 3);
    const cusps = [asc, c2, c3, n360(mc + 180), n360(c11 + 180), n360(c12 + 180),
      n360(asc + 180), n360(c2 + 180), n360(c3 + 180), mc, c11, c12];
    return {cusps, asc, mc};
  }
  function maison(lon, cusps) {
    for (let i = 0; i < 12; i++) { const a = cusps[i], b = cusps[(i + 1) % 12]; if (n360(lon - a) < n360(b - a)) return i + 1; }
    return 12;
  }
  function secteDiurne(jd, lat, lonGeo) {
    const t = tAt(jd), obs = new AE.Observer(lat, lonGeo, 0);
    const eq = AE.Equator(AE.Body.Sun, t, obs, true, true);
    return AE.Horizon(t, obs, eq.ra, eq.dec).altitude > -0.833;
  }
  function terme(lon) { const s = signe(lon), d = n360(lon) % 30; for (const [m, fin] of TERMES[s]) if (d < fin) return m; return TERMES[s][4][0]; }
  const face = lon => CHALDEEN[(2 + Math.floor(n360(lon) / 10)) % 7];
  function dignites(pl, lon, diurne) {
    const s = signe(lon), tags = []; let sc = 0;
    if (DOMICILE[s] === pl) { tags.push('DOMICILE'); sc += 5; }
    if (EXALT[pl] && EXALT[pl][0] === s) { tags.push('EXALTATION'); sc += 4; }
    const trip = TRIPLICITE[ELEMENT[s]];
    if ((diurne && trip[0] === pl) || (!diurne && trip[1] === pl)) { tags.push('triplicite'); sc += 3; }
    else if (trip[2] === pl) { tags.push('triplicite (partic.)'); sc += 1; }
    if (terme(lon) === pl) { tags.push('terme'); sc += 2; }
    if (face(lon) === pl) { tags.push('face'); sc += 1; }
    if (!tags.length) { tags.push('peregrine'); sc -= 5; }
    if (DOMICILE[(s + 6) % 12] === pl) { tags.push('EXIL'); sc -= 5; }
    if (EXALT[pl] && (EXALT[pl][0] + 6) % 12 === s) { tags.push('CHUTE'); sc -= 4; }
    return [sc, tags];
  }
  function croisements(t, f0, cible) {
    const f = f0.map(v => wrap180(v - cible)), res = [];
    for (let i = 0; i < f.length - 1; i++) {
      if (f[i] === 0 || (f[i] * f[i + 1] < 0 && Math.abs(f[i] - f[i + 1]) < 90)) {
        const x = f[i] !== f[i + 1] ? f[i] / (f[i] - f[i + 1]) : 0;
        res.push(t[i] + x * (t[i + 1] - t[i]));
      }
    }
    return res;
  }
  function theme(utcMs, lat, lonGeo) {
    const jd = jdDeMs(utcMs);
    const pos = longitudes(jd);
    pos['Noeud N.'] = noeudMoyen(jd);
    const res = {jd, pos};
    if (lat != null) Object.assign(res, anglesPlacidus(jd, lat, lonGeo), {diurne: secteDiurne(jd, lat, lonGeo)});
    return res;
  }

  /* ------------------------------------------------------------------ horloge (horloge.py) */
  function rolesNatals(nat, connue) {
    const pos = nat.pos, diurne = nat.diurne !== undefined ? nat.diurne : true;
    let sAsc, sMc, bSecte, bAutre, mSecte, mContre, lum, secte;
    if (connue) {
      sAsc = signe(nat.asc); sMc = signe(nat.mc);
      [bSecte, bAutre] = diurne ? ['Jupiter', 'Venus'] : ['Venus', 'Jupiter'];
      [mSecte, mContre] = diurne ? ['Saturne', 'Mars'] : ['Mars', 'Saturne'];
      [lum, secte] = diurne ? ['Soleil', 'diurne'] : ['Lune', 'nocturne'];
    }
    const parSigne = {};
    for (const k of TRAD) (parSigne[signe(pos[k])] = parSigne[signe(pos[k])] || []).push(k);
    const out = {};
    for (const p of TRAD) {
      const lon = pos[p], tags = dignites(p, lon, diurne)[1];
      let sc = 0; const why = [];
      const maitre = (p === 'Venus' || p === 'Lune') ? 'maitresse' : 'maitre';
      if (connue) {
        if (DOMICILE[sAsc] === p) { sc += 2; why.push(`${maitre} de ton ASC (${SIGNES[sAsc]}) : toi, ta parole, tes decisions`); }
        if (DOMICILE[sMc] === p) { sc += 1; why.push(`${maitre} de ton MC (${SIGNES[sMc]}) : carriere, argent`); }
        if (p === bSecte) { sc += 2; why.push(`grand benefique de secte (theme ${secte}) : expansion, gains`); }
        else if (p === bAutre) { sc += 1; why.push('benefique hors secte'); }
        else if (p === mSecte) { sc -= 1; why.push('malefique de secte (adouci)'); }
        else if (p === mContre) { sc -= 2; why.push('malefique contraire a la secte'); }
        else if (p === lum) { sc += 1; why.push(`luminaire de secte (theme ${secte}) : visibilite`); }
      } else if (BENEF.includes(p)) { sc += 1; why.push('benefique (heure de naissance inconnue)'); }
      else if (MALEF.includes(p)) { sc -= 1; why.push('malefique (heure de naissance inconnue)'); }
      if (tags.includes('DOMICILE') || tags.includes('EXALTATION')) { sc += 1; why.push('en ' + (tags.includes('DOMICILE') ? 'domicile' : 'exaltation')); }
      const debile = tags.includes('EXIL') || tags.includes('CHUTE');
      if (debile) { sc -= 1; why.push('en ' + (tags.includes('EXIL') ? 'exil' : 'chute')); }
      if (connue) {
        const m = maison(lon, nat.cusps);
        if (ANGLES.includes(m)) { sc += 1; why.push(`angulaire (M${m})`); }
        else if (MAISONS_DURES.includes(m) && (debile || MALEF.includes(p))) { sc -= 1; why.push(`en M${m} (maison difficile)`); }
      }
      if (DOMICILE[signe(lon)] === p && parSigne[signe(lon)].length >= 3) why.push('stellium ' + SIGNES[signe(lon)]);
      if (n360(lon) % 30 >= 29) why.push('degre anaretique (29e)');
      out[p] = [Math.max(-2, Math.min(2, sc)), why.join(' + ') || 'sans rôle particulier'];
    }
    return out;
  }

  function leversCouchers(lat, lon, deb, fin) {       // ms UTC -> {levers, couchers} en jours juliens TT
    const obs = new AE.Observer(lat, lon, 0), out = {levers: [], couchers: []};
    for (const [dir, liste] of [[+1, out.levers], [-1, out.couchers]]) {
      let t = new Date(deb);
      for (let k = 0; k < 10; k++) {
        const r = AE.SearchRiseSet(AE.Body.Sun, obs, dir, t, (fin - t.getTime()) / 864e5);
        if (!r || r.date.getTime() > fin) break;
        liste.push(r.tt + J2000);
        t = new Date(r.date.getTime() + 60000);
      }
    }
    return out;
  }
  function heuresPlanetaires(j0ms, lat, lon, tz) {
    const {levers, couchers} = leversCouchers(lat, lon, j0ms - 1.5 * 864e5, j0ms + 2.5 * 864e5);
    const res = [];
    for (let i = 0; i < levers.length - 1; i++) {
      const lv = levers[i], lv2 = levers[i + 1];
      const apres = couchers.filter(c => c > lv);
      if (!apres.length) throw new ErreurClaire('polaire');
      const cs = Math.min(...apres);
      const maitre = JOUR_SEMAINE[jourSemaine(lv, tz)];
      const i0 = CHALDEEN.indexOf(maitre);
      const dj = (cs - lv) / 12, dn = (lv2 - cs) / 12;
      for (let n = 0; n < 24; n++) {
        const d = n < 12 ? lv + n * dj : cs + (n - 12) * dn;
        res.push([d, d + (n < 12 ? dj : dn), CHALDEEN[(i0 + n) % 7], n < 12, maitre]);
      }
    }
    return {hp: res, levers, couchers};
  }
  function trier(ev) {                               // sorted(set(ev)) de Python
    const vu = new Set(), out = [];
    for (const e of ev) { const k = e[0].toFixed(7) + '|' + e[1] + '|' + e[2]; if (!vu.has(k)) { vu.add(k); out.push(e); } }
    return out.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0) || (a[2] < b[2] ? -1 : a[2] > b[2] ? 1 : 0));
  }
  function luneVide(jd0, jd1) {
    const g = arange(jd0 - 3, jd1 + 3, 1 / 144);
    const F = serie(g, TRAD), L = F.Lune;
    const sg = L.map(l => Math.floor(l / 30));
    const bornes = [0];
    for (let i = 0; i < sg.length - 1; i++) if (sg[i + 1] !== sg[i]) bornes.push(i + 1);
    bornes.push(sg.length - 1);
    const passage = (i, borne) => {
      const d0 = wrap180(L[i - 1] - borne), d1 = wrap180(L[i] - borne);
      return g[i - 1] + d0 / (d0 - d1) * (g[i] - g[i - 1]);
    };
    const out = [];
    for (let j = 0; j < bornes.length - 1; j++) {
      const a = bornes[j], b = bornes[j + 1];
      if (a === 0 || b === sg.length - 1) continue;
      const entree = passage(a, sg[a] * 30), sortie = passage(b, ((sg[a] + 1) % 12) * 30);
      let debut = entree, trouve = false;
      for (const k of CIEL_LUNE) for (const [ang] of ASPECTS) for (const s of [1, -1]) {
        const diff = L.map((l, i) => l - (F[k][i] + s * ang));
        for (const jd of croisements(g, diff, 0)) if (entree <= jd && jd < sortie) { debut = trouve ? Math.max(debut, jd) : jd; trouve = true; }
      }
      if (sortie > jd0 && debut < jd1) out.push([debut, sortie, SIGNES[(sg[a] + 1) % 12]]);
    }
    return out;
  }
  function evenementsLune(jd0, jd1, natal) {
    const g = arange(jd0, jd1, 1 / 288), L = serie(g, ['Lune']).Lune, ev = [];
    for (const pt of PTS_NATAUX) {
      if (!(pt in natal)) continue;
      for (const [ang, nom] of ASPECTS) for (const s of [1, -1])
        for (const jd of croisements(g, L.map(l => l - (natal[pt] + s * ang)), 0)) ev.push([jd, `Lune ${nom} ${pt} natal`, nom]);
    }
    return trier(ev);
  }
  function aspectsLuneCiel(jd0, jd1) {
    const g = arange(jd0, jd1, 1 / 288), F = serie(g, TRAD), ev = [];
    for (const k of CIEL_LUNE) for (const [ang, nom] of ASPECTS) for (const s of [1, -1])
      for (const jd of croisements(g, F.Lune.map((l, i) => l - (F[k][i] + s * ang)), 0)) ev.push([jd, k, nom]);
    return trier(ev);
  }
  function valeurAspectLune(cible, nom) {
    if (nom === 'trigone' || nom === 'sextile') return MALEF.includes(cible) ? 0 : 1;
    if (nom === 'conj') return (BENEF.includes(cible) || cible === 'Soleil' || cible === 'Mercure') ? 1 : -1;
    return BENEF.includes(cible) ? 0 : -1;
  }
  function scoreLune(d, f, planete, evCiel, evNatal, voc, tz) {
    const det = [], marge = 1 / 48;
    for (const [jd, k, nom] of evCiel) {
      if (d <= jd && jd < f + marge) {
        let v = valeurAspectLune(k, nom);
        if (k === planete) v *= 2;
        if (v) det.push([`Lune ${nom} ${k} (ciel, exact ${hm(jd, tz)})`, v]);
      }
    }
    for (const [jd, txt, nom] of evNatal)
      if (d <= jd && jd < f + marge) det.push([`${txt} (exact ${hm(jd, tz)})`, ['trigone', 'sextile', 'conj'].includes(nom) ? 1 : -1]);
    if (voc.some(([a, b]) => a < f && d < b)) det.push(["Lune vide de course : ce qui est lance n'aboutit pas", -2]);
    const tot = det.reduce((s, x) => s + x[1], 0);
    if (tot > 2 || tot < -2) { const borne = Math.max(-2, Math.min(2, tot)); det.push([`(effet lunaire plafonne a ${borne > 0 ? '+' : ''}${borne})`, borne - tot]); }
    return det;
  }
  const signeNb = x => (x >= 0 ? '+' : '') + x;
  // Dignites accidentelles (Lilly, CA p. 115), « l'etat normal compte 0 » -- comme horloge.py (20/12/2026)
  const MOYEN_JOUR = {Saturne: 2 / 60 + 1 / 3600, Jupiter: 4 / 60 + 59 / 3600, Mars: 31 / 60 + 27 / 3600,
    Soleil: 59 / 60 + 8 / 3600, Venus: 59 / 60 + 8 / 3600, Mercure: 59 / 60 + 8 / 3600, Lune: 13 + 10 / 60 + 36 / 3600};
  function dignitesAccidentelles(planete, jd) {
    const noms = [planete, 'Soleil'];
    const p0 = longitudes(jd - 0.5, noms), p1 = longitudes(jd + 0.5, noms), p = longitudes(jd, noms);
    const v = wrap180(p1[planete] - p0[planete]);
    const out = [];
    if (planete !== 'Soleil' && planete !== 'Lune' && v < 0) out.push(['rétrograde', -5]);
    out.push(Math.abs(v) > MOYEN_JOUR[planete] ? ['rapide', 2] : ['lente', -2]);
    if (planete !== 'Soleil') {
      const el = wrap180(p[planete] - p.Soleil), a = Math.abs(el);
      if (a <= 17 / 60) out.push(['cazimi', 5]);
      else if (a <= 8.5) out.push(['brûlée par le Soleil', -5]);
      else if (a <= 17) out.push(['sous les rayons du Soleil', -4]);
      const orientale = el < 0;
      if (['Saturne', 'Jupiter', 'Mars'].includes(planete)) out.push(orientale ? ['orientale', 2] : ['occidentale', -2]);
      else if (planete === 'Venus' || planete === 'Mercure') out.push(orientale ? ['orientale', -2] : ['occidentale', 2]);
      else out.push(orientale ? ['décroissante', -2] : ['croissante', 2]);
      if (planete === 'Lune' && n360(p.Lune) >= 195 && n360(p.Lune) < 225) out.push(['voie combuste', -2]);
    }
    return out;
  }
  function scoreHeure(planete, jd, natal, roles, lat, lon) {
    const pos = longitudes(jd, [planete]);
    const diurne = secteDiurne(jd, lat, lon);
    let [dig, tags] = dignites(planete, pos[planete], diurne);
    if (tags.includes('peregrine')) dig += 5;   // horloge : « sans dignite » compte 0 (exil et chute restent penalises) -- comme horloge.py
    const detail = [[`Dignite du jour (${signeNb(dig)} : ${tags.join(', ')})`, Math.max(-3, Math.min(3, Math.round(dig / 3)))]];
    const acc = dignitesAccidentelles(planete, jd), sAcc = acc.reduce((t, x) => t + x[1], 0);
    detail.push([`Dignites accidentelles (${signeNb(sAcc)} : ${acc.map(x => x[0] + ' ' + signeNb(x[1])).join(', ')})`,
      Math.max(-2, Math.min(2, Math.round(sAcc / 3)))]);
    const [r, txt] = roles[planete];
    detail.push(['Role natal : ' + txt, r]);
    const orbe = ORBE_TRANSIT[planete];
    for (const pt of PTS_NATAUX) {
      if (!(pt in natal)) continue;
      const dd = Math.abs(wrap180(pos[planete] - natal[pt]));
      for (const [ang, nom] of ASPECTS) {
        const o = Math.abs(dd - ang);
        if (o <= orbe) {
          let v;
          if (nom === 'trigone' || nom === 'sextile') v = 1;
          else if (nom === 'conj') v = (BENEF.includes(planete) || ['Soleil', 'Mercure', 'Lune'].includes(planete)) ? 1 : -1;
          else v = -1;
          detail.push([`Transit : ${planete} ${nom} ${pt} natal (orbe ${o.toFixed(1)}°)`, v]);
        }
      }
    }
    return [detail.reduce((s, x) => s + x[1], 0), detail];
  }
  const qualite = tot => tot >= 2 ? 'fav' : tot <= -2 ? 'evi' : 'neu';

  /* ------------------------------------------------------------------ stockage du téléphone */
  const CLE = {profils: 'hp:profils', journal: 'hp:journal', nasa: 'hp:nasa', origine: 'hp:origine', voyage: 'hp:voyage'};
  const lireCle = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  function ecrireCle(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); }
    catch (e) { throw new ErreurClaire("Impossible d'enregistrer : la mémoire du navigateur est pleine ou bloquée (navigation privée ?).", 503); }
  }
  const idOrigine = () => lireCle(CLE.origine, 'origine');

  /* ------------------------------------------------------------------ profils (horloge_app.py) */
  const ANNEES = [1900, 2049];
  function texte(v, maxi, nom, requis = true) {
    v = typeof v === 'string' ? v.trim() : '';
    if (requis && !v) throw new ErreurClaire('Il manque : ' + nom + '.');
    if (v.length > maxi) throw new ErreurClaire(nom[0].toUpperCase() + nom.slice(1) + ' : ' + maxi + ' caractères au plus.');
    return v;
  }
  function nombre(v, mini, maxi, nom) {
    const x = typeof v === 'number' ? v : parseFloat(v);
    if (!isFinite(x)) throw new ErreurClaire(nom + ' invalide.');
    if (x < mini || x > maxi) throw new ErreurClaire(`${nom} hors limites (${mini} à ${maxi}).`);
    return Math.round(x * 1e5) / 1e5;
  }
  function lieu(v, quoi) {
    if (!v || typeof v !== 'object') throw new ErreurClaire('Il manque : ' + quoi + '.');
    const tz = texte(v.tz, 64, 'fuseau', false);
    fuseau(tz);
    return {lieu: texte(v.lieu, 120, quoi), lat: nombre(v.lat, -90, 90, `Latitude (${quoi})`), lon: nombre(v.lon, -180, 180, `Longitude (${quoi})`), tz};
  }
  function naissanceUtc(p) {
    const n = p.naissance, [y, m, d] = n.date.split('-').map(Number), [h, mi] = (n.heure || '12:00').split(':').map(Number);
    return Date.UTC(y, m - 1, d, h, mi) - n.decalage * 60000;
  }
  function nouvelId() { const b = new Uint8Array(4); crypto.getRandomValues(b); return 'p' + Array.from(b, x => x.toString(16).padStart(2, '0')).join(''); }
  function validerProfil(p, existants) {
    if (!p || typeof p !== 'object') throw new ErreurClaire('Profil manquant.');
    const n = p.naissance && typeof p.naissance === 'object' ? p.naissance : {};
    const jour = n.date;
    if (!(typeof jour === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(jour))) throw new ErreurClaire('Date de naissance invalide.');
    const [y, mo, d] = jour.split('-').map(Number), test = new Date(Date.UTC(y, mo - 1, d));
    if (test.getUTCMonth() !== mo - 1 || test.getUTCDate() !== d) throw new ErreurClaire("Cette date de naissance n'existe pas.");
    if (y < ANNEES[0] || y > ANNEES[1]) throw new ErreurClaire(`Année de naissance entre ${ANNEES[0]} et ${ANNEES[1]}.`);
    let heure = n.heure;
    if (heure === null || heure === undefined || heure === '') heure = null;
    else if (!(typeof heure === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(heure))) throw new ErreurClaire('Heure de naissance invalide (format 15:30).');
    const decalage = typeof n.decalage === 'boolean' ? NaN : parseInt(n.decalage, 10);
    if (!Number.isFinite(decalage)) throw new ErreurClaire('Décalage horaire de naissance manquant.');
    if (decalage < -840 || decalage > 840) throw new ErreurClaire('Décalage horaire de naissance invalide.');
    const propre = {
      id: null, graine: null,
      prenoms: texte(p.prenoms, 80, 'le prénom'), nom: texte(p.nom, 80, 'le nom', false),
      genre: p.genre === 'f' ? 'f' : 'm',
      naissance: Object.assign({date: jour, heure, decalage}, lieu(n, 'la ville de naissance')),
      vie: lieu(p.vie, 'la ville où tu vis'),
    };
    if (naissanceUtc(propre) > Date.now()) throw new ErreurClaire('La date de naissance est dans le futur.');
    const ancien = p.id ? existants.find(x => x.id === p.id) : null;
    if (p.id && !ancien) throw new ErreurClaire('Profil introuvable (il a peut-être été supprimé).', 404);
    if (ancien) { propre.id = ancien.id; propre.graine = ancien.graine !== undefined ? ancien.graine : ancien.id; }
    else {
      if (existants.length >= 50) throw new ErreurClaire('50 profils au plus.');
      propre.id = propre.graine = nouvelId();
    }
    return propre;
  }
  function lireProfils() {
    let tout = lireCle(CLE.profils, null);
    if (!tout || !Array.isArray(tout.profils)) tout = {actif: null, profils: []};
    if (!tout.profils.some(x => x.id === tout.actif)) tout.actif = tout.profils.length ? tout.profils[0].id : null;
    return tout;
  }
  function profilParId(ident) {
    const tout = lireProfils();
    if (!tout.profils.length) throw new ErreurClaire("Aucun profil pour l'instant : crée le tien pour commencer.", 409);
    const p = tout.profils.find(x => x.id === (ident || tout.actif));
    if (!p) throw new ErreurClaire('Profil inconnu.', 404);
    return p;
  }
  function modifierProfils(d) {
    const tout = lireProfils(), op = d.op;
    if (op === 'enregistrer') {
      const p = validerProfil(d.profil, tout.profils), i = tout.profils.findIndex(x => x.id === p.id);
      if (i < 0) tout.profils.push(p); else tout.profils[i] = p;
      tout.actif = p.id;
    } else if (op === 'activer' || op === 'supprimer') {
      if (!tout.profils.some(x => x.id === d.id)) throw new ErreurClaire('Profil inconnu.', 404);
      if (op === 'activer') tout.actif = d.id;
      else {
        if (tout.profils.length <= 1) throw new ErreurClaire('Impossible de supprimer le dernier profil.');
        tout.profils = tout.profils.filter(x => x.id !== d.id);
        if (tout.actif === d.id) tout.actif = tout.profils[0].id;
      }
    } else throw new ErreurClaire('Demande invalide.');
    ecrireCle(CLE.profils, tout);
    return tout;
  }

  /* ---------- mode voyage : le lieu de vie du profil actif remplacé par la position du téléphone ---------- */
  function avecVoyage(p) {
    const v = lireCle(CLE.voyage, null);
    if (!v || !v.actif || !isFinite(v.lat) || !isFinite(v.lon)) return p;
    return Object.assign({}, p, {vie: {lieu: v.lieu || 'Position actuelle', lat: v.lat, lon: v.lon, tz: v.tz || TZ_APPAREIL}});
  }

  /* ------------------------------------------------------------------ calculs d'un jour */
  const themes = new Map(), cache = new Map();
  const empreinte = p => JSON.stringify(p);
  function themeProfil(p) {
    const k = empreinte(p);
    if (!themes.has(k)) {
      const n = p.naissance, connue = n.heure !== null && n.heure !== undefined;
      const nat = theme(naissanceUtc(p), n.lat, n.lon);
      const natal = Object.assign({}, nat.pos);
      if (connue) { natal.ASC = nat.asc; natal.MC = nat.mc; }
      themes.set(k, {nat, natal, connue, roles: rolesNatals(nat, connue)});
    }
    return themes.get(k);
  }
  function identiteProfil(p) {
    const n = p.naissance, vie = p.vie, th = themeProfil(p), nat = th.nat;
    return {
      naissance: n.date, prenoms: p.prenoms, nom: p.nom,
      profil: {id: p.id, prenoms: p.prenoms, nom: p.nom, genre: p.genre, graine: p.graine || '', heure_connue: th.connue,
        ville: vie.lieu, lat: +vie.lat, tz: vie.tz || null},
      origine: idOrigine(),
      theme: {pos: Object.assign({}, nat.pos), cusps: nat.cusps.slice(), asc: nat.asc, mc: nat.mc, lieu: n.lieu,
        utc: naissanceUtc(p), lon: +n.lon, lat: +n.lat, heure: n.heure, heure_connue: th.connue, decalage: n.decalage},
    };
  }
  function verifierDate(date) {
    if (!(typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date))) throw new ErreurClaire('Date invalide (format AAAA-MM-JJ).');
    const [y, m, d] = date.split('-').map(Number), t = new Date(Date.UTC(y, m - 1, d));
    if (t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) throw new ErreurClaire("Cette date n'existe pas.");
    if (date < '1970-01-03' || date > '2049-12-30') throw new ErreurClaire('Jours disponibles : du 03/01/1970 au 30/12/2049.');
    return date;
  }
  function donneesJour(dateIso, p, fuseauVue) {
    const tzLieu = fuseau(p.vie.tz) || TZ_APPAREIL;
    const tzJour = fuseauVue ? fuseau(fuseauVue) : tzLieu;
    const [y, m, d] = dateIso.split('-').map(Number), [y1, m1, d1] = lendemain(dateIso).split('-').map(Number);
    const j0 = localVersUtc(y, m, d, 0, 0, tzJour), j1 = localVersUtc(y1, m1, d1, 0, 0, tzJour);
    const jd0 = jdDeMs(j0), jd1 = jdDeMs(j1);
    const vie = p.vie, lat = +vie.lat, lon = +vie.lon;
    const th = themeProfil(p), natal = th.natal;
    const polaire = new ErreurClaire(`Pas de lever ou pas de coucher du Soleil le ${deux(d)}/${deux(m)}/${y} à ${vie.lieu} (jour ou nuit polaire) : les heures planétaires n'existent pas ce jour-là.`);
    let hpr;
    try { hpr = heuresPlanetaires(j0, lat, lon, tzLieu); } catch (e) { throw polaire; }
    const {hp, levers, couchers} = hpr;
    let lever = levers.find(l => jd0 <= l && l < jd1), coucher = couchers.find(c => jd0 <= c && c < jd1);
    const proche = l => l.length ? l.reduce((a, b) => Math.abs(b - jd0) < Math.abs(a - jd0) ? b : a) : undefined;
    if (fuseauVue) { lever = lever !== undefined ? lever : proche(levers); coucher = coucher !== undefined ? coucher : proche(couchers); }
    if (lever === undefined || coucher === undefined) throw polaire;
    if (!hp.length || Math.min(...hp.map(x => x[0])) > jd0 || Math.max(...hp.map(x => x[1])) < jd1) throw polaire;
    const voc = luneVide(jd0, jd1);
    const evs = evenementsLune(jd0 - 0.1, jd1 + 0.1, natal);
    const evCiel = aspectsLuneCiel(jd0 - 0.1, jd1 + 0.1);
    const heures = [];
    for (const [hd, hf, pl, jour] of hp) {
      if (hf <= jd0 || hd >= jd1) continue;
      let [tot, detail] = scoreHeure(pl, (hd + hf) / 2, natal, th.roles, lat, lon);
      const lun = scoreLune(hd, hf, pl, evCiel, evs, voc, tzJour);
      detail = detail.concat(lun);
      tot += lun.reduce((s, x) => s + x[1], 0);
      const enVoc = voc.some(([a, b]) => a < Math.min(hf, jd1) && Math.max(hd, jd0) < b);
      const hh = heureLocale((Math.max(hd, jd0) + Math.min(hf, jd1)) / 2, tzJour);
      heures.push({d: ms(hd), f: ms(hf), pl, jour: !!jour, tot: Math.trunc(tot), q: qualite(tot),
        detail: detail.map(([t, v]) => [t, Math.trunc(v)]), voc: enVoc, usage: USAGE[pl][1], ico: USAGE[pl][0], eveil: hh >= 7 && hh < 23});
    }
    const cand = heures.map((x, i) => i).filter(i => heures[i].eveil);
    const meilleurs = cand.filter(i => heures[i].q === 'fav' && !heures[i].voc).sort((a, b) => heures[b].tot - heures[a].tot).slice(0, 3);
    const pires = cand.filter(i => heures[i].q === 'evi').sort((a, b) => heures[a].tot - heures[b].tot).slice(0, 2);
    const p0 = longitudes(jd0), p1 = longitudes(jd1), planetes = {};
    for (const k of NOMS) planetes[k] = [p0[k], p1[k]];
    const nat = {};
    for (const k of Object.keys(natal)) if (PTS_NATAUX.includes(k)) nat[k] = natal[k];
    const wd = jourSemaineIso(dateIso);
    return Object.assign({
      date: dateIso, jour_nom: NOM_JOUR[wd], t0: ms(jd0), t1: ms(jd1), maitre: JOUR_SEMAINE[wd],
      lever: ms(lever), coucher: ms(coucher), heures, meilleurs, pires,
      voc: voc.map(([a, b, sg]) => ({a: ms(a), b: ms(b), signe: sg})),
      evs: evs.filter(e => jd0 <= e[0] && e[0] < jd1).map(([jd, txt, nom]) => ({t: ms(jd), txt, nom})),
      planetes, natal: nat, lon, lat, ville: vie.lieu, fuseau: fuseauVue || vie.tz || null,
    }, identiteProfil(p));
  }
  function jourEnCache(date, p, fuseauVue) {
    const k = empreinte(p) + '|' + date + '|' + (fuseauVue || '');
    if (cache.has(k)) { const v = cache.get(k); cache.delete(k); cache.set(k, v); return v; }
    const v = donneesJour(date, p, fuseauVue);
    cache.set(k, v);
    while (cache.size > 60) cache.delete(cache.keys().next().value);
    return v;
  }

  /* ------------------------------------------------------------------ journal des tirages */
  const lireJournal = () => { const j = lireCle(CLE.journal, []); return Array.isArray(j) ? j : []; };
  const duProfil = (j, pid) => j.filter(e => e && typeof e === 'object' && (e.profil || idOrigine()) === pid);
  function modifierJournal(d) {
    const pid = profilParId(d.profil).id;
    let j = lireJournal();
    const op = d.op, ident = d.id;
    if (op === 'ajouter' && d.entree && typeof d.entree === 'object' && d.entree.id) {
      if (!j.some(e => e && e.id === d.entree.id)) j.push(Object.assign({}, d.entree, {profil: pid}));
    } else if (op === 'supprimer' && ident) {
      j = j.filter(e => !(e && e.id === ident && (e.profil || idOrigine()) === pid));
    } else if (op === 'note' && ident) {
      for (const e of duProfil(j, pid)) if (e.id === ident) e.note = String(d.note == null ? '' : d.note).slice(0, 2000);
    } else throw new ErreurClaire('Demande invalide.');
    ecrireCle(CLE.journal, j);
    return duProfil(j, pid);
  }

  /* ------------------------------------------------------------------ services en ligne (appelés directement) */
  const vraiFetch = window.fetch.bind(window);
  async function lireUrl(url, delai = 8000) {
    const c = new AbortController(), minuteur = setTimeout(() => c.abort(), delai);
    try { const r = await vraiFetch(url, {signal: c.signal}); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
    finally { clearTimeout(minuteur); }
  }
  async function chercherVille(q) {
    q = (q || '').trim().slice(0, 80);
    if (q.length < 2) return [];
    let d;
    try { d = await lireUrl('https://geocoding-api.open-meteo.com/v1/search?' + new URLSearchParams({name: q, count: 8, language: 'fr', format: 'json'})); }
    catch (e) { throw new ErreurClaire("Recherche impossible (pas d'internet ?) : entre les coordonnées à la main.", 503); }
    const out = [];
    for (const x of d.results || []) {
      const la = parseFloat(x.latitude), lo = parseFloat(x.longitude);
      if (!isFinite(la) || !isFinite(lo)) continue;
      const region = [x.admin2, x.admin1].filter(v => v && v !== x.name).join(', ');
      const cp = (x.postcodes || []).filter(c => !c.includes('CEDEX'));
      out.push({nom: x.name || q, region, pays: x.country || '', cp: cp[0] || '', lat: la, lon: lo, tz: x.timezone || ''});
    }
    return out;
  }
  let echecNasa = [0, null];
  async function imageNasa() {
    const auj = aujourdhui(TZ_APPAREIL);
    const c0 = lireCle(CLE.nasa, null);
    if (c0 && c0._jour === auj) return c0;
    if (echecNasa[1] && Date.now() - echecNasa[0] < 3600e3) return echecNasa[1];
    let c = null;
    try {
      const d = await lireUrl('https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY');
      if (d.media_type === 'image' && (d.url || '').includes('apod.nasa.gov'))
        c = {_jour: auj, ok: true, urls: [d.hdurl, d.url].filter(Boolean), titre: d.title,
          credit: (d.copyright || 'NASA').trim().replace(/\n/g, ' '), source: 'Image astronomique du jour (NASA APOD)'};
    } catch (e) {}
    if (!c) {
      try {
        const d = await lireUrl('https://images-api.nasa.gov/search?q=nebula%20hubble&media_type=image&page_size=60');
        const items = d.collection.items.filter(i => i.links && i.links.length);
        const debutAn = Date.UTC(new Date().getFullYear(), 0, 0), jourAn = Math.floor((Date.now() - debutAn) / 864e5);
        const it = items[jourAn % items.length], base = it.links[0].href.split('~').slice(0, -1).join('~') || it.links[0].href;
        c = {_jour: auj, ok: true, urls: ['~large.jpg', '~medium.jpg', '~small.jpg'].map(s => base + s), titre: it.data[0].title,
          credit: 'NASA / ' + (it.data[0].center || ''), source: 'Phototheque NASA'};
      } catch (e) {
        if (c0 && c0.ok) return c0;                 // hors connexion : l'image d'un jour précédent
        echecNasa = [Date.now(), {ok: false, erreur: String(e && e.message || e)}];
        return echecNasa[1];
      }
    }
    try { ecrireCle(CLE.nasa, c); } catch (e) {}
    return c;
  }

  /* ------------------------------------------------------------------ routes /api/… */
  async function repondre(chemin, q, corps) {
    switch (chemin) {
      case '/api/ping': return {ok: true, appli: 'horloge-mobile'};
      case '/api/au-revoir': return {ok: true};
      case '/api/jour': {
        const p = avecVoyage(profilParId(q.get('profil')));
        const fv = q.get('fuseau') || '';
        const tz = fv ? fuseau(fv) : (fuseau(p.vie.tz) || TZ_APPAREIL);
        const date = verifierDate(q.get('date') || aujourdhui(tz));
        return jourEnCache(date, p, fv);
      }
      case '/api/theme': {
        const id = q.get('profil');
        if (!id) throw new ErreurClaire('Profil manquant.');
        return identiteProfil(avecVoyage(profilParId(id)));
      }
      case '/api/profils':
        if (corps) return modifierProfils(corps);
        { const t = lireProfils(); const v = lireCle(CLE.voyage, null);
          if (v && v.actif) t.profils = t.profils.map(p => p.id === t.actif ? avecVoyage(p) : p);
          return t; }
      case '/api/ville': return chercherVille(q.get('q'));
      case '/api/journal':
        if (corps) return modifierJournal(corps);
        return duProfil(lireJournal(), profilParId(q.get('profil')).id);
      case '/api/nasa': return imageNasa();
      default: throw new ErreurClaire('introuvable', 404);
    }
  }
  const reponse = (obj, code = 200) => new Response(JSON.stringify(obj), {status: code, headers: {'Content-Type': 'application/json; charset=utf-8'}});
  window.fetch = async function (entree, init) {
    const url = typeof entree === 'string' ? entree : (entree && entree.url) || String(entree);
    const u = new URL(url, location.href);
    const i = u.pathname.indexOf('/api/');
    if (u.origin !== location.origin || i < 0) return vraiFetch(entree, init);
    const chemin = u.pathname.slice(i);
    let corps = null;
    if (init && init.method && init.method.toUpperCase() === 'POST') {
      if (chemin !== '/api/au-revoir') {
        try { corps = JSON.parse(init.body || 'null'); } catch (e) { return reponse({erreur: 'Demande illisible.'}, 400); }
        if (!corps || typeof corps !== 'object' || Array.isArray(corps)) return reponse({erreur: 'Demande invalide.'}, 400);
      }
    }
    await new Promise(r => setTimeout(r, 0));     // laisse la page se dessiner avant un calcul long
    try { return reponse(await repondre(chemin, u.searchParams, corps)); }
    catch (e) {
      if (e instanceof ErreurClaire) return reponse({erreur: e.message}, e.code);
      console.error(e);
      return reponse({erreur: 'Erreur interne (' + (e && e.name || 'Error') + (e && e.message ? ' : ' + e.message : '') + ')'}, 500);
    }
  };
  if (navigator.sendBeacon) {
    const vraiBeacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (url, data) => (String(url).includes('/api/') ? true : vraiBeacon(url, data));
  }

  /* exposé pour le mode voyage, l'import et les contrôles */
  window.HorlogeServeur = {donneesJour, identiteProfil, theme, longitudes, jdDeMs, lireCle, ecrireCle, CLE, TZ_APPAREIL, lireProfils,
    viderCache() { cache.clear(); themes.clear(); }};
})();
