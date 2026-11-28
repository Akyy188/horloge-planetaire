/* Horloge planétaire — version téléphone : mode voyage (GPS) et mise hors connexion. */
(function () {
  'use strict';
  const S = window.HorlogeServeur;
  const CLE = S.CLE;
  const lire = S.lireCle, ecrire = (k, v) => { try { S.ecrireCle(k, v); } catch (e) { alert(e.message); } };


  /* ---------- mode voyage ---------- */
  const voyage = () => lire(CLE.voyage, null);
  const distanceKm = (a, b) => {
    const r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2) ** 2 +
      Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(x));
  };
  function position(rapide) {
    return new Promise((ok, ko) => {
      if (!navigator.geolocation) return ko(new Error("Ce téléphone ne donne pas sa position."));
      navigator.geolocation.getCurrentPosition(p => ok({lat: +p.coords.latitude.toFixed(4), lon: +p.coords.longitude.toFixed(4)}),
        e => ko(new Error(e.code === 1 ? "Position refusée : autorise la localisation pour Safari (Réglages › Confidentialité › Service de localisation)."
          : "Position introuvable pour l'instant (pas de signal GPS ?).")),
        {enableHighAccuracy: false, timeout: rapide ? 10000 : 20000, maximumAge: 30 * 60000});
    });
  }
  async function nomDuLieu(p) {
    try {
      const c = new AbortController(); setTimeout(() => c.abort(), 6000);
      const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${p.lat}&longitude=${p.lon}&localityLanguage=fr`, {signal: c.signal});
      const d = await r.json();
      const ville = d.city || d.locality || d.principalSubdivision;
      if (ville) return ville + (d.countryCode && d.countryCode !== 'FR' ? ' (' + d.countryName + ')' : '');
    } catch (e) {}
    return `Position GPS (${p.lat.toFixed(2)}, ${p.lon.toFixed(2)})`;
  }
  async function activer(rapide) {
    const p = await position(rapide);
    const v = voyage();
    const tz = S.TZ_APPAREIL;
    if (v && v.actif && distanceKm(v, p) < 15 && v.tz === tz) return false;     // pas bougé : rien à recalculer
    ecrire(CLE.voyage, {actif: true, lat: p.lat, lon: p.lon, tz, lieu: await nomDuLieu(p), quand: Date.now()});
    return true;
  }
  function recharger() {
    try { sessionStorage.setItem('horloge:ongletApresProfil', document.body.dataset.onglet || 'horloge'); } catch (e) {}
    S.viderCache();
    location.reload();
  }

  /* bouton dans l'en-tête */
  const bouton = document.createElement('button');
  bouton.className = 'pilule';
  bouton.id = 'voyage';
  function etat() {
    const v = voyage();
    bouton.classList.toggle('actif', !!(v && v.actif));
    bouton.textContent = v && v.actif ? '📍 Ici' : '📍';
    bouton.title = v && v.actif ? `Heures calculées là où tu es : ${v.lieu}. Touche pour changer.` : 'Calculer les heures là où je suis (GPS)';
  }
  bouton.addEventListener('click', async () => {
    const v = voyage();
    if (v && v.actif) {
      const vie = (S.lireProfils().profils.find(p => p.id === S.lireProfils().actif) || {}).vie;
      if (confirm(`Revenir aux heures de ${vie ? vie.lieu : 'ta ville'} ?\n(Annuler = mettre à jour ma position)`)) {
        ecrire(CLE.voyage, Object.assign({}, v, {actif: false})); recharger(); return;
      }
    }
    bouton.textContent = '📍 …';
    try { ecrire(CLE.voyage, Object.assign({}, voyage() || {}, {actif: false})); await activer(false); recharger(); }
    catch (e) { if (v) ecrire(CLE.voyage, v); etat(); alert(e.message); }
  });
  const place = document.querySelector('header .nav');
  if (place) place.parentNode.insertBefore(bouton, place);
  etat();

  /* au lancement, en voyage : la position a-t-elle changé (nouvelle ville, nouveau fuseau) ? */
  const v = voyage();
  if (v && v.actif) activer(true).then(change => { if (change) recharger(); }).catch(() => {});

  /* ---------- profils du PC : passer de Safari à l'app de l'écran d'accueil (mémoires séparées sur iPhone) ---------- */
  const app = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  function bandeau(html, actions) {
    const b = document.createElement('div');
    b.id = 'bandeau';
    b.innerHTML = html;
    for (const [txt, f] of actions) { const x = document.createElement('button'); x.className = 'pilule'; x.textContent = txt; x.onclick = () => f(b, x); b.appendChild(x); }
    document.body.appendChild(b);
  }
  let importe = null;
  try { importe = sessionStorage.getItem('hp:importe'); } catch (e) {}
  if (importe && !app) {
    bandeau(`<b>Profils importés ✓</b><span>Pour les avoir aussi dans l'app : ① touche <i>Copier pour l'app</i> ② bouton Partager ⬆ › <i>Sur l'écran d'accueil</i> ③ ouvre l'app et touche <i>Coller mes profils</i>.</span>`,
      [["Copier pour l'app", (b, x) => navigator.clipboard.writeText('HORLOGE:' + importe).then(() => { x.textContent = 'Copié ✓'; }, () => prompt('Copie ce code :', 'HORLOGE:' + importe))],
       ['✕', b => { b.remove(); try { sessionStorage.removeItem('hp:importe'); } catch (e) {} }]]);
  } else if (!S.lireProfils().profils.length) {
    bandeau(`<b>Tes profils sont sur le PC ?</b><span>Scanne le QR code du PC avec l'appareil photo${app ? ", touche <i>Copier pour l'app</i> dans Safari, puis reviens ici" : ''}. Sinon, crée ton profil ci-dessous.</span>`,
      [['📥 Coller mes profils', async () => {
        let t = '';
        try { t = await navigator.clipboard.readText(); } catch (e) {}
        if (!/HORLOGE:/.test(t)) t = prompt('Colle ici le code copié depuis Safari :') || '';
        const m = t.match(/HORLOGE:([A-Za-z0-9_-]+)/) || t.match(/#import=([A-Za-z0-9_-]+)/);
        if (!m) { if (t) alert('Ce texte ne contient pas de code de profils.'); return; }
        if (S.importer(m[1])) recharger();
      }], ['✕', b => b.remove()]]);
  }

  /* ---------- hors connexion ---------- */
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
