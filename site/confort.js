/* =====================================================================
   CONFORT — défilement et clavier partout (24/11/2026)
   - la molette fait défiler la zone de lecture même si la souris est sur l'en-tête, le fond ou la roue ;
   - indices « Faire défiler ↓ » et « ↑ » quand il reste du contenu ;
   - flèches haut/bas, Page préc./suiv., Début/Fin, Espace : défilement au clavier ; « ? » : aide clavier ;
   - si la fenêtre dépasse de l'écran (ancienne taille mémorisée), on essaie de la remettre à la taille de l'écran.
   ===================================================================== */
'use strict';
const Confort = (() => {
  const $c = s => document.querySelector(s);
  const ongletActif = () => document.body.dataset.onglet || 'horloge';
  const pleinePage = () => matchMedia('(max-width:1050px)').matches;      // petite fenêtre : c'est la page entière qui défile
  function zoneActive() {
    if (pleinePage()) return document.scrollingElement;
    const z = ongletActif() === 'horloge' ? $c('aside') : $c('#pratique');
    return z && z.offsetParent !== null ? z : null;
  }
  const recouvert = () => {                                                  // une fenêtre (profils, guide) est ouverte par-dessus
    try { if (typeof Profils !== 'undefined' && Profils.ouvert()) return true; } catch (e) {}
    const g = $c('#guide'); return !!(g && getComputedStyle(g).display !== 'none');
  };
  const champ = t => t instanceof Element && !!t.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])');

  /* ---------- molette ---------- */
  function peutDefiler(el, dy) {
    const cs = getComputedStyle(el);
    if (!/(auto|scroll)/.test(cs.overflowY) || el.scrollHeight <= el.clientHeight + 1) return false;
    return dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0;
  }
  document.addEventListener('wheel', e => {
    if (e.ctrlKey || !e.deltaY || recouvert()) return;
    for (let el = e.target instanceof Element ? e.target : null; el && el !== document.body; el = el.parentElement)
      if (peutDefiler(el, e.deltaY)) return;                                // une zone sous la souris défile déjà d'elle-même
    const z = zoneActive();
    if (!z || pleinePage()) return;
    z.scrollTop += e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? z.clientHeight : 1);
  }, {passive: true});

  /* ---------- clavier ---------- */
  const aide = document.createElement('div');
  aide.className = 'cf-clavier'; aide.setAttribute('role', 'dialog'); aide.setAttribute('aria-label', 'Raccourcis clavier');
  aide.innerHTML = `<p><b>←</b><b>→</b> jour précédent / suivant &nbsp;·&nbsp; <b>Échap</b> revenir au direct</p>
    <p><b>↑</b><b>↓</b> faire défiler &nbsp;·&nbsp; <b>Page ↑</b><b>Page ↓</b> page par page &nbsp;·&nbsp; <b>Début</b><b>Fin</b> haut / bas de la page</p>
    <p><b>?</b> afficher ou masquer cette aide</p>`;
  document.body.appendChild(aide);
  let minuterieAide = 0;
  const montrerAide = on => { aide.classList.toggle('on', on); clearTimeout(minuterieAide); if (on) minuterieAide = setTimeout(() => aide.classList.remove('on'), 9000); };
  addEventListener('keydown', e => {                                         // capture : Échap ferme l'aide sans revenir au direct
    if (e.key === 'Escape' && aide.classList.contains('on')) { montrerAide(false); e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  const doux = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  document.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || champ(e.target) || recouvert()) return;
    if (e.key === '?') { e.preventDefault(); montrerAide(!aide.classList.contains('on')); return; }
    const z = zoneActive();
    if (!z) return;
    const page = z.clientHeight * .85, pas = {ArrowDown: 60, ArrowUp: -60, PageDown: page, PageUp: -page}[e.key];
    const libre = e.target === document.body || e.target === z || e.target === document.documentElement;
    if (pas !== undefined) { e.preventDefault(); z.scrollBy({top: pas, behavior: Math.abs(pas) > 100 ? doux() : 'auto'}); }
    else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); z.scrollTo({top: e.key === 'Home' ? 0 : z.scrollHeight, behavior: doux()}); }
    else if (e.key === ' ' && libre) { e.preventDefault(); z.scrollBy({top: e.shiftKey ? -page : page, behavior: doux()}); }
  });

  /* ---------- indices de défilement ---------- */
  const bouton = (cls, html, titre) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'cf-indice ' + cls; b.innerHTML = html; b.title = titre; b.setAttribute('aria-label', titre); document.body.appendChild(b); return b; };
  const suite = bouton('cf-suite', 'Faire défiler <i>↓</i>', 'Il y a encore du contenu plus bas');
  const haut = bouton('cf-haut', '<i>↑</i>', 'Revenir en haut');
  const fondu = document.createElement('div'); fondu.className = 'cf-fondu'; document.body.appendChild(fondu);
  suite.onclick = () => { const z = zoneActive(); if (z) z.scrollBy({top: z.clientHeight * .8, behavior: doux()}); };
  haut.onclick = () => { const z = zoneActive(); if (z) z.scrollTo({top: 0, behavior: doux()}); };
  function placer() {
    const z = zoneActive(), cache = !z || recouvert();
    const reste = z ? z.scrollHeight - z.clientHeight - z.scrollTop : 0, enHaut = z ? z.scrollTop : 0;
    const montre = (b, on) => { b.classList.toggle('on', on); b.tabIndex = on ? 0 : -1; b.setAttribute('aria-hidden', on ? 'false' : 'true'); };   // caché = hors du parcours clavier
    montre(suite, !cache && reste > 80 && enHaut < 40);
    montre(haut, !cache && enHaut > 500);
    fondu.classList.toggle('on', !cache && reste > 20 && !pleinePage());
    if (cache) return;
    const r = pleinePage() ? {left: 0, width: innerWidth, bottom: innerHeight, right: innerWidth} : z.getBoundingClientRect();
    const bas = Math.min(r.bottom, innerHeight);
    suite.style.left = Math.round(Math.min(r.right, innerWidth) - suite.offsetWidth - 22) + 'px'; suite.style.top = Math.round(bas - suite.offsetHeight - 14) + 'px';   // dans le coin : ne cache pas le texte
    haut.style.left = Math.round(Math.min(r.right, innerWidth) - haut.offsetWidth - 22) + 'px'; haut.style.top = Math.round(bas - haut.offsetHeight - 14) + 'px';
    fondu.style.left = Math.round(r.left) + 'px'; fondu.style.width = Math.round(z.clientWidth || r.width) + 'px'; fondu.style.top = Math.round(bas - 46) + 'px';   // sans la barre de défilement
  }
  document.addEventListener('scroll', placer, true);
  addEventListener('resize', placer);
  setInterval(placer, 600);                                                  // le contenu change (onglet, jour, calculs qui arrivent)
  new MutationObserver(() => requestAnimationFrame(placer)).observe(document.body, {attributes: true, attributeFilter: ['data-onglet', 'class']});

  /* ---------- fenêtre plus grande que l'écran (taille mémorisée d'une ancienne version) ---------- */
  try {
    const s = screen, dehors = s.availHeight && (outerHeight > s.availHeight + 8 || screenY + outerHeight > (s.availTop || 0) + s.availHeight + 8);
    if (dehors) { moveTo(s.availLeft || 0, s.availTop || 0); resizeTo(s.availWidth, s.availHeight); }
  } catch (e) {}

  return {placer, zoneActive};
})();
