/* Onglets des autres pratiques : Tarot, Qabale, Maya, Égypte, Nombres.
   S'appuie sur les variables de horloge_app.html (D, T, $, esc, memoire, DIEUX, SIGNES, nom, hm, lon, n360, V, G). */
'use strict';
const Pratiques = (() => {
  const ONGLETS = [['horloge', 'Horloge', '☉'], ['jour', "Aujourd'hui", '✧'], ['theme', 'Thème natal', '✶'], ['tarot', 'Tarot', '✦'], ['qabale', 'Qabale', '✡'],
                   ['maya', 'Maya', '☀'], ['egypte', 'Égypte', '☥'], ['nombres', 'Nombres', '∞'],
                   ['yiking', 'Yi King', '☯'], ['runes', 'Runes', 'ᚱ'], ['chine', 'Chine', '龍'],
                   ['conclusion', 'Conclusion', '❂'], ['duo', 'Duo', '⚭'], ['journal', 'Journal', '✎']];
  let onglet = 'horloge', cle = '';
  const zone = () => $('#pratique');
  const chiffres = s => String(s).replace(/\D/g, '').split('').map(Number);
  const somme = a => a.reduce((x, y) => x + y, 0);
  const dateFr = iso => new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', {day: 'numeric', month: 'long', year: 'numeric'});
  const estAujourdhui = () => D.date === dateLocale(Date.now());
  const leJour = () => estAujourdhui() ? "aujourd'hui" : 'le ' + dateFr(D.date);
  /* profil affiché : accords, graine des tirages, heure de naissance (valeurs d'avant si le serveur n'envoie pas de profil) */
  const accord = (s, f = G(false, true)) => String(s).replace(/\{([^{}|]*)\|([^{}]*)\}/g, (_, m, fe) => f ? fe : m);   // « {généreux|généreuse} »
  const profilId = () => (D && D.profil && D.profil.id) || '';
  const graine = (d = D) => d.naissance + ((d.profil && d.profil.graine) || '');      // vide pour le profil d'origine : ses tirages ne changent pas
  const heureConnue = (th = D.theme) => !!th && th.heure_connue !== false && th.heure != null;
  const badgeHeure = (texte = "Thème calculé à midi : l'ascendant, les maisons et la Lune peuvent varier.") => `<p class="hinconnue"><span class="badge">heure inconnue</span> ${texte}</p>`;

  /* =====================================================================
     TAROT — 78 cartes : 22 arcanes majeurs (numérotation du Tarot de Marseille) et 56 mineurs
     ===================================================================== */
  const ARCANES = [
    ['0', 'Le Mat', '❋', 'liberté · départ · insouciance', "Le voyageur part sans carte ni bagage. Il ne sait pas où il va, et c'est sa force : tout est possible.", "Ose le premier pas, même sans tout savoir."],
    ['I', 'Le Bateleur', '∞', 'début · habileté · potentiel', "Devant sa table, le jeune magicien a tous les outils en main. Il lui reste à choisir par quoi commencer.", "Lance-toi : tu as déjà ce qu'il faut."],
    ['II', 'La Papesse', '☽', 'intuition · secret · patience', "Assise, un livre ouvert sur les genoux, elle sait mais ne dit pas. Elle garde ce qui mûrit en silence.", "Écoute, observe, garde ton projet pour toi encore un peu."],
    ['III', "L'Impératrice", '♀', 'créativité · charme · abondance', "Elle donne forme aux idées. Ce qu'elle touche grandit, s'exprime et séduit.", "Exprime-toi, crée, montre ce que tu fais."],
    ['IV', "L'Empereur", '♔', 'structure · autorité · solidité', "Assis sur son trône, il bâtit du concret et tient son territoire. Avec lui, les choses durent.", "Pose un cadre, décide, tiens ta position."],
    ['V', 'Le Pape', '✠', 'conseil · transmission · confiance', "Il relie et il enseigne. On vient le voir pour un avis sage ou une bénédiction.", "Demande conseil, ou transmets ce que tu sais."],
    ['VI', "L'Amoureux", '♡', 'choix · désir · lien', "Un jeune homme entre deux chemins, une flèche au-dessus de lui. Le cœur doit trancher.", "Choisis ce qui te fait vraiment envie."],
    ['VII', 'Le Chariot', '♞', 'victoire · élan · maîtrise', "Le prince avance sur son char, deux chevaux tirant dans le même sens grâce à sa volonté.", "Avance franchement : c'est toi qui tiens les rênes."],
    ['VIII', 'La Justice', '⚖', 'équilibre · vérité · décision', "L'épée dans une main, la balance dans l'autre : elle pèse, puis elle tranche, sans état d'âme.", "Agis avec honnêteté et précision ; règle ce qui doit l'être."],
    ['IX', "L'Hermite", '✦', 'recul · sagesse · lenteur', "Le vieil homme avance à petits pas, sa lanterne à la main. Il cherche le vrai, loin du bruit.", "Prends du recul et prends ton temps."],
    ['X', 'La Roue de Fortune', '☸', 'changement · chance · cycle', "La roue tourne : ce qui était en bas remonte, ce qui était en haut redescend. Rien ne reste figé.", "Saisis l'occasion qui passe : le vent tourne."],
    ['XI', 'La Force', '♌', 'courage · douceur · maîtrise de soi', "Une femme ouvre la gueule d'un lion à mains nues, sans violence. La vraie force est calme.", "Reste calme et ferme : ta force dépasse ce que tu crois."],
    ['XII', 'Le Pendu', '▽', 'pause · lâcher-prise · autre regard', "Suspendu par un pied, il ne peut rien faire… sauf voir le monde à l'envers.", "N'insiste pas : attends et change de point de vue."],
    ['XIII', "L'Arcane sans nom", '☠', 'fin · transformation · renouveau', "La faucheuse nettoie le champ. Ce qui est fini s'en va, et la terre est prête pour autre chose.", "Tourne la page : fais de la place au neuf."],
    ['XIV', 'Tempérance', '♒', 'harmonie · mesure · guérison', "Un ange verse l'eau d'un vase à l'autre, sans en perdre une goutte. Tout circule et s'apaise.", "Dose, mélange, adoucis : cherche le juste milieu."],
    ['XV', 'Le Diable', '♑', 'désir · attachement · énergie brute', "Il tient deux petits personnages au bout d'une corde lâche : ils pourraient partir, mais ils restent.", "Regarde ce qui te tient : passion ou dépendance ?"],
    ['XVI', 'La Maison Dieu', '⚡', 'choc · libération · vérité qui éclate', "La foudre frappe la tour et fait sauter sa couronne. Ce qui était enfermé est libéré d'un coup.", "Accepte la secousse : elle te libère."],
    ['XVII', "L'Étoile", '★', 'espoir · inspiration · confiance', "Sous un ciel étoilé, une jeune femme verse l'eau à la rivière. Elle donne sans compter.", "Fais confiance : quelque chose te guide."],
    ['XVIII', 'La Lune', '☾', 'rêve · imagination · flou', "Deux chiens hurlent à la lune, une écrevisse sort de l'eau. La nuit, on devine plus qu'on ne voit.", "Fie-toi à ton ressenti, mais vérifie les faits."],
    ['XIX', 'Le Soleil', '☉', 'joie · réussite · clarté', "Deux enfants jouent sous un grand soleil. Tout est simple, chaud et visible.", "Montre-toi, partage, profite : tout est clair."],
    ['XX', 'Le Jugement', '♪', 'appel · réveil · bonne nouvelle', "Un ange sonne de la trompette et les personnages se relèvent. Quelque chose t'appelle.", "Réponds à l'appel : c'est le moment de te relever."],
    ['XXI', 'Le Monde', '♁', 'accomplissement · succès · ouverture', "Une danseuse au centre d'une couronne de lauriers : le but est atteint, le cycle est complet.", "Savoure et vois grand : tu arrives au but."],
  ];
  const POSES = [['Ce qui t\'aide', 'p1'], ['Ce qui te freine', 'p2'], ['Le conseil', 'p3'], ['Vers quoi ça va', 'p4'], ['La synthèse', 'p5']];
  /* Les 56 arcanes mineurs : 4 couleurs × 14 cartes (As, 2 à 10, Valet, Cavalier, Reine, Roi) */
  const COULEURS = [['Bâtons', '♣', 'Feu', 14, "l'action, l'envie, les projets", 'de '], ['Coupes', '♥', 'Eau', 205, "les émotions, l'amour, les liens", 'de '],
    ['Épées', '♠', 'Air', 52, "les idées, la parole, les décisions", "d'"], ['Deniers', '♦', 'Terre', 130, "l'argent, le travail, le corps", 'de ']];
  const RANGS = ['As', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix', 'Valet', 'Cavalier', 'Reine', 'Roi'];
  const MINEURS = [
    [ // Bâtons
      ['élan · étincelle · début', "Une idée s'allume comme une torche. L'énergie est là, toute neuve.", "Démarre le projet qui te donne envie."],
      ['vision · choix · plan', "Tu tiens le monde dans ta main et tu regardes au loin. Le plan se dessine.", "Décide de ta direction avant de partir."],
      ['expansion · horizon · attente active', "Les bateaux sont partis et tu guettes leur retour. Ce que tu as lancé avance.", "Vois plus loin et prépare la suite."],
      ['fête · stabilité · foyer', "Quatre bâtons dressés comme une tonnelle : on célèbre une étape franchie.", "Fête ce qui est acquis, avec les tiens."],
      ['rivalité · débat · émulation', "Cinq personnes croisent leurs bâtons. Ça se chamaille, mais ça stimule.", "Défends ton idée sans te fâcher."],
      ['victoire · reconnaissance · fierté', "Le cavalier rentre couronné de lauriers, acclamé par la foule.", "Accepte les félicitations : tu les mérites."],
      ['défense · ténacité · conviction', "Seul sur la hauteur, il tient tête à ceux qui montent. Sa position est bonne.", "Tiens bon : tu as l'avantage."],
      ['rapidité · nouvelles · mouvement', "Huit bâtons filent dans le ciel. Tout s'accélère d'un coup.", "Réponds vite, saisis l'élan."],
      ['résistance · vigilance · dernier effort', "Blessé mais debout, il garde sa palissade. Le plus dur est presque passé.", "Encore un effort : ne lâche pas maintenant."],
      ['surcharge · fardeau · responsabilité', "Il porte dix bâtons à la fois, le dos courbé. C'est trop pour un seul.", "Délègue, ou pose une partie de la charge."],
      ['curiosité · enthousiasme · bonne nouvelle', "Un jeune messager plein d'entrain, prêt à explorer.", "Essaie quelque chose de nouveau."],
      ['fougue · aventure · départ', "Il part au galop, tout feu tout flamme.", "Fonce, mais regarde où tu vas."],
      ['rayonnement · confiance · chaleur', "Sûre d'elle et chaleureuse, elle attire les regards et entraîne les autres.", "Montre-toi avec assurance."],
      ['meneur · vision · audace', "Il voit loin et sait emmener les autres derrière son projet.", "Prends la tête : montre la direction."],
    ],
    [ // Coupes
      ['amour · ouverture · émotion neuve', "La coupe déborde : un sentiment tout neuf jaillit.", "Ouvre ton cœur à ce qui arrive."],
      ['rencontre · union · entente', "Deux personnes échangent leurs coupes. Un lien se noue, d'égal à égal.", "Va vers l'autre : l'entente est là."],
      ['amitié · fête · partage', "Trois amies lèvent leur verre. On célèbre ensemble.", "Retrouve tes amis, partage un bon moment."],
      ['lassitude · repli · occasion ignorée', "Assis sous un arbre, il boude trois coupes et ne voit pas la quatrième qu'on lui tend.", "Lève les yeux : une occasion t'attend."],
      ['regret · chagrin · ce qui reste', "Il pleure trois coupes renversées, le dos tourné aux deux qui sont encore pleines.", "Regarde ce qu'il te reste, pas ce qui est perdu."],
      ['souvenirs · tendresse · enfance', "Un enfant offre une coupe fleurie à un autre. C'est la douceur du passé.", "Renoue avec un souvenir ou une personne d'avant."],
      ['rêves · illusions · choix multiples', "Sept coupes flottent dans les nuages, pleines de merveilles… ou de mirages.", "Choisis un seul rêve, et vérifie qu'il est réel."],
      ['départ · quête · tourner la page', "Il laisse huit coupes bien rangées et s'en va dans la nuit chercher autre chose.", "Va vers ce qui a plus de sens pour toi."],
      ['satisfaction · vœu exaucé · plaisir', "Bras croisés, sourire aux lèvres : il a tout ce qu'il voulait.", "Profite : ton souhait se réalise."],
      ['bonheur · famille · harmonie', "Un arc-en-ciel de coupes au-dessus d'une famille heureuse.", "Savoure le bonheur avec ceux que tu aimes."],
      ['sensibilité · message tendre · imagination', "Un jeune rêveur regarde un poisson sortir de sa coupe : une surprise du cœur.", "Écoute ta petite voix créative."],
      ['romantisme · invitation · charme', "Il avance doucement, la coupe tendue. Il vient proposer quelque chose.", "Fais ta proposition avec le cœur."],
      ['empathie · intuition · douceur', "Elle ressent tout et comprend sans qu'on lui parle.", "Fie-toi à ce que tu ressens."],
      ['calme · bienveillance · émotions maîtrisées', "Sur une mer agitée, il reste stable et généreux.", "Garde ton calme et ta bienveillance, même dans la houle."],
    ],
    [ // Épées
      ['clarté · vérité · décision', "Une épée dressée, couronnée : l'esprit tranche le brouillard.", "Dis les choses clairement."],
      ['hésitation · trêve · équilibre fragile', "Les yeux bandés, deux épées croisées sur la poitrine : elle refuse encore de choisir.", "Enlève le bandeau : regarde les faits, puis choisis."],
      ['peine · rupture · vérité qui blesse', "Trois épées dans un cœur, sous la pluie. Ça fait mal, mais c'est dit.", "Accueille la peine : elle passera."],
      ['repos · récupération · retraite', "Le chevalier est allongé, les mains jointes. Il reprend des forces.", "Repose-toi avant de repartir."],
      ['conflit · victoire amère · orgueil', "Il ramasse les épées des vaincus, mais tout le monde s'en va.", "Demande-toi si gagner vaut ce prix."],
      ['transition · éloignement · mieux-être', "Une barque traverse vers des eaux plus calmes.", "Avance vers plus de calme : le pire est derrière."],
      ['ruse · stratégie · discrétion', "Il quitte le camp sur la pointe des pieds, cinq épées sous le bras.", "Joue fin, mais reste honnête."],
      ['blocage · peur · prison mentale', "Attachée, entourée d'épées… mais les liens sont lâches et le chemin est libre.", "Tu as plus de marge que tu ne crois : bouge."],
      ['angoisse · insomnie · soucis', "Assis dans son lit, la tête dans les mains. La nuit grossit les inquiétudes.", "Parle de ce qui t'inquiète : ça dégonfle."],
      ['fin · épuisement · point bas', "Dix épées : c'est le fond. Mais à l'horizon, le jour se lève.", "C'est terminé : lâche, et repars à neuf."],
      ['curiosité · vigilance · franc-parler', "Un jeune guetteur, l'épée en l'air, l'œil partout.", "Pose des questions, renseigne-toi."],
      ['précipitation · détermination · franchise', "Il charge droit devant, plus vite que le vent.", "Agis vite, mais mesure tes mots."],
      ['lucidité · indépendance · exigence', "Elle voit clair, parle net et ne se laisse pas attendrir.", "Parle franchement et garde tes limites."],
      ['autorité · logique · jugement juste', "Il juge la tête froide et tranche selon les faits.", "Décide avec ta raison."],
    ],
    [ // Deniers
      ['opportunité · prospérité · base solide', "Une pièce d'or offerte au-dessus d'un jardin : une chance bien concrète.", "Saisis l'occasion matérielle qui se présente."],
      ['jonglage · adaptation · équilibre', "Il jongle avec deux pièces pendant que les vagues dansent derrière lui.", "Reste souple : une chose à la fois."],
      ['travail d\'équipe · savoir-faire · chantier', "L'artisan montre son ouvrage à ceux qui l'ont commandé. Chacun apporte sa part.", "Travaille avec d'autres : ton talent est reconnu."],
      ['sécurité · épargne · crispation', "Il serre ses quatre pièces contre lui. C'est sûr… mais plus rien ne circule.", "Protège ce que tu as, sans te crisper."],
      ['manque · gêne · entraide', "Deux pauvres passent dans la neige, sous un vitrail éclairé. L'aide est tout près.", "Demande de l'aide : elle existe."],
      ['générosité · partage · juste retour', "Un homme, la balance en main, donne à ceux qui en ont besoin.", "Donne ou reçois, simplement."],
      ['patience · bilan · récolte à venir', "Le jardinier s'appuie sur sa bêche et regarde ses plants mûrir.", "Fais le point, et laisse pousser."],
      ['application · apprentissage · métier', "L'artisan grave ses pièces une à une, concentré.", "Applique-toi : le soin paie."],
      ['aisance · autonomie · récompense', "Dans son jardin plein de fruits, elle profite de ce qu'elle a bâti seule.", "Profite du fruit de ton travail."],
      ['patrimoine · famille · réussite durable', "Trois générations sous l'arche de la maison. La richesse se transmet.", "Pense à long terme : construis pour durer."],
      ['étude · sérieux · projet concret', "Un jeune regarde sa pièce comme un trésor à comprendre.", "Apprends, forme-toi, commence petit."],
      ['constance · fiabilité · lenteur sûre', "Son cheval est à l'arrêt : il avance pas à pas, mais il arrive toujours.", "Continue avec régularité."],
      ['soin · sens pratique · confort', "Elle fait prospérer son foyer et prend soin de chacun.", "Prends soin de ton corps et de ton chez-toi."],
      ['réussite · solidité · générosité', "Riche et tranquille, il a bâti du solide et en fait profiter les autres.", "Gère avec assurance : tu sais faire."],
    ],
  ];
  /* Correspondances astrologiques (tradition hermétique de la Golden Dawn) */
  const ASTRO_MAJ = ['Uranus · élément Air', 'Mercure', 'Lune', 'Vénus', 'Bélier', 'Taureau', 'Gémeaux', 'Cancer', 'Balance', 'Vierge', 'Jupiter', 'Lion', 'Neptune · élément Eau',
    'Scorpion', 'Sagittaire', 'Capricorne', 'Mars', 'Verseau', 'Poissons', 'Soleil', 'Pluton · élément Feu', 'Saturne'];
  const DU_SIGNE = ['du Bélier', 'du Taureau', 'des Gémeaux', 'du Cancer', 'du Lion', 'de la Vierge', 'de la Balance', 'du Scorpion', 'du Sagittaire', 'du Capricorne', 'du Verseau', 'des Poissons'];
  const SIGNES_DE = [[0, 4, 8], [3, 7, 11], [6, 10, 2], [9, 1, 5]];      // par couleur : signe cardinal, fixe, mutable
  const FIGURES = {10: "le Valet découvre et apporte les nouvelles", 11: "le Cavalier met en mouvement", 12: "la Reine maîtrise de l'intérieur", 13: "le Roi dirige et décide"};
  const gardes = {tarot: null, yiking: null, runes: null}, questions = {tarot: '', yiking: '', runes: ''};
  let tirage = null, vus = [], fiche = null, jeu78 = memoire.lire('jeu', '78') === '78', famille = 'maj';
  const reduire22 = n => { while (n > 22) n = somme(chiffres(n)); return n === 22 ? 0 : n; };
  function hasard(texte) {                 // nombre stable tiré d'un texte (même carte toute la journée)
    let h = 2166136261;
    for (const c of texte) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
    return h >>> 0;
  }
  function lame(i) {                       // 0 à 21 : arcanes majeurs ; 22 à 77 : mineurs (couleur × rang)
    if (i < 22) { const a = ARCANES[i]; return {maj: true, num: a[0], nom: a[1], sym: a[2], bas: a[1], mots: a[3], texte: a[4], conseil: a[5], t: (i * 47 + 210) % 360, val: i, astro: ASTRO_MAJ[i]}; }
    const s = Math.floor((i - 22) / 14), r = (i - 22) % 14, c = COULEURS[s], m = MINEURS[s][r];
    let astro;
    if (r === 0) astro = "racine de l'élément " + c[2];
    else if (r < 10) { const sg = SIGNES_DE[s][Math.floor((r - 1) / 3)], k = (r - 1) % 3; astro = ['1ᵉʳ', '2ᵉ', '3ᵉ'][k] + ' décan ' + DU_SIGNE[sg] + ' · ' + nom(FACES[(sg * 3 + k) % 7]); }
    else astro = 'figure ' + (s === 0 || s === 3 ? 'de ' : "d'") + c[2] + ' : ' + FIGURES[r];
    return {maj: false, coul: s, num: r === 0 ? 'AS' : r < 10 ? String(r + 1) : RANGS[r].toUpperCase(), nom: RANGS[r] + ' ' + c[5] + c[0], sym: c[1], bas: c[0],
      mots: m[0], texte: m[1], conseil: m[2], t: c[3], val: r + 1, astro};
  }
  function lameDuDecan(l) {                // la carte (2 à 10) du décan où se trouve une longitude
    const d = Math.floor(n360(l) / 10), sg = Math.floor(d / 3);
    return 22 + [0, 3, 2, 1][sg % 4] * 14 + 1 + 3 * (sg % 3) + d % 3;
  }
  function carte(i, opt = {}) {
    const a = lame(i), tag = opt.bouton ? 'button' : opt.tag || 'div';
    return `<${tag} class="tcarte${a.maj ? '' : ' mineure'}${opt.dos ? ' dos' : ''}${opt.classe ? ' ' + opt.classe : ''}" style="--t:${a.t}${opt.w ? ';--w:' + opt.w + 'px' : ''}"` +
      `${opt.attr || ''} title="${opt.dos ? 'Clique pour retourner la carte' : esc(a.nom)}"><span class="tin"><span class="tface"><i class="tnum">${a.num}</i>` +
      `<span class="tsym">${a.sym + V}</span><b class="tnom">${esc(a.bas).toUpperCase()}</b></span><span class="tdos"></span></span></${tag}>`;
  }
  function nouveauTirage() {
    const jeu = Array.from({length: jeu78 ? 78 : 22}, (_, i) => i);
    for (let i = jeu.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [jeu[i], jeu[j]] = [jeu[j], jeu[i]]; }
    const t = jeu.slice(0, 4);
    t.push(reduire22(somme(t.map(c => lame(c).val))));          // la synthèse = somme des quatre cartes, ramenée à un arcane majeur
    tirage = t; vus = [false, false, false, false, false]; gardes.tarot = null;
  }
  const champQuestion = type => `<input class="question" data-q="${type}" maxlength="200" placeholder="Écris ta question ici (facultatif)" value="${esc(questions[type])}">`;
  const boutonGarder = type => gardes[type]
    ? '<span class="garde">✓ Gardé dans ton journal</span><button class="pilule" data-aller="journal">Ouvrir le journal ›</button>'
    : `<button class="pilule or" data-garder="${type}">＋ Garder dans mon journal</button>`;
  const cartesDuJour = iso => [hasard(iso + '|' + graine()) % 22, 22 + hasard(iso + '|mineur|' + graine()) % 56];
  function tarot() {
    const [, m, j] = D.naissance.split('-'), an = D.date.slice(0, 4);
    const [duJour, minJour] = cartesDuJour(D.date);
    const naissance = reduire22(somme(chiffres(D.naissance)));
    const annee = reduire22(somme(chiffres(j + m + an)));
    if (!tirage) nouveauTirage();
    if (fiche === null) { fiche = duJour; famille = 'maj'; }
    const a = lame(duJour), b = lame(minJour), f = lame(fiche);
    const fj = Math.min(1, Math.max(0, (T - D.t0) / (D.t1 - D.t0)));
    const ciel = [['Soleil', lon('Soleil', fj)], ['Lune', lon('Lune', fj)]];
    const natal = [['Soleil', D.theme.pos.Soleil], ['Lune', D.theme.pos.Lune], ...(heureConnue() ? [['Ascendant', D.theme.asc]] : [])];
    const petite = ([n, l]) => { const c = lameDuDecan(l), x = lame(c);
      return `<button class="decan" data-arcane="${c}" title="Lire cette carte">${carte(c, {w: 56, tag: 'span'})}<span><small>${n === 'Ascendant' ? n : nom(n)} à ${degre(l)} ${SIGNES[signeDe(l)][1]}</small><b>${esc(x.nom)}</b><i>${x.mots}</i></span></button>`; };
    const bloc = (titre, i, calc) => `<div class="carte"><h2>${titre}</h2><div class="duo">${carte(i, {w: 92})}
      <div><p class="gros">${esc(ARCANES[i][1])}</p><p class="sous">${ARCANES[i][3]}</p><p>${esc(ARCANES[i][4])}</p><p class="calc">${calc}</p></div></div></div>`;
    const tousVus = vus.every(Boolean);
    const ids = famille === 'maj' ? ARCANES.map((_, i) => i) : RANGS.map((_, r) => 22 + famille * 14 + r);
    zone().innerHTML = `<div class="pgrille deux">
      <div class="colonne">
        <div class="carte"><h2>TES DEUX CARTES ${estAujourdhui() ? 'DU JOUR' : 'DU ' + dateFr(D.date).toUpperCase()}</h2>
          <div class="duo">${carte(duJour, {w: 132})}
            <div><p class="etq">Le thème du jour · arcane majeur</p><p class="gros">${esc(a.nom)}</p><p class="sous">${a.mots}</p><p>${esc(a.texte)}</p>
            <div class="verdict fav" style="color:var(--gold)"><b>Le conseil</b><span>${esc(a.conseil)}</span></div></div></div>
          <div class="duo" style="margin-top:16px">${carte(minJour, {w: 132})}
            <div><p class="etq">Le concret · arcane mineur</p><p class="gros">${esc(b.nom)}</p><p class="sous">${b.mots}</p><p>${esc(b.texte)} <b>${esc(b.conseil)}</b></p>
            <p class="calc">${COULEURS[b.coul][0]} = ${COULEURS[b.coul][2]} : ${COULEURS[b.coul][4]}. Astrologie : ${b.astro}.</p></div></div>
          <p class="note">Elles sont tirées pour toi à partir de la date : elles restent les mêmes toute la journée et changent à minuit. Change de jour avec le bandeau du haut pour voir celles d'hier ou de demain.</p></div>
        <div class="carte"><h2>LES CARTES DU CIEL</h2>
          <p style="margin-top:0">Chaque signe du zodiaque est découpé en trois <b>décans</b> de 10°, et chaque décan a sa carte, du 2 au 10 de chaque couleur. Voici celles que les astres désignent.</p>
          <h3>Dans le ciel ${leJour()}</h3><div class="decans">${ciel.map(petite).join('')}</div>
          <h3>Dans ton thème de naissance</h3><div class="decans">${natal.map(petite).join('')}</div>
          <p class="note">Bâtons = Feu, Coupes = Eau, Épées = Air, Deniers = Terre. Correspondances de la tradition hermétique. Clique une carte pour la lire.</p></div>
        ${bloc('TON ARCANE DE NAISSANCE', naissance, `Calcul : ${chiffres(D.naissance).join(' + ')} = ${somme(chiffres(D.naissance))}${somme(chiffres(D.naissance)) > 22 ? ' → ' + naissance : ''}. C'est la carte qui t'accompagne toute ta vie.`)}
        ${bloc('TON ARCANE DE L\'ANNÉE ' + an, annee, `Calcul : jour et mois de naissance + ${an} → ${chiffres(j + m + an).join(' + ')} = ${somme(chiffres(j + m + an))}${somme(chiffres(j + m + an)) > 22 ? ' → ' + annee : ''}. C'est la couleur de ton année.`)}
      </div>
      <div class="colonne">
        <div class="carte"><h2>TIRAGE EN CROIX</h2>
          <div class="bascule"><button data-jeu="78" class="${jeu78 ? 'actif' : ''}">Jeu complet · 78 cartes</button><button data-jeu="22" class="${jeu78 ? '' : 'actif'}">22 arcanes majeurs</button></div>
          <p>Pense à une question, puis retourne les cartes une à une.</p>
          ${champQuestion('tarot')}
          <div class="croix">${tirage.map((c, k) => `<div class="pose ${POSES[k][1]}"><small>${k + 1}. ${POSES[k][0]}</small>${carte(c, {bouton: true, dos: !vus[k], attr: ` data-pose="${k}"`})}</div>`).join('')}</div>
          <div class="lecture">${tirage.map((c, k) => vus[k] ? `<div><b>${k + 1}. ${POSES[k][0].toUpperCase()} — ${esc(lame(c).nom)}</b>${esc(lame(c).texte)} <i>${esc(lame(c).conseil)}</i></div>` : '').join('')}</div>
          <div class="ligne"><button class="pilule" id="tNouveau">↻ Nouveau tirage</button>${tousVus ? boutonGarder('tarot') : '<button class="pilule" id="tTout">Tout retourner</button>'}</div>
          <p class="note">Les quatre premières cartes sont tirées au hasard. La cinquième, la synthèse, est la somme des quatre autres ramenée à un arcane majeur (un arcane mineur compte pour son rang : As = 1, Valet = 11, Cavalier = 12, Reine = 13, Roi = 14).</p>
        </div>
      </div>
      <div class="carte large"><h2>LES 78 CARTES · clique une carte pour la lire</h2>
        <div class="bascule"><button data-famille="maj" class="${famille === 'maj' ? 'actif' : ''}">✦ 22 arcanes majeurs</button>${COULEURS.map((c, s) => `<button data-famille="${s}" class="${famille === s ? 'actif' : ''}">${c[1] + V} ${c[0]} · ${c[2]}</button>`).join('')}</div>
        <p class="sous" style="margin:10px 0">${famille === 'maj' ? "Les grandes étapes de la vie, du Mat au Monde." : COULEURS[famille][0] + ', élément ' + COULEURS[famille][2] + ' : ' + COULEURS[famille][4] + '.'}</p>
        <div class="galerie" style="grid-template-columns:repeat(${famille === 'maj' ? 11 : 14},1fr)">${ids.map(i => carte(i, {bouton: true, classe: i === fiche ? 'choix' : '', attr: ` data-arcane="${i}"`})).join('')}</div>
        <div class="duo" id="tFiche" style="margin-top:14px">${carte(fiche, {w: 104})}<div><p class="gros">${f.maj ? f.num + ' · ' : ''}${esc(f.nom)}</p><p class="sous">${f.mots}</p><p>${esc(f.texte)} <b>${esc(f.conseil)}</b></p>
          <p class="calc">Correspondance astrologique : ${f.astro}.</p></div></div>
      </div></div>`;
    zone().querySelectorAll('[data-pose]').forEach(b => b.onclick = () => {
      const k = +b.dataset.pose; if (vus[k]) return;
      vus[k] = true; b.classList.remove('dos'); setTimeout(() => garder(dessiner), 720);
    });
    zone().querySelectorAll('[data-arcane]').forEach(b => b.onclick = () => {
      fiche = +b.dataset.arcane; famille = fiche < 22 ? 'maj' : Math.floor((fiche - 22) / 14);
      garder(dessiner);
      if (b.classList.contains('decan')) $('#tFiche').scrollIntoView({behavior: 'smooth', block: 'center'});
    });
    zone().querySelectorAll('[data-famille]').forEach(b => b.onclick = () => { famille = b.dataset.famille === 'maj' ? 'maj' : +b.dataset.famille; fiche = famille === 'maj' ? duJour : 22 + famille * 14; garder(dessiner); });
    zone().querySelectorAll('[data-jeu]').forEach(b => b.onclick = () => { const v = b.dataset.jeu === '78'; if (v === jeu78) return; jeu78 = v; memoire.ecrire('jeu', v ? '78' : '22'); nouveauTirage(); garder(dessiner); });
    $('#tNouveau').onclick = () => { nouveauTirage(); garder(dessiner); };
    if ($('#tTout')) $('#tTout').onclick = () => { vus = vus.map(() => true); garder(dessiner); };
  }
  function garder(f) { const z = zone(), y = z.scrollTop; z.classList.add('calme'); f(); z.scrollTop = y; }   // redessine sans perdre la position de lecture

  /* =====================================================================
     QABALE — l'Arbre de Vie : 10 sephiroth, 22 sentiers
     ===================================================================== */
  const SEPH = [
    ['Kether', 'la Couronne', 'la Source', '#f6f3ea', 210, 50, null, "La source, l'étincelle d'où tout descend. Ici il n'y a encore ni forme ni mot : seulement l'unité."],
    ['Chokmah', 'la Sagesse', 'le Zodiaque', '#a9adbb', 340, 125, null, "Le premier élan, l'idée brute qui jaillit. C'est la force qui pousse, avant toute limite."],
    ['Binah', "l'Intelligence", 'Saturne', '#3d3a4f', 80, 125, 'Saturne', "La grande Mère, qui donne une forme à l'élan. Comprendre, structurer, accepter le temps et les limites."],
    ['Chesed', 'la Miséricorde', 'Jupiter', '#4f7fe8', 340, 255, 'Jupiter', "La générosité, l'abondance, le roi bienveillant. Tout ce qui s'élargit et protège."],
    ['Geburah', 'la Rigueur', 'Mars', '#e2453c', 80, 255, 'Mars', "La force qui tranche et qui corrige. Courage, discipline, justice ferme : enlever ce qui est en trop."],
    ['Tiphareth', 'la Beauté', 'le Soleil', '#f3c84a', 210, 320, 'Soleil', "Le cœur de l'Arbre. Tout s'y équilibre : c'est le centre de toi-même, l'harmonie et la clarté."],
    ['Netzach', 'la Victoire', 'Vénus', '#49b86c', 340, 420, 'Venus', "Les sentiments, le désir, l'art, la nature. Ce qui t'attire et te fait vibrer."],
    ['Hod', 'la Gloire', 'Mercure', '#ef8b3a', 80, 420, 'Mercure', "L'esprit, la parole, les idées claires, les signes et les écrits. Ce qui explique et met en mots."],
    ['Yesod', 'le Fondement', 'la Lune', '#9b6fd6', 210, 490, 'Lune', "Les rêves, l'inconscient, les habitudes. Le réservoir d'images qui précède tout ce qui se réalise."],
    ['Malkuth', 'le Royaume', 'la Terre', '#8a6a3c', 210, 590, null, "Le monde concret : ton corps, ta maison, ta journée. C'est ici que tout ce qui vient d'en haut prend réalité."],
  ];
  /* sentiers : lettre, nom de la lettre, de, vers, arcane (index ARCANES), attribution */
  const SENTIERS = [
    ['א', 'Aleph', 0, 1, 0, "l'Air"], ['ב', 'Beth', 0, 2, 1, 'Mercure'], ['ג', 'Guimel', 0, 5, 2, 'la Lune'], ['ד', 'Daleth', 1, 2, 3, 'Vénus'],
    ['ה', 'Hé', 1, 5, 4, 'le Bélier'], ['ו', 'Vav', 1, 3, 5, 'le Taureau'], ['ז', 'Zaïn', 2, 5, 6, 'les Gémeaux'], ['ח', 'Heth', 2, 4, 7, 'le Cancer'],
    ['ט', 'Teth', 3, 4, 11, 'le Lion'], ['י', 'Yod', 3, 5, 9, 'la Vierge'], ['כ', 'Kaph', 3, 6, 10, 'Jupiter'], ['ל', 'Lamed', 4, 5, 8, 'la Balance'],
    ['מ', 'Mem', 4, 7, 12, "l'Eau"], ['נ', 'Noun', 5, 6, 13, 'le Scorpion'], ['ס', 'Samekh', 5, 8, 14, 'le Sagittaire'], ['ע', 'Ayin', 5, 7, 15, 'le Capricorne'],
    ['פ', 'Pé', 6, 7, 16, 'Mars'], ['צ', 'Tsadé', 6, 8, 17, 'le Verseau'], ['ק', 'Qoph', 6, 9, 18, 'les Poissons'], ['ר', 'Resh', 7, 8, 19, 'le Soleil'],
    ['ש', 'Shin', 7, 9, 20, 'le Feu'], ['ת', 'Tav', 8, 9, 21, 'Saturne'],
  ];
  const SENTIER_SIGNE = [4, 5, 6, 7, 8, 9, 11, 13, 14, 15, 17, 18];      // signe (0 = Bélier) -> index du sentier
  let selQ = null, selQauto = true;
  const heureIci = () => D.heures.find(x => x.d <= T && T < x.f);
  function qabale() {
    const h = heureIci(), sHeure = h ? SEPH.findIndex(s => s[6] === h.pl) : -1, sJour = SEPH.findIndex(s => s[6] === D.maitre);
    const natal = D.natal.Soleil !== undefined ? SENTIER_SIGNE[Math.floor(n360(D.natal.Soleil) / 30)] : -1;
    if (selQauto || !selQ) selQ = sHeure >= 0 ? ['s', sHeure] : ['s', 5];
    let svg = `<svg id="arbre" viewBox="0 0 420 640" role="img" aria-label="Arbre de Vie">
      <text class="pilier" x="80" y="20">RIGUEUR</text><text class="pilier" x="210" y="20">ÉQUILIBRE</text><text class="pilier" x="340" y="20">MISÉRICORDE</text>`;
    SENTIERS.forEach((p, i) => {
      const a = SEPH[p[2]], b = SEPH[p[3]];
      svg += `<line class="sentier${i === natal ? ' natal' : ''}${selQ[0] === 'p' && selQ[1] === i ? ' choix' : ''}" data-p="${i}" x1="${a[4]}" y1="${a[5]}" x2="${b[4]}" y2="${b[5]}"><title>Sentier ${p[1]} · ${ARCANES[p[4]][1]}</title></line>`;
    });
    SENTIERS.forEach(p => {
      const a = SEPH[p[2]], b = SEPH[p[3]], k = (p[2] === 5 && p[3] === 8) ? .36 : .5;
      const x = a[4] + (b[4] - a[4]) * k, y = a[5] + (b[5] - a[5]) * k;
      svg += `<circle class="pastille" cx="${x}" cy="${y}" r="11"/><text class="lettre" x="${x}" y="${y}">${p[0]}</text>`;
    });
    SEPH.forEach((s, i) => {
      const clair = [0, 1, 5, 7].includes(i);
      svg += `<g class="seph${i === sHeure ? ' heure' : ''}${selQ[0] === 's' && selQ[1] === i ? ' choix' : ''}" data-s="${i}" tabindex="0" role="button" aria-label="${s[0]}">
        <circle cx="${s[4]}" cy="${s[5]}" r="44" fill="${s[3]}"/>
        <text class="sn" x="${s[4]}" y="${s[5] - 2}" fill="${clair ? '#15120a' : '#fff'}">${s[0]}</text>
        <text class="st" x="${s[4]}" y="${s[5] + 14}" fill="${clair ? '#3a3320' : '#e8e2d0'}">${i + 1} · ${s[2]}</text></g>`;
    });
    svg += '</svg>';
    let det;
    if (selQ[0] === 's') {
      const s = SEPH[selQ[1]], i = selQ[1];
      const liens = SENTIERS.filter(p => p[2] === i || p[3] === i);
      det = `<h2>SEPHIRA ${i + 1} SUR 10</h2>
        <div class="tete"><div class="orbe" style="background:radial-gradient(circle at 35% 30%,#fff,${s[3]} 60%);box-shadow:0 0 28px ${s[3]}">${i + 1}</div>
          <div><h1>${s[0]}</h1><p>${s[1]} · sphère : ${s[2]}</p></div></div>
        <p>${esc(s[7])}</p>
        ${i === sHeure ? `<p class="alerte" style="background:rgba(232,199,124,.12);border-color:var(--line)">✨ <b>Elle est allumée en ce moment</b> : nous sommes dans l'heure ${dePlanete(h.pl)} (${hm(h.d)} – ${hm(h.f)}).</p>` : ''}
        ${i === sJour ? `<p>☀ C'est aussi la sephira du jour : ${D.jour_nom.toLowerCase()} est gouverné par ${nom(D.maitre)}.</p>` : ''}
        <h3>Ses sentiers</h3>
        <div class="liste" style="margin-top:8px">${liens.map(p => `<button class="neu" data-p="${SENTIERS.indexOf(p)}"><span class="t">${p[0]} ${p[1]}</span><span class="n">vers ${SEPH[p[2] === i ? p[3] : p[2]][0]} · ${ARCANES[p[4]][1]}</span><span class="s">›</span></button>`).join('')}</div>`;
    } else {
      const p = SENTIERS[selQ[1]], a = ARCANES[p[4]];
      det = `<h2>SENTIER ${selQ[1] + 11} · DE ${SEPH[p[2]][0].toUpperCase()} À ${SEPH[p[3]][0].toUpperCase()}</h2>
        <div class="duo">${carte(p[4], {w: 110})}
          <div><p class="gros">${p[0]} · ${p[1]}</p><p class="sous">${esc(a[1])} · ${p[5]}</p>
          <p>Ce sentier relie <b>${SEPH[p[2]][0]}</b> (${SEPH[p[2]][1]}) à <b>${SEPH[p[3]][0]}</b> (${SEPH[p[3]][1]}). Il porte la lettre hébraïque ${p[1]}, associée à ${p[5]} et à l'arcane « ${esc(a[1])} ».</p></div></div>
        <p>${esc(a[4])}</p><p><b>${esc(a[5])}</b></p>
        ${selQ[1] === natal ? '<p class="alerte" style="background:rgba(63,220,159,.1);border-color:rgba(63,220,159,.4)">🌱 <b>C\'est ton sentier de naissance</b> : il correspond au signe où se trouvait le Soleil à ta naissance.</p>' : ''}
        <div class="ligne"><button class="pilule" data-s="${p[2]}">↑ ${SEPH[p[2]][0]}</button><button class="pilule" data-s="${p[3]}">↓ ${SEPH[p[3]][0]}</button></div>`;
    }
    zone().innerHTML = `<div class="pgrille deux">
      <div class="carte">${svg}</div>
      <div class="colonne">
        <div class="carte">${det}</div>
        ${prenomSurArbre()}
        <div class="carte"><h2>COMMENT LIRE L'ARBRE</h2>
          <p style="margin-top:0">L'Arbre de Vie est la carte de la Qabale : <b>10 sphères</b> (les sephiroth) reliées par <b>22 sentiers</b>, un par lettre hébraïque et par arcane du tarot. On le lit de haut en bas : de l'idée pure (Kether) au monde concret (Malkuth).</p>
          <p>La sphère qui <b>brille</b> est celle de la planète qui gouverne l'heure en cours. Le sentier <b style="color:var(--fav)">vert</b> est ton sentier de naissance. Clique une sphère ou un sentier pour le lire.</p>
          <p class="note">Correspondances de la tradition hermétique (Golden Dawn), avec les numéros du Tarot de Marseille.</p></div>
      </div></div>`;
    zone().querySelectorAll('[data-s]').forEach(e => { const f = () => { selQ = ['s', +e.dataset.s]; selQauto = false; garder(dessiner); }; e.onclick = f; e.onkeydown = ev => { if (ev.key === 'Enter') f(); }; });
    zone().querySelectorAll('[data-p]').forEach(e => e.onclick = () => { selQ = ['p', +e.dataset.p]; selQauto = false; garder(dessiner); });
  }

  /* =====================================================================
     MAYA — Tzolkin, Haab et Compte long (corrélation GMT 584283)
     ===================================================================== */
  const NAHUAL = [
    ['Imix', 'le Crocodile', '🐊', "la source, la mère nourricière", "instinct, protection, commencements"],
    ["Ik'", 'le Vent', '🌬️', "le souffle et la parole", "idées, communication, inspiration"],
    ["Ak'bal", 'la Nuit', '🌑', "la maison et le rêve", "intériorité, mystère, repos"],
    ["K'an", 'la Graine', '🌽', "ce qui germe et mûrit", "abondance, patience, potentiel"],
    ['Chikchan', 'le Serpent', '🐍', "la force vitale", "énergie, instinct, passion"],
    ['Kimi', 'le Passeur', '💀', "la transformation", "lâcher-prise, ancêtres, renouveau"],
    ["Manik'", 'le Cerf', '🦌', "la main qui accomplit", "habileté, guérison, service"],
    ['Lamat', "l'Étoile", '🌟', "l'harmonie et la chance", "beauté, fertilité, bonne fortune"],
    ['Muluk', "l'Eau", '💧', "l'émotion et l'offrande", "sensibilité, purification, gratitude"],
    ['Ok', 'le Chien', '🐕', "le compagnon fidèle", "loyauté, amitié, cœur"],
    ['Chuwen', 'le Singe', '🐒', "l'artiste joueur", "créativité, humour, habileté"],
    ['Eb', 'le Chemin', '🌿', "la route de la vie", "voyage, service, humanité"],
    ['Ben', 'le Roseau', '🎋', "le pilier qui relie ciel et terre", "autorité, droiture, foyer"],
    ['Ix', 'le Jaguar', '🐆', "le gardien de la terre", "magie, intuition, force tranquille"],
    ['Men', "l'Aigle", '🦅', "celui qui voit loin", "vision, ambition, liberté"],
    ['Kib', 'le Hibou', '🦉', "la sagesse des anciens", "pardon, expérience, conscience"],
    ['Kaban', 'la Terre', '🌎', "le mouvement et la pensée", "intelligence, évolution, ancrage"],
    ["Etz'nab", 'le Silex', '🗡️', "le miroir qui tranche", "vérité, clarté, décision"],
    ['Kawak', "l'Orage", '⛈️', "la pluie qui nettoie", "purification, renouveau, communauté"],
    ['Ajaw', 'le Soleil', '☀️', "le seigneur lumineux", "accomplissement, rayonnement, sagesse"],
  ];
  const TONS = [null, ['Unité', 'on commence, on pose une intention'], ['Dualité', 'un choix, deux forces à accorder'], ['Action', 'on met en mouvement'],
    ['Stabilité', 'on donne une forme solide'], ['Pouvoir', 'on prend sa place au centre'], ['Équilibre', 'les choses coulent toutes seules'],
    ['Reflet', 'on fait le point, à mi-chemin'], ['Harmonie', 'on remet de la justice et de l\'ordre'], ['Patience', 'on termine ce qui est commencé'],
    ['Réalisation', 'ce qu\'on voulait devient réel'], ['Changement', 'on défait pour simplifier'], ['Compréhension', 'on rassemble ce qu\'on a appris'],
    ['Achèvement', 'un cycle se termine, on s\'élève']];
  const DIRS = [['Est', '#e2574c', 'rouge'], ['Nord', '#f1ede0', 'blanc'], ['Ouest', '#6f8ff0', 'bleu-noir'], ['Sud', '#f3c84a', 'jaune']];
  const HAAB = ['Pop', "Wo'", 'Sip', "Sotz'", 'Sek', 'Xul', "Yaxk'in", 'Mol', "Ch'en", 'Yax', "Sak'", 'Keh', 'Mak', "K'ank'in", 'Muwan', 'Pax', "K'ayab", "Kumk'u", "Wayeb'"];
  function jourJulien(iso) {
    const [Y, M, J] = iso.split('-').map(Number), a = Math.floor((14 - M) / 12), y = Y + 4800 - a, m = M + 12 * a - 3;
    return J + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  }
  function mayaDe(iso) {
    const n = jourJulien(iso) - 584283, ton = (n + 3) % 13 + 1, s = (n + 19) % 20, hb = (n + 348) % 365;
    return {n, ton, s, kin: (40 * (ton - 1) + 221 * s) % 260 + 1, haabJ: hb % 20, haabM: Math.floor(hb / 20), nuit: n % 9 || 9,
      long: [Math.floor(n / 144000), Math.floor(n % 144000 / 7200), Math.floor(n % 7200 / 360), Math.floor(n % 360 / 20), n % 20]};
  }
  function nombreMaya(n, coul) {           // points (1) et barres (5), comme sur les stèles
    const barres = Math.floor(n / 5), pts = n % 5, hb = 9, w = 78;
    let y = 0, s = '';
    if (pts) { for (let i = 0; i < pts; i++) s += `<circle cx="${w / 2 + (i - (pts - 1) / 2) * 16}" cy="6" r="5.5"/>`; y = 15; }
    for (let b = 0; b < barres; b++) { s += `<rect x="4" y="${y}" width="${w - 8}" height="${hb - 2}" rx="3.5"/>`; y += hb + 1; }
    return `<svg width="${w}" height="${Math.max(y, 12)}" viewBox="0 0 ${w} ${Math.max(y, 12)}" fill="${coul}" aria-label="${n}">${s}</svg>`;
  }
  function glypheMaya(m) {
    const c = DIRS[m.s % 4][1];
    return `<div class="glyphemaya" style="--c:${c}">${nombreMaya(m.ton, c)}<span class="em">${NAHUAL[m.s][2]}</span></div>`;
  }
  function maya() {
    const j = mayaDe(D.date), toi = mayaDe(D.naissance);
    const bloc = (titre, m, intro) => {
      const g = NAHUAL[m.s], t = TONS[m.ton], d = DIRS[m.s % 4];
      return `<div class="carte"><h2>${titre}</h2><div class="duo">${glypheMaya(m)}
        <div><p class="gros">${m.ton} ${g[0]}</p><p class="sous">${g[1]} · ton ${m.ton} : ${t[0]} · kin ${m.kin} sur 260</p>
        <p>${intro} <b>${g[0]}</b>, ${g[1]} : ${g[3]}. Ses qualités : ${g[4]}.</p>
        <p>Le chiffre <b>${m.ton}</b> donne le ton : <b>${t[0].toLowerCase()}</b>, ${t[1]}.</p>
        <p class="calc">Direction ${d[0]} (couleur ${d[2]}) · calendrier solaire : ${m.haabJ} ${HAAB[m.haabM]} · Seigneur de la nuit G${m.nuit}</p></div></div></div>`;
    };
    const ecart = ((j.kin - toi.kin) % 260 + 260) % 260, reste = (260 - ecart) % 260;
    zone().innerHTML = `<div class="pgrille deux">
      ${bloc(estAujourdhui() ? "L'ÉNERGIE DU JOUR" : "L'ÉNERGIE DU " + dateFr(D.date).toUpperCase(), j, estAujourdhui() ? "Aujourd'hui est un jour" : 'Ce jour-là est un jour')}
      ${bloc('TON SIGNE MAYA DE NAISSANCE', toi, G('Tu es né un jour', 'Tu es née un jour'))}
      <div class="carte large"><h2>LES 20 SIGNES DU TZOLK'IN</h2>
        <div class="roue20">${NAHUAL.map((g, i) => `<div class="${i === j.s ? 'jour' : ''}${i === toi.s ? ' toi' : ''}" style="--c:${DIRS[i % 4][1]}" title="${esc(g[1] + ' : ' + g[3] + ' — ' + g[4])}"><i>${g[2]}</i><b>${g[0]}</b><br>${g[1]}</div>`).join('')}</div>
        <p class="note">Case dorée : le signe ${estAujourdhui() ? 'du jour' : 'de ce jour'}. Pointillés verts : ton signe de naissance. La couleur du haut indique la direction (rouge Est, blanc Nord, bleu Ouest, jaune Sud).</p></div>
      <div class="carte"><h2>LE COMPTE LONG</h2>
        <p style="margin-top:0">Les Mayas comptaient les jours depuis une date d'origine (le 11 août 3114 avant notre ère). ${estAujourdhui() ? "Aujourd'hui" : 'Ce jour-là'}, cela fait <b>${j.n.toLocaleString('fr-FR')} jours</b>.</p>
        <div class="compte">${['bak\'tun', 'k\'atun', 'tun', 'winal', 'k\'in'].map((u, i) => `<div><b>${j.long[i]}</b><small>${u}</small></div>`).join('')}</div>
        <p class="note">1 k'in = 1 jour · 1 winal = 20 jours · 1 tun = 360 jours · 1 k'atun = 7 200 jours · 1 bak'tun = 144 000 jours.</p></div>
      <div class="carte"><h2>TON ANNIVERSAIRE MAYA</h2>
        <p style="margin-top:0">Le calendrier sacré, le Tzolk'in, dure <b>260 jours</b> : 13 chiffres qui tournent avec 20 signes. Ton jour, <b>${toi.ton} ${NAHUAL[toi.s][0]}</b>, revient donc tous les 260 jours.</p>
        <p>${reste === 0 ? `🎉 <b>C'est ${leJour()} !</b> Ton jour maya revient : bon moment pour faire le point et poser une intention.` : `Prochain retour dans <b>${reste} jour${reste > 1 ? 's' : ''}</b> (à partir ${estAujourdhui() ? "d'aujourd'hui" : 'de ce jour'}).`}</p>
        <p class="note">Calcul avec la corrélation GMT (584283), celle des archéologues et des gardiens du temps mayas d'aujourd'hui.</p></div>
    </div>`;
  }

  /* =====================================================================
     ÉGYPTE — signe égyptien, course du Soleil, décans
     ===================================================================== */
  const DIEUX_EG = [
    ['Le Nil', '🌊', 'Hâpy, la crue qui nourrit', "paisible, {généreux|généreuse}, {observateur|observatrice}", "Tu sens les choses avant les autres et tu détestes les conflits. Comme le fleuve, tu donnes beaucoup, mais gare à tes crues quand on te pousse à bout.", '1–7 janv. · 19–28 juin · 1–7 sept. · 18–26 nov.'],
    ['Amon-Rê', '👑', 'le roi des dieux', "{meneur|meneuse}, optimiste, {généreux|généreuse}", "Tu inspires confiance et tu sais décider. On te suit volontiers ; ta réussite passe par le fait d'entraîner les autres avec toi.", '8–21 janv. · 1–11 févr.'],
    ['Mout', '🪶', 'la Mère divine', "{protecteur|protectrice}, {patient|patiente}, {loyal|loyale}", "Tu veilles sur ceux que tu aimes. {Réservé|Réservée} au premier abord, tu vises loin et tu avances avec constance.", '22–31 janv. · 8–22 sept.'],
    ['Geb', '🌍', 'le dieu de la Terre', "sensible, fiable, {attentif|attentive}", "Tu as les pieds sur terre et le cœur grand ouvert. On vient te voir pour un conseil ; préserve-toi des émotions des autres.", '12–29 févr. · 20–31 août'],
    ['Osiris', '🌾', 'le seigneur du renouveau', "{fort|forte}, {indépendant|indépendante}, {déterminé|déterminée}", "Tu sais renaître après chaque épreuve. {Entreprenant et plein|Entreprenante et pleine} d'idées, tu as besoin de liberté pour donner ta mesure.", '1–10 mars · 27 nov.–18 déc.'],
    ['Isis', '✨', 'la grande magicienne', "{direct|directe}, {chaleureux|chaleureuse}, {entreprenant|entreprenante}", "Tu vas droit au but, avec humour et énergie. Tu aimes le travail d'équipe et tu sais réparer ce qui est brisé.", '11–31 mars · 18–29 oct. · 19–31 déc.'],
    ['Thot', '📜', 'le scribe des dieux, maître du savoir', "{curieux|curieuse}, {inventif|inventive}, sage", "Tu aimes apprendre, comprendre et transmettre. Tu trouves des solutions originales et tu tiens parole.", '1–19 avr. · 8–17 nov.'],
    ['Horus', '🦅', 'le faucon, dieu du ciel', "{courageux|courageuse}, {ambitieux|ambitieuse}, {protecteur|protectrice}", "Tu vois loin et tu vises haut. Volontaire et {travailleur|travailleuse}, tu prends naturellement la tête et tu protèges les tiens.", '20 avr.–7 mai · 12–19 août'],
    ['Anubis', '🐺', 'le gardien des passages', "{intuitif|intuitive}, calme, perspicace", "Tu perçois ce qui est caché et tu travailles mieux {seul|seule}, au calme. Fidèle et {profond|profonde}, tu guides les autres dans les moments difficiles.", '8–27 mai · 29 juin–13 juil.'],
    ['Seth', '⚡', "le dieu de l'orage et du désert", "{combatif|combative}, libre, {audacieux|audacieuse}", "Tu aimes les défis et tu ne supportes pas les entraves. Ton énergie bouscule, puis fait avancer tout le monde.", '28 mai–18 juin · 28 sept.–2 oct.'],
    ['Bastet', '🐈', 'la déesse chatte', "{charmant|charmante}, sensible, diplomate", "Tu cherches l'harmonie et tu évites les heurts. {Affectueux et intuitif|Affectueuse et intuitive}, tu protèges ton foyer avec douceur… et quelques griffes.", '14–28 juil. · 23–27 sept. · 3–17 oct.'],
    ['Sekhmet', '🦁', 'la lionne puissante', "{exigeant|exigeante}, juste, énergique", "Tu as le sens de la justice et de l'effort. Deux visages : {rigoureux|rigoureuse} au travail, libre et {spontané|spontanée} en privé.", '29 juil.–11 août · 30 oct.–7 nov.'],
  ];
  /* [mois, jour de début, signe] : chaque période court jusqu'à la suivante */
  const PERIODES = [[1, 1, 0], [1, 8, 1], [1, 22, 2], [2, 1, 1], [2, 12, 3], [3, 1, 4], [3, 11, 5], [4, 1, 6], [4, 20, 7], [5, 8, 8], [5, 28, 9], [6, 19, 0],
    [6, 29, 8], [7, 14, 10], [7, 29, 11], [8, 12, 7], [8, 20, 3], [9, 1, 0], [9, 8, 2], [9, 23, 10], [9, 28, 9], [10, 3, 10], [10, 18, 5], [10, 30, 11],
    [11, 8, 6], [11, 18, 0], [11, 27, 4], [12, 19, 5]];
  function signeEgyptien(iso) {
    const [, m, j] = iso.split('-').map(Number);
    let s = 0;
    for (const [pm, pj, ps] of PERIODES) if (m > pm || (m === pm && j >= pj)) s = ps;
    return s;
  }
  const DECANS = ['Khont-har', 'Khont-khré', 'Si-ket', 'Khaou', 'Arat', 'Remen-haré', 'Thosalk', 'Ouaret', 'Phou-hor', 'Sopdet (Sothis)', 'Seta', 'Knoum',
    'Khar-Knoum', 'Ha-tet', 'Phou-tet', 'Tom', 'Ousté-bikot', 'Aposot', 'Sobkhos', 'Tpa-khont', 'Khont-har', 'Spt-khné', 'Sesmé', 'Si-sesmé',
    'Hré-oua', 'Sesmé', 'Konimé', 'Smat', 'Srat', 'Si-srat', 'Tpa-khou', 'Khou', 'Tpa-biou', 'Biou', 'Khont-har', 'Tpi-biou'];
  const FACES = ['Mars', 'Soleil', 'Venus', 'Mercure', 'Lune', 'Saturne', 'Jupiter'];
  const AMDOUAT = [null,
    "La barque de Rê franchit l'horizon de l'ouest et entre dans la Douat, le monde souterrain.",
    "Rê traverse les champs fertiles de Ouernès et distribue des terres aux bienheureux.",
    "La barque vogue sur les eaux d'Osiris. Rê redonne souffle à ceux qui dorment.",
    "Le désert de Ro-Sétaou : plus d'eau, la barque devient serpent et il faut la haler sur le sable.",
    "La caverne de Sokar, le lieu le plus secret. Sous la butte, la vie se prépare dans le noir.",
    "Le cœur de la nuit : Rê rejoint le corps d'Osiris. La lumière se rallume au plus profond.",
    "Le combat contre Apophis, le serpent du chaos, qui veut avaler le fleuve. Isis et Seth le repoussent.",
    "Les portes des cavernes s'ouvrent : les dieux reçoivent des vêtements neufs et acclament Rê.",
    "Les rameurs font avancer la barque d'un seul élan. Le voyage reprend de la vitesse.",
    "Les eaux qui guérissent : les noyés sont sauvés et l'œil du Soleil est soigné.",
    "On prépare la naissance. Le temps lui-même est remis en ordre, les ennemis sont écartés.",
    "Rê traverse le grand serpent de la queue à la tête et renaît en Khépri, le scarabée du matin.",
  ];
  function soleilEgyptien() {
    const jour = 864e5, l = D.lever, c = D.coucher;
    if (T >= l && T < c) {
      const f = (T - l) / (c - l), h = Math.min(12, Math.floor(f * 12) + 1);
      const forme = f < 1 / 3 ? ['Khépri', '🪲', 'le scarabée du matin', "Le Soleil qui vient de naître. C'est l'énergie des débuts : ce qui se lève, ce qui devient."]
        : f < 2 / 3 ? ['Rê', '☀️', 'le Soleil dans toute sa force', "Le Soleil au sommet du ciel, à bord de sa barque du jour. C'est l'énergie de l'action et de la pleine lumière."]
        : ['Atoum', '🌅', 'le Soleil du soir', "Le Soleil âgé, qui a tout accompli. C'est l'énergie des bilans : on termine, on rassemble, on remercie."];
      return {nuit: false, f, h, forme, texte: `${h === 1 ? '1ʳᵉ' : h + 'ᵉ'} heure du jour sur 12`};
    }
    const debut = T >= c ? c : c - jour, fin = T >= c ? l + jour : l;
    const f = Math.min(.9999, Math.max(0, (T - debut) / (fin - debut))), h = Math.floor(f * 12) + 1;
    return {nuit: true, f, h, forme: ['Afou-Rê', '🌙', 'le Soleil de nuit, à tête de bélier', AMDOUAT[h]], texte: `${h === 1 ? '1ʳᵉ' : h + 'ᵉ'} heure de la nuit sur 12`};
  }
  function egypte() {
    const toi = signeEgyptien(D.naissance), jour = signeEgyptien(D.date), s = soleilEgyptien();
    const frac = Math.min(1, Math.max(0, (T - D.t0) / (D.t1 - D.t0))), lS = lon('Soleil', frac);
    const dec = Math.floor(n360(lS) / 10), g = DIEUX_EG[toi], gj = DIEUX_EG[jour];
    zone().innerHTML = `<div class="pgrille deux">
      <div class="colonne">
        <div class="carte"><h2>TON SIGNE ÉGYPTIEN</h2>
          <div class="duo"><div class="dieu">${g[1]}</div><div><p class="gros">${g[0]}</p><p class="sous">${g[2]} · ${accord(g[3])}</p></div></div>
          <p>${esc(accord(g[4]))}</p><p class="calc">${G('Né', 'Née')} le ${dateFr(D.naissance)} · périodes du signe : ${g[5]}</p></div>
        <div class="carte"><h2>${estAujourdhui() ? "LA DIVINITÉ DU JOUR" : 'LA DIVINITÉ DU ' + dateFr(D.date).toUpperCase()}</h2>
          <div class="duo"><div class="dieu" style="width:64px;height:64px;font-size:30px">${gj[1]}</div><div><p class="gros">${gj[0]}</p><p class="sous">${gj[2]}</p></div></div>
          <p>${jour === toi ? '🌱 <b>C\'est ta propre divinité</b> qui veille sur cette période : tu es dans ton élément.' : `Cette période est placée sous la garde ${deNom(gj[0], true)}. Qualités à cultiver : ${accord(gj[3])}.`}</p></div>
      </div>
      <div class="colonne">
        <div class="carte"><h2>LA COURSE DU SOLEIL · ${hm(T)}</h2>
          <div class="duo"><div class="dieu">${s.forme[1]}</div><div><p class="gros">${s.forme[0]}</p><p class="sous">${s.forme[2]} · ${s.texte}</p></div></div>
          <p>${esc(s.forme[3])}</p>
          <div class="barque${s.nuit ? ' nuit' : ''}"><b style="left:${(4 + s.f * 92).toFixed(1)}%">${s.nuit ? '⛵' : '☀️'}</b>
            <span style="left:9%">${s.nuit ? 'coucher' : 'Khépri'}</span><span style="left:50%">${s.nuit ? 'Osiris · minuit' : 'Rê'}</span><span style="left:91%">${s.nuit ? 'lever' : 'Atoum'}</span></div>
          <p class="note">${s.nuit ? "La nuit, les Égyptiens voyaient le Soleil traverser les 12 heures du monde souterrain (Livre de l'Amdouat) avant de renaître." : "Le jour, le Soleil change de visage : Khépri le matin, Rê à midi, Atoum le soir."} Lever ${hm(D.lever)}, coucher ${hm(D.coucher)}.</p></div>
        <div class="carte"><h2>LE DÉCAN DU MOMENT · ${dec + 1} SUR 36</h2>
          <p class="gros">${DECANS[dec]}</p><p class="sous">${dec % 3 ? dec % 3 + 1 + 'ᵉ' : '1ᵉʳ'} décan ${SIGNES[Math.floor(dec / 3)][0] + V} ${SIGNES[Math.floor(dec / 3)][1]} · planète gardienne : ${nom(FACES[dec % 7])}</p>
          <div class="decans">${DECANS.map((_, i) => `<i class="${i === dec ? 'ici' : Math.floor(i / 3) % 2 ? 's' : ''}" title="${i + 1}. ${esc(DECANS[i])}"></i>`).join('')}</div>
          <p>Les prêtres égyptiens découpaient le ciel en <b>36 décans</b> : 36 groupes d'étoiles qui se lèvent tour à tour, un nouveau tous les dix jours. C'est l'origine de nos 24 heures. Le Soleil est à ${Math.floor(n360(lS) % 10) + 1}/10 de sa traversée de ce décan.</p>
          <p class="note">Noms gréco-égyptiens des décans (d'après Budge). Planète gardienne selon l'ordre chaldéen.</p></div>
      </div>
      <div class="carte large"><h2>LES 12 DIVINITÉS</h2>
        <div class="douze">${DIEUX_EG.map((d, i) => `<div class="${i === jour ? 'jour' : ''}${i === toi ? ' toi' : ''}" title="${esc(accord(d[4]))}"><i>${d[1]}</i><b>${d[0]}</b><small>${d[5]}</small></div>`).join('')}</div>
        <p class="note">Case dorée : la divinité ${estAujourdhui() ? 'du jour' : 'de ce jour'}. Pointillés verts : la tienne. Ce zodiaque à 12 divinités est une tradition moderne inspirée de l'Égypte ancienne ; les décans et la course du Soleil, eux, viennent directement des textes égyptiens.</p></div>
    </div>`;
  }

  /* =====================================================================
     NOMBRES — numérologie
     ===================================================================== */
  const SENS = [null,
    ['{Le Pionnier|La Pionnière}', '#ff6a4d', "indépendance, initiative, volonté", "démarrer, décider, oser par toi-même"],
    ["{L'Allié|L'Alliée}", '#dfe6f5', "écoute, coopération, sensibilité", "s'associer, patienter, écouter"],
    ["L'Artiste", '#ffcf5a', "expression, joie, créativité", "parler, créer, voir du monde"],
    ['{Le Bâtisseur|La Bâtisseuse}', '#9fd79a', "travail, méthode, stabilité", "organiser, construire, régler les détails"],
    ["{L'Aventurier|L'Aventurière}", '#8fe3e0', "liberté, changement, curiosité", "bouger, essayer du neuf, voyager"],
    ['{Le Protecteur|La Protectrice}', '#ffb3d1', "famille, responsabilité, harmonie", "prendre soin, embellir, se réconcilier"],
    ['{Le Chercheur|La Chercheuse}', '#b08adf', "réflexion, recul, vie intérieure", "étudier, réfléchir, se reposer"],
    ['{Le Stratège|La Stratège}', '#f0b77a', "réussite matérielle, pouvoir, ambition", "négocier, investir, récolter"],
    ['{Le Sage|La Sage}', '#6d8dff', "achèvement, générosité, hauteur de vue", "terminer, donner, faire le tri"]];
  const MAITRES = {11: ["{L'Inspiré|L'Inspirée}", '#fff3cf', "intuition forte, idéal, inspiration", "inspirer les autres, suivre son intuition"],
    22: ['{Le Grand Bâtisseur|La Grande Bâtisseuse}', '#e8c77c', "grands projets concrets, vision, endurance", "bâtir quelque chose qui dure"],
    33: ['{Le Guide|La Guide}', '#ffd0d0', "dévouement, bienveillance, enseignement", "aider et transmettre"]};
  const reduire = (n, maitres) => { while (n > 9 && !(maitres && MAITRES[n])) n = somme(chiffres(n)); return n; };
  const etapes = (n, maitres) => { let s = ''; while (n > 9 && !(maitres && MAITRES[n])) { const c = chiffres(n); n = somme(c); s += ' → ' + c.join(' + ') + ' = ' + n; } return s; };   // « → 2 + 8 = 10 → 1 + 0 = 1 »
  const sensDe = (n, f) => { const s = MAITRES[n] || SENS[n]; return [accord(s[0], f), ...s.slice(1)]; };     // f = false : titre au masculin générique (nombre « pour tous »)
  function nombres() {
    const [, nm, nj] = D.naissance.split('-'), [a, m, j] = D.date.split('-');
    const cN = chiffres(D.naissance), vie = reduire(somme(cN), true);
    const cA = chiffres(nj + nm + a), annee = reduire(somme(cA)), mois = reduire(annee + (+m)), jour = reduire(mois + somme(chiffres(j)));
    const cU = chiffres(D.date), univ = reduire(somme(cU));
    const bloc = (titre, n, calc, phrase, grand, tous) => { const s = sensDe(n, tous ? false : undefined); return `<div class="carte${grand ? ' large' : ''}"><h2>${titre}</h2>
      <div class="duo"><div class="nombre" style="--c:${s[1]}">${n}</div><div><p class="gros">${s[0]}</p><p class="sous">${s[2]}</p><p>${phrase(s)}</p><p class="calc">${calc}</p></div></div></div>`; };
    zone().innerHTML = `<div class="pgrille trois">
      ${bloc('TON CHEMIN DE VIE', vie, `Calcul : ${cN.join(' + ')} = ${somme(cN)}${etapes(somme(cN), true)}`,
        s => `C'est le nombre de toute ta vie, tiré de ta date de naissance (${dateFr(D.naissance)}). Il décrit ta pente naturelle : <b>${s[2]}</b>. Ce qui te réussit : ${s[3]}.`, true)}
      ${bloc('TON ANNÉE ' + a, annee, `Jour et mois de naissance + ${a} : ${cA.join(' + ')} = ${somme(cA)}${somme(cA) !== annee ? ' → ' + annee : ''}`,
        s => `Le thème de ton année. Une année <b>${annee}</b> est faite pour : ${s[3]}.`)}
      ${bloc('TON MOIS', mois, `Année ${annee} + mois ${+m} = ${annee + (+m)}${annee + (+m) !== mois ? ' → ' + mois : ''}`,
        s => `Ce mois-ci, le bon réflexe : ${s[3]}.`)}
      ${bloc(estAujourdhui() ? 'TON JOUR' : 'TON JOUR · ' + dateFr(D.date).toUpperCase(), jour, `Mois ${mois} + jour ${+j} → ${jour}`,
        s => `${estAujourdhui() ? "Aujourd'hui" : 'Ce jour-là'}, pour toi : <b>${s[3]}</b>.`)}
      ${nomEnNombres()}
      <div class="carte large"><h2>OÙ TU EN ES DANS TON CYCLE DE 9 ANS</h2>
        <p style="margin-top:0">La vie avance par cycles de neuf ans : on sème en année 1, on récolte en année 8, on fait le tri en année 9, puis on recommence.</p>
        <div class="cycle">${SENS.slice(1).map((s, i) => `<div class="${i + 1 === annee ? 'ici' : ''}"><b>${i + 1}</b>${s[3].split(',')[0]}</div>`).join('')}</div></div>
      ${bloc(estAujourdhui() ? 'LE NOMBRE DU JOUR POUR TOUS' : 'LE NOMBRE DE CE JOUR POUR TOUS', univ, `Calcul : ${cU.join(' + ')} = ${somme(cU)}${somme(cU) !== univ ? ' → ' + univ : ''}`,
        s => `L'ambiance générale ${estAujourdhui() ? "d'aujourd'hui" : 'de ce jour'}, la même pour tout le monde : ${s[2]}.`, true, true)}
    </div>`;
  }

  /* =====================================================================
     Onglets
     ===================================================================== */
  /* =====================================================================
     NOM — numérologie du nom complet et prénom sur l'Arbre de Vie
     ===================================================================== */
  const LIGATURES = {œ: 'oe', Œ: 'OE', æ: 'ae', Æ: 'AE', ß: 'ss', ẞ: 'SS', ø: 'o', Ø: 'O', ł: 'l', Ł: 'L', đ: 'd', Đ: 'D'};      // lettres que NFD ne décompose pas
  const lettresDe = s => String(s || '').trim().replace(/[œŒæÆßẞøØłŁđĐ]/g, c => LIGATURES[c]).normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase().split('');
  const valeur = c => (c.charCodeAt(0) - 65) % 9 + 1;                 // A=1 … I=9, J=1 … R=9, S=1 … Z=8
  const VOYELLES = 'AEIOUY';
  const prenomsDe = () => String(D.prenoms || '').trim(), nomDe = () => String(D.nom || '').trim(), premierPrenom = () => prenomsDe().split(/\s+/)[0];
  const nonCalculable = (quoi, texte) => `Non calculable : ${texte ? "il ne contient aucune lettre de l'alphabet latin (A à Z)" : 'aucun ' + quoi + " n'est renseigné"}.`;
  function nomEnNombres() {
    const P = prenomsDe(), N = nomDe(), tout = lettresDe(P + N), titre = 'TON NOM EN NOMBRES' + (P || N ? ' · ' + esc((P + ' ' + N).trim().toUpperCase()) : '');
    if (!tout.length) return `<div class="carte large"><h2>${titre}</h2><p class="vide">${nonCalculable('nom', P || N)} La numérologie du nom se calcule lettre à lettre.</p></div>`;
    const mots = (P + ' ' + N).split(/\s+/).filter(m => lettresDe(m).length);
    const voy = tout.filter(c => VOYELLES.includes(c)), cons = tout.filter(c => !VOYELLES.includes(c));
    const premier = lettresDe(premierPrenom()), famille = lettresDe(N);
    const tot = a => somme(a.map(valeur));
    const lignes = [
      ["Nombre d'expression", 'toutes les lettres', tot(tout), "ce que tu as à réaliser, tes talents naturels"],
      ['Élan du cœur', 'les voyelles', tot(voy), "ce que tu désires au fond de toi"],
      ['Moi intime', 'les consonnes', tot(cons), "l'image que tu donnes, ta façon d'agir"],
      ['Nombre actif', 'ton premier prénom', tot(premier), "ton énergie de tous les jours"],
      ['Nombre héréditaire', 'ton nom de famille', tot(famille), "ce que ta famille t'a transmis"],
    ];
    return `<div class="carte large"><h2>${titre}</h2>
      <div class="lettres">${mots.map(m => `<div class="mot">${lettresDe(m).map(c => `<span class="${VOYELLES.includes(c) ? 'v' : ''}"><b>${c}</b>${valeur(c)}</span>`).join('')}</div>`).join('')}</div>
      <p class="note" style="margin-top:6px!important">Chaque lettre vaut un chiffre de 1 à 9 (A = 1, B = 2 … I = 9, puis J = 1, etc.). Les voyelles sont en doré.</p>
      <div class="cinq">${lignes.map(([t, quoi, brut, sens]) => { if (!brut) return `<div><div class="nombre petit" style="--c:#8683a0">–</div><b>${t}</b><em>non calculable</em><span>${sens}.</span><small>${quoi} : aucune lettre à compter</small></div>`;
        const n = reduire(brut, true), s = sensDe(n);
        return `<div><div class="nombre petit" style="--c:${s[1]}">${n}</div><b>${t}</b><em>${s[0]}</em><span>${sens} : <i>${s[2]}</i>.</span><small>${quoi} : ${brut}${brut !== n ? ' → ' + n : ''}</small></div>`; }).join('')}</div></div>`;
  }
  /* lettre latine -> index du sentier (lettre hébraïque la plus proche) */
  const VERS_HEBREU = {A: 0, B: 1, C: 10, D: 3, E: 4, F: 16, G: 2, H: 7, I: 9, J: 9, K: 10, L: 11, M: 12, N: 13, O: 15, P: 16, Q: 18, R: 19, S: 14, T: 21, U: 5, V: 5, W: 5, X: 14, Y: 9, Z: 6};
  const GUEMATRIE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400];
  function prenomSurArbre() {
    const prenom = premierPrenom(), ls = lettresDe(prenom), idx = ls.map(c => VERS_HEBREU[c]);
    if (!ls.length) return `<div class="carte"><h2>TON PRÉNOM SUR L'ARBRE${prenom ? ' · ' + esc(prenom.toUpperCase()) : ''}</h2><p class="vide">${nonCalculable('prénom', prenom)}</p></div>`;
    const total = somme(idx.map(i => GUEMATRIE[i]));
    let r = total; while (r > 10) r = somme(chiffres(r));
    const s = SEPH[r - 1];
    return `<div class="carte"><h2>TON PRÉNOM SUR L'ARBRE · ${esc(prenom.toUpperCase())}</h2>
      <div class="lettres"><div class="mot">${ls.map((c, k) => `<button data-p="${idx[k]}" title="${SENTIERS[idx[k]][1]} · ${esc(ARCANES[SENTIERS[idx[k]][4]][1])}"><b>${c}</b><i>${SENTIERS[idx[k]][0]}</i>${GUEMATRIE[idx[k]]}</button>`).join('')}</div></div>
      <p>Chaque lettre de ton prénom correspond à une lettre hébraïque, donc à un sentier de l'Arbre et à un nombre. Total : <b>${idx.map(i => GUEMATRIE[i]).join(' + ')} = ${total}</b>${total > 10 ? ` → <b>${r}</b>` : ''}.</p>
      <p>Ton prénom résonne avec la sphère <b>${r} · ${s[0]}</b> (${s[1]}). ${esc(s[7])}</p>
      <div class="ligne"><button class="pilule" data-s="${r - 1}">Voir ${s[0]} sur l'Arbre</button></div>
      <p class="note">Clique une lettre pour voir son sentier. Méthode simplifiée, lettre à lettre : la guématrie traditionnelle se calcule sur un nom écrit en hébreu.</p></div>`;
  }

  /* =====================================================================
     THÈME NATAL — la carte du ciel de naissance
     ===================================================================== */
  const ASTRES = ['Soleil', 'Lune', 'Mercure', 'Venus', 'Mars', 'Jupiter', 'Saturne', 'Uranus', 'Neptune', 'Pluton'];
  const DOMAINES = {Soleil: "ton identité, ta vitalité", Lune: "tes émotions, tes besoins", Mercure: "ta façon de penser et de parler",
    Venus: "ta façon d'aimer, tes goûts, ton rapport à l'argent", Mars: "ton énergie, ta façon d'agir", Jupiter: "ta chance, ce qui te fait grandir",
    Saturne: "tes responsabilités, ce que tu construis lentement", Uranus: "ton besoin de liberté et de nouveauté", Neptune: "tes rêves, ton imagination",
    Pluton: "ta force de transformation", ASC: "ta façon d'aborder le monde, l'image que tu donnes", MC: "ta carrière, ta place dans la société"};
  const POSSESSIF = {Soleil: 'ton Soleil', Lune: 'ta Lune', Mercure: 'ton Mercure', Venus: 'ta Vénus', Mars: 'ton Mars', Jupiter: 'ton Jupiter', Saturne: 'ton Saturne',
    Uranus: 'ton Uranus', Neptune: 'ton Neptune', Pluton: 'ton Pluton', ASC: 'ton Ascendant', MC: 'ton Milieu du Ciel'};
  const SIGNE_TXT = ["fonceur, direct, courageux", "stable, patient, sensuel", "curieux, vif, communicatif", "sensible, protecteur, attaché au foyer",
    "généreux, fier, rayonnant", "précis, serviable, analytique", "diplomate, harmonieux, sociable", "intense, passionné, perspicace",
    "optimiste, aventurier, franc", "ambitieux, sérieux, persévérant", "original, indépendant, tourné vers les autres", "rêveur, intuitif, compatissant"];
  const MAISON_TXT = ["toi, ton allure, ta personnalité", "ton argent, tes ressources", "tes échanges, tes proches, tes trajets", "ton foyer, ta famille, tes racines",
    "tes plaisirs, ta créativité, tes amours", "ton travail quotidien, ta santé", "ton couple, tes associés", "les transformations, l'argent partagé",
    "les voyages, les études, tes idéaux", "ta carrière, ta réputation", "tes amis, tes projets", "ta vie intérieure, ce qui est caché"];
  const ASPECTS = [[0, 'conjonction', 8, 0], [60, 'sextile', 5, 1], [90, 'carré', 7, -1], [120, 'trigone', 7, 1], [180, 'opposition', 8, -1]];
  const GLYPHE = p => p === 'ASC' ? 'AS' : p === 'MC' ? 'MC' : DIEUX[p].g + V;
  const nomAstre = p => p === 'ASC' ? 'Ascendant' : p === 'MC' ? 'Milieu du Ciel' : nom(p);
  const signeDe = l => Math.floor(n360(l) / 30);
  const degre = l => Math.floor(n360(l) % 30) + '°' + String(Math.floor(n360(l) % 1 * 60)).padStart(2, '0');
  const enSigne = l => 'en ' + SIGNES[signeDe(l)][1];
  function maisonDe(l) {
    const c = D.theme.cusps;
    for (let i = 0; i < 12; i++) if (n360(l - c[i]) < n360(c[(i + 1) % 12] - c[i])) return i + 1;
    return 12;
  }
  const aspectEntre = (a, b, orbeMax) => {
    const e = Math.abs(w180(a - b));
    for (const [ang, n, orbe, ton] of ASPECTS) { const o = Math.abs(e - ang); if (o <= (orbeMax ?? orbe)) return {n, o, ton}; }
    return null;
  };
  const natalPos = (d = D) => { const p = {}; ASTRES.forEach(a => p[a] = d.theme.pos[a]); if (heureConnue(d.theme)) { p.ASC = d.theme.asc; p.MC = d.theme.mc; } return p; };   // sans heure : ni ASC ni MC
  function transitsDuJour() {              // les planètes du ciel qui touchent ton thème (écart de 2° au plus)
    const f = Math.min(1, Math.max(0, (T - D.t0) / (D.t1 - D.t0))), nat = natalPos(), out = [];
    for (const p of Object.keys(D.planetes)) for (const k of Object.keys(nat)) {
      const a = aspectEntre(lon(p, f), nat[k], p === 'Lune' ? 3 : 2);
      if (a) out.push({p, k, ...a, lune: p === 'Lune'});
    }
    return out.sort((x, y) => x.lune - y.lune || x.o - y.o);
  }
  const phraseTransit = t => `<b>${nom(t.p)}</b> ${t.ton > 0 ? 'soutient' : t.ton < 0 ? 'bouscule' : 'réveille'} <b>${POSSESSIF[t.k]}</b> <span class="calc">(${t.n}, écart ${t.o.toFixed(1).replace('.', ',')}°)</span> : ${DOMAINES[t.k]}.`;
  let selT = 'Soleil';
  function theme() {
    const th = D.theme, nat = natalPos(), hc = heureConnue(), asc = hc ? th.asc : 0;      // heure inconnue : 0° Bélier à gauche, sans maisons
    if (!(selT in nat)) selT = 'Soleil';
    const xy = (l, r) => { const a = rad(180 + (l - asc)); return [(r * Math.cos(a)).toFixed(1), (-r * Math.sin(a)).toFixed(1)]; };
    const ligne = (l, r0, r1, cls) => { const [x1, y1] = xy(l, r0), [x2, y2] = xy(l, r1); return `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; };
    let svg = `<svg id="carteCiel" viewBox="-345 -345 690 690" role="img" aria-label="Thème natal">
      <circle class="tz" r="290"/><circle class="tz2" r="250"/><circle class="tcentre" r="112"/>`;
    for (let i = 0; i < 12; i++) {
      svg += ligne(i * 30, 250, 290, 'tgrad');
      const [x, y] = xy(i * 30 + 15, 270);
      svg += `<text class="tsigne" x="${x}" y="${y}" fill="${ELEM[SIGNES[i][2]]}"><title>${SIGNES[i][1]}</title>${SIGNES[i][0] + V}</text>`;
    }
    for (let d = 0; d < 360; d += 5) if (d % 30) svg += ligne(d, 250, d % 10 ? 254 : 258, 'tgrad fin');
    if (hc) th.cusps.forEach((c, i) => {
      svg += ligne(c, 112, 250, i % 3 === 0 ? 'tangle' : 'tmaison');
      const milieu = c + n360(th.cusps[(i + 1) % 12] - c) / 2, [x, y] = xy(milieu, 128);
      svg += `<text class="tnumero" x="${x}" y="${y}"><title>Maison ${i + 1} : ${MAISON_TXT[i]}</title>${i + 1}</text>`;
    });
    if (hc) [['AS', asc], ['MC', th.mc]].forEach(([t, l]) => { const [x, y] = xy(l, 316); svg += `<text class="tangleNom" x="${x}" y="${y}">${t}</text>`; });
    /* aspects entre planètes de naissance */
    const liens = [];
    ASTRES.forEach((a, i) => ASTRES.slice(i + 1).forEach(b => { const x = aspectEntre(nat[a], nat[b]); if (x) liens.push({a, b, ...x}); }));
    liens.forEach(x => { if (!x.ton) return; const [x1, y1] = xy(nat[x.a], 110), [x2, y2] = xy(nat[x.b], 110);
      svg += `<line class="taspect ${x.ton > 0 ? 'bon' : 'dur'}${x.a === selT || x.b === selT ? ' choix' : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><title>${nomAstre(x.a)} ${x.n} ${nomAstre(x.b)}</title></line>`; });
    /* planètes de naissance, écartées quand elles se chevauchent */
    const ordre = ASTRES.map(p => [p, nat[p]]).sort((a, b) => a[1] - b[1]);
    let prec = null, niv = 0;
    ordre.forEach(([p, l], k) => {
      const dernier = k === ordre.length - 1 && Math.abs(w180(ordre[0][1] - l)) < 8 ? 1 : 0;
      niv = (prec !== null && Math.abs(w180(l - prec)) < 8) ? (niv + 1) % 3 : dernier; prec = l;
      const r = [222, 190, 158][niv], [x, y] = xy(l, r);
      svg += ligne(l, r + 15, 250, 'tfil') + `<g class="tastre${p === selT ? ' choix' : ''}" data-astre="${p}" tabindex="0" role="button" aria-label="${nomAstre(p)}">
        <circle cx="${x}" cy="${y}" r="15" fill="${DIEUX[p].c}"/><text x="${x}" y="${y}">${DIEUX[p].g + V}</text><title>${nomAstre(p)} : ${degre(l)} ${SIGNES[signeDe(l)][1]}${hc ? ', maison ' + maisonDe(l) : ''}</title></g>`;
    });
    /* le ciel du jour, à l'extérieur */
    const f = Math.min(1, Math.max(0, (T - D.t0) / (D.t1 - D.t0)));
    Object.keys(D.planetes).forEach(p => { const l = lon(p, f), [x, y] = xy(l, 304);
      svg += ligne(l, 290, 296, 'tfil') + `<text class="tciel" x="${x}" y="${y}"><title>${nom(p)} dans le ciel ${estAujourdhui() ? "d'aujourd'hui" : 'de ce jour'} : ${degre(l)} ${SIGNES[signeDe(l)][1]}</title>${DIEUX[p].g + V}</text>`; });
    svg += '</svg>';

    const p = selT, l = nat[p], m = hc ? maisonDe(l) : 0, avecMaison = hc && p !== 'ASC' && p !== 'MC', mesLiens = liens.filter(x => x.a === p || x.b === p);
    const pilier = (k, titre) => `<button class="neu" data-astre="${k}"><span class="t">${titre}</span><span class="n">${SIGNES[signeDe(nat[k])][0] + V} ${SIGNES[signeDe(nat[k])][1]} · ${SIGNE_TXT[signeDe(nat[k])]}</span><span class="s">›</span></button>`;
    const elems = {feu: 0, terre: 0, air: 0, eau: 0};
    ASTRES.forEach(a => elems[SIGNES[signeDe(nat[a])][2]]++);
    const tr = transitsDuJour();
    const fort = Object.entries(elems).sort((a, b) => b[1] - a[1])[0][0];
    zone().innerHTML = `<div class="pgrille deux">
      <div class="carte">${svg}
        <p class="note" style="text-align:center">Au centre : ton ciel de naissance (clique une planète). Les traits <b style="color:var(--fav)">verts</b> relient les planètes en harmonie, les <b style="color:var(--evi)">orange</b> celles en tension. Tout autour, en doré : les planètes ${estAujourdhui() ? "d'aujourd'hui" : 'de ce jour'}.${hc ? '' : ' Sans heure de naissance, la roue part de 0° Bélier, à gauche, et ne montre pas les maisons.'}</p></div>
      <div class="colonne">
        <div class="carte"><h2>TES ${hc ? 'TROIS' : 'DEUX'} PILIERS</h2>
          <div class="liste">${pilier('Soleil', '☉ Soleil')}${pilier('Lune', '☽ Lune')}${hc ? pilier('ASC', 'Ascendant') : ''}</div>
          ${hc ? '' : badgeHeure()}
          <p class="calc">${G('Né', 'Née')} le ${dateFr(D.naissance)}${hc ? ' à ' + esc(th.heure.replace(':', ' h ')) : ''}${th.lieu ? ' à ' + esc(th.lieu) : ''}${hc ? ' · maisons Placide' : ''}</p></div>
        <div class="carte"><h2>${nomAstre(p).toUpperCase()} ${enSigne(l).toUpperCase()}${avecMaison ? ' · MAISON ' + m : ''}</h2>
          <div class="tete"><div class="orbe" style="background:radial-gradient(circle at 35% 30%,#fff,${p in DIEUX ? DIEUX[p].c : '#e8c77c'} 60%);font-size:${p in DIEUX ? 32 : 20}px">${GLYPHE(p)}</div>
            <div><h1>${nomAstre(p)} ${enSigne(l)}</h1><p>${degre(l)} ${SIGNES[signeDe(l)][1]} · signe de ${SIGNES[signeDe(l)][2]}</p></div></div>
          <p><b>${nomAstre(p)}</b>, c'est ${DOMAINES[p]}. Chez toi, ${p === 'Lune' || p === 'Venus' ? 'elle' : 'il'} s'exprime dans le style ${DU_SIGNE[signeDe(l)]} : <b>${SIGNE_TXT[signeDe(l)]}</b>.</p>
          ${!avecMaison ? '' : `<p>Dans ta <b>maison ${m}</b>, ${p === 'Lune' || p === 'Venus' ? 'elle' : 'il'} agit surtout sur : ${MAISON_TXT[m - 1]}.</p>`}
          ${mesLiens.length ? `<h3>Ses liens avec tes autres planètes</h3><ul class="detail">${mesLiens.map(x => { const autre = x.a === p ? x.b : x.a;
            return `<li><span class="${x.ton > 0 ? 'pos' : x.ton < 0 ? 'neg' : 'nul'}">${x.ton > 0 ? '👍' : x.ton < 0 ? '⚡' : '•'}</span><div>${x.ton > 0 ? 'En harmonie avec' : x.ton < 0 ? 'En tension avec' : 'Uni à'} <b>${POSSESSIF[autre]}</b> (${DOMAINES[autre]}) <span class="calc">· ${x.n}, écart ${x.o.toFixed(1).replace('.', ',')}°</span></div></li>`; }).join('')}</ul>` : ''}</div>
        <div class="carte"><h2>${estAujourdhui() ? "LE CIEL D'AUJOURD'HUI SUR TON THÈME" : 'LE CIEL DE CE JOUR SUR TON THÈME'}</h2>
          ${tr.length ? `<ul class="detail">${tr.slice(0, 7).map(t => `<li><span class="${t.ton > 0 ? 'pos' : t.ton < 0 ? 'neg' : 'nul'}">${t.ton > 0 ? '👍' : t.ton < 0 ? '⚡' : '✨'}</span><div>${phraseTransit(t)}</div></li>`).join('')}</ul>` : '<p class="vide">Aucune planète ne touche de près ton thème en ce moment : journée neutre.</p>'}
          <p class="note">Seuls les contacts serrés sont listés (2° d'écart au plus, 3° pour la Lune, qui ne dure que quelques heures).</p></div>
        <div class="carte"><h2>TES ÉLÉMENTS</h2>
          <div class="elements">${Object.entries(elems).map(([e, n]) => `<div><b style="color:${ELEM[e]}">${n}</b><i style="background:${ELEM[e]};height:${8 + n * 9}px"></i>${e}</div>`).join('')}</div>
          <p>Sur tes 10 planètes, l'élément le plus fort est <b>${{feu: 'le feu', terre: 'la terre', air: "l'air", eau: "l'eau"}[fort]}</b>. Feu : l'élan. Terre : le concret. Air : les idées. Eau : les émotions.</p></div>
        <div class="carte"><h2>TOUTES TES POSITIONS</h2>
          <div class="liste">${Object.keys(nat).map(k => `<button class="neu" data-astre="${k}"><span class="t">${GLYPHE(k)} ${nomAstre(k)}</span><span class="n">${degre(nat[k])} ${SIGNES[signeDe(nat[k])][1]}${k === 'ASC' || k === 'MC' || !hc ? '' : ' · maison ' + maisonDe(nat[k])}</span><span class="s">›</span></button>`).join('')}</div></div>
      </div></div>`;
    zone().querySelectorAll('[data-astre]').forEach(e => { const go = () => { selT = e.dataset.astre; garder(dessiner); }; e.onclick = go; e.onkeydown = ev => { if (ev.key === 'Enter') go(); }; });
  }

  /* =====================================================================
     AUJOURD'HUI — toutes les pratiques résumées sur une page
     ===================================================================== */
  function synthese() {
    const i = D.heures.findIndex(x => x.d <= T && T < x.f), x = D.heures[i];
    const f = Math.min(1, Math.max(0, (T - D.t0) / (D.t1 - D.t0)));
    const elong = n360(lon('Lune', f) - lon('Soleil', f)), pct = Math.round((1 - Math.cos(rad(elong))) / 2 * 100);
    const tj = cartesDuJour(D.date)[0], a = ARCANES[tj];
    const my = mayaDe(D.date), g = NAHUAL[my.s];
    const eg = DIEUX_EG[signeEgyptien(D.date)], so = soleilEgyptien();
    const [, nm, nj] = D.naissance.split('-'), [an, mo, jo] = D.date.split('-');
    const annee = reduire(somme(chiffres(nj + nm + an))), mois = reduire(annee + (+mo)), jour = reduire(mois + somme(chiffres(jo))), sj = sensDe(jour);
    const sh = x ? SEPH.find(s => s[6] === x.pl) : null;
    const tr = transitsDuJour().filter(t => !t.lune).slice(0, 2);
    const bons = D.meilleurs.map(k => D.heures[k]);
    const carteS = (vers, titre, corps) => `<div class="carte synth" role="button" tabindex="0" data-aller="${vers}"><h2>${titre}<span>voir ›</span></h2>${corps}</div>`;
    zone().innerHTML = `<div class="pgrille trois apercu">
      <p class="pintro large">${D.jour_nom} ${dateFr(D.date)} · jour ${deNom(DIEUX[D.maitre].dieu)} (${nom(D.maitre)}) · il est ${hm(T)}</p>
      ${carteS('horloge', x ? 'EN CE MOMENT · ' + hm(x.d) + ' – ' + hm(x.f) : 'EN CE MOMENT', x ? `<div class="duo"><div class="orbe emoji" style="background:radial-gradient(circle at 35% 30%,#fff,${DIEUX[x.pl].c} 55%)">${ACTIV[x.pl].i}</div>
        <div><p class="gros ${x.q}">${MOT[x.q]}</p><p class="sous">${ACTIV[x.pl].t} · heure ${dePlanete(x.pl)}</p></div></div><p>${esc(conseil(x, i))}</p>${pourToiCourt(x) ? `<p class="calc">${pourToiCourt(x)}</p>` : ''}` : '<p class="vide">Aucune heure à cet instant.</p>')}
      ${carteS('horloge', 'TES BONS MOMENTS', bons.length ? `<div class="mini">${bons.map(h => `<div><b>${hm(h.d)} – ${hm(h.f)}</b>${ACTIV[h.pl].i} ${ACTIV[h.pl].t}</div>`).join('')}</div>` : '<p class="vide">Aucune heure franchement favorable ce jour-là.</p>')}
      ${carteS('horloge', 'LA LUNE', `<div class="duo"><svg id="luneSynth" width="62" height="62" viewBox="-31 -31 62 62" style="flex:none"></svg>
        <div><p class="gros">${PHASES[Math.floor(n360(elong + 22.5) / 45)]}</p><p class="sous">éclairée à ${pct} % · en ${SIGNES[signeDe(lon('Lune', f))][1]}</p></div></div>
        <p>${window.TEXTES ? TEXTES.lune(elong < 180, D.date) : elong < 180 ? 'Elle grandit : bonne période pour commencer.' : 'Elle diminue : bonne période pour finir et trier.'} ${D.voc.length ? 'En pause de ' + D.voc.map(v => hm(Math.max(v.a, D.t0)) + ' à ' + hm(Math.min(v.b, D.t1))).join(', ') + '.' : 'Pas de pause ce jour.'}</p>`)}
      ${carteS('tarot', 'TAROT · TA CARTE DU JOUR', `<div class="duo">${carte(tj, {w: 78})}<div><p class="gros">${esc(a[1])}</p><p class="sous">${a[3]}</p><p>${esc(a[5])}</p></div></div><p>Et dans le concret : <b>${esc(lame(cartesDuJour(D.date)[1]).nom)}</b>, ${lame(cartesDuJour(D.date)[1]).mots.replace(/ · /g, ', ')}.</p>`)}
      ${carteS('maya', 'MAYA · L\'ÉNERGIE DU JOUR', `<div class="duo">${glypheMaya(my)}<div><p class="gros">${my.ton} ${g[0]}</p><p class="sous">${g[1]} · ton ${TONS[my.ton][0].toLowerCase()}</p><p>${g[4]} ; ${TONS[my.ton][1]}.</p></div></div>`)}
      ${carteS('egypte', 'ÉGYPTE · ' + so.forme[0].toUpperCase(), `<div class="duo"><div class="dieu" style="width:70px;height:70px;font-size:34px">${so.forme[1]}</div><div><p class="gros">${so.forme[0]}</p><p class="sous">${so.forme[2]} · ${so.texte}</p></div></div>
        <p>Période sous la garde ${deNom(eg[0], true)} ${eg[1]} : ${accord(eg[3], false)}.</p>`)}
      ${carteS('nombres', 'NOMBRES · TON JOUR ' + jour, `<div class="duo"><div class="nombre" style="--c:${sj[1]};width:70px;height:70px;font-size:32px">${jour}</div><div><p class="gros">${sj[0]}</p><p class="sous">année ${annee} · mois ${mois} · jour ${jour}</p><p>Le bon réflexe : ${sj[3]}.</p></div></div>`)}
      ${carteS('qabale', 'QABALE · LA SPHÈRE DE L\'HEURE', sh ? `<div class="duo"><div class="nombre" style="--c:${sh[3]};width:70px;height:70px;font-size:30px">${SEPH.indexOf(sh) + 1}</div><div><p class="gros">${sh[0]}</p><p class="sous">${sh[1]} · ${sh[2]}</p></div></div><p>${esc(sh[7])}</p>` : '<p class="vide">—</p>')}
      ${carteS('theme', 'TON THÈME · LE CIEL DU JOUR', tr.length ? `<ul class="detail" style="margin-top:0">${tr.map(t => `<li><span class="${t.ton > 0 ? 'pos' : t.ton < 0 ? 'neg' : 'nul'}">${t.ton > 0 ? '👍' : t.ton < 0 ? '⚡' : '✨'}</span><div>${phraseTransit(t)}</div></li>`).join('')}</ul>` : '<p class="vide">Aucune planète lente ne touche de près ton thème : journée neutre de ce côté.</p>')}
      ${(() => { const l = lectureYi(yiDuJour()); return carteS('yiking', 'YI KING · HEXAGRAMME DU JOUR', `<div class="duo">${dessinHexa(yiDuJour(), 70)}<div><p class="gros">${l.n} · ${esc(HEXA[l.n][1])}</p><p class="sous">${HEXA[l.n][0]}${l.n2 ? ' · évolue vers ' + l.n2 + ', ' + esc(HEXA[l.n2][1]) : ''}</p></div></div><p>${esc(HEXA[l.n][2])}</p>`); })()}
      ${(() => { const r = RUNES[hasard(D.date + '|rune|' + graine()) % 24]; return carteS('runes', 'RUNES · TA RUNE DU JOUR', `<div class="duo">${pierre(RUNES.indexOf(r), {w: 70})}<div><p class="gros">${r[1]}</p><p class="sous">${r[2]} · ${r[3]}</p></div></div><p>${esc(r[4])}</p>`); })()}
      ${(() => { const moi = anneeChinoise(D.naissance).animal, j = animalDuJour(D.date), r = relation(moi, j.animal), an = anneeChinoise(D.date);
        return carteS('chine', 'CHINE · JOUR ' + artCN(ANIMAUX[j.animal][0], true).toUpperCase(), `<div class="duo"><div class="dieu" style="width:70px;height:70px;font-size:34px">${ANIMAUX[j.animal][1]}</div><div><p class="gros">${ANIMAUX[j.animal][0]}</p><p class="sous">année ${artCN(ANIMAUX[an.animal][0], true)} ${deNom(ELEMENTS_CN[elementDe(an.tronc)][0])}</p></div></div><p>Pour toi, ${ANIMAUX[moi][0]} : ${badgeRel(r)} ${r[2]}.</p>`); })()}
    </div>`;
    dessineLune($('#luneSynth'), 27, elong);
    zone().querySelectorAll('[data-aller]').forEach(b => { b.onclick = () => ouvrir(b.dataset.aller); b.onkeydown = e => { if (e.key === 'Enter') ouvrir(b.dataset.aller); }; });
  }

  /* =====================================================================
     YI KING — les 64 hexagrammes (ordre du roi Wen, noms de la traduction Wilhelm)
     ===================================================================== */
  const TRIGRAMMES = [['Ciel', '111', 'la force'], ['Tonnerre', '100', "l'élan"], ['Eau', '010', 'le danger'], ['Montagne', '001', "l'arrêt"],
    ['Terre', '000', "l'accueil"], ['Vent', '011', 'la douceur'], ['Feu', '101', 'la clarté'], ['Lac', '110', 'la joie']];
  /* numéro de l'hexagramme : lignes = trigramme du bas, colonnes = trigramme du haut (ordre de TRIGRAMMES) */
  const TABLE_YI = [[1, 34, 5, 26, 11, 9, 14, 43], [25, 51, 3, 27, 24, 42, 21, 17], [6, 40, 29, 4, 7, 59, 64, 47], [33, 62, 39, 52, 15, 53, 56, 31],
    [12, 16, 8, 23, 2, 20, 35, 45], [44, 32, 48, 18, 46, 57, 50, 28], [13, 55, 63, 22, 36, 37, 30, 49], [10, 54, 60, 41, 19, 61, 38, 58]];
  const HEXA = [null,
    ['Qian', 'Le Créateur', "La force pure du ciel. Agis avec constance et droiture : tout te porte."],
    ['Kun', 'Le Réceptif', "La terre qui accueille. Suis, soutiens, laisse venir : ta force est dans la patience."],
    ['Zhun', 'La Difficulté initiale', "Comme une pousse qui perce la terre. Les débuts sont confus : avance pas à pas, demande de l'aide."],
    ['Meng', 'La Folie juvénile', "On ne sait pas encore. Accepte d'apprendre, pose tes questions sincèrement."],
    ['Xu', "L'Attente", "La pluie viendra. Attends sans t'inquiéter, nourris-toi, garde confiance."],
    ['Song', 'Le Conflit', "Chacun croit avoir raison. Ne va pas jusqu'au bout de la dispute : cherche un arbitre, arrête-toi à mi-chemin."],
    ['Shi', "L'Armée", "Il faut de la discipline et un chef juste. Organise tes forces avant d'agir."],
    ['Bi', 'La Solidarité', "L'eau s'unit à la terre. Rapproche-toi des autres maintenant, sans tarder."],
    ['Xiao Chu', "Le Pouvoir d'apprivoisement du petit", "Des nuages, pas encore de pluie. De petits gestes doux, pas de grand coup : le moment n'est pas mûr."],
    ['Lü', 'La Marche', "Marcher sur la queue du tigre sans se faire mordre. Avance avec tact et bonne humeur."],
    ['Tai', 'La Paix', "Ciel et terre s'unissent. Période heureuse et fertile : profites-en pour construire."],
    ['Pi', 'La Stagnation', "Ciel et terre se tournent le dos. Rien n'avance : reste fidèle à toi-même et attends."],
    ['Tong Ren', 'La Communauté avec les hommes', "Un feu sous le ciel. Unis-toi aux autres autour d'un but clair et ouvert."],
    ['Da You', 'Le Grand Avoir', "Le soleil haut dans le ciel. Tu as beaucoup : garde la modestie et partage."],
    ['Qian', "L'Humilité", "La montagne cachée sous la terre. La modestie mène au succès durable."],
    ['Yu', "L'Enthousiasme", "Le tonnerre sort de terre. Mets de l'élan, entraîne les autres, prépare la suite."],
    ['Sui', 'La Suite', "Savoir suivre pour être suivi. Adapte-toi au moment, puis repose-toi."],
    ['Gu', 'Le Travail sur ce qui est corrompu', "Quelque chose s'est gâté. Répare, nettoie, reprends les choses à la racine."],
    ['Lin', "L'Approche", "Le printemps arrive. Va vers les autres, c'est le moment de grandir."],
    ['Guan', 'La Contemplation', "Le vent parcourt la terre. Prends de la hauteur, observe avant d'agir."],
    ['Shi He', 'Mordre au travers', "Un obstacle entre les dents. Tranche nettement, règle le problème une bonne fois."],
    ['Bi', 'La Grâce', "Le feu éclaire la montagne. Soigne la forme, mais ne décide rien d'important sur l'apparence."],
    ['Bo', "L'Éclatement", "La maison se fissure. N'entreprends rien : laisse passer, protège l'essentiel."],
    ['Fu', 'Le Retour', "La lumière revient après l'hiver. Un nouveau cycle commence : repars doucement."],
    ['Wu Wang', "L'Innocence", "Agir sans calcul. Fie-toi à ta spontanéité, reste honnête : ce qui est naturel réussit."],
    ['Da Chu', "Le Pouvoir d'apprivoisement du grand", "Le ciel contenu dans la montagne. Accumule tes forces, puis lance un grand projet."],
    ['Yi', 'Les Commissures des lèvres', "Ce que tu nourris grandit. Surveille ce que tu manges, ce que tu dis, ce que tu écoutes."],
    ['Da Guo', 'La Prépondérance du grand', "La poutre plie sous le poids. Situation exceptionnelle : agis vite, mais sans brutalité."],
    ['Kan', "L'Insondable, l'Eau", "Danger sur danger. Fais comme l'eau : continue de couler, reste sincère, tu passeras."],
    ['Li', "Ce qui s'attache, le Feu", "La flamme a besoin de bois. Appuie-toi sur ce qui est juste et ta clarté rayonnera."],
    ['Xian', "L'Influence", "Le lac sur la montagne. Une attirance mutuelle : accueille l'autre avec ouverture."],
    ['Heng', 'La Durée', "Tonnerre et vent, toujours ensemble. Tiens ton cap, la constance paie."],
    ['Dun', 'La Retraite', "Savoir reculer n'est pas fuir. Prends tes distances calmement, garde ta dignité."],
    ['Da Zhuang', 'La Puissance du grand', "Le tonnerre dans le ciel. La force est de ton côté : utilise-la avec justesse, sans forcer."],
    ['Jin', 'Le Progrès', "Le soleil se lève sur la terre. Avance en pleine lumière, on te remarque."],
    ['Ming Yi', "L'Obscurcissement de la lumière", "Le soleil sous la terre. Cache ta lumière pour un temps, tiens bon en silence."],
    ['Jia Ren', 'La Famille', "Le feu du foyer. Prends soin des tiens, que chacun soit à sa place."],
    ['Kui', "L'Opposition", "Feu et lac vont en sens contraires. Dans les petites choses seulement, accepte les différences."],
    ['Jian', "L'Obstacle", "L'eau sur la montagne. Ne fonce pas : contourne, cherche des alliés, regarde en toi."],
    ['Xie', 'La Libération', "L'orage éclate et l'air se détend. Le nœud se défait : pardonne et reviens vite au calme."],
    ['Sun', 'La Diminution', "Donner en bas pour enrichir en haut. Simplifie, réduis : moins, mais sincère."],
    ['Yi', "L'Augmentation", "Vent et tonnerre se renforcent. Moment favorable pour entreprendre et traverser les grandes eaux."],
    ['Guai', 'La Percée', "Le lac monte au ciel. Dis la vérité ouvertement et tranche, sans violence."],
    ['Gou', 'Venir à la rencontre', "Une rencontre imprévue. Séduisante mais risquée : ne t'engage pas trop vite."],
    ['Cui', 'Le Rassemblement', "Le lac rassemble les eaux. Réunis les gens autour de quelque chose de plus grand que toi."],
    ['Sheng', 'La Poussée vers le haut', "L'arbre pousse dans la terre. Monte pas à pas, sans crainte : l'effort porte."],
    ['Kun', "L'Accablement", "Le lac est à sec. Période d'épuisement : peu de mots, garde ta joie intérieure."],
    ['Jing', 'Le Puits', "On change la ville, pas le puits. Reviens à la source, ce qui nourrit vraiment."],
    ['Ge', 'La Révolution', "Le feu dans le lac. Le moment de changer est venu : fais-le au bon jour, et on te croira."],
    ['Ding', 'Le Chaudron', "On cuisine pour nourrir les sages. Transforme, raffine : grande réussite."],
    ['Zhen', "L'Éveilleur, le Tonnerre", "Coup de tonnerre ! La peur passe, puis vient le rire. Le choc te réveille."],
    ['Gen', "L'Immobilisation, la Montagne", "Garder le dos immobile. Calme ton esprit, arrête-toi au bon moment."],
    ['Jian', 'Le Développement', "L'arbre sur la montagne grandit lentement. Avance par étapes, comme un mariage qui se prépare."],
    ['Gui Mei', "L'Épousée", "Une position qui n'est pas la tienne. Garde un profil bas, ne force rien."],
    ['Feng', "L'Abondance", "Tonnerre et éclair ensemble. Sommet de plénitude : rayonne comme le soleil à midi, sans tristesse."],
    ['Lü', 'Le Voyageur', "Le feu sur la montagne ne s'attarde pas. De passage : avance avec prudence, réserve et légèreté."],
    ['Xun', 'Le Doux, le Vent', "Le vent pénètre partout. Agis par petites touches répétées, avec un but clair."],
    ['Dui', 'Le Serein, le Lac', "Deux lacs qui se nourrissent. Joie partagée, parole amicale : échange, encourage."],
    ['Huan', 'La Dissolution', "Le vent sur l'eau fait fondre la glace. Dissous ce qui sépare, rassemble les cœurs."],
    ['Jie', 'La Limitation', "Les berges font le lac. Pose des limites justes : ni trop, ni trop peu."],
    ['Zhong Fu', 'La Vérité intérieure', "Le vent sur le lac. La sincérité touche même les êtres les plus fermés."],
    ['Xiao Guo', 'La Prépondérance du petit', "L'oiseau ne doit pas voler trop haut. Reste modeste, soigne les petites choses."],
    ['Ji Ji', "Après l'accomplissement", "Tout est en place. Justement : garde l'œil ouvert, c'est maintenant que le désordre peut revenir."],
    ['Wei Ji', "Avant l'accomplissement", "Le renard a presque traversé la rivière. Tu touches au but : prudence jusqu'au dernier pas."],
  ];
  const hexaDe = bits => { const t = k => TRIGRAMMES.findIndex(x => x[1] === k); return TABLE_YI[t(bits.slice(0, 3).join(''))][t(bits.slice(3).join(''))]; };
  const trigDe = (bits, haut) => TRIGRAMMES.find(x => x[1] === bits.slice(haut ? 3 : 0, haut ? 6 : 3).join(''));
  const yang = v => v === 7 || v === 9 ? 1 : 0;                         // 6 vieux yin, 7 jeune yang, 8 jeune yin, 9 vieux yang
  const mue = v => v === 6 ? 1 : v === 9 ? 0 : yang(v);
  function dessinHexa(vals, w = 120, apres = false) {
    const h = 15, e = 9, n = vals.length;
    let s = '';
    for (let i = 0; i < 6; i++) {
      const y = (5 - i) * (h + e);
      if (i >= n) { s += `<rect class="yvide" x="0" y="${y}" width="${w}" height="${h}" rx="3"/>`; continue; }
      const v = vals[i], plein = apres ? mue(v) : yang(v), bouge = !apres && (v === 6 || v === 9);
      s += plein ? `<rect class="ytrait${bouge ? ' bouge' : ''}" x="0" y="${y}" width="${w}" height="${h}" rx="3"/>`
                 : `<rect class="ytrait${bouge ? ' bouge' : ''}" x="0" y="${y}" width="${w * .42}" height="${h}" rx="3"/><rect class="ytrait${bouge ? ' bouge' : ''}" x="${w * .58}" y="${y}" width="${w * .42}" height="${h}" rx="3"/>`;
    }
    return `<svg class="hexa" width="${w}" height="${6 * h + 5 * e}" viewBox="0 0 ${w} ${6 * h + 5 * e}">${s}</svg>`;
  }
  function lectureYi(vals) {
    const bits = vals.map(yang), n = hexaDe(bits), bouge = vals.map((v, i) => v === 6 || v === 9 ? i + 1 : 0).filter(Boolean);
    const n2 = bouge.length ? hexaDe(vals.map(mue)) : 0, h = HEXA[n], bas = trigDe(bits, false), haut = trigDe(bits, true);
    return {n, n2, bouge, html: `<div class="duo">${dessinHexa(vals)}
        <div><p class="gros">${n} · ${esc(h[1])}</p><p class="sous">${h[0]} · ${haut[0]} sur ${bas[0]} (${haut[2]} au-dessus, ${bas[2]} en dessous)</p><p>${esc(h[2])}</p></div></div>
      ${n2 ? `<p class="calc">Trait${bouge.length > 1 ? 's' : ''} en mouvement (en doré) : ${bouge.join(', ')} en partant du bas. La situation évolue vers :</p>
        <div class="duo">${dessinHexa(vals, 84, true)}<div><p class="gros" style="font-size:19px">${n2} · ${esc(HEXA[n2][1])}</p><p class="sous">${HEXA[n2][0]}</p><p>${esc(HEXA[n2][2])}</p></div></div>`
        : '<p class="calc">Aucun trait en mouvement : la situation est stable, la réponse tient en un seul hexagramme.</p>'}`};
  }
  const yiDe = (iso, d) => [0, 1, 2, 3, 4, 5].map(i => [6, 7, 7, 7, 8, 8, 8, 9][hasard(iso + '|yi|' + i + '|' + graine(d)) % 8]);   // d : les données du jour (son profil)
  const yiDuJour = () => yiDe(D.date, D);
  let yiLibre = [], yiPieces = [], ficheYi = null;
  function yiking() {
    const jour = yiDuJour(), lj = lectureYi(jour), fini = yiLibre.length === 6;
    if (ficheYi === null) ficheYi = lj.n;
    const f = HEXA[ficheYi], bitsF = (() => { for (let b = 0; b < 8; b++) for (let h = 0; h < 8; h++) if (TABLE_YI[b][h] === ficheYi) return (TRIGRAMMES[b][1] + TRIGRAMMES[h][1]).split('').map(Number); })();
    zone().innerHTML = `<div class="pgrille deux">
      <div class="colonne">
        <div class="carte"><h2>${estAujourdhui() ? "TON HEXAGRAMME DU JOUR" : 'TON HEXAGRAMME DU ' + dateFr(D.date).toUpperCase()}</h2>${lj.html}
          <p class="note">Tiré pour toi à partir de la date : il reste le même toute la journée et change à minuit.</p></div>
        <div class="carte"><h2>COMMENT ÇA MARCHE</h2>
          <p style="margin-top:0">Le Yi King, le « Livre des changements », est le plus ancien oracle chinois. On lance <b>trois pièces six fois</b> : chaque lancer donne un trait, plein (yang) ou brisé (yin), et l'on monte du bas vers le haut. Les six traits forment un des <b>64 hexagrammes</b>.</p>
          <p>Certains traits sont « en mouvement » : ils se transforment en leur contraire et donnent un second hexagramme, qui montre <b>vers quoi la situation évolue</b>.</p></div>
      </div>
      <div class="colonne">
        <div class="carte"><h2>POSE TA QUESTION · LANCER ${Math.min(yiLibre.length + 1, 6)} SUR 6</h2>
          <p style="margin-top:0">Pense à une question, puis lance les pièces. Face vaut 3, pile vaut 2.</p>
          ${champQuestion('yiking')}
          <div class="duo">${dessinHexa(yiLibre)}
            <div><div class="pieces">${yiPieces.map(p => `<i class="${p === 3 ? 'face' : 'pile'}">${p === 3 ? 'face' : 'pile'}</i>`).join('') || '<i>?</i><i>?</i><i>?</i>'}</div>
              ${yiPieces.length ? `<p class="calc">${yiPieces.join(' + ')} = ${somme(yiPieces)} : trait ${yang(somme(yiPieces)) ? 'plein' : 'brisé'}${[6, 9].includes(somme(yiPieces)) ? ', en mouvement' : ''}</p>` : ''}
              <div class="ligne">${fini ? '' : '<button class="pilule" id="yLancer">🪙 Lancer les 3 pièces</button><button class="pilule" id="yTout">Tout lancer</button>'}<button class="pilule" id="yNouveau">↻ Recommencer</button></div></div></div>
          ${fini ? '<h3>Ta réponse</h3>' + lectureYi(yiLibre).html + '<div class="ligne">' + boutonGarder('yiking') + '</div>' : ''}</div>
      </div>
      <div class="carte large"><h2>LES 64 HEXAGRAMMES · clique pour lire</h2>
        <div class="soixante">${HEXA.slice(1).map((h, i) => `<button class="${i + 1 === ficheYi ? 'choix' : ''}${i + 1 === lj.n ? ' jour' : ''}" data-hexa="${i + 1}" title="${esc(h[1])}">${i + 1}</button>`).join('')}</div>
        <div class="duo" style="margin-top:14px">${dessinHexa(bitsF.map(b => b ? 7 : 8), 84)}<div><p class="gros">${ficheYi} · ${esc(f[1])}</p><p class="sous">${f[0]}</p><p>${esc(f[2])}</p></div></div></div>
    </div>`;
    const lancer = () => { yiPieces = [0, 1, 2].map(() => Math.random() < .5 ? 2 : 3); yiLibre.push(somme(yiPieces)); };
    if ($('#yLancer')) $('#yLancer').onclick = () => { lancer(); garder(dessiner); };
    if ($('#yTout')) $('#yTout').onclick = () => { while (yiLibre.length < 6) lancer(); garder(dessiner); };
    $('#yNouveau').onclick = () => { yiLibre = []; yiPieces = []; gardes.yiking = null; garder(dessiner); };
    zone().querySelectorAll('[data-hexa]').forEach(b => b.onclick = () => { ficheYi = +b.dataset.hexa; garder(dessiner); });
  }

  /* =====================================================================
     RUNES — l'ancien Futhark, 24 runes
     ===================================================================== */
  const RUNES = [
    ['ᚠ', 'Fehu', 'le bétail', 'richesse · abondance · réussite', "Le bétail était la fortune des anciens. Ce que tu as gagné par ton travail : fais-le circuler, partage-le."],
    ['ᚢ', 'Uruz', "l'aurochs", 'force · santé · vitalité', "Le taureau sauvage. Une force brute est disponible : sers-t'en pour franchir un cap."],
    ['ᚦ', 'Thurisaz', "l'épine, le géant", 'défense · obstacle · prudence', "L'épine protège et pique. Ne fonce pas : réfléchis avant de franchir la porte."],
    ['ᚨ', 'Ansuz', 'le dieu, la bouche', 'parole · message · inspiration', "La rune d'Odin. Un conseil, une nouvelle ou une idée arrive : écoute bien."],
    ['ᚱ', 'Raidho', 'la chevauchée', 'voyage · mouvement · bon rythme', "La roue du chariot. Mets-toi en route, à ton rythme : le chemin compte autant que le but."],
    ['ᚲ', 'Kenaz', 'la torche', 'savoir · créativité · clarté', "La flamme qui éclaire l'atelier. Tu vois plus clair : apprends, crée, fabrique."],
    ['ᚷ', 'Gebo', 'le don', 'échange · générosité · alliance', "Un cadeau lie celui qui donne et celui qui reçoit. Association ou partage équilibré."],
    ['ᚹ', 'Wunjo', 'la joie', 'bonheur · harmonie · bien-être', "La bannière du clan qui flotte. Un moment heureux : savoure, en bonne compagnie."],
    ['ᚺ', 'Hagalaz', 'la grêle', 'bouleversement · imprévu · épreuve', "La grêle casse la récolte, puis fond en eau. Un coup dur passager qui nettoie."],
    ['ᚾ', 'Nauthiz', 'le besoin', 'contrainte · patience · nécessité', "Le feu qu'on allume en frottant deux bois. La contrainte t'oblige à trouver ta ressource."],
    ['ᛁ', 'Isa', 'la glace', 'pause · immobilité · attente', "Tout est figé, comme un lac gelé. Ne force rien : attends le dégel."],
    ['ᛃ', 'Jera', "l'année, la récolte", 'récompense · cycle · patience payée', "On récolte ce qu'on a semé, en son temps. Tes efforts portent leurs fruits."],
    ['ᛇ', 'Eihwaz', "l'if", 'endurance · protection · solidité', "L'if reste vert tout l'hiver. Tiens bon : ta résistance dépasse ce que tu penses."],
    ['ᛈ', 'Perthro', 'le cornet à dés', 'destin · mystère · chance', "Les dés sont jetés. Une part de hasard et de secret : laisse la surprise venir."],
    ['ᛉ', 'Algiz', "l'élan", 'protection · vigilance · soutien', "Les bois de l'élan dressés. Une protection t'entoure, à condition de rester sur tes gardes."],
    ['ᛊ', 'Sowilo', 'le soleil', 'succès · énergie · victoire', "Le soleil qui guide les marins. Clarté et réussite : vas-y franchement."],
    ['ᛏ', 'Tiwaz', 'le dieu Tyr', 'justice · courage · victoire juste', "La flèche pointée vers le ciel. Bats-toi pour ce qui est juste, quitte à faire un sacrifice."],
    ['ᛒ', 'Berkano', 'le bouleau', 'naissance · croissance · soin', "Le premier arbre à reverdir. Quelque chose de neuf pousse : protège-le, prends-en soin."],
    ['ᛖ', 'Ehwaz', 'le cheval', 'confiance · progrès · duo', "Le cheval et son cavalier. Tu avances bien, grâce à une entente de confiance."],
    ['ᛗ', 'Mannaz', "l'être humain", 'soi · entraide · intelligence', "Nul n'est seul. Connais-toi toi-même, et demande l'appui des autres."],
    ['ᛚ', 'Laguz', "l'eau", 'intuition · émotions · flux', "Le lac et la marée. Suis le courant et fie-toi à ton ressenti."],
    ['ᛜ', 'Ingwaz', 'le dieu Ing', 'gestation · repos fécond · aboutissement', "La graine en terre. Une étape se termine ; laisse mûrir avant la suite."],
    ['ᛞ', 'Dagaz', 'le jour', 'éveil · déclic · renouveau', "L'aube après la nuit. Un déclic, une percée : tout s'éclaire."],
    ['ᛟ', 'Othala', "l'héritage", 'foyer · racines · transmission', "La terre des ancêtres. Ce qui te vient de ta famille, ton chez-toi, ce que tu transmets."],
  ];
  const VERS_RUNE = {A: 3, B: 17, C: 5, D: 22, E: 18, F: 0, G: 6, H: 8, I: 10, J: 11, K: 5, L: 20, M: 19, N: 9, O: 23, P: 13, Q: 5, R: 4, S: 15, T: 16, U: 1, V: 7, W: 7, X: 15, Y: 10, Z: 14};
  const NORNES = [['Le passé', 'Urd : ce qui a mené ici'], ['Le présent', 'Verdandi : ce qui se joue'], ['L\'avenir', 'Skuld : ce qui se prépare']];
  let runes3 = null, vusR = [], ficheR = null;
  const pierre = (i, opt = {}) => `<${opt.bouton ? 'button' : 'div'} class="pierre${opt.dos ? ' dos' : ''}${opt.classe ? ' ' + opt.classe : ''}"${opt.attr || ''}${opt.w ? ` style="--w:${opt.w}px"` : ''} title="${opt.dos ? 'Clique pour retourner' : RUNES[i][1] + ' · ' + RUNES[i][2]}"><b>${opt.dos ? '' : RUNES[i][0]}</b></${opt.bouton ? 'button' : 'div'}>`;
  function tirerRunes() {
    const sac = RUNES.map((_, i) => i);
    for (let i = sac.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sac[i], sac[j]] = [sac[j], sac[i]]; }
    runes3 = sac.slice(0, 3); vusR = [false, false, false]; gardes.runes = null;
  }
  function runes() {
    const duJour = hasard(D.date + '|rune|' + graine()) % 24, r = RUNES[duJour];
    if (!runes3) tirerRunes();
    if (ficheR === null) ficheR = duJour;
    const f = RUNES[ficheR], prenom = premierPrenom(), ls = lettresDe(prenom);
    zone().innerHTML = `<div class="pgrille deux">
      <div class="colonne">
        <div class="carte"><h2>${estAujourdhui() ? 'TA RUNE DU JOUR' : 'TA RUNE DU ' + dateFr(D.date).toUpperCase()}</h2>
          <div class="duo">${pierre(duJour, {w: 120})}<div><p class="gros">${r[1]}</p><p class="sous">${r[2]} · ${r[3]}</p><p>${esc(r[4])}</p></div></div>
          <p class="note">Tirée pour toi à partir de la date : elle reste la même toute la journée et change à minuit.</p></div>
        <div class="carte"><h2>TON PRÉNOM EN RUNES</h2>${ls.length ? `
          <p class="enrunes">${ls.map(c => RUNES[VERS_RUNE[c]][0]).join('')}</p>
          <div class="lettres"><div class="mot">${ls.map(c => `<button data-rune="${VERS_RUNE[c]}" title="${RUNES[VERS_RUNE[c]][1]}"><i style="font-family:var(--rune)">${RUNES[VERS_RUNE[c]][0]}</i><b>${c}</b></button>`).join('')}</div></div>
          <p class="note">${esc(prenom)} écrit son par son avec l'ancien Futhark, l'alphabet des peuples germaniques et des premiers Vikings. Clique une rune pour la lire.</p>`
          : `<p class="vide">${nonCalculable('prénom', prenom)}</p>`}</div>
      </div>
      <div class="colonne">
        <div class="carte"><h2>TIRAGE DES TROIS NORNES</h2>
          <p style="margin-top:0">Pense à une question, puis retourne les trois pierres.</p>
          ${champQuestion('runes')}
          <div class="trois">${runes3.map((x, k) => `<div class="pose"><small>${NORNES[k][0]}</small>${pierre(x, {bouton: true, dos: !vusR[k], w: 104, attr: ` data-pierre="${k}"`})}</div>`).join('')}</div>
          <div class="lecture">${runes3.map((x, k) => vusR[k] ? `<div><b>${NORNES[k][0].toUpperCase()} — ${RUNES[x][1]} (${RUNES[x][2]})</b>${esc(RUNES[x][4])}</div>` : '').join('')}</div>
          <div class="ligne"><button class="pilule" id="rNouveau">↻ Nouveau tirage</button>${vusR.every(Boolean) ? boutonGarder('runes') : ''}</div>
          <p class="note">Les Nornes sont les trois fileuses du destin de la mythologie nordique : ${NORNES.map(n => n[1]).join(' ; ')}.</p></div>
      </div>
      <div class="carte large"><h2>LES 24 RUNES · clique pour lire</h2>
        <div class="futhark">${RUNES.map((x, i) => `<button class="${i === ficheR ? 'choix' : ''}${i === duJour ? ' jour' : ''}" data-rune="${i}"><b>${x[0]}</b>${x[1]}</button>`).join('')}</div>
        <div class="duo" style="margin-top:14px">${pierre(ficheR, {w: 84})}<div><p class="gros">${f[1]}</p><p class="sous">${f[2]} · ${f[3]} · famille de ${['Freyr', 'Heimdall', 'Tyr'][Math.floor(ficheR / 8)]}</p><p>${esc(f[4])}</p></div></div></div>
    </div>`;
    zone().querySelectorAll('[data-pierre]').forEach(b => b.onclick = () => { vusR[+b.dataset.pierre] = true; garder(dessiner); });
    zone().querySelectorAll('[data-rune]').forEach(b => b.onclick = () => { ficheR = +b.dataset.rune; garder(dessiner); });
    $('#rNouveau').onclick = () => { tirerRunes(); garder(dessiner); };
  }

  /* =====================================================================
     CHINE — animal, élément, quatre piliers
     ===================================================================== */
  const ANIMAUX = [
    ['Rat', '🐀', "{malin|maligne}, {vif|vive}, {débrouillard|débrouillarde}", "Tu repères les bonnes occasions avant tout le monde et tu sais t'adapter à tout."],
    ['Buffle', '🐂', "{travailleur|travailleuse}, {patient|patiente}, fiable", "Tu avances lentement mais rien ne t'arrête. On peut compter sur toi, et tu tiens toujours parole."],
    ['Tigre', '🐅', "{courageux|courageuse}, {passionné|passionnée}, {meneur|meneuse}", "Tu fonces, tu défends les tiens et tu n'aimes pas qu'on te dise quoi faire."],
    ['Lapin', '🐇', "{doux|douce}, diplomate, {raffiné|raffinée}", "Tu cherches la paix et le confort, et tu désamorces les conflits avec tact."],
    ['Dragon', '🐉', "{puissant|puissante}, {chanceux|chanceuse}, {ambitieux|ambitieuse}", "Tu vois grand, tu as de l'énergie pour dix et la chance te sourit souvent."],
    ['Serpent', '🐍', "sage, {intuitif|intuitive}, {discret|discrète}", "Tu observes, tu réfléchis et tu frappes juste. On te confie volontiers ses secrets."],
    ['Cheval', '🐎', "libre, énergique, enthousiaste", "Tu as besoin d'espace et de mouvement. Tu entraînes les autres par ton élan."],
    ['Chèvre', '🐐', "sensible, artiste, {bienveillant|bienveillante}", "Tu as du goût et du cœur. Tu t'épanouis dans un cadre doux et rassurant."],
    ['Singe', '🐒', "{ingénieux|ingénieuse}, drôle, {curieux|curieuse}", "Tu apprends vite, tu trouves des astuces à tout et tu aimes jouer."],
    ['Coq', '🐓', "{franc|franche}, {organisé|organisée}, {soigné|soignée}", "Tu dis ce que tu penses, tu aimes l'ordre et le travail bien fait."],
    ['Chien', '🐕', "{loyal|loyale}, juste, {protecteur|protectrice}", "Tu défends ce qui est juste et tu restes fidèle à tes amis quoi qu'il arrive."],
    ['Cochon', '🐖', "{généreux|généreuse}, sincère, {bon vivant|bonne vivante}", "Tu fais confiance, tu aimes partager les bonnes choses et tu ne gardes pas rancune."],
  ];
  // articles : le Rat, la Chèvre, l'Eau / du Rat, de la Chèvre, de l'Eau (b = nom en gras)
  const FEM_CN = new Set(['Chèvre', 'Terre', 'Eau']);
  const artCN = (n, du, b) => { const v = /^[AEIOUÉ]/.test(n), f = FEM_CN.has(n); return (du ? (v ? "de l'" : f ? 'de la ' : 'du ') : (v ? "l'" : f ? 'la ' : 'le ')) + (b ? '<b>' + n + '</b>' : n); };
  const ELEMENTS_CN = [['Bois', '🌳', '#7bcf7a', "croissance, créativité, générosité"], ['Feu', '🔥', '#ff7a5c', "passion, élan, rayonnement"],
    ['Terre', '⛰️', '#d9b06a', "stabilité, patience, sens pratique"], ['Métal', '⚔️', '#d8dde8', "rigueur, volonté, droiture"], ['Eau', '💧', '#6fa8ff', "souplesse, intuition, sagesse"]];
  /* Nouvel An chinois 1900-2051, « MMJJ » par année (calcul Skyfield DE421, heure de Pékin ; méridien de Pékin avant 1929) */
  const NA_DEBUT = 1900, NA_TABLE = '01310219020801290216020401250213020201220210013002180206012602140203012302110201022002080128021602050124021302020123021001300217020601260214020401240211013102190208012702150205012502130202012202100129021702060127021402030124021201310218020801280215020501250213020201210209013002170206012702150203012302110131021802070128021602050125021302020220020901290217020601270215020401230210013102190207012802160205012402120201012202090129021802070126021402030123021001310219020801280216020501250212020101220210012902170206012602130203012302110131021902080128021502040124021202010122021001300217020601260214020201230211';
  const nouvelAn = a => { const i = (a - NA_DEBUT) * 4; return a >= NA_DEBUT && i < NA_TABLE.length ? NA_TABLE.slice(i, i + 2) + '-' + NA_TABLE.slice(i + 2, i + 4) : null; };   // 'MM-JJ' ou null
  const HEURES_CN = ['23 h – 1 h', '1 h – 3 h', '3 h – 5 h', '5 h – 7 h', '7 h – 9 h', '9 h – 11 h', '11 h – 13 h', '13 h – 15 h', '15 h – 17 h', '17 h – 19 h', '19 h – 21 h', '21 h – 23 h'];
  function anneeChinoise(iso) {            // l'année chinoise commence au Nouvel An lunaire (fin janvier – mi-février)
    const a = +iso.slice(0, 4), debut = nouvelAn(a) || '02-04', an = iso.slice(5) >= debut ? a : a - 1;      // hors table : 4 février, approximatif
    return {an, animal: ((an - 4) % 12 + 12) % 12, tronc: ((an - 4) % 10 + 10) % 10, sur: !!nouvelAn(a)};
  }
  const elementDe = tronc => Math.floor(tronc / 2), yinYang = tronc => tronc % 2 ? 'yin' : 'yang';
  const animalDuJour = iso => { const k = (jourJulien(iso) + 49) % 60; return {animal: k % 12, tronc: k % 10}; };
  const animalDuMois = lSoleil => (Math.floor(n360(lSoleil - 315) / 30) + 2) % 12;      // le mois du Tigre commence quand le Soleil est à 315°
  const heureSolaire = (ms, lonGeo) => { const h = ((ms / 3600e3 + lonGeo / 15) % 24 + 24) % 24; return h; };
  const animalDeHeure = h => Math.floor(((h + 1) % 24) / 2);
  const hmSolaire = h => Math.floor(h) + ' h ' + String(Math.floor(h % 1 * 60)).padStart(2, '0');
  function relation(a, b) {
    if (a === b) return [1, 'même signe', "vous vous comprenez sans parler"];
    const d = ((b - a) % 12 + 12) % 12;
    if (d === 4 || d === 8) return [2, 'grands amis', "même famille d'énergie : entente naturelle"];
    if ((a + b) % 12 === 1) return [2, 'allié secret', "un soutien discret mais solide"];
    if (d === 6) return [-2, 'signes opposés', "vos façons de faire se heurtent : avance avec souplesse"];
    if ((a + b) % 12 === 7) return [-1, 'petites frictions', "quelques agacements possibles, rien de grave"];
    return [0, 'entente neutre', "ni coup de pouce ni frein particulier"];
  }
  const badgeRel = r => `<span class="badge ${r[0] > 0 ? 'fav' : r[0] < 0 ? 'evi' : 'neu'}">${r[1]}</span>`;
  function chine() {
    const th = D.theme, toi = anneeChinoise(D.naissance), an = anneeChinoise(D.date), A = ANIMAUX[toi.animal], E = ELEMENTS_CN[elementDe(toi.tronc)];
    const f = Math.min(1, Math.max(0, (T - D.t0) / (D.t1 - D.t0)));
    const hc = heureConnue(), hNais = hc ? heureSolaire(th.utc, th.lon) : 0, piliers = [['Année', toi.animal, 'ta famille, ton image'], ['Mois', animalDuMois(th.pos.Soleil), 'ton travail, tes parents'],
      ['Jour', animalDuJour(D.naissance).animal, 'toi, ton couple'], ...(hc ? [['Heure', animalDeHeure(hNais), 'ta vie intérieure, tes projets']] : [])];      // heure inconnue : pas de pilier de l'heure
    const naTien = nouvelAn(toi.an);
    const jr = animalDuJour(D.date), hIci = heureSolaire(T, D.lon), aH = animalDeHeure(hIci), aM = animalDuMois(lon('Soleil', f));
    const rAn = relation(toi.animal, an.animal), rJour = relation(toi.animal, jr.animal), rH = relation(toi.animal, aH);
    const EA = ELEMENTS_CN[elementDe(an.tronc)], amis = ANIMAUX.map((_, i) => i).filter(i => i !== toi.animal && relation(toi.animal, i)[0] === 2);
    const oppose = (toi.animal + 6) % 12;
    zone().innerHTML = `<div class="pgrille deux">
      <div class="colonne">
        <div class="carte"><h2>TON SIGNE CHINOIS</h2>
          <div class="duo"><div class="dieu" style="background:radial-gradient(circle at 35% 30%,#fff,${E[2]} 55%,#5a2a1a)">${A[1]}</div>
            <div><p class="gros">${A[0]} ${deNom(E[0])}</p><p class="sous">${accord(A[2])} · énergie ${yinYang(toi.tronc)}</p></div></div>
          <p>${esc(A[3])}</p>
          <p>Ton élément, ${artCN(E[0], false, true)} ${E[1]}, ajoute : ${E[3]}.</p>
          <p class="calc">${G('Né', 'Née')} le ${dateFr(D.naissance)}, donc dans l'année chinoise ${toi.an} (le Nouvel An tombait le ${dateFr(toi.an + '-' + (naTien || '02-04'))}${naTien && toi.sur ? '' : ', date approximative'}).</p></div>
        <div class="carte"><h2>TES ${hc ? 'QUATRE' : 'TROIS'} PILIERS</h2>
          <div class="piliers">${piliers.map(([t, a, sens]) => `<div><small>${t}</small><i>${ANIMAUX[a][1]}</i><b>${ANIMAUX[a][0]}</b><span>${sens}</span></div>`).join('')}</div>
          ${hc ? `<p>L'animal de l'année est celui que tout le monde connaît. Mais le mois, le jour et l'heure de naissance ont aussi le leur : l'animal de l'heure, ici <b>${ANIMAUX[piliers[3][1]][0]}</b>, est ton « compagnon de route », un peu comme un ascendant.</p>
          <p class="note">L'heure se compte en heure solaire : à ${esc(th.lieu)}, il était ${hmSolaire(hNais)} au soleil quand ta montre indiquait ${esc(th.heure.replace(':', ' h '))}. Le mois suit la position du Soleil (termes solaires).</p>`
          : `<p>L'animal de l'année est celui que tout le monde connaît. Mais le mois et le jour de naissance ont aussi le leur.</p>${badgeHeure("Le quatrième pilier, celui de l'heure, demande l'heure de naissance.")}
          <p class="note">Le mois suit la position du Soleil (termes solaires).</p>`}</div>
        <div class="carte"><h2>TES AFFINITÉS</h2>
          <p style="margin-top:0">Grands amis et alliés ${artCN(A[0], true)} : ${amis.map(i => `<b>${ANIMAUX[i][1]} ${ANIMAUX[i][0]}</b>`).join(', ')}.</p>
          <p>Signe opposé : <b>${ANIMAUX[oppose][1]} ${ANIMAUX[oppose][0]}</b>. Vous voyez les choses à l'envers l'un de l'autre, ce qui demande des efforts des deux côtés.</p></div>
      </div>
      <div class="colonne">
        <div class="carte"><h2>L'ANNÉE ${an.an} · ${ANIMAUX[an.animal][0].toUpperCase()} ${deNom(EA[0]).toUpperCase()}</h2>
          <div class="duo"><div class="dieu" style="background:radial-gradient(circle at 35% 30%,#fff,${EA[2]} 55%,#5a2a1a)">${ANIMAUX[an.animal][1]}</div>
            <div><p class="gros">${ANIMAUX[an.animal][0]} ${deNom(EA[0])}</p><p class="sous">${accord(ANIMAUX[an.animal][2], false)} · énergie ${yinYang(an.tronc)}</p></div></div>
          <p>L'ambiance de l'année pour tout le monde : ${accord(ANIMAUX[an.animal][2], false)}, avec la touche ${artCN(EA[0], true)} (${EA[3]}).</p>
          <p>Pour toi, ${A[0]} : ${badgeRel(rAn)} ${rAn[2]}.</p>
          ${an.sur ? '' : '<p class="note">Date du Nouvel An approximative pour cette année-là.</p>'}</div>
        <div class="carte"><h2>${estAujourdhui() ? "AUJOURD'HUI" : dateFr(D.date).toUpperCase()} · ${hm(T)}</h2>
          <div class="piliers">${[['Mois', aM, null], ['Jour', jr.animal, rJour], ['Heure', aH, rH]].map(([t, a, r]) => `<div><small>${t}</small><i>${ANIMAUX[a][1]}</i><b>${ANIMAUX[a][0]}</b><span>${r ? badgeRel(r) : 'mois en cours'}</span></div>`).join('')}</div>
          <p>Jour ${artCN(ANIMAUX[jr.animal][0], true, true)} (${ELEMENTS_CN[elementDe(jr.tronc)][0]} ${yinYang(jr.tronc)}) : pour toi, ${rJour[2]}.</p>
          <p>Heure ${artCN(ANIMAUX[aH][0], true, true)} (${HEURES_CN[aH]}, heure solaire) : ${rH[2]}.</p></div>
      </div>
      <div class="carte large"><h2>LES 12 ANIMAUX</h2>
        <div class="douze">${ANIMAUX.map((x, i) => `<div class="${i === an.animal ? 'jour' : ''}${i === toi.animal ? ' toi' : ''}" title="${esc(x[3])}"><i>${x[1]}</i><b>${x[0]}</b><small>${accord(x[2], false)}</small><small>${HEURES_CN[i]}</small></div>`).join('')}</div>
        <p class="note">Case dorée : l'animal de l'année. Pointillés verts : le tien. Sous chaque animal, ses deux heures de la journée.</p></div>
    </div>`;
  }

  /* =====================================================================
     BANDEAU DES JOURS — voir hier, demain, ou n'importe quelle date
     ===================================================================== */
  const MAITRE_SEM = ['Soleil', 'Lune', 'Mars', 'Mercure', 'Jupiter', 'Venus', 'Saturne'];      // dimanche → samedi
  const isoPlus = jourPlus;                // calendrier pur (horloge_app.html)
  const ecartJours = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
  const SEPT = [-3, -2, -1, 0, 1, 2, 3];
  const semaine = new Map();               // « profil|date » → bilan du jour (rempli en arrière-plan)
  const cleS = iso => profilId() + '|' + iso;
  const JOUR_MIN = '1970-01-03', JOUR_MAX = '2049-12-30';      // jours que le serveur sait calculer
  let chargeSem = false;
  function bandeau() {
    const auj = dateLocale(Date.now()), ici = new Date(D.date + 'T12:00:00');
    const puces = SEPT.map(k => {
      const iso = isoPlus(D.date, k), d = new Date(iso + 'T12:00:00'), pl = MAITRE_SEM[d.getDay()], b = semaine.get(cleS(iso));
      return `<button data-j="${k}" class="${k === 0 ? 'ici' : ''}${iso === auj ? ' auj' : ''}" title="${d.toLocaleDateString('fr-FR', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'})} · jour ${dePlanete(pl)}${b ? ' · journée « ' + b.climat[3] + ' »' : ''}">` +
        `<small>${iso === auj ? "aujourd'hui" : d.toLocaleDateString('fr-FR', {weekday: 'short'})}</small><b>${d.getDate()}</b><i style="color:${DIEUX[pl].c}">${DIEUX[pl].g + V}</i><u data-c="${b ? b.climat[1] : 'att'}"></u></button>`;
    }).join('');
    return `<div class="jours"><span class="mois">${ici.toLocaleDateString('fr-FR', {month: 'long', year: 'numeric'})}</span>
      <div class="puces"><button class="fl" data-j="-1" title="Jour précédent (flèche gauche du clavier)" aria-label="Jour précédent">◀</button>${puces}<button class="fl" data-j="1" title="Jour suivant (flèche droite du clavier)" aria-label="Jour suivant">▶</button></div>
      <div class="droite">${estAujourdhui() ? '' : '<button class="pilule or" id="jAuj">↺ Revenir à aujourd\'hui</button>'}
        <label class="cal" title="Aller à une date précise">📅<input type="date" id="jDate" value="${D.date}" min="${JOUR_MIN}" max="${JOUR_MAX}"></label></div></div>`;
  }
  function lierBandeau() {
    zone().querySelectorAll('.jours [data-j]').forEach(b => b.onclick = () => { if (+b.dataset.j) changerJour(+b.dataset.j); });
    const c = $('#jDate');
    if (c) c.onchange = () => {
      if (!/^\d{4}-\d\d-\d\d$/.test(c.value) || c.value < JOUR_MIN || c.value > JOUR_MAX) return;
      const n = ecartJours(D.date, c.value); if (n) changerJour(n);
    };
    if ($('#jAuj')) $('#jAuj').onclick = () => enDirect();
  }
  async function chargerSemaine() {        // calcule le climat des 6 jours voisins, un par un, sans bloquer la page
    if (chargeSem || !D) return;
    chargeSem = true;
    try {
      const base = D.date, moi = profilId();
      if (!semaine.has(cleS(base))) semaine.set(cleS(base), bilan(D));
      for (const k of [1, -1, 2, -2, 3, -3]) {
        const iso = isoPlus(base, k);
        if (semaine.has(moi + '|' + iso)) continue;
        if (charge || D.date !== base || profilId() !== moi) break;
        let d = null, b = null;
        try { d = await fetch('/api/jour?date=' + iso + (moi ? '&profil=' + encodeURIComponent(moi) : '')).then(r => r.json()); } catch (e) { break; }
        try { b = d && !d.erreur ? bilan(d) : null; } catch (e) {}
        semaine.set(moi + '|' + iso, b);
      }
    } finally { chargeSem = false; }
  }

  /* =====================================================================
     CONCLUSION — toutes les pratiques pesées ensemble
     ===================================================================== */
  const TON_MAJ = [1, 2, 0, 2, 1, 1, 1, 2, 0, 0, 1, 2, -1, -1, 1, -1, -2, 2, -1, 2, 1, 2];
  const TON_MIN = [[2, 1, 1, 2, -1, 2, 0, 1, 0, -2, 1, 1, 2, 2], [2, 2, 2, -1, -2, 1, 0, -1, 2, 2, 1, 1, 1, 1],
    [1, 0, -2, 0, -1, 1, -1, -2, -2, -2, 0, 0, 0, 1], [2, 0, 1, 0, -2, 1, 0, 1, 2, 2, 1, 1, 2, 2]];
  const TON_RUNE = [2, 2, -1, 1, 1, 1, 2, 2, -2, -1, -1, 2, 1, 0, 1, 2, 1, 2, 1, 1, 0, 1, 2, 1];
  const DOMS = [['Agir, oser', '🔥', '#ff9d7a', "lance, décide, bouge"], ['Le cœur, les liens', '💗', '#ff8fb3', "vois du monde, dis ce que tu ressens"],
    ['Les idées, la parole', '💬', '#ffe08a', "écris, apprends, discute, négocie"], ['Le concret, le travail', '🌿', '#9fd79a', "avance tes dossiers, occupe-toi de l'argent et du corps"],
    ["Le calme, l'intuition", '🌙', '#8fc4ff', "ralentis, écoute ton ressenti, repose-toi"]];
  const DOM_PLANETE = {Soleil: 0, Lune: 4, Mars: 0, Mercure: 2, Jupiter: 3, Venus: 1, Saturne: 3};
  const DOM_ELEM = {feu: 0, terre: 3, air: 2, eau: 4};
  const DOM_MAJ = [0, 0, 4, 1, 3, 2, 1, 0, 2, 4, 0, 0, 4, 4, 1, 3, 0, 4, 4, 1, 2, 3];
  const DOM_NB = [null, 0, 1, 2, 3, 0, 1, 4, 3, 4];
  const DOM_RUNE = [3, 0, 0, 2, 0, 2, 1, 1, 4, 3, 4, 3, 4, 4, 4, 0, 0, 1, 1, 2, 4, 4, 2, 3];
  const DOM_CN = [0, 1, 3, 2, 4];          // Bois, Feu, Terre, Métal, Eau
  const DOM_MAYA = [0, 2, 4, 3];           // Est, Nord, Ouest, Sud
  const CLIMATS = [['À ménager', 'evi', "Jour à contre-courant : avance à ton rythme, et donne plus de soin à l'important.", 'à ménager'],
    ['Délicat', 'del', "Plusieurs signaux invitent à la prudence : avance sans forcer.", 'délicate'],
    ['Équilibré', 'neu', "Du bon et du moins bon : une journée normale, que tu orientes toi-même.", 'équilibrée'],
    ['Porteur', 'bon', "Le vent est plutôt dans ton dos : profites-en.", 'porteuse'],
    ['Très porteur', 'fav', "Presque tout pousse dans le même sens : c'est un jour pour oser.", 'très porteuse']];
  const borne = (v, a, b) => Math.max(a, Math.min(b, v));
  function bilan(d) {                      // d : les données d'un jour (le jour affiché ou un jour voisin)
    const iso = d.date, nais = d.naissance, gr = graine(d), sig = [];             // sig : [pratique, onglet, ton de −2 à +2, explication]
    const L = (p, f) => n360(d.planetes[p][0] + w180(d.planetes[p][1] - d.planetes[p][0]) * f);
    // heures planétaires (entre 7 h et 23 h)
    const ev = d.heures.filter(h => h.eveil), nf = ev.filter(h => h.q === 'fav' && !h.voc).length, ne = ev.filter(h => h.q === 'evi').length, v = nf - ne;
    sig.push(['Heures planétaires', 'horloge', v >= 2 ? 2 : v >= 0 ? 1 : v >= -5 ? 0 : v >= -8 ? -1 : -2,
      `${nf} heure${nf > 1 ? 's' : ''} favorable${nf > 1 ? 's' : ''}, ${ne} avec attention (entre 7 h et 23 h)`]);
    // planètes du ciel sur le thème natal, à midi
    const nat = natalPos(d);               // sans heure de naissance : ni ASC ni MC
    const tr = [];
    for (const p of Object.keys(d.planetes)) { if (p === 'Lune') continue; for (const k of Object.keys(nat)) { const a = aspectEntre(L(p, .5), nat[k], 2); if (a) tr.push({p, k, ...a, lune: false}); } }
    tr.sort((x, y) => x.o - y.o);
    const tonT = borne(somme(tr.map(t => t.ton)), -2, 2), nPlus = tr.filter(t => t.ton > 0).length, nMoins = tr.filter(t => t.ton < 0).length;
    const dAbord = tr.slice().sort((x, y) => (tonT < 0 ? x.ton - y.ton : y.ton - x.ton) || x.o - y.o);      // on cite d'abord ce qui explique la note
    sig.push(['Ton thème natal', 'theme', tonT, tr.length
      ? `${nPlus} soutien${nPlus > 1 ? 's' : ''} et ${nMoins} tension${nMoins > 1 ? 's' : ''} : ` + dAbord.slice(0, 3).map(t => `${nom(t.p)} ${t.ton > 0 ? 'soutient' : t.ton < 0 ? 'bouscule' : 'réveille'} ${POSSESSIF[t.k]}`).join(' ; ')
      : "aucune planète ne touche de près ton thème"]);
    // Lune
    const el = n360(L('Lune', .5) - L('Soleil', .5)), sgL = signeDe(L('Lune', .5)), elemL = SIGNES[sgL][2];
    const ami = elemL === SIGNES[signeDe(d.theme.pos.Soleil)][2] || elemL === SIGNES[signeDe(d.theme.pos.Lune)][2];
    const pause = somme(d.voc.map(x => Math.max(0, Math.min(x.b, d.t1) - Math.max(x.a, d.t0)))) / 3600e3;
    sig.push(['Lune', 'horloge', (ami ? 1 : 0) - (pause >= 6 ? 1 : 0),
      `${PHASES[Math.floor(n360(el + 22.5) / 45)]} en ${SIGNES[sgL][1]}${ami ? ', un signe ami de ton thème' : ''}${pause >= 1 ? `, en pause pendant ${Math.round(pause)} h` : ''}`]);
    // tarot
    const tj = hasard(iso + '|' + gr) % 22, mj = 22 + hasard(iso + '|mineur|' + gr) % 56, lm = lame(mj);
    sig.push(['Tarot · ' + ARCANES[tj][1], 'tarot', TON_MAJ[tj], ARCANES[tj][3].replace(/ · /g, ', ')]);
    sig.push(['Tarot · ' + lm.nom, 'tarot', TON_MIN[lm.coul][lm.val - 1], lm.mots.replace(/ · /g, ', ')]);
    // rune
    const ru = hasard(iso + '|rune|' + gr) % 24;
    sig.push(['Rune · ' + RUNES[ru][1], 'runes', TON_RUNE[ru], RUNES[ru][3].replace(/ · /g, ', ')]);
    // Chine
    const moi = anneeChinoise(nais).animal, jc = animalDuJour(iso), rel = relation(moi, jc.animal);
    sig.push(['Chine · jour ' + artCN(ANIMAUX[jc.animal][0], true), 'chine', rel[0], `${rel[1]} avec ton signe, ${artCN(ANIMAUX[moi][0])} : ${rel[2]}`]);
    // Maya
    const my = mayaDe(iso), toi = mayaDe(nais);
    sig.push(['Maya · ' + my.ton + ' ' + NAHUAL[my.s][0], 'maya', (my.s === toi.s ? 1 : 0) + (my.ton === toi.ton ? 1 : 0),
      my.s === toi.s ? "c'est ton signe de naissance : tu es dans ton élément" : my.ton === toi.ton ? "même ton que le jour de ta naissance" : NAHUAL[my.s][1] + ', ton ' + TONS[my.ton][0].toLowerCase()]);
    // nombres
    const [, nm, nj] = nais.split('-'), [an, mo, jo] = iso.split('-');
    const jour = reduire(reduire(reduire(somme(chiffres(nj + nm + an))) + (+mo)) + somme(chiffres(jo)));
    sig.push(['Nombres · jour ' + jour, 'nombres', 0, sensDe(jour)[0] + ' : ' + sensDe(jour)[3]]);
    // Yi King
    const ly = lectureYi(yiDe(iso, d));
    sig.push(['Yi King · ' + ly.n + ' ' + HEXA[ly.n][1], 'yiking', 0, HEXA[ly.n][2]]);
    // le fil rouge : chaque pratique désigne un domaine
    const votes = [[DOM_PLANETE[d.maitre], 'jour ' + dePlanete(d.maitre)], [DOM_ELEM[elemL], 'Lune en ' + SIGNES[sgL][1]], [DOM_MAJ[tj], ARCANES[tj][1]], [lm.coul, lm.nom],
      [DOM_NB[jour], 'jour personnel ' + jour], [DOM_RUNE[ru], 'rune ' + RUNES[ru][1]], [DOM_CN[elementDe(jc.tronc)], 'jour ' + deNom(ELEMENTS_CN[elementDe(jc.tronc)][0]) + ' (Chine)'],
      [DOM_MAYA[my.s % 4], NAHUAL[my.s][0] + ' (Maya, ' + DIRS[my.s % 4][0] + ')']];
    const compte = [0, 0, 0, 0, 0]; votes.forEach(x => compte[x[0]]++);
    const dom = votes.find(x => compte[x[0]] === Math.max(...compte))[0];
    const S = somme(sig.map(s => s[2])), niveau = S >= 8 ? 4 : S >= 5 ? 3 : S >= 2 ? 2 : S >= -1 ? 1 : 0;
    return {iso, S, niveau, climat: CLIMATS[niveau], pos: borne((S - 3) / 7, -1, 1), sig, votes, compte, dom, tj, mj, ru, jour, tr,
      bons: d.meilleurs.map(k => d.heures[k]), pires: d.pires.map(k => d.heures[k]),
      voc: d.voc.map(x => [Math.max(x.a, d.t0), Math.min(x.b, d.t1)]).filter(x => x[1] > x[0])};
  }
  function jauge(pos, niveau) {                    // demi-cadran à cinq zones et son aiguille
    const pt = (deg, r) => [110 + r * Math.cos(rad(deg)), 112 - r * Math.sin(rad(deg))].map(x => x.toFixed(1)).join(' ');
    const coul = ['#f4a65e', '#e8dc92', '#8f97c9', '#8fe3b5', '#3fdc9f'], a = 90 - pos * 84;
    return `<svg class="jauge" viewBox="0 0 220 124" role="img" aria-label="Climat du jour">${coul.map((c, i) =>
      `<path d="M ${pt(180 - i * 36 - 1.5, 92)} A 92 92 0 0 1 ${pt(180 - (i + 1) * 36 + 1.5, 92)}" stroke="${c}" stroke-width="15" fill="none" stroke-linecap="butt" opacity="${i === niveau ? 1 : .3}"/>`).join('')}
      <line x1="110" y1="112" x2="${pt(a, 74).split(' ')[0]}" y2="${pt(a, 74).split(' ')[1]}" stroke="#fff3cf" stroke-width="3.5" stroke-linecap="round"/><circle cx="110" cy="112" r="8" fill="#e8c77c"/>
      <text x="14" y="122" class="jt">−</text><text x="206" y="122" class="jt" text-anchor="end">+</text></svg>`;
  }
  function conclusion() {
    const b = bilan(D); semaine.set(cleS(D.date), b);
    const pour = b.sig.filter(s => s[2] > 0).sort((x, y) => y[2] - x[2]), contre = b.sig.filter(s => s[2] < 0).sort((x, y) => x[2] - y[2]), neutres = b.sig.filter(s => s[2] === 0);
    const dom = DOMS[b.dom], a = ARCANES[b.tj], lm = lame(b.mj), sj = sensDe(b.jour), n = b.compte[b.dom], net = n >= 3;
    const ligne = s => `<li role="button" tabindex="0" data-aller="${s[1]}"><span class="${s[2] > 0 ? 'pos' : s[2] < 0 ? 'neg' : 'nul'}">${s[2] > 0 ? '+' + s[2] : s[2] < 0 ? '−' + -s[2] : '·'}</span><div><b>${esc(s[0])}</b> — ${esc(s[3])}</div></li>`;
    const aFaire = [...b.bons.map(h => `<b>${hm(h.d)} – ${hm(h.f)}</b> : ${ACTIV[h.pl].i} ${ACTIV[h.pl].t.toLowerCase()} (heure ${dePlanete(h.pl)})`),
      `${dom[1]} ${dom[0]} : ${dom[3]}.`, `Le Tarot : ${esc(a[5])}`, `Les nombres (jour ${b.jour}) : ${sj[3]}.`];
    const aEviter = [...b.pires.map(h => `<b>${hm(h.d)} – ${hm(h.f)}</b> : heure ${dePlanete(h.pl)} plus délicate, prends un peu plus de soin`),
      ...b.voc.map(x => `<b>${hm(x[0])} – ${hm(x[1])}</b> : Lune en pause, prévois un suivi pour ce qui est nouveau`),
      ...b.tr.filter(t => t.ton < 0).slice(0, 2).map(t => `${nom(t.p)} bouscule ${POSSESSIF[t.k]} : ménage ${DOMAINES[t.k]}`),
      ...contre.filter(s => /^(Tarot|Rune|Chine)/.test(s[0])).map(s => `${esc(s[0])} : ${esc(s[3])}`)];
    const date = D.jour_nom + ' ' + dateFr(D.date);
    zone().innerHTML = `<div class="pgrille deux">
      <div class="carte large verdictJour" data-c="${b.climat[1]}">
        <div>${jauge(b.pos, b.niveau)}<p class="niveau">${b.climat[0]}</p></div>
        <div><h2>LA CONCLUSION ${estAujourdhui() ? 'DU JOUR' : 'DU ' + dateFr(D.date).toUpperCase()}</h2>
          <p class="phrase">${date.charAt(0).toUpperCase() + date.slice(1)} : journée <b>${b.climat[3]}</b>. ${b.climat[2]}</p>
          <p class="phrase">${net ? `Le fil rouge, désigné par <b>${n} pratiques sur ${b.votes.length}</b>` : 'Les pratiques sont partagées ; le thème le plus cité'} : ${dom[1]} <b>${dom[0].toLowerCase()}</b>. Concrètement : ${dom[3]}.</p>
          <p class="phrase">${b.bons.length ? `Ton meilleur créneau : <b>${hm(b.bons[0].d)} – ${hm(b.bons[0].f)}</b>, pour ${ACTIV[b.bons[0].pl].t.toLowerCase()}. ` : ''}Le mot du Tarot : « ${esc(a[5])} »</p>
          <div class="mots">${[...new Set([...a[3].split(' · '), ...lm.mots.split(' · '), ...RUNES[b.ru][3].split(' · ')])].slice(0, 8).map(m => `<span>${esc(m)}</span>`).join('')}</div></div>
      </div>
      <div class="carte large"><h2>LA SEMAINE EN UN COUP D'ŒIL · clique un jour pour le voir</h2>
        <div class="sem7" id="sem7">${sem7()}</div>
        <p class="note">La hauteur de la barre suit le climat du jour. Dessous : le fil rouge et les deux cartes du jour.</p></div>
      <div class="colonne">
        <div class="carte"><h2>CE QUI TE PORTE</h2>${pour.length ? `<ul class="detail bilan">${pour.map(ligne).join('')}</ul>` : '<p class="vide">Aucun coup de pouce marqué ce jour-là.</p>'}</div>
        <div class="carte"><h2>CE QUI DEMANDE DE L'ATTENTION</h2>${contre.length ? `<ul class="detail bilan">${contre.map(ligne).join('')}</ul>` : '<p class="vide">Aucun frein marqué ce jour-là.</p>'}</div>
        <div class="carte"><h2>LES AUTRES VOIX</h2><ul class="detail bilan">${neutres.map(ligne).join('')}</ul>
          <p class="note">Chaque pratique donne une note de −2 à +2. Leur somme (${b.S > 0 ? '+' : b.S < 0 ? '−' : ''}${Math.abs(b.S)} ce jour-là) place l'aiguille : c'est une lecture symbolique, pas une prévision. Elle propose, tu décides.</p></div>
      </div>
      <div class="colonne">
        <div class="carte"><h2>LE FIL ROUGE · de quoi parle la journée</h2>
          <div class="filrouge">${DOMS.map((x, i) => `<div class="${i === b.dom ? 'premier' : ''}"><span>${x[1]} ${x[0]}</span><i><b style="width:${b.compte[i] / b.votes.length * 100}%;background:${x[2]}"></b></i><em>${b.compte[i]}</em>
            <small>${b.votes.filter(v => v[0] === i).map(v => esc(v[1])).join(' · ') || '—'}</small></div>`).join('')}</div>
          <p class="note">Huit pratiques désignent chacune un domaine. Plus elles s'accordent, plus le thème du jour est net.</p></div>
        <div class="carte"><h2>À FAIRE</h2><ul class="coche oui">${aFaire.map(x => `<li>${x}</li>`).join('')}</ul></div>
        <div class="carte"><h2>À FAIRE AVEC ATTENTION</h2>${aEviter.length ? `<ul class="coche non">${aEviter.map(x => `<li>${x}</li>`).join('')}</ul>` : '<p class="vide">Rien de particulier ce jour-là.</p>'}</div>
      </div></div>`;
    lierSem7();
  }
  function sem7() {
    return SEPT.map(k => { const iso = isoPlus(D.date, k), d = new Date(iso + 'T12:00:00'), x = semaine.get(cleS(iso)), auj = iso === dateLocale(Date.now());
      return `<button data-sem="${k}" class="${k === 0 ? 'ici' : ''}" title="${x ? 'Journée « ' + x.climat[3] + ' » · ' + DOMS[x.dom][0] : 'Calcul en cours…'}"><small>${auj ? "aujourd'hui" : d.toLocaleDateString('fr-FR', {weekday: 'long'})}</small><b>${d.getDate()} ${d.toLocaleDateString('fr-FR', {month: 'short'})}</b>
        <span class="barre"><i data-c="${x ? x.climat[1] : 'att'}" style="height:${x ? Math.round(18 + (x.pos + 1) * 26) : 18}px"></i></span><em data-c="${x ? x.climat[1] : 'att'}">${x ? x.climat[0] : '…'}</em><u>${x ? DOMS[x.dom][1] + ' ' + carteCourte(x) : '&nbsp;'}</u></button>`; }).join('');
  }
  function lierSem7() { zone().querySelectorAll('[data-sem]').forEach(x => x.onclick = () => { if (+x.dataset.sem) changerJour(+x.dataset.sem); }); }
  const carteCourte = x => { const m = lame(x.mj); return ARCANES[x.tj][0] + ' · ' + (m.val === 14 ? 'Roi' : m.val > 10 ? RANGS[m.val - 1][0] : m.val === 1 ? 'As' : m.val) + COULEURS[m.coul][1] + V; };

  /* =====================================================================
     JOURNAL — les tirages que tu as choisi de garder
     ===================================================================== */
  const TYPES_J = {tarot: ['Tarot', '✦'], yiking: ['Yi King', '☯'], runes: ['Runes', 'ᚱ']};
  let journal = [], journalV = 0, filtreJ = 'tous', aSupprimer = null, horsLigne = false, journalDe = null, erreurJ = '';
  const reponseJournal = r => r.json().catch(() => ({})).then(j => { if (!Array.isArray(j)) throw new Error((j && j.erreur) || ''); erreurJ = ''; return j; });   // message du serveur gardé
  const cleJournal = () => profilId() ? 'journal:' + profilId() : 'journal';           // copie locale, une par personne
  const aMoi = e => !profilId() || (e.profil || (D && D.origine) || '') === profilId();   // une entrée sans profil appartient au profil d'origine
  function envoyerJournal(op) {
    memoire.ecrire(cleJournal(), JSON.stringify(journal));
    fetch('/api/journal', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(profilId() ? {...op, profil: profilId()} : op)})
      .then(reponseJournal).then(() => { if (horsLigne) { horsLigne = false; journalV++; } })
      .catch(e => { erreurJ = (e && e.message) || ''; horsLigne = true; journalV++; });
  }
  function chargerJournal() {              // appelé dès que D (et donc le profil) est connu
    const id = journalDe = profilId();
    journal = [];
    try {
      let brut = memoire.lire(cleJournal(), null);
      if (brut === null && D && id === D.origine) brut = memoire.lire('journal', null);    // ancienne copie, d'avant les profils
      const l = JSON.parse(brut || '[]'); if (Array.isArray(l)) journal = l.filter(aMoi);
    } catch (e) {}
    journalV++;
    fetch('/api/journal' + (id ? '?profil=' + encodeURIComponent(id) : '')).then(reponseJournal)
      .then(j => { if (id !== profilId()) return; journal = j.filter(aMoi); memoire.ecrire(cleJournal(), JSON.stringify(journal)); journalV++; })
      .catch(e => { if (id !== profilId()) return; erreurJ = (e && e.message) || ''; horsLigne = true; journalV++; });
  }
  function garderTirage(type) {
    const data = type === 'tarot' ? {jeu: jeu78 ? 78 : 22, cartes: tirage.slice()} : type === 'yiking' ? {vals: yiLibre.slice()} : {r: runes3.slice()};
    const e = {id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: Date.now(), date: dateLocale(Date.now()), type, q: questions[type].trim(), data, note: ''};
    if (profilId()) e.profil = profilId();
    journal.push(e); gardes[type] = e.id; journalV++;
    envoyerJournal({op: 'ajouter', entree: e});
  }
  const notesEnvoyees = new Map();         // id → dernière note envoyée (pas de double envoi entre la frappe et la sortie du champ)
  function envoyerNote(e) {
    const x = journal.find(y => y.id === e.id);
    if (!x || notesEnvoyees.get(x.id) === e.note) return;
    x.note = e.note; notesEnvoyees.set(x.id, e.note);
    envoyerJournal({op: 'note', id: x.id, note: e.note});
  }
  function corpsTirage(e) {                // le dessin et le résumé d'un tirage gardé
    if (e.type === 'tarot') { const c = e.data.cartes, s = lame(c[4]);
      return `<div class="jcartes">${c.map((x, k) => `<div><small>${POSES[k][0]}</small>${carte(x, {w: 58})}<b>${esc(lame(x).nom)}</b></div>`).join('')}</div>
        <p>La synthèse, <b>${esc(s.nom)}</b> : ${esc(s.texte)} <b>${esc(s.conseil)}</b></p>`; }
    if (e.type === 'yiking') { const l = lectureYi(e.data.vals);
      return `<div class="duo">${dessinHexa(e.data.vals, 64)}<div><p class="gros" style="font-size:19px">${l.n} · ${esc(HEXA[l.n][1])}</p><p class="sous">${HEXA[l.n][0]}${l.n2 ? ' · évolue vers ' + l.n2 + ', ' + esc(HEXA[l.n2][1]) : ' · stable'}</p><p>${esc(HEXA[l.n][2])}</p></div></div>`; }
    const r = e.data.r;
    return `<div class="jcartes">${r.map((x, k) => `<div><small>${NORNES[k][0]}</small>${pierre(x, {w: 56})}<b>${RUNES[x][1]}</b></div>`).join('')}</div>
      <p>${r.map((x, k) => `<b>${NORNES[k][0]}</b> : ${RUNES[x][3].replace(/ · /g, ', ')}`).join('. ')}.</p>`;
  }
  function journalVue() {
    const valides = journal.filter(e => { try { corpsTirage(e); return !!TYPES_J[e.type] && aMoi(e); } catch (x) { return false; } }).sort((x, y) => y.t - x.t);
    const liste = valides.filter(e => filtreJ === 'tous' || e.type === filtreJ), parJour = new Map();
    liste.forEach(e => { if (!parJour.has(e.date)) parJour.set(e.date, []); parJour.get(e.date).push(e); });
    const compter = (items, nomDe) => { const c = new Map(); items.forEach(i => c.set(i, (c.get(i) || 0) + 1));
      return [...c].filter(x => x[1] > 1).sort((x, y) => y[1] - x[1]).slice(0, 4).map(x => `<li><b>${esc(nomDe(x[0]))}</b> <span class="calc">× ${x[1]}</span></li>`).join(''); };
    const retours = [['Tarot', compter(valides.filter(e => e.type === 'tarot').flatMap(e => e.data.cartes), i => lame(i).nom)],
      ['Yi King', compter(valides.filter(e => e.type === 'yiking').map(e => lectureYi(e.data.vals).n), n => n + ' · ' + HEXA[n][1])],
      ['Runes', compter(valides.filter(e => e.type === 'runes').flatMap(e => e.data.r), i => RUNES[i][1])]].filter(x => x[1]);
    const nb = t => valides.filter(e => e.type === t).length;
    zone().innerHTML = `<div class="pgrille deux journal">
      <div class="colonne">
        <div class="carte"><h2>TON JOURNAL DES TIRAGES</h2>
          <div class="bascule">${[['tous', 'Tout · ' + valides.length], ...Object.keys(TYPES_J).map(t => [t, TYPES_J[t][1] + V + ' ' + TYPES_J[t][0] + ' · ' + nb(t)])].map(([id, t]) => `<button data-filtre="${id}" class="${filtreJ === id ? 'actif' : ''}">${t}</button>`).join('')}</div>
          ${horsLigne ? `<p class="note" style="color:var(--danger)">Le journal n'a pas pu être lu ou enregistré sur le disque${erreurJ ? ' : ' + esc(erreurJ) : '.'} Tes tirages restent gardés dans cette fenêtre ; si ça continue, ferme puis relance l'application.</p>` : ''}
          ${liste.length ? '' : `<p class="vide" style="margin-top:14px">${valides.length ? 'Aucun tirage de ce type pour l\'instant.' : 'Ton journal est vide. Fais un tirage dans l\'onglet Tarot, Yi King ou Runes, puis clique « ＋ Garder dans mon journal » : il apparaîtra ici, avec ta question.'}</p>`}</div>
        ${[...parJour].map(([iso, es]) => `<div class="carte"><h2>${new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}).toUpperCase()}<span role="button" tabindex="0" data-voir="${iso}">voir ce jour ›</span></h2>
          ${es.map(e => `<div class="tirage"><div class="tete"><b>${TYPES_J[e.type][1] + V} ${TYPES_J[e.type][0]}${e.type === 'tarot' ? ' · ' + (e.data.jeu === 78 ? '78 cartes' : '22 arcanes') : ''}</b><span>${hm(e.t)}</span>
              <button class="suppr${aSupprimer === e.id ? ' sur' : ''}" data-suppr="${e.id}" title="Supprimer ce tirage">${aSupprimer === e.id ? 'Supprimer pour de bon ?' : '✕'}</button></div>
            ${e.q ? `<p class="qu">« ${esc(e.q)} »</p>` : '<p class="qu vide">Pas de question notée.</p>'}
            ${corpsTirage(e)}
            <textarea data-note="${e.id}" maxlength="2000" rows="2" placeholder="Ta note : ce que tu en as pensé, ce qui s'est passé ensuite…">${esc(e.note || '')}</textarea></div>`).join('')}</div>`).join('')}
      </div>
      <div class="colonne">
        <div class="carte"><h2>EN CHIFFRES</h2>
          <div class="piliers">${Object.keys(TYPES_J).map(t => `<div><small>${TYPES_J[t][0]}</small><b style="font-size:26px">${nb(t)}</b><span>tirage${nb(t) > 1 ? 's' : ''}</span></div>`).join('')}</div>
          ${valides.length ? `<p class="note">Premier tirage gardé le ${dateFr(valides[valides.length - 1].date)}.</p>` : ''}</div>
        <div class="carte"><h2>CE QUI REVIENT</h2>
          ${retours.length ? retours.map(([t, h]) => `<h3 style="margin-top:6px">${t}</h3><ul class="coche">${h}</ul>`).join('') : '<p class="vide">Quand une carte, une rune ou un hexagramme sortira plusieurs fois dans tes tirages, tu le verras ici.</p>'}</div>
        <div class="carte"><h2>COMMENT ÇA MARCHE</h2>
          <p style="margin-top:0">Dans <b>Tarot</b>, <b>Yi King</b> ou <b>Runes</b>, écris ta question, fais ton tirage, puis clique <b>« ＋ Garder dans mon journal »</b>.</p>
          <p>Reviens plus tard écrire sous le tirage ce qui s'est réellement passé : c'est comme ça qu'on voit si un tirage « parlait ».</p>
          <p class="note">Les cartes, runes et hexagrammes <i>du jour</i> n'ont pas besoin d'être gardés : ils se recalculent pour n'importe quelle date avec le bandeau des jours. Le journal est enregistré sur ton ordinateur, dans le dossier de l'application.</p></div>
      </div></div>`;
    zone().querySelectorAll('[data-filtre]').forEach(b => b.onclick = () => { filtreJ = b.dataset.filtre; aSupprimer = null; garder(dessiner); });
    zone().querySelectorAll('[data-suppr]').forEach(b => b.onclick = () => {
      const id = b.dataset.suppr;
      if (aSupprimer !== id) { aSupprimer = id; garder(dessiner); return; }
      journal = journal.filter(e => e.id !== id); aSupprimer = null; journalV++;
      Object.keys(gardes).forEach(t => { if (gardes[t] === id) gardes[t] = null; });
      envoyerJournal({op: 'supprimer', id}); garder(dessiner);
    });
    zone().querySelectorAll('[data-note]').forEach(t => {
      const e = journal.find(x => x.id === t.dataset.note);
      t.onkeydown = ev => ev.stopPropagation();          // les flèches servent à écrire, pas à changer de jour
      t.oninput = () => { e.note = t.value; clearTimeout(t.minuteur); t.minuteur = setTimeout(() => envoyerNote(e), 800); };   // enregistrée 800 ms après la frappe
      t.onchange = () => { e.note = t.value; clearTimeout(t.minuteur); envoyerNote(e); };
    });
    zone().querySelectorAll('[data-voir]').forEach(b => { const aller = async () => { const n = ecartJours(D.date, b.dataset.voir); if (n) await changerJour(n); ouvrir('jour'); };
      b.onclick = aller; b.onkeydown = ev => { if (ev.key === 'Enter') aller(); }; });
  }

  function lierCommun() {                  // ce qui est commun à tous les onglets : question, « garder », liens entre onglets
    zone().querySelectorAll('[data-q]').forEach(i => i.oninput = () => { questions[i.dataset.q] = i.value; });
    zone().querySelectorAll('[data-garder]').forEach(b => b.onclick = () => { garderTirage(b.dataset.garder); garder(dessiner); });
    zone().querySelectorAll('[data-aller]').forEach(b => { b.onclick = () => ouvrir(b.dataset.aller); b.onkeydown = e => { if (e.key === 'Enter') ouvrir(b.dataset.aller); }; });
  }

  const duo = () => { if (typeof Duo !== 'undefined') Duo.vue(); else zone().innerHTML = '<p class="vide">Chargement de l\'onglet…</p>'; };     // duo.js
  const VUES = {jour: synthese, theme, tarot, qabale, maya, egypte, nombres, yiking, runes, chine, conclusion, duo, journal: journalVue};
  function cleDe() {                       // on ne redessine que si quelque chose a changé
    if (onglet === 'horloge' || !D) return '';
    if (onglet === 'journal') return 'journal|' + journalV;
    let k = onglet + '|' + D.date + '|' + estAujourdhui();
    if (onglet === 'qabale') { const h = heureIci(); k += '|' + (h ? h.d : ''); }
    if (onglet === 'egypte' || onglet === 'jour' || onglet === 'chine') k += '|' + Math.floor(T / 60000);
    if (onglet === 'theme') k += '|' + Math.floor(T / 600000);
    if (onglet === 'duo') k += '|' + Math.floor(T / 300000) + '|' + (typeof Duo !== 'undefined' ? Duo.cle() : '');
    if (onglet === 'tarot') { const f = Math.min(1, Math.max(0, (T - D.t0) / (D.t1 - D.t0))); k += '|' + Math.floor(lon('Soleil', f) / 10) + '|' + Math.floor(lon('Lune', f) / 10); }
    return k;
  }
  let cleSem = '';
  const cleSemaine = () => D ? cleS(D.date) + '|' + SEPT.filter(n => semaine.get(cleS(isoPlus(D.date, n)))).length : '';
  function majOnglets() {                  // l'onglet « Aujourd'hui » porte la date quand on regarde un autre jour
    const b = document.querySelector('.onglets [data-onglet=jour]');
    if (b && D) b.lastChild.textContent = estAujourdhui() ? "AUJOURD'HUI" : new Date(D.date + 'T12:00:00').toLocaleDateString('fr-FR', {weekday: 'short', day: 'numeric', month: 'short'}).toUpperCase();
  }
  function dessiner() {
    if (onglet === 'horloge' || !D) return;
    VUES[onglet]();
    if (onglet !== 'journal') { zone().insertAdjacentHTML('afterbegin', bandeau()); lierBandeau(); }
    lierCommun(); majOnglets(); ajuster();
    cle = cleDe(); cleSem = cleSemaine();
  }
  const ZOOM_MIN = .9;                     // en dessous, le texte devient difficile à lire : on préfère faire défiler
  function ajuster() {                     // page « Aujourd'hui » : on réduit un peu l'affichage pour que tout tienne, si c'est possible
    const g = zone().querySelector('.pgrille.apercu');
    if (!g || innerWidth < 1050) { if (g) { g.style.zoom = ''; g.style.maxWidth = ''; } return; }
    const tient = z => { g.style.zoom = z; g.style.maxWidth = Math.round(1420 / z) + 'px'; return zone().scrollHeight <= zone().clientHeight + 14; };   // 14 : cartes encore en train d'apparaître
    if (tient(1)) return;                  // réduit, mais toujours sur toute la largeur : on cherche la plus grande taille qui tient
    if (!tient(ZOOM_MIN)) { tient(1); return; }    // trop long même à 90 % : taille normale, et on fait défiler
    let bas = ZOOM_MIN, haut = 1;
    for (let i = 0; i < 7; i++) { const m = (bas + haut) / 2; if (tient(m)) bas = m; else haut = m; }
    tient(bas);
  }
  function majSemaine() {                  // le climat d'un jour voisin vient d'arriver : on met à jour sans tout redessiner
    cleSem = cleSemaine();
    const j = zone().querySelector('.jours');
    if (j && document.activeElement !== $('#jDate')) { j.outerHTML = bandeau(); lierBandeau(); }
    if ($('#sem7')) { $('#sem7').innerHTML = sem7(); lierSem7(); }
  }
  const ecritNote = () => { const a = document.activeElement; return (onglet === 'journal' && !!(a && a.dataset && a.dataset.note)) || (onglet === 'duo' && !!a && a.id === 'dzAutre'); };   // ne pas redessiner sous les doigts
  function verifier() {
    if (!D || onglet === 'horloge') return;
    if (cleDe() !== cle) { if (!ecritNote()) garder(dessiner); }
    else if (onglet !== 'journal' && cleSemaine() !== cleSem) majSemaine();
    if (onglet !== 'journal' && SEPT.some(n => !semaine.has(cleS(isoPlus(D.date, n))))) chargerSemaine();
  }
  function ouvrir(id) {
    onglet = id; document.body.dataset.onglet = id; cle = ''; aSupprimer = null;
    document.querySelectorAll('.onglets button').forEach(b => b.classList.toggle('actif', b.dataset.onglet === id));
    memoire.ecrire('onglet', id);
    if (id !== 'horloge') { selQauto = true; zone().classList.remove('calme'); dessiner(); zone().scrollTop = 0; }
  }
  function installer() {
    const barre = document.createElement('nav');
    barre.className = 'onglets';
    barre.innerHTML = ONGLETS.map(([id, t, g]) => `<button class="pilule" data-onglet="${id}"><span>${g + V}</span>${t.toUpperCase()}</button>`).join('');
    $('header').appendChild(barre);
    barre.querySelectorAll('button').forEach(b => b.onclick = () => ouvrir(b.dataset.onglet));
    document.body.dataset.onglet = 'horloge';
    barre.firstElementChild.classList.add('actif');
    if (D) chargerJournal();               // sinon au premier jour chargé : il faut connaître le profil
    addEventListener('resize', ajuster);
    setInterval(verifier, 1000);
  }
  installer();
  return {jour() { if (D && journalDe !== profilId()) chargerJournal(); fiche = null; ficheYi = null; ficheR = null; cle = ''; majOnglets(); if (onglet !== 'horloge' && !ecritNote()) garder(dessiner); }, ouvrir, climat: d => bilan(d).climat,
    redessiner() { if (onglet === 'duo' && D && !ecritNote()) garder(dessiner); },      // duo.js : données arrivées (si la liste est ouverte, verifier() redessinera à sa fermeture)
    outils: {zone, dateFr, estAujourdhui, leJour, accord, heureConnue, badgeHeure, natalPos, aspectEntre, ASTRES, signeDe, degre, nomAstre, GLYPHE, SIGNE_TXT,
      anneeChinoise, nouvelAn, animalDuJour, relation, badgeRel, ANIMAUX, ELEMENTS_CN, elementDe, yinYang, artCN, reduire, chiffres, somme, sensDe, MAITRES, SENS,
      jauge, borne},
    _test: {mayaDe, signeEgyptien, jourJulien, reduire22, reduire, lame, lameDuDecan, bilan, journal: () => journal}};
})();
