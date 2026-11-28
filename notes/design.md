# Horloge planétaire — version iPhone (design, 28/11/2026)

## Intention
Le propriétaire veut consulter son Horloge planétaire sur son iPhone **en voyage**, sans son PC, et que l'app
continue de s'enrichir (recherches + idées) au fil du temps, avec sa validation.

## Objectifs
- Même app que sur PC (roue 24 h, dieux grecs, fond NASA, top 3, pratiques, Duo, profils, journal).
- Fonctionne **hors connexion** (calculs dans le téléphone), installable sur l'écran d'accueil (PWA Safari).
- **Position GPS** : heures planétaires calculées là où il se trouve, dans le fuseau du pays.
- Résultats concordants avec la version PC (Skyfield/DE421) : positions < 1', heures < 1 min, scores identiques.
- Une tâche hebdomadaire de recherche propose des idées ; rien n'est ajouté sans son accord.

## Non-objectifs / anti-objectifs
- Ne pas toucher à la version PC (raccourci, /crypto, horloge.py) — anti-objectif : la casser.
- Aucune donnée personnelle (naissances, noms, journal) dans le dépôt public.

## Approches envisagées
1. **Calculs dans le téléphone (choisie)** : astronomy-engine (JS), un « serveur » JavaScript qui répond
   aux mêmes `/api/*` que horloge_app.py, données dans le stockage du téléphone. Hors ligne + GPS.
2. Python hébergé en ligne avec mot de passe : plus rapide à faire, mais réseau obligatoire, compte
   d'hébergement, réveil lent, données perso sur un serveur. Écartée.

## Comment
- Dépôt `C:\Users\guill\horloge-mobile`, publié sur GitHub Pages.
- `construire.py` copie la page et les CSS/JS **depuis le dossier PC** (une seule source pour l'interface),
  ajoute `serveur.js` (intercepte `fetch('/api/…')`), le manifeste, le service worker (hors ligne) et les icônes.
- `serveur.js` = port JS de astro_jour.py / horloge.py / horloge_app.py (profils, journal, ville via
  Open-Meteo, image NASA en direct).
- Mode voyage : bouton « 📍 Ici » qui remplace le lieu de vie du profil actif par la position GPS
  (fuseau = celui du téléphone).
- Import des profils : QR code affiché sur le PC, données dans le fragment `#` de l'URL (jamais envoyé au serveur).
- Contrôle : script qui compare les sorties JS et Python sur plusieurs dates/lieux.
- Idées continues : tâche planifiée hebdomadaire (cloud) qui recherche et rédige des propositions.
