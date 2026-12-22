/* =====================================================================
   FOND — le ciel animé derrière l'application (24/11/2026)
   - nébuleuse calculée par la carte graphique (WebGL, bruit fractal « tordu », bandes de poussière),
     au tiers de la résolution (douce par nature), 20 images/s, protégée en haut et en bas pour la lecture ;
   - étoiles nettes à pleine résolution (Canvas 2D), trois profondeurs, dérive lente, léger suivi de la souris,
     halos dans la couleur de l'étoile, aigrettes fines sur les plus brillantes, étoile filante toutes les 25 à 60 s ;
   - ambiances au choix (bouton « Ambiance »), mémorisées ; une photo du ciel par jour (7 images libres, livrées avec l'application) ;
   - économe : rien quand la fenêtre est cachée, plus lent derrière les onglets de lecture,
     une seule image si l'ordinateur demande moins d'animations.
   S'appuie sur horloge_app.html (memoire, fondPhoto).
   ===================================================================== */
'use strict';
const Fond = (() => {
  const AMBIANCES = {
    profond: {nom: 'Espace profond', txt: 'Nébuleuse indigo et turquoise', c1: [.04, .05, .2], c2: [.46, .24, .8], c3: [.06, .62, .82], i: 1.6, bande: 0,
      apercu: 'radial-gradient(circle at 30% 35%,#6b3fd1 0,transparent 55%),radial-gradient(circle at 72% 70%,#1590b8 0,transparent 50%),#05060f'},
    orion: {nom: 'Nébuleuse d\'Orion', txt: 'Rose, pourpre et or', c1: [.1, .03, .14], c2: [.9, .22, .48], c3: [1, .6, .26], i: 1.3, bande: 0,
      apercu: 'radial-gradient(circle at 35% 40%,#c23d74 0,transparent 55%),radial-gradient(circle at 70% 65%,#e98d3d 0,transparent 45%),#0a0410'},
    lactee: {nom: 'Voie lactée', txt: 'La bande de notre galaxie', c1: [.05, .06, .15], c2: [.86, .7, .5], c3: [.3, .44, .92], i: 1, bande: 1,
      apercu: 'linear-gradient(160deg,transparent 30%,rgba(230,205,160,.75) 48%,rgba(90,110,200,.5) 56%,transparent 72%),#04050c'},
    sobre: {nom: 'Ciel pur', txt: 'Seulement les étoiles, lecture maximale', nebuleuse: false,
      apercu: 'radial-gradient(circle at 25% 30%,#fff 0 1px,transparent 2px),radial-gradient(circle at 65% 60%,#cfe0ff 0 1px,transparent 2px),radial-gradient(circle at 80% 25%,#ffe9c4 0 1px,transparent 2px),#03040a'},
    nasa: {nom: 'Photo du ciel', txt: 'Une vraie photo de télescope, change chaque jour', nebuleuse: false, photo: true,
      apercu: 'linear-gradient(135deg,#2a2350,#7a4b3a 55%,#1c3a5a)'},
  };
  const reduit = matchMedia('(prefers-reduced-motion: reduce)');
  let calme = reduit.matches;
  reduit.addEventListener('change', () => { calme = reduit.matches; dessineUneFois = true; });
  const lecture = () => (document.body.dataset.onglet || 'horloge') !== 'horloge';      // onglets de lecture : le fond est surtout caché
  let choix = 'profond';

  /* =====================================================================
     NÉBULEUSE (WebGL)
     ===================================================================== */
  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision mediump float;
uniform vec2 uR;uniform float uT;uniform vec2 uS;uniform vec3 uC1;uniform vec3 uC2;uniform vec3 uC3;uniform float uI;uniform float uB;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1.,0.)),u.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int k=0;k<5;k++){v+=a*n(p);p=m*p;a*=.5;}return v;}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uR)/uR.y+uS*.006;
  float t=uT*.018;
  vec2 q=vec2(fbm(uv*1.5+vec2(0.,t)),fbm(uv*1.5+vec2(5.2,1.3)-t*.8));
  vec2 r=vec2(fbm(uv*1.5+3.*q+vec2(1.7,9.2)+t*.6),fbm(uv*1.5+3.*q+vec2(8.3,2.8)-t*.4));
  float f=fbm(uv*1.5+3.*r);
  vec3 col=mix(uC1,uC2,clamp(f*f*3.,0.,1.));
  col=mix(col,uC3,clamp(q.y*q.y*2.2-.15,0.,1.));
  col+=uC3*pow(clamp(f,0.,1.),5.)*1.6+uC2*pow(clamp(r.x,0.,1.),6.)*.9;
  float dens=smoothstep(.2,.88,f);
  dens*=1.-.45*smoothstep(.5,.75,fbm(uv*3.+r));
  if(uB>.5){
    float d=uv.y*.86-uv.x*.46+.07*sin(uv.x*1.8+t);
    float b=exp(-d*d*24.),coeur=exp(-d*d*110.);
    float rift=smoothstep(.015,0.,abs(d+.02*fbm(uv*6.)))*.55;
    float poussiere=smoothstep(.44,.7,fbm(uv*5.+r*2.+t*.3));
    dens=mix(dens*.22,(b*(.5+.6*f)+coeur*.32)*(1.-.85*poussiere*b)*(1.-rift),.9);
    col=mix(col,uC2*1.1,b*.45)+uC2*coeur*.15;
  }
  float vig=smoothstep(1.5,.2,length(uv*vec2(.8,1.)));
  vec3 o=col*dens*uI*vig;
  float yv=gl_FragCoord.y/uR.y;
  o*=mix(.35,1.,smoothstep(0.,.2,yv)*smoothstep(1.,.88,yv));
  o=o/(1.+.6*o)*1.25;
  o+=(h(gl_FragCoord.xy+fract(uT))-.5)/255.;
  gl_FragColor=vec4(o,1.);
}`;
  const nebCanvas = document.createElement('canvas');
  nebCanvas.id = 'cosmos'; nebCanvas.setAttribute('aria-hidden', 'true');
  const ciel = document.getElementById('ciel'), voile = document.getElementById('voile');
  (voile || ciel).parentNode.insertBefore(nebCanvas, voile || ciel);           // sous le voile : il assombrit les bords pour la lecture
  let gl = null, U = {};
  function initGL() {
    try {
      const g = nebCanvas.getContext('webgl', {alpha: false, antialias: false, depth: false, powerPreference: 'low-power', preserveDrawingBuffer: false});
      if (!g) throw new Error('pas de contexte WebGL');
      const sh = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); return s; };
      const prog = g.createProgram(); g.attachShader(prog, sh(g.VERTEX_SHADER, VERT)); g.attachShader(prog, sh(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(prog);
      if (!g.getProgramParameter(prog, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(prog));
      g.useProgram(prog);
      const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b);
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);      // un seul triangle couvre l'écran
      const loc = g.getAttribLocation(prog, 'p'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
      U = {}; for (const k of ['uR', 'uT', 'uS', 'uC1', 'uC2', 'uC3', 'uI', 'uB']) U[k] = g.getUniformLocation(prog, k);
      gl = g;
    } catch (e) { console.warn('Fond : WebGL indisponible, nébuleuse simplifiée.', e); gl = null; }
  }
  initGL();
  nebCanvas.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; classes(); }, false);      // veille, pilote réinitialisé…
  nebCanvas.addEventListener('webglcontextrestored', () => { initGL(); classes(); dessineUneFois = true; }, false);

  /* =====================================================================
     ÉTOILES (Canvas 2D, pleine résolution)
     ===================================================================== */
  const cx = ciel.getContext('2d');
  const COULEURS = ['#ffffff', '#d6e4ff', '#bcd2ff', '#fff1d6', '#ffd9a8', '#ffc2b0'];
  const rgba = (hex, a) => { const v = parseInt(hex.slice(1), 16); return `rgba(${v >> 16},${(v >> 8) & 255},${v & 255},${a})`; };
  const sprites = new Map();
  function sprite(coul, eclat) {                 // halo dans la couleur de l'étoile (et aigrettes fines pour les plus brillantes), dessiné une fois
    const k = coul + eclat; if (sprites.has(k)) return sprites.get(k);
    const s = eclat ? 64 : 24, c = document.createElement('canvas'); c.width = c.height = s;
    const g = c.getContext('2d'), m = s / 2, d = g.createRadialGradient(m, m, 0, m, m, m);
    d.addColorStop(0, rgba(coul, 1)); d.addColorStop(.08, rgba(coul, .85)); d.addColorStop(.25, rgba(coul, .1)); d.addColorStop(.5, rgba(coul, .03)); d.addColorStop(1, rgba(coul, 0));
    g.fillStyle = d; g.fillRect(0, 0, s, s);
    if (eclat) {
      g.globalCompositeOperation = 'lighter';
      for (const dx of [1, 0]) {
        const l = g.createLinearGradient(dx ? 0 : m, dx ? m : 0, dx ? s : m, dx ? m : s);
        l.addColorStop(0, rgba(coul, 0)); l.addColorStop(.5, rgba(coul, .6)); l.addColorStop(1, rgba(coul, 0));
        g.fillStyle = l; dx ? g.fillRect(0, m - .4, s, .8) : g.fillRect(m - .4, 0, .8, s);
      }
    }
    sprites.set(k, c); return c;
  }
  let etoiles = [], W = 0, H = 0, dpr = 1;
  function semer() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    ciel.width = Math.round(W * dpr); ciel.height = Math.round(H * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    nebCanvas.width = Math.max(2, Math.round(W / 3)); nebCanvas.height = Math.max(2, Math.round(H / 3));     // au tiers : la nébuleuse est douce par nature
    const A = AMBIANCES[choix], n = Math.min(1400, Math.round(W * H / (A.bande ? 1100 : 1700)));
    etoiles = Array.from({length: n}, (_, k) => {
      let x = Math.random(), y = Math.random(), bande = false;
      if (A.bande && k % 2) {                     // Voie lactée : une étoile sur deux dans la bande, alignée sur celle de la nébuleuse
        const u = Math.random(), e = (Math.random() + Math.random() + Math.random() - 1.5) * .07;
        x = u; y = .5 - (u - .5) * .535 * W / H + e; bande = true;
      }
      const z = .2 + Math.random() * .8, rare = Math.random(), eclat = rare > .986, moyen = !eclat && rare > .9;
      return {x, y, z, eclat, moyen, bande, r: eclat ? 1.3 : moyen ? .85 + Math.random() * .45 : .35 + Math.random() * .45,
        c: COULEURS[Math.floor(Math.pow(Math.random(), 1.6) * COULEURS.length)], p: Math.random() * 6.283, v: .5 + Math.random() * 1.8, a: .45 + .55 * z};
    }).filter(s => s.y >= 0 && s.y < 1);
  }
  let souris = [0, 0], vise = [0, 0], filante = null, prochaine = 20000, avantFil = 0;
  addEventListener('mousemove', e => { souris = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5]; }, {passive: true});
  function etoilesDessin(t) {
    cx.clearRect(0, 0, W, H);
    vise[0] += (souris[0] - vise[0]) * .06; vise[1] += (souris[1] - vise[1]) * .06;
    const der = calme ? 0 : t * .0000032;
    for (const s of etoiles) {
      const dx = s.bande ? 0 : der * s.z;        // les étoiles de la Voie lactée restent dans la bande
      const x = ((s.x - dx) % 1 + 1) % 1 * W - vise[0] * s.z * 26, y = s.y * H - vise[1] * s.z * 26;
      const scint = calme ? 1 : .72 + .28 * Math.sin(t * .0011 * s.v + s.p);
      if (s.eclat || s.moyen) {
        const taille = s.eclat ? 18 + s.z * 10 : 8 + s.z * 4;
        cx.globalAlpha = s.a * (s.eclat ? .85 + .15 * scint : scint);
        cx.drawImage(sprite(s.c, s.eclat), x - taille / 2, y - taille / 2, taille, taille);
      }
      cx.globalAlpha = s.a * scint; cx.fillStyle = s.c;
      if (s.r < .6) cx.fillRect(Math.round(x * dpr) / dpr, Math.round(y * dpr) / dpr, 1.2 / dpr, 1.2 / dpr);     // points nets, calés sur les pixels
      else { cx.beginPath(); cx.arc(x, y, s.r, 0, 6.283); cx.fill(); }
    }
    if (!calme) {                                 // étoile filante, vitesse indépendante de la fréquence de l'écran
      const dt = Math.min(50, t - (avantFil || t)); avantFil = t;
      if (!filante && t > prochaine) { const a = .3 + Math.random() * .45; filante = {x: W * (.1 + Math.random() * .7), y: H * Math.random() * .35, dx: Math.cos(a) * .8, dy: Math.sin(a) * .8, vie: 1}; }
      if (filante) {
        const s = filante, L = 180, g = cx.createLinearGradient(s.x, s.y, s.x - s.dx * L, s.y - s.dy * L);
        g.addColorStop(0, `rgba(255,248,230,${s.vie})`); g.addColorStop(1, 'rgba(255,248,230,0)');
        cx.globalAlpha = 1; cx.strokeStyle = g; cx.lineWidth = 1.4; cx.lineCap = 'round';
        cx.beginPath(); cx.moveTo(s.x, s.y); cx.lineTo(s.x - s.dx * L, s.y - s.dy * L); cx.stroke();
        cx.globalAlpha = s.vie; cx.drawImage(sprite('#fff6e0', false), s.x - 6, s.y - 6, 12, 12);
        s.x += s.dx * dt; s.y += s.dy * dt; s.vie -= .0011 * dt;
        if (s.vie <= 0 || s.x > W + 50 || s.y > H + 50) { filante = null; prochaine = t + 25000 + Math.random() * 35000; }
      }
    }
    cx.globalAlpha = 1;
  }
  let origine = 0;                                // le temps de la nébuleuse repart de zéro de temps en temps (fenêtre cachée), pour garder la finesse du bruit
  document.addEventListener('visibilitychange', () => { if (document.hidden && performance.now() - origine > 3 * 3600e3) origine = performance.now(); });
  function nebuleuseDessin(t) {
    const A = AMBIANCES[choix];
    if (!gl || A.nebuleuse === false) return;
    gl.viewport(0, 0, nebCanvas.width, nebCanvas.height);
    gl.uniform2f(U.uR, nebCanvas.width, nebCanvas.height); gl.uniform1f(U.uT, calme ? 0 : (t - origine) / 1000);
    gl.uniform2f(U.uS, vise[0], -vise[1]); gl.uniform3fv(U.uC1, A.c1); gl.uniform3fv(U.uC2, A.c2); gl.uniform3fv(U.uC3, A.c3);
    gl.uniform1f(U.uI, A.i); gl.uniform1f(U.uB, A.bande);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ---------- boucle : étoiles 30 i/s (15 derrière les onglets de lecture, 60 pendant une étoile filante), nébuleuse 20 i/s (8) ---------- */
  let dernierGL = -1e9, dernierEt = -1e9, dessineUneFois = true;
  function boucle(t) {
    try {
      if (!document.hidden && (!calme || dessineUneFois)) {
        const l = lecture();
        if (t - dernierEt > (filante ? 0 : l ? 64 : 31) || dessineUneFois) { etoilesDessin(t); dernierEt = t; }
        if (t - dernierGL > (l ? 120 : 48) || dessineUneFois) { nebuleuseDessin(t); dernierGL = t; }
        dessineUneFois = false;
      }
    } catch (e) { console.error('Fond', e); }
    requestAnimationFrame(boucle);
  }

  /* =====================================================================
     CHOIX DE L'AMBIANCE (bouton « Ambiance » de l'en-tête)
     ===================================================================== */
  const sauvee = () => AMBIANCES[memoire.lire('fond', '')] ? memoire.lire('fond', '') : 'profond';
  function classes() {
    const A = AMBIANCES[choix];
    document.body.dataset.fond = choix;
    document.body.classList.toggle('fond-gl', !!gl && A.nebuleuse !== false);
    document.body.classList.toggle('fond-simple', !gl && A.nebuleuse !== false);       // sans WebGL : les anciennes nébuleuses en dégradé
  }
  const bouton = document.getElementById('fond');
  let menu = null;
  function appliquer(id, garder = true) {        // garder = false : simple aperçu (survol du menu), rien n'est mémorisé
    const avant = AMBIANCES[choix];
    choix = AMBIANCES[id] ? id : 'profond';
    if (garder) memoire.ecrire('fond', choix);
    const A = AMBIANCES[choix];
    classes();
    if (typeof fondPhoto === 'function') fondPhoto(!!A.photo);
    if (!etoiles.length || !avant || !!avant.bande !== !!A.bande) semer();      // la Voie lactée place ses étoiles autrement
    dessineUneFois = true;
    if (bouton) bouton.title = 'Ambiance du fond : ' + A.nom;
    if (menu) majMenu();
  }
  if (bouton) {
    bouton.innerHTML = '<span aria-hidden="true">✦</span> Ambiance';
    bouton.setAttribute('aria-haspopup', 'menu'); bouton.setAttribute('aria-expanded', 'false'); bouton.setAttribute('aria-controls', 'fmenu');
    bouton.onclick = e => { e.stopPropagation(); menu ? fermer() : ouvrir(); };
    bouton.addEventListener('keydown', e => { if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !menu) { e.preventDefault(); e.stopPropagation(); ouvrir(); } });
  }
  const items = () => [...menu.querySelectorAll('[data-fond]')];
  function majMenu() {
    items().forEach(b => { const on = b.dataset.fond === sauvee(); b.classList.toggle('actif', on); b.setAttribute('aria-checked', String(on)); });
  }
  function ouvrir() {
    menu = document.createElement('div');
    menu.id = 'fmenu'; menu.className = 'fmenu'; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', 'Ambiance du fond');
    menu.innerHTML = `<div class="ftitre" role="presentation" aria-hidden="true">AMBIANCE DU FOND</div>` + Object.entries(AMBIANCES).map(([id, a]) =>
      `<button type="button" role="menuitemradio" tabindex="-1" data-fond="${id}"><i style="background:${a.apercu}"></i><span><b>${a.nom}<em aria-hidden="true"> ✓</em></b><small>${a.txt}</small></span></button>`).join('');
    document.body.appendChild(menu);
    const r = bouton.getBoundingClientRect();
    menu.style.top = Math.round(r.bottom + 8) + 'px';
    menu.style.left = Math.round(Math.max(8, Math.min(innerWidth - menu.offsetWidth - 8, r.right - menu.offsetWidth))) + 'px';
    const apercu = id => appliquer(AMBIANCES[id].photo ? sauvee() : id, false);      // la photo se charge par le réseau : pas d'aperçu
    items().forEach(b => {
      b.onclick = () => { appliquer(b.dataset.fond, true); fermer(true); };
      b.onmouseenter = () => { b.focus({preventScroll: true}); };
      b.onfocus = () => apercu(b.dataset.fond);
    });
    menu.onmouseleave = () => { if (choix !== sauvee()) appliquer(sauvee(), false); };
    menu.addEventListener('keydown', e => {
      if (e.key === 'Tab') { fermer(true); return; }                   // Tab : on referme ; le focus repart du bouton « Ambiance »
      e.stopPropagation();                                              // aucune autre touche ne doit agir sur la page derrière
      const l = items(), i = l.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length].focus(); }
      else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); l[e.key === 'Home' ? 0 : l.length - 1].focus(); }
      else if (e.key === 'Escape') { e.preventDefault(); fermer(true); }
      else if (e.key !== 'Enter' && e.key !== ' ') e.preventDefault();
    });
    menu.addEventListener('focusout', e => { if (menu && !menu.contains(e.relatedTarget) && e.relatedTarget !== bouton) fermer(); });
    majMenu(); bouton.setAttribute('aria-expanded', 'true');
    (menu.querySelector('.actif') || items()[0]).focus({preventScroll: true});
  }
  function fermer(focus) {                       // sans clic sur une ambiance, on revient à celle mémorisée
    if (!menu) return;
    const m = menu; menu = null; m.remove(); bouton.setAttribute('aria-expanded', 'false');
    if (choix !== sauvee()) appliquer(sauvee(), false);
    if (focus) bouton.focus();
  }
  document.addEventListener('mousedown', e => { if (menu && !menu.contains(e.target) && e.target !== bouton && !bouton.contains(e.target)) fermer(); }, true);
  addEventListener('resize', () => { semer(); dessineUneFois = true; if (menu) fermer(); });

  appliquer(sauvee(), false);
  requestAnimationFrame(boucle);

  function mesure(n = 20) {                       // essais : temps moyen d'une image en ms (readPixels force la carte graphique à finir)
    const t0 = performance.now(); for (let k = 0; k < n; k++) etoilesDessin(t0 + k * 33); const e = (performance.now() - t0) / n;
    let g = 0;
    if (gl && AMBIANCES[choix].nebuleuse !== false) { const px = new Uint8Array(4), t1 = performance.now();
      for (let k = 0; k < n; k++) { nebuleuseDessin(t1 + k * 48); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); } g = (performance.now() - t1) / n; }
    return {etoiles: +e.toFixed(2), nebuleuse: +g.toFixed(2), nbEtoiles: etoiles.length, resolutionNebuleuse: nebCanvas.width + 'x' + nebCanvas.height};
  }
  return {appliquer, ambiance: () => choix, AMBIANCES, _mesure: mesure};
})();
