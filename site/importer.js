/* Horloge planétaire — version téléphone : import des profils venus du PC (QR code, #import=…).
 * Chargé juste après serveur.js, avant la page : le premier jour affiché est déjà le bon profil. */
(function () {
  'use strict';
  const S = window.HorlogeServeur, CLE = S.CLE;
  const ecrire = (k, v) => { try { S.ecrireCle(k, v); } catch (e) { alert(e.message); } };
  /* ---------- import des profils depuis le PC (QR code) : #import=<données> ---------- */
  function importer(code) {
    let m = code ? [null, code] : location.hash.match(/^#import=([A-Za-z0-9_-]+)$/);
    if (!m) return false;
    if (!code) history.replaceState(null, '', location.pathname + location.search);    // les données quittent l'adresse tout de suite
    let d;
    try {
      const b = atob(m[1].replace(/-/g, '+').replace(/_/g, '/'));
      d = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0))));
    } catch (e) { alert("Ce lien d'import est abîmé : refais le QR code sur le PC."); return false; }
    if (!d || !Array.isArray(d.profils) || !d.profils.length) { alert("Ce lien d'import ne contient aucun profil."); return false; }
    const deja = S.lireProfils();
    const noms = d.profils.map(p => p.prenoms).join(', ');
    if (deja.profils.length && !confirm(`Remplacer les profils de ce téléphone par ceux du PC (${noms}) ?`)) return false;
    ecrire(CLE.profils, {actif: d.actif || d.profils[0].id, profils: d.profils});
    if (d.origine) ecrire(CLE.origine, d.origine);
    if (Array.isArray(d.journal)) ecrire(CLE.journal, d.journal);
    S.viderCache();
    try { sessionStorage.setItem('hp:importe', m[1]); } catch (e) {}     // pour le bandeau « Copier pour l'app »
    alert(`Profils importés : ${noms}.`);
    return true;
  }
  importer();
  S.importer = importer;
})();
