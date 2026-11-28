# Horloge planétaire — version iPhone

Version téléphone de l'Horloge planétaire : heures planétaires, roue 24 h, pratiques, Duo, journal.
Tout est calculé dans le téléphone (astronomy-engine), sans serveur : fonctionne hors connexion,
et le bouton 📍 calcule les heures là où l'on se trouve (GPS + fuseau du téléphone).
Aucune donnée personnelle n'est dans ce dépôt : les profils restent dans le téléphone.

- `interface/` : la page et ses onglets (copie de l'interface PC) ; `interface/textes.js` : corpus de textes sourcés (mythes, tradition, conseils, voyage).
- `construire.py` : fabrique `site/` (fait automatiquement par GitHub à chaque envoi). `--depuis-pc` / `--vers-pc` pour synchroniser avec l'app PC.
- `src/serveur.js` : portage JS des calculs Python (mêmes adresses `/api/…`).
- `tests/` : comparaison JS ↔ Python (`comparer.mjs`), contrôle d'affichage iPhone (Playwright).
- `idees/` : propositions d'amélioration hebdomadaires, à valider.
