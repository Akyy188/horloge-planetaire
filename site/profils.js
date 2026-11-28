'use strict';
/* =====================================================================
   PROFILS — la personne affichée : changer, ajouter, modifier, supprimer.
   Les profils vivent côté serveur (profils.json). Changer de profil = l'activer côté serveur,
   puis recharger la page (tous les caches repartent de zéro). Utilise les outils de la page : $, esc, D, dateLocale.
   ===================================================================== */
const Profils = (() => {
  const bouton = $('#profil');
  const ONGLET = 'horloge:ongletApresProfil';         // l'onglet à rouvrir après le rechargement
  let liste = null, menu = null, voile = null, form = null, edite = null, villes = {}, premiereFois = true, accueil = false;
  const FUSEAUX = (() => { try { return Intl.supportedValuesOf('timeZone'); } catch (e) { return [TZ_PC]; } })();     // tous les fuseaux du monde

  /* ---------- outils ---------- */
  const premier = s => String(s || '').trim().split(/\s+/)[0] || '?';
  const court = v => String(v || '').replace(/\s*\([^)]*\)\s*$/, '');            // « Lyon (Rhône) » → « Lyon »
  const dateFr = iso => /^\d{4}-\d\d-\d\d$/.test(iso || '') ? new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', {day: 'numeric', month: 'long', year: 'numeric'}) : String(iso || '');
  const nombre = t => { t = String(t).trim().replace(',', '.').replace('−', '-'); return /^[+-]?\d+(\.\d+)?$/.test(t) ? +t : NaN; };
  const coord = v => `${Math.abs(v.lat).toFixed(2)}° ${v.lat >= 0 ? 'N' : 'S'}, ${Math.abs(v.lon).toFixed(2)}° ${v.lon >= 0 ? 'E' : 'O'}`;
  const fh = m => Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0');
  const utc = m => m === 0 ? 'UTC' : 'UTC' + (m > 0 ? '+' : '−') + Math.floor(Math.abs(m) / 60) + (Math.abs(m) % 60 ? ':' + String(Math.abs(m) % 60).padStart(2, '0') : '');
  // décalage (minutes, heure locale = UTC + décalage) du fuseau IANA tz à l'instant t, d'après l'historique du navigateur
  const off = (tz, t) => { const p = {}; new Intl.DateTimeFormat('en-US', {timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'}).formatToParts(new Date(t)).forEach(x => p[x.type] = x.value); return Math.round((Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute) - t) / 60000); };
  function decalageNaissance(tz, date, heure) {      // null si le fuseau est inconnu du navigateur
    try {
      const [a, m, j] = date.split('-').map(Number), [h, mi] = (heure || '12:00').split(':').map(Number);
      const local = Date.UTC(a, m - 1, j, h, mi);
      let o = off(tz, local); o = off(tz, local - o * 60000);
      return Number.isFinite(o) ? o : null;
    } catch (e) { return null; }
  }
  function heureEte(tz, date, dec) {
    try { const a = +date.slice(0, 4); return dec > Math.min(off(tz, Date.UTC(a, 0, 1, 12)), off(tz, Date.UTC(a, 6, 1, 12))); } catch (e) { return false; }
  }
  function ecartTxt(tz) {                            // « 8 h d'avance sur ce téléphone », '' si même heure (null : fuseau inconnu)
    try {
      const t = Date.now(), e = off(tz, t) - off(TZ_PC, t);
      if (!e) return '';
      const a = Math.abs(e), h = Math.floor(a / 60), m = a % 60;
      return (h ? h + ' h' : '') + (m ? (h ? ' ' : '') + m + ' min' : '') + (e > 0 ? ' d\'avance' : ' de retard') + ' sur ce téléphone';
    } catch (e) { return null; }
  }
  async function api(url, corps) {
    let r, d = null;
    try { r = await fetch(url, corps ? {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(corps)} : undefined); }
    catch (e) { throw new Error('Le serveur ne répond pas : l\'application est peut-être fermée.'); }
    try { d = await r.json(); } catch (e) {}
    if (!r.ok || d === null || (typeof d === 'object' && !Array.isArray(d) && 'erreur' in d))
      throw new Error((d && d.erreur) || `Réponse inattendue du serveur (code ${r.status}).`);
    return d;
  }
  const actifDe = l => l.profils.find(p => p.id === l.actif) || l.profils[0];

  /* ---------- bouton de l'en-tête ---------- */
  function etiquette(p, ville) {
    if (!bouton || !p) return;
    $('#profilNom').textContent = premier(p.prenoms) + ' · ' + court(ville);
    bouton.title = `Profil affiché : ${[p.prenoms, p.nom].filter(Boolean).join(' ')}, ${ville}. Clique pour changer de personne.`;
  }
  function jour() {                                  // appelé par la page à chaque jour affiché
    if (D && D.profil) etiquette(D.profil, D.profil.ville || D.ville);
    if (premiereFois) { premiereFois = false; setTimeout(retablirOnglet, 0); }
  }
  function recharger() {
    try { sessionStorage.setItem(ONGLET, document.body.dataset.onglet || 'horloge'); } catch (e) {}
    location.reload();
  }
  function retablirOnglet() {
    let id = null;
    try { id = sessionStorage.getItem(ONGLET); sessionStorage.removeItem(ONGLET); } catch (e) {}
    if (!id || id === 'horloge' || !document.querySelector(`.onglets [data-onglet="${CSS.escape(id)}"]`)) return;
    try { Pratiques.ouvrir(id); } catch (e) { console.error(e); }
  }

  /* ---------- menu des personnes ---------- */
  function ouvrirMenu() {
    if (menu) return fermerMenu(true);
    fermerFiche();
    menu = document.createElement('div');
    menu.className = 'pmenu'; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', 'Personnes');
    menu.innerHTML = '<p class="pattente">Chargement…</p>';
    document.body.appendChild(menu);
    menu.addEventListener('keydown', naviguer);
    bouton.setAttribute('aria-expanded', 'true');
    placerMenu();
    const m = menu;
    api('/api/profils').then(l => { if (!l || !Array.isArray(l.profils) || !l.profils.length) throw new Error('Liste des profils illisible.'); liste = l; if (menu === m) remplirMenu(); })
      .catch(e => { if (menu === m) { menu.innerHTML = '<p class="perreur"></p>'; menu.firstChild.textContent = e.message; } });
  }
  function placerMenu() {
    if (!menu) return;
    const r = bouton.getBoundingClientRect();
    menu.style.left = Math.max(8, Math.min(r.left, innerWidth - menu.offsetWidth - 8)) + 'px';
    menu.style.top = (r.bottom + 8) + 'px';
  }
  function fermerMenu(rendre) {
    if (!menu) return false;
    menu.remove(); menu = null;
    bouton.setAttribute('aria-expanded', 'false');
    if (rendre) bouton.focus();
    return true;
  }
  function remplirMenu(confirmer) {
    const a = actifDe(liste);
    menu.innerHTML = '<div class="ptitre">PERSONNES</div>' +
      liste.profils.map(p => `<button type="button" role="menuitemradio" aria-checked="${p.id === a.id}" class="pitem${p.id === a.id ? ' actif' : ''}" data-id="${esc(p.id)}">
        <span class="pcoche">${p.id === a.id ? '✓' : ''}</span><span><b>${esc([p.prenoms, p.nom].filter(Boolean).join(' '))}</b>
        <small>${p.genre === 'f' ? 'née' : 'né'} le ${esc(dateFr(p.naissance && p.naissance.date))} · vit à ${esc(court(p.vie && p.vie.lieu))}</small></span></button>`).join('') +
      `<div class="psep"></div>
      <button type="button" role="menuitem" class="pitem" data-op="ajouter"><span class="pcoche">＋</span><span>Ajouter une personne</span></button>
      <button type="button" role="menuitem" class="pitem" data-op="modifier"><span class="pcoche">✎</span><span>Modifier ce profil <small>${esc(premier(a.prenoms))}</small></span></button>` +
      (confirmer
        ? `<div class="pconfirme" role="alert"><p>Supprimer définitivement le profil de <b>${esc(premier(a.prenoms))}</b> ? Cela ne peut pas être annulé.</p>
            <div><button type="button" class="pbouton" data-op="non">Annuler</button><button type="button" class="pbouton danger" data-op="oui">Oui, supprimer</button></div></div>`
        : `<button type="button" role="menuitem" class="pitem danger" data-op="supprimer"><span class="pcoche">✕</span><span>Supprimer ce profil</span></button>`) +
      '<p class="perreur" hidden></p>';
    const erreur = msg => { const e = menu.querySelector('.perreur'); e.textContent = msg; e.hidden = false; };
    const occupe = b => { menu.querySelectorAll('button').forEach(x => x.disabled = true); b.classList.add('attente'); };
    menu.querySelectorAll('[data-id]').forEach(b => b.onclick = async () => {
      if (b.dataset.id === a.id) return fermerMenu(true);
      occupe(b);
      try { await api('/api/profils', {op: 'activer', id: b.dataset.id}); recharger(); }
      catch (e) { if (!menu) return; remplirMenu(); erreur(e.message); }      // menu fermé entre-temps : rien à afficher
    });
    const op = (k, f) => { const b = menu.querySelector(`[data-op=${k}]`); if (b) b.onclick = () => f(b); };
    op('ajouter', () => { fermerMenu(); ouvrirFiche(null, a); });
    op('modifier', () => { fermerMenu(); ouvrirFiche(a, a); });
    op('supprimer', () => { remplirMenu(true); menu.querySelector('[data-op=non]').focus(); });
    op('non', () => { remplirMenu(); menu.querySelector('[data-op=supprimer]').focus(); });
    op('oui', async b => {
      occupe(b);
      try { await api('/api/profils', {op: 'supprimer', id: a.id}); recharger(); }
      catch (e) { if (!menu) return; remplirMenu(); erreur(e.message); menu.querySelector('[data-op=supprimer]').focus(); }
    });
    placerMenu();
    if (!confirmer) (menu.querySelector('.pitem.actif') || menu.querySelector('button')).focus();
  }
  function naviguer(e) {                             // flèches haut / bas dans le menu
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault(); e.stopPropagation();
    const b = [...menu.querySelectorAll('button:not(:disabled)')], i = b.indexOf(document.activeElement);
    if (b.length) b[(i + (e.key === 'ArrowDown' ? 1 : -1) + b.length) % b.length].focus();
  }

  /* ---------- fiche d'une personne ---------- */
  function blocVille(cle, titre, naissance) {
    return `<section class="pville" data-ville="${cle}">
      <div class="plabel">${titre}</div>
      <p class="pchoix"></p>
      <div class="precherche"><input type="text" class="pq" placeholder="Nom de la ville" aria-label="${titre} : nom à chercher" autocomplete="off" maxlength="80">
        <button type="button" class="pbouton" data-op="chercher">Chercher</button></div>
      <div class="presultats"></div>
      <p class="perreur petit" hidden></p>
      <button type="button" class="plien" data-op="manuel" aria-expanded="false">Saisie manuelle</button>
      <div class="pmanuel" hidden>
        <label class="pchamp"><span>Nom du lieu</span><input type="text" data-m="lieu" maxlength="120"></label>
        <div class="pligne">
          <label class="pchamp"><span>Latitude</span><input type="text" data-m="lat" inputmode="decimal" placeholder="48.85"></label>
          <label class="pchamp"><span>Longitude</span><input type="text" data-m="lon" inputmode="decimal" placeholder="2.35"></label>
          ${naissance ? '<label class="pchamp"><span>Décalage UTC (heures)</span><input type="text" data-m="dec" inputmode="decimal" placeholder="2"></label>' : ''}
        </div>
        ${naissance ? '' : `<label class="pchamp"><span>Fuseau horaire</span><select data-m="tz">${FUSEAUX.map(z => `<option value="${esc(z)}">${esc(z.replace(/_/g, ' '))}</option>`).join('')}</select></label>`}
        <p class="paide">En degrés décimaux : Est et Nord positifs, Ouest et Sud négatifs (Paris : 48.85 et 2.35).${naissance
          ? ' Décalage à l\'heure de la naissance : 2 pour l\'heure d\'été française, 1 pour l\'heure d\'hiver, −5 pour New York en hiver.'
          : ' Fuseau : la région du monde dont la ville suit l\'heure (ex. Europe/Paris, America/Montreal, Asia/Tokyo).'}</p>
      </div>
    </section>`;
  }
  const bloc = cle => form.querySelector(`[data-ville=${cle}]`);
  function ouvrirFiche(p, actif, bienvenue = false) {
    fermerMenu(); fermerFiche();
    edite = p; accueil = bienvenue;
    voile = document.createElement('div');
    voile.className = 'pvoile';
    voile.innerHTML = `<form class="pfiche" role="dialog" aria-modal="true" aria-labelledby="pTitre" novalidate autocomplete="off">
      ${bienvenue ? '' : '<button type="button" class="pfermer" data-op="annuler" title="Fermer" aria-label="Fermer">✕</button>'}
      <h2 id="pTitre">${bienvenue ? 'BIENVENUE DANS L\'HORLOGE PLANÉTAIRE' : p ? 'MODIFIER LE PROFIL' : 'AJOUTER UNE PERSONNE'}</h2>
      <p class="pintro">${bienvenue ? 'Pour commencer, indique tes informations de naissance : tout est calculé pour toi à partir d\'elles (thème, heures, tirages…). Tu pourras ensuite ajouter tes proches, où qu\'ils vivent dans le monde. ' : ''}Ces données servent à calculer le thème de naissance et tout le reste. Elles restent sur ce téléphone.</p>
      <div class="pligne">
        <label class="pchamp"><span>Prénom(s)</span><input type="text" name="prenoms" maxlength="80" placeholder="Tous, comme à l'état civil"></label>
        <label class="pchamp"><span>Nom de naissance <small>facultatif, pour les Nombres</small></span><input type="text" name="nom" maxlength="80"></label>
      </div>
      <div class="pgenre" role="radiogroup" aria-label="Homme ou femme">
        <label><input type="radio" name="genre" value="m"> Homme</label><label><input type="radio" name="genre" value="f"> Femme</label></div>
      <div class="pligne">
        <label class="pchamp"><span>Date de naissance</span><input type="date" name="date" min="1900-01-01" max="${dateLocale(Date.now())}"></label>
        <div class="pchamp"><label for="pHeure">Heure de naissance</label><input type="time" id="pHeure" name="heure">
          <label class="pcase"><input type="checkbox" name="inconnue"> Je ne connais pas l'heure</label></div>
      </div>
      <p class="paide" id="pAideHeure">Sans l'heure, l'ascendant et les maisons ne seront pas calculés.</p>
      ${blocVille('naissance', 'Ville de naissance', true)}
      <p class="pcontrole" aria-live="polite"></p>
      ${blocVille('vie', 'Ville où tu vis', false)}
      <p class="paide">N'importe où dans le monde : la journée et les heures sont calculées et affichées à l'heure de cette ville.</p>
      <p class="perreur" id="pErreur" role="alert" hidden></p>
      <div class="pbas">${bienvenue ? '' : '<button type="button" class="pbouton" data-op="annuler">Annuler</button>'}<button type="submit" class="pbouton principal">${bienvenue ? 'Commencer' : 'Enregistrer'}</button></div>
    </form>`;
    document.body.appendChild(voile);
    form = voile.firstElementChild;
    const f = form.elements;

    /* remplissage */
    villes = {naissance: {mode: 'liste', choix: null}, vie: {mode: 'liste', choix: null}};
    if (p) {
      f.prenoms.value = p.prenoms || ''; f.nom.value = p.nom || '';
      const g = form.querySelector(`[name=genre][value=${p.genre === 'f' ? 'f' : 'm'}]`); if (g) g.checked = true;
      f.date.value = p.naissance.date || '';
      if (p.naissance.heure) f.heure.value = p.naissance.heure; else f.inconnue.checked = true;
      prendre('naissance', p.naissance);
    }
    const vie = (p || actif || {}).vie;               // nouvelle personne : la ville du profil actuel, à changer si besoin
    if (vie) prendre('vie', vie);
    f.heure.disabled = f.inconnue.checked;

    /* événements */
    form.querySelectorAll('[data-op=annuler]').forEach(b => b.onclick = () => fermerFiche(true));
    for (const cle of ['naissance', 'vie']) {
      const s = bloc(cle), q = s.querySelector('.pq');
      s.querySelector('[data-op=chercher]').onclick = () => chercher(cle);
      q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); chercher(cle); } });
      s.querySelector('[data-op=manuel]').onclick = () => manuel(cle, villes[cle].mode !== 'manuel');
      s.querySelectorAll('[data-m]').forEach(i => i.addEventListener('input', controle));
      montrer(cle);
    }
    bloc('naissance').querySelector('[data-m=dec]').addEventListener('input', () => { villes.naissance.decTape = true; });
    f.inconnue.addEventListener('change', () => { f.heure.disabled = f.inconnue.checked; majDecAuto(); controle(); });
    f.date.addEventListener('input', () => { majDecAuto(); controle(); }); f.heure.addEventListener('input', () => { majDecAuto(); controle(); });
    form.addEventListener('submit', enregistrer);
    form.addEventListener('keydown', piege);
    controle();
    f.prenoms.focus();
  }
  function majDecAuto() {                            // saisie manuelle de la naissance : le décalage suit la date et l'heure tant qu'on ne l'a pas tapé soi-même
    const v = villes.naissance, f = form && form.elements;
    if (!f || !v || v.mode !== 'manuel' || v.decTape || !v.choix || !v.choix.tz || !f.date.value) return;
    const dec = decalageNaissance(v.choix.tz, f.date.value, f.inconnue.checked ? '' : f.heure.value);
    if (dec !== null) bloc('naissance').querySelector('[data-m=dec]').value = String(+(dec / 60).toFixed(4));
  }
  function prendre(cle, v) {                         // une ville enregistrée → la fiche (avec fuseau : choisie ; sans : saisie manuelle)
    villes[cle].choix = {lieu: v.lieu, lat: v.lat, lon: v.lon, tz: v.tz || ''};
    if (!v.tz) {
      manuel(cle, true);
      if (cle === 'naissance' && Number.isFinite(v.decalage)) bloc(cle).querySelector('[data-m=dec]').value = String(+(v.decalage / 60).toFixed(4));
    }
  }
  function fermerFiche(rendre) {
    if (!voile) return false;
    voile.remove(); voile = null; form = null; edite = null; accueil = false;
    if (rendre && bouton) bouton.focus();
    return true;
  }
  function piege(e) {                                // Tab reste dans la fiche
    if (e.key !== 'Tab') return;
    const l = [...form.querySelectorAll('button,input,select,textarea')].filter(x => !x.disabled && x.offsetParent !== null && !(x.type === 'radio' && !x.checked && form.querySelector(`[name="${x.name}"]:checked`)));
    if (!l.length) return;
    const a = l[0], z = l[l.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  }

  /* ---------- villes : recherche, choix, saisie manuelle ---------- */
  function montrer(cle) {
    const v = villes[cle], c = bloc(cle).querySelector('.pchoix');
    c.classList.toggle('ok', v.mode !== 'manuel' && !!v.choix);
    c.classList.remove('ko');
    const ecart = cle === 'vie' && v.choix && v.choix.tz ? ecartTxt(v.choix.tz) : '';
    c.textContent = v.mode === 'manuel' ? 'Coordonnées saisies à la main ci-dessous.'
      : v.choix ? `✓ ${v.choix.lieu} · ${coord(v.choix)}${v.choix.tz ? ' · fuseau ' + v.choix.tz : ''}${ecart ? ' · ' + ecart : ''}` : 'Aucune ville choisie : tape son nom, puis « Chercher ».';
  }
  function erreurVille(cle, msg) { const e = bloc(cle).querySelector('.perreur'); e.textContent = msg || ''; e.hidden = !msg; }
  function nomLieu(x) {                              // « Lyon (Rhône) », « New York (États-Unis) », « Paris »
    const r = !x.pays || x.pays === 'France'
      ? String(x.region || '').split(',')[0].trim().replace(/^(Département|Comté|Province|Arrondissement) (de la |de l'|du |des |de |d')/i, '') : x.pays;
    return (r && r !== x.nom ? `${x.nom} (${r})` : String(x.nom)).slice(0, 120);
  }
  async function chercher(cle) {
    const s = bloc(cle), q = s.querySelector('.pq').value.trim(), res = s.querySelector('.presultats'), b = s.querySelector('[data-op=chercher]'), v = villes[cle], n = v.n = (v.n || 0) + 1;   // un compteur par ville
    erreurVille(cle); res.innerHTML = '';
    if (q.length < 2) return erreurVille(cle, 'Tape au moins 2 lettres du nom de la ville.');
    b.disabled = true; b.textContent = 'Recherche…';
    try {
      const l = await api('/api/ville?q=' + encodeURIComponent(q));
      if (n !== v.n || !s.isConnected) return;
      if (!Array.isArray(l)) throw new Error('Réponse inattendue du serveur.');
      if (!l.length) return erreurVille(cle, 'Aucune ville trouvée : vérifie l\'orthographe, ou utilise la saisie manuelle.');
      for (const x of l) {
        const e = document.createElement('button');
        e.type = 'button'; e.className = 'presultat';
        e.textContent = `${x.nom} — ${[x.region, x.pays].filter(Boolean).join(', ')}${x.cp ? ' (' + x.cp + ')' : ''}`;
        e.onclick = () => choisirVille(cle, x);
        res.appendChild(e);
      }
    } catch (e) {
      if (n !== v.n || !s.isConnected) return;
      erreurVille(cle, e.message);
      if (villes[cle].mode !== 'manuel') manuel(cle, true, q);
    } finally { b.disabled = false; b.textContent = 'Chercher'; }
  }
  function choisirVille(cle, x) {
    const s = bloc(cle);
    villes[cle].choix = {lieu: nomLieu(x), lat: +x.lat, lon: +x.lon, tz: x.tz || ''};
    s.querySelector('.presultats').innerHTML = ''; s.querySelector('.pq').value = '';
    erreurVille(cle);
    if (!x.tz) {                                     // pas de fuseau connu : on demande les coordonnées / le décalage à la main
      manuel(cle, true);
      if (cle === 'naissance') erreurVille(cle, 'Fuseau horaire inconnu pour cette ville : indique le décalage à la main.');
    } else {
      manuel(cle, false);
    }
    s.querySelector('.pq').focus();
  }
  function manuel(cle, ouvrir, nomDefaut) {
    const s = bloc(cle), m = s.querySelector('.pmanuel'), lien = s.querySelector('[data-op=manuel]'), v = villes[cle], i = k => s.querySelector(`[data-m=${k}]`);
    v.mode = ouvrir ? 'manuel' : 'liste';
    m.hidden = !ouvrir;
    lien.textContent = ouvrir ? 'Revenir à la recherche' : 'Saisie manuelle';
    lien.setAttribute('aria-expanded', String(ouvrir));
    if (ouvrir) {                                    // on part de la ville choisie, s'il y en a une
      if (v.choix) { i('lieu').value = v.choix.lieu; i('lat').value = v.choix.lat; i('lon').value = v.choix.lon; }
      else if (!i('lieu').value && nomDefaut) i('lieu').value = nomDefaut;
      if (cle === 'vie') {
        const z = (v.choix && v.choix.tz) || i('tz').value || TZ_PC, sel = i('tz');
        if (![...sel.options].some(o => o.value === z)) { const o = document.createElement('option'); o.value = z; o.textContent = z.replace(/_/g, ' '); sel.prepend(o); }
        sel.value = z;
      }
      if (cle === 'naissance') { v.decTape = false; majDecAuto(); }   // décalage pré-rempli d'après la ville choisie, recalculé ensuite
    }
    montrer(cle); controle();
  }
  function lireVille(cle) {                          // {lieu, lat, lon, tz[, dec]} ou [message, champ]
    const s = bloc(cle), v = villes[cle], i = k => s.querySelector(`[data-m=${k}]`), quoi = cle === 'naissance' ? 'la ville de naissance' : 'la ville où tu vis';
    if (v.mode !== 'manuel') return v.choix ? {...v.choix} : [`Choisis ${quoi} : tape son nom, « Chercher », puis clique sur la bonne ville.`, s.querySelector('.pq')];
    const lieu = i('lieu').value.trim(), lat = nombre(i('lat').value), lon = nombre(i('lon').value);
    if (!lieu) return [`Donne un nom à ${quoi} (saisie manuelle).`, i('lieu')];
    if (!(lat >= -90 && lat <= 90)) return [`Latitude de ${quoi} invalide : un nombre entre −90 et 90 (ex. 48.85).`, i('lat')];
    if (!(lon >= -180 && lon <= 180)) return [`Longitude de ${quoi} invalide : un nombre entre −180 et 180 (ex. 2.35, ou −74 pour New York).`, i('lon')];
    const r = {lieu, lat, lon, tz: cle === 'vie' ? (i('tz').value || TZ_PC) : ''};
    if (cle === 'naissance') {
      const h = nombre(i('dec').value);
      if (!(h >= -14 && h <= 14)) return ['Décalage horaire de naissance invalide : un nombre d\'heures entre −14 et 14 (ex. 2 pour l\'heure d\'été française).', i('dec')];
      r.dec = Math.round(h * 60);
    }
    return r;
  }
  function controle() {                              // « 15 h 30 à Lyon = 13 h 30 UTC (UTC+2, heure d'été) »
    if (!form) return;
    const f = form.elements, out = form.querySelector('.pcontrole'), date = f.date.value, inconnue = f.inconnue.checked;
    const heure = inconnue ? '12:00' : (f.heure.value || '').slice(0, 5), v = lireVille('naissance');
    out.textContent = '';
    if (!/^\d{4}-\d\d-\d\d$/.test(date) || !/^\d\d:\d\d$/.test(heure) || Array.isArray(v)) return;
    const dec = v.dec !== undefined ? v.dec : decalageNaissance(v.tz, date, heure);
    if (dec === null) { out.textContent = 'Fuseau horaire inconnu pour cette ville : utilise la saisie manuelle.'; return; }
    const [h, mi] = heure.split(':').map(Number), loc = h * 60 + mi, u = loc - dec;
    out.textContent = (inconnue ? 'Heure inconnue : thème calculé à midi. ' : '') +
      `${fh(loc)} à ${court(v.lieu)} = ${fh(((u % 1440) + 1440) % 1440)} UTC${u < 0 ? ' la veille' : u >= 1440 ? ' le lendemain' : ''}` +
      ` (${utc(dec)}${v.tz && heureEte(v.tz, date, dec) ? ', heure d\'été' : ''})`;
  }

  /* ---------- enregistrement ---------- */
  function lire() {                                  // le profil à envoyer, ou [message, champ]
    const f = form.elements, prenoms = f.prenoms.value.trim(), nom = f.nom.value.trim(), g = form.querySelector('[name=genre]:checked');
    const date = f.date.value, inconnue = f.inconnue.checked, heure = (f.heure.value || '').slice(0, 5), auj = dateLocale(Date.now());
    if (!prenoms) return ['Indique au moins un prénom.', f.prenoms];
    if (!g) return ['Choisis Homme ou Femme.', form.querySelector('[name=genre]')];
    if (!/^\d{4}-\d\d-\d\d$/.test(date)) return ['Indique la date de naissance.', f.date];
    if (date < '1900-01-01' || date > auj) return ['La date de naissance doit être entre le 1er janvier 1900 et aujourd\'hui.', f.date];
    if (!inconnue && !/^\d\d:\d\d$/.test(heure)) return ['Indique l\'heure de naissance, ou coche « Je ne connais pas l\'heure ».', f.heure];
    const n = lireVille('naissance'); if (Array.isArray(n)) return n;
    const dec = n.dec !== undefined ? n.dec : decalageNaissance(n.tz, date, inconnue ? '' : heure);
    if (dec === null) return ['Fuseau horaire inconnu pour la ville de naissance : utilise la saisie manuelle.', bloc('naissance').querySelector('[data-op=manuel]')];
    const v = lireVille('vie'); if (Array.isArray(v)) return v;
    if (!v.tz || ecartTxt(v.tz) === null) return ['Fuseau horaire inconnu pour la ville où tu vis : choisis-le dans la saisie manuelle.', bloc('vie').querySelector('[data-op=manuel]')];
    return {...(edite ? {id: edite.id} : {}), prenoms, nom, genre: g.value,
      naissance: {date, heure: inconnue ? null : heure, decalage: dec, lieu: n.lieu, lat: n.lat, lon: n.lon, tz: n.tz},
      vie: {lieu: v.lieu, lat: v.lat, lon: v.lon, tz: v.tz}};
  }
  function erreurFiche(msg) { const e = form.querySelector('#pErreur'); e.textContent = msg || ''; e.hidden = !msg; }
  async function enregistrer(e) {
    e.preventDefault();
    const p = lire(), b = form.querySelector('[type=submit]'), fo = form;
    if (Array.isArray(p)) { erreurFiche(p[0]); if (p[1]) p[1].focus(); return; }
    erreurFiche(); b.disabled = true; b.textContent = 'Enregistrement…';
    try {
      const avant = !p.id && document.body.dataset.onglet === 'duo' && D && D.profil ? D.profil.id : null;
      const r = await api('/api/profils', {op: 'enregistrer', profil: p});
      if (avant && r && r.actif && r.actif !== avant) {      // ajout depuis l'onglet Duo : on reste « toi » et on compare avec la nouvelle personne
        try { await api('/api/profils', {op: 'activer', id: avant}); memoire.ecrire('duo:' + avant, r.actif); } catch (e) {}
      }
      recharger();
    }
    catch (err) { if (form === fo) { erreurFiche(err.message); b.disabled = false; b.textContent = accueil ? 'Commencer' : 'Enregistrer'; } }
  }

  /* ---------- installation ---------- */
  if (bouton) {
    bouton.addEventListener('click', ouvrirMenu);
    document.addEventListener('mousedown', e => { if (menu && !menu.contains(e.target) && !bouton.contains(e.target)) fermerMenu(); }, true);
    addEventListener('resize', placerMenu);
    if (D) jour();
    else api('/api/profils').then(l => { if (!D && l && Array.isArray(l.profils) && l.profils.length) { const a = actifDe(l); etiquette(a, a.vie && a.vie.lieu); } }).catch(() => {});
  }
  return {
    jour,
    menu: () => { if (!menu) ouvrirMenu(); },
    ouvert: () => !!(menu || voile),
    fermer: () => accueil ? true : fermerFiche(true) || fermerMenu(true),      // la fiche « Bienvenue » ne se ferme pas avant le premier profil
    bienvenue: () => { if (!voile) ouvrirFiche(null, null, true); },
    _test: {off, decalageNaissance, ecartTxt, nomLieu},
  };
})();
