/* Horloge planétaire — corpus de textes (mythes, tradition, conseils, voyage).
 * But : que deux heures d'une même planète ne disent pas la même chose. Le choix d'un texte dépend du jour et de l'heure
 * (même heure = même texte, l'heure suivante ou le lendemain = un autre).
 * Chaque ajout doit rester fidèle à sa source : pas d'invention présentée comme de la tradition.
 * Ton (décidé avec le propriétaire le 22/12/2026) : la roue propose, la personne décide. Jamais d'ordre ni de peur
 * (pas de « évite », « attends », « ne décide rien », « mauvais moment ») : on dit à quoi faire plus attention.
 * Sources principales :
 *  - Clavicule de Salomon, livre I, ch. 2 (trad. S. L. MacGregor Mathers, 1889) : à quoi servent les heures de chaque planète.
 *  - W. Lilly, Christian Astrology (1647) ; G. Bonatti, Liber astronomiae, traité des élections (XIIIe s.).
 *  - Ptolémée, Tétrabible I.5-7 (bénéfiques, maléfiques, planètes diurnes et nocturnes : la « secte »).
 *  - Hésiode (Théogonie, Les Travaux et les Jours), Homère (Iliade, Odyssée, Hymnes), Ovide (Métamorphoses),
 *    Pindare (Olympiques II), Pausanias, Virgile (Géorgiques), Apollodore (Bibliothèque).
 */
window.TEXTES = (function () {
  'use strict';
  const graine = s => { let h = 2166136261; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); } return h >>> 0; };
  const un = (liste, cle) => liste[graine(cle) % liste.length];

  /* ---------- mythes : plusieurs récits par dieu, avec leur source ---------- */
  const MYTHES = {
    Soleil: [
      ["Chaque matin, Hélios lance son quadrige d'or d'un bout à l'autre du ciel. Rien n'échappe à son regard.", 'Hymne homérique à Hélios'],
      ["C'est Hélios qui vit Arès et Aphrodite ensemble et courut le dire à Héphaïstos : celui qui voit tout finit par tout révéler.", 'Homère, Odyssée VIII'],
      ["Phaéton supplia son père Hélios de conduire son char un seul jour ; les chevaux s'emballèrent et le ciel prit feu. La lumière demande la main sûre.", 'Ovide, Métamorphoses II'],
      ["Quand Déméter cherchait sa fille, seul Hélios put lui dire qu'Hadès l'avait enlevée : le Soleil est le témoin à qui l'on demande la vérité.", 'Hymne homérique à Déméter'],
      ["Les compagnons d'Ulysse mangèrent les bœufs sacrés d'Hélios malgré l'interdit, et aucun ne revit sa patrie. On ne prend pas ce qui appartient au Soleil.", 'Homère, Odyssée XII'],
      ["Les Rhodiens dressèrent à Hélios un colosse de bronze à l'entrée de leur port, une des Sept Merveilles : le Soleil aime ce qui se voit de loin.", 'Pline, Histoire naturelle XXXIV'],
    ],
    Lune: [
      ["Séléné traverse la nuit sur son char d'argent et veille sur le sommeil du berger Endymion.", 'Apollodore, Bibliothèque I.7'],
      ["Séléné est la sœur d'Hélios et d'Éos, l'Aurore : la nuit, le jour et le passage entre les deux forment une seule famille.", 'Hésiode, Théogonie 371'],
      ["Pour l'amour de Séléné, Endymion reçut un sommeil sans fin et une jeunesse sans âge : ce que la Lune aime, elle le garde intact.", 'Apollodore, Bibliothèque I.7'],
      ["On racontait que Pan séduisit Séléné en lui offrant une toison blanche comme la neige : la Lune se laisse toucher par la douceur.", 'Virgile, Géorgiques III'],
      ["De son union avec Endymion, Séléné eut cinquante filles, autant que de mois entre deux Jeux olympiques : la Lune compte le temps.", 'Pausanias, Description de la Grèce V.1'],
    ],
    Mercure: [
      ["Messager des dieux, patron des marchands et des voyageurs : le jour de sa naissance, Hermès inventait déjà la lyre.", 'Hymne homérique à Hermès'],
      ["Né le matin, Hermès vola le soir même les vaches d'Apollon et les fit marcher à reculons pour brouiller les traces. Vif, rusé, jamais à court d'idées.", 'Hymne homérique à Hermès'],
      ["Pris sur le fait, Hermès offrit sa lyre à Apollon et en fit un ami : chez lui, une bonne parole répare tout.", 'Hymne homérique à Hermès'],
      ["Hermès endormit Argus aux cent yeux avec sa flûte et ses histoires, puis délivra Io : les mots sont plus forts que la garde la plus serrée.", 'Ovide, Métamorphoses I'],
      ["Aux carrefours, les Grecs dressaient des piliers à la tête d'Hermès, les hermès, pour guider les voyageurs : il est le dieu des routes.", 'Pausanias ; Platon, Hipparque'],
      ["Hermès conduit les âmes d'un monde à l'autre : il est le seul dieu qui passe toutes les frontières, même celle des Enfers.", 'Homère, Odyssée XXIV'],
    ],
    Venus: [
      ["Sortie de l'écume au large de Cythère puis de Chypre, Aphrodite accorde le charme, l'harmonie et la douceur des accords.", 'Hésiode, Théogonie 188-200'],
      ["Héra emprunta la ceinture brodée d'Aphrodite, où se trouvent le désir et la parole qui persuade, pour charmer Zeus : Vénus prête son pouvoir à qui le demande.", 'Homère, Iliade XIV'],
      ["Le sculpteur Pygmalion tomba amoureux de sa statue ; Aphrodite lui donna vie. Ce qu'on aime vraiment finit par répondre.", 'Ovide, Métamorphoses X'],
      ["Grâce aux trois pommes d'or d'Aphrodite, Hippomène gagna la course contre Atalante : un peu de beauté au bon moment change l'issue.", 'Ovide, Métamorphoses X'],
      ["Du sang d'Adonis, son bien-aimé, Aphrodite fit naître l'anémone : même la peine, chez elle, devient une fleur.", 'Ovide, Métamorphoses X'],
      ["Pâris donna la pomme d'or à Aphrodite plutôt qu'à Héra ou Athéna : choisir le cœur plutôt que le pouvoir a toujours un prix.", 'Apollodore, Épitomé III'],
    ],
    Mars: [
      ["Arès aime le fracas des batailles : la force et le courage, mais sans la mesure d'Athéna.", 'Homère, Iliade V'],
      ["Blessé par Diomède, qu'Athéna guidait, Arès hurla comme dix mille guerriers : la force brute perd contre la force qui réfléchit.", 'Homère, Iliade V'],
      ["Les géants Aloades enfermèrent Arès treize mois dans une jarre de bronze : même le plus fort peut se laisser piéger par la hâte.", 'Homère, Iliade V'],
      ["Arès fut le premier jugé sur la colline qui porte son nom, l'Aréopage, et il fut acquitté : le courage a besoin d'un cadre.", 'Apollodore, Bibliothèque III.14'],
      ["Ses fils s'appellent Phobos et Déimos, la Peur et la Terreur ; ils l'accompagnent au combat. L'énergie de Mars se dirige, sinon elle effraie.", 'Hésiode, Théogonie 934'],
      ["Pris dans le filet invisible d'Héphaïstos avec Aphrodite, Arès fit rire tout l'Olympe : la fougue sans prudence finit exposée.", 'Homère, Odyssée VIII'],
    ],
    Jupiter: [
      ["Maître de la foudre et gardien des serments, Zeus distribue la fortune et la justice.", 'Hésiode, Théogonie'],
      ["Caché enfant dans une grotte de Crète, Zeus fut nourri par la chèvre Amalthée ; de sa corne naquit la corne d'abondance.", 'Callimaque, Hymne à Zeus ; Ovide, Fastes V'],
      ["Zeus Xénios protège les étrangers et les voyageurs : chez les Grecs, refuser l'hospitalité offensait le roi des dieux.", 'Homère, Odyssée IX'],
      ["Zeus et Hermès, déguisés en voyageurs, ne furent reçus que par le vieux couple Philémon et Baucis ; leur cabane devint un temple. La générosité attire la chance.", 'Ovide, Métamorphoses VIII'],
      ["Les Cyclopes, libérés par Zeus, lui forgèrent la foudre en remerciement : qui aide les autres reçoit sa puissance d'eux.", 'Hésiode, Théogonie 501-506'],
      ["Même Zeus ne pouvait rompre un serment juré sur le Styx : sa grandeur repose sur la parole donnée.", 'Hésiode, Théogonie 400'],
    ],
    Saturne: [
      ["Cronos dévora ses enfants par peur d'être détrôné. Il rappelle les limites et le temps qui passe.", 'Hésiode, Théogonie 459-467'],
      ["Rhéa donna à Cronos une pierre emmaillotée à la place de Zeus, et il l'avala sans voir la ruse : la peur rend aveugle.", 'Hésiode, Théogonie 485'],
      ["Sous le règne de Cronos vivait la race d'or : les hommes ignoraient la peine et la terre donnait d'elle-même. Saturne garde aussi le souvenir de l'âge d'or.", 'Hésiode, Les Travaux et les Jours 109'],
      ["Avec une faucille d'acier, Cronos sépara le Ciel de la Terre : Saturne tranche, met fin, fait de la place.", 'Hésiode, Théogonie 176-181'],
      ["Après sa défaite, Cronos règne sur les îles des Bienheureux, où vont les justes : la sévérité de Saturne mène aussi à la paix.", 'Pindare, Olympiques II'],
      ["À Rome, les Saturnales renversaient l'ordre : les maîtres servaient les esclaves. Saturne rappelle que toute hiérarchie a une fin.", 'Macrobe, Saturnales I'],
    ],
  };

  /* ---------- tradition : à quoi servaient les heures de chaque planète ---------- */
  const CLAVICULE = 'Clavicule de Salomon, I.2 (trad. Mathers)';
  const TRADITION = {
    Soleil: [["l'heure du Soleil sert à la richesse, à l'espoir, au gain, à la fortune, à la faveur des puissants, à apaiser l'hostilité et à se faire des amis", CLAVICULE],
      ["Soleil et Jupiter sont rangés parmi les planètes du jour : le Soleil est la lumière qui conduit la secte diurne", 'Ptolémée, Tétrabible I.7']],
    Lune: [["l'heure de la Lune sert aux ambassades, aux voyages, aux messages, à la navigation, aux réconciliations, à l'amour et au commerce par voie d'eau", CLAVICULE],
      ["pour Bonatti et Lilly, rien ne réussit vraiment si la Lune est mal disposée : c'est elle qu'on regarde d'abord pour choisir un moment", 'Lilly, Christian Astrology ; Bonatti, élections']],
    Mercure: [["l'heure de Mercure sert à l'éloquence et à l'intelligence, à la rapidité dans les affaires, au savoir, aux écrits et au commerce", CLAVICULE],
      ["Mercure prend la nature des planètes qui le touchent : de jour il agit avec les planètes diurnes, de nuit avec les nocturnes", 'Ptolémée, Tétrabible I.5-7']],
    Venus: [["l'heure de Vénus sert à nouer des amitiés, à la bonté et à l'amour, aux entreprises joyeuses et agréables, et aux voyages", CLAVICULE],
      ["Vénus est la petite bénéfique : elle adoucit, accorde, embellit", 'Ptolémée, Tétrabible I.5']],
    Mars: [["l'heure de Mars sert au courage, à la victoire sur l'adversaire et aux combats ; on la tenait aussi pour l'heure des discordes", CLAVICULE],
      ["Mars est la petite maléfique : il chauffe et dessèche, utile pour trancher, dangereux pour réunir", 'Ptolémée, Tétrabible I.5']],
    Jupiter: [["l'heure de Jupiter sert à obtenir des honneurs, à acquérir des richesses, à nouer des amitiés et à préserver la santé", CLAVICULE],
      ["Jupiter est la grande bénéfique : il tempère, agrandit et protège", 'Ptolémée, Tétrabible I.5']],
    Saturne: [["l'heure de Saturne touche aux bâtiments, aux biens durables, aux terres, aux semences et aux récoltes, et à l'acquisition du savoir ; on la jugeait aussi propre à semer la discorde", CLAVICULE],
      ["Saturne est la grande maléfique : il refroidit, ralentit et éprouve ; on le réservait à ce qui doit durer longtemps", 'Ptolémée, Tétrabible I.5']],
  };

  /* ---------- verdicts : la phrase générale, puis la nuance propre à la planète ---------- */
  const BASE = {
    fav: ['Bon moment pour {v}.', 'Le ciel t\'ouvre la porte : c\'est le moment de {v}.', 'Feu vert pour {v}.',
      'Profite de cette heure pour {v}.', 'Heure porteuse : {v} devrait passer plus facilement que d\'habitude.', 'Si tu as quelque chose à {v0}, c\'est maintenant.'],
    neu: ['Moment ordinaire : tu peux {v}, sans coup de pouce particulier.', 'Heure tranquille, ni aide ni frein : {v} reste possible.',
      'Rien de spécial dans le ciel : avance à ton rythme.', 'Heure neutre : bonne pour l\'entretien, moins pour les grands débuts.',
      'Pas d\'élan particulier : fais ce qui est prévu, sans forcer.'],
    evi: ['Si c\'est important pour toi, vas-y, en prenant un peu plus de soin.', 'La tradition voit cette heure à contre-courant : avance à ton rythme.',
      'Heure plus exigeante : une chose à la fois, avec soin.', 'Heure délicate selon la tradition : prépare bien, puis fais confiance à ton jugement.',
      'Une décision à prendre ? Relis-la une fois de plus, puis tranche.'],
  };
  const NUANCE = {
    Soleil: {fav: ['Ta présence compte : montre-toi, on te remarquera.', 'Bon pour parler à quelqu\'un qui a du pouvoir.'],
      neu: ['Reste simple, sans chercher à briller.'], evi: ['Gare à l\'orgueil et aux heurts avec l\'autorité.', 'Ne cherche pas à avoir raison à tout prix.']},
    Lune: {fav: ['Écoute ton ressenti, il est juste en ce moment.', 'Bon pour les proches, la maison, le soin.'],
      neu: ['Suis ta routine, elle te porte.'], evi: ['Humeur changeante et fatigue : ménage-toi.', 'Ne prends pas une impression pour une certitude.']},
    Mercure: {fav: ['Les mots viennent bien : écris, appelle, explique.', 'Bon pour apprendre vite et négocier.'],
      neu: ['Relis avant d\'envoyer.'], evi: ['Risque d\'erreurs dans les papiers ou de messages mal compris : relis-toi.', 'Avant de signer, vérifie une fois de plus.']},
    Venus: {fav: ['Les gens sont bien disposés : arrondis les angles, fais plaisir.', 'Bon pour la beauté, l\'art, les retrouvailles.'],
      neu: ['Un petit plaisir simple suffit.'], evi: ['Gare aux dépenses impulsives et aux malentendus affectifs.', 'Ne cherche pas à plaire à tout prix.']},
    Mars: {fav: ['L\'énergie est là : attaque ce qui fait peur.', 'Bon pour l\'effort physique et les décisions franches.'],
      neu: ['Dépense ton énergie dans le corps, pas dans les disputes.'], evi: ['Risque d\'impatience et de dispute : respire avant de répondre.', 'Prudence avec les outils, la route et les mots tranchants.']},
    Jupiter: {fav: ['Demande grand : la générosité circule.', 'Bon pour les démarches, l\'argent, les conseils d\'un sage.'],
      neu: ['Reste ouvert, une bonne surprise n\'est pas exclue.'], evi: ['Gare à l\'excès de confiance : ne promets pas trop.', 'La juste mesure est ton alliée : ni trop, ni trop vite.']},
    Saturne: {fav: ['Bon pour ce qui doit durer : structure, engage-toi sur le long terme.', 'La patience paie maintenant.'],
      neu: ['Range, trie, termine : c\'est déjà beaucoup.'], evi: ['Lenteurs et blocages : prévois de la marge.', 'Heure idéale pour finir ce qui traîne. Du neuf ? Prévois de la marge.']},
  };

  /* ---------- exemples concrets (plusieurs listes par planète) ---------- */
  const EXEMPLES = {
    Jupiter: ['demander, négocier, investir, postuler', 'demander une augmentation, solliciter une aide, signer un prêt', 'voir un conseiller, un médecin, un avocat',
      'faire un don, inviter, être généreux', 'se former, voir grand, planifier l\'avenir'],
    Venus: ['achats, rendez-vous, se réconcilier, prendre soin de soi', 'un repas partagé, un cadeau, un compliment sincère', 'décorer, créer, écouter de la musique',
      'faire la paix, recoller les morceaux', 'coiffeur, vêtements, beauté'],
    Mercure: ['mails, appels, papiers, réfléchir, apprendre', 'remplir un dossier, comparer des prix, faire ses comptes', 'écrire, réviser, lire',
      'négocier, vendre, présenter une idée', 'réserver, organiser un trajet, prendre rendez-vous'],
    Mars: ['sport, bricolage, trancher une décision', 'courir, marcher vite, porter, déménager', 'dire non, poser une limite',
      'attaquer la tâche la plus pénible de la liste', 'réparer, couper, désherber'],
    Saturne: ['trier, nettoyer, finir un dossier, ne rien lancer de neuf', 'payer une dette, faire de l\'administratif, archiver', 'méditer, faire le point, rester seul',
      'consolider ce qui existe, réparer les fondations', 'travail de patience : jardin, rangement, entretien'],
    Soleil: ['réunion, présentation, demander de la reconnaissance', 'prendre la parole, publier, te mettre en avant', 'sortir à la lumière, marcher dehors',
      'voir un responsable, un chef, une administration', 'faire une chose dont tu es fier'],
    Lune: ['routine, famille, repos, cuisine', 'appeler un proche, prendre soin de la maison', 'dormir, se baigner, écouter ses rêves',
      'faire les courses, le marché', 'écrire ce que tu ressens'],
  };

  /* ---------- en voyage (mode 📍 actif) ---------- */
  const VOYAGE = {
    Mercure: ['réserver un billet ou une chambre, vérifier tes papiers et tes correspondances', 'demander ton chemin, apprendre quelques mots de la langue',
      'comparer les prix avant de payer, prévenir tes proches de ton itinéraire'],
    Lune: ['un trajet en bateau ou un long trajet de nuit, la tradition y voyait l\'heure des voyages sur l\'eau', 'te reposer du décalage horaire, manger local au marché',
      'appeler la famille, écrire ton carnet de voyage'],
    Venus: ['une bonne table, une rencontre, un lieu beau à voir', 'acheter un souvenir, flâner, profiter du moment', 'la Clavicule range les voyages parmi les affaires de Vénus : bon départ'],
    Soleil: ['visiter un monument, monter sur un point haut, faire tes plus belles photos', 'te présenter à quelqu\'un d\'important sur place', 'sortir en pleine lumière, découvrir à pied'],
    Jupiter: ['changer de l\'argent, négocier un prix, demander un surclassement', 'visiter un lieu sacré ou un grand musée', 'chercher l\'hospitalité : Zeus Xénios protège les voyageurs'],
    Mars: ['une randonnée, du sport, un trajet exigeant', 'conduis prudemment et évite les disputes avec les chauffeurs ou les vendeurs', 'bon pour l\'aventure, mauvais pour la patience'],
    Saturne: ['faire et refaire les bagages, ranger, vérifier', 'si tu peux, ne pars pas à cette heure : prévois de la marge pour les retards', 'patience dans les files d\'attente et aux frontières'],
  };

  /* ---------- la Lune du jour ---------- */
  const LUNE = {
    croit: ['Elle grandit : bonne période pour commencer.', 'Lune croissante : ce qui commence maintenant a tendance à grandir.',
      'La lumière augmente : sème, lance, propose.', 'Phase montante : les élans d\'aujourd\'hui prennent racine.'],
    decroit: ['Elle diminue : bonne période pour finir et trier.', 'Lune décroissante : meilleur pour finir, réduire, couper que pour commencer.',
      'La lumière baisse : fais le tri, allège, termine.', 'Phase descendante : bon pour lâcher ce qui ne sert plus.'],
  };

  const DIURNES = ['Soleil', 'Jupiter', 'Saturne'], NOCTURNES = ['Lune', 'Venus', 'Mars'];
  const nomFr = p => ({Venus: 'Vénus'}[p] || p);
  const ELEMENT_TON = {feu: 'avec élan et franchise', terre: 'de façon concrète et patiente', air: 'par la parole et les échanges', eau: 'par le ressenti et les liens'};

  function enVoyage() { try { const v = JSON.parse(localStorage.getItem('hp:voyage') || 'null'); return !!(v && v.actif); } catch (e) { return false; } }

  return {
    un, graine,
    mythe(x, cle) { const l = MYTHES[x.pl]; if (!l) return null; const [t, s] = un(l, cle + '|mythe'); return {texte: t, source: s}; },
    tradition(x, cle) { const l = TRADITION[x.pl]; if (!l) return null; const [t, s] = un(l, cle + '|trad'); return {texte: t, source: s}; },
    exemples(x, cle, defaut) { const l = EXEMPLES[x.pl]; return l ? un(l, cle + '|ex') : defaut; },
    conseil(x, a, cle, suite) {
      const q = x.q, base = un(BASE[q], cle + '|base').replace('{v}', a.v).replace('{v0}', a.v.replace(/ ou .*/, ''));
      const n = NUANCE[x.pl] && NUANCE[x.pl][q] ? ' ' + un(NUANCE[x.pl][q], cle + '|nuance') : '';
      if (q === 'fav' && x.voc) return base.replace(/\.$/, '') + ', mais la Lune est en pause : pour du neuf, prévois un suivi.';
      return base + n + (q === 'fav' ? '' : suite);
    },
    /* remarques calculées pour cette heure précise (pas de hasard) */
    nuances(x, D, signeDuCiel) {
      const out = [], p = x.pl, P = p === 'Lune' ? 'La Lune' : p === 'Soleil' ? 'Le Soleil' : nomFr(p);
      if (D && D.maitre === p) out.push(`Cette heure appartient au maître du jour (${nomFr(p)}) : dans la tradition, c'est là que la planète du jour agit le plus fort.`);
      if (p === 'Saturne') out.push(x.jour ? 'Saturne est une planète du jour : à la lumière, sa dureté est tempérée (Ptolémée).' : 'Saturne de nuit est hors de sa secte : sa dureté pèse davantage (Ptolémée).');
      else if (p === 'Mars') out.push(x.jour ? 'Mars est une planète de la nuit : en plein jour, son feu s\'ajoute à celui du Soleil, attention à la surchauffe (Ptolémée).' : 'Mars de nuit est dans sa secte : son ardeur est mieux tenue (Ptolémée).');
      else if (DIURNES.includes(p) && !x.jour) out.push(`${P} est une planète du jour qui gouverne ici une heure de nuit : son effet est plus discret.`);
      else if (NOCTURNES.includes(p) && x.jour) out.push(`${P} est une planète de la nuit qui gouverne ici une heure de jour : son effet est plus discret.`);
      if (signeDuCiel) {
        const pp = p === 'Lune' ? 'la Lune' : p === 'Soleil' ? 'le Soleil' : nomFr(p), el = signeDuCiel[1];
        out.push(`Aujourd'hui ${pp} est en ${signeDuCiel[0]} (signe ${el === 'eau' ? 'd\'eau' : el === 'air' ? 'd\'air' : 'de ' + el}) : son influence passe ${ELEMENT_TON[el]}.`);
      }
      return out;
    },
    voyage(x, cle) { return enVoyage() && VOYAGE[x.pl] ? un(VOYAGE[x.pl], cle + '|voyage') : null; },
    lune(croissante, cle) { return un(LUNE[croissante ? 'croit' : 'decroit'], cle + '|lune'); },
    _corpus: {MYTHES, TRADITION, BASE, NUANCE, EXEMPLES, VOYAGE, LUNE},
  };
})();
