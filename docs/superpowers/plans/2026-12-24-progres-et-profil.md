# Étape 4 : Progrès, Profil et petits défauts (2.18.0)

**But :** voir en un regard qu'on progresse (le gain de force en grand, les semaines en anneaux), et sept réglages au lieu de treize.
**Conception :** `docs/superpowers/specs/2026-12-24-ascen-anneaux-design.md` §4.7 à §4.9. **Prérequis :** étapes 2 et 3 (`rings.js` : `weekStats(wk)`, `ringMini(s)`).
**Contraintes :** aucune donnée modifiée ; chaque fonction actuelle reste atteignable (tableau §4.9) ; un seul geste nouveau (parcourir la courbe) ; mouvement réduit = état final direct.

## Points à surveiller
- Peu d'historique : 0 séance, 1 semaine, courbe pas encore calculable (3 séances d'un même exercice), « Progression de force » coupée.
- Force en baisse (signe moins), une seule zone, long nom d'exercice, 320 px et grand texte.
- Parcourir la courbe sans bloquer le défilement vertical ; lecteur d'écran : la courbe a une phrase, chaque semaine un nom.
- Retour : Statistiques revient à Toutes les séances, qui revient à Progrès ; les feuilles ouvertes depuis Objectif et Mon matériel y reviennent.

## Tâches
- [x] **1. `progress_home.js`** (nouveau, sorti de `view_progress.js`) : `progHomeHTML()`. Titre ; `.pg-force` (gain en 68 px, « de force depuis le 24 août », courbe `#pgCurve` à parcourir, `pgScrub(i|null)`) ; « Tes 12 dernières semaines » (`.pg-weeks button[aria-pressed]`, 6 par ligne, phrase dessous, `pgWeek(i)`) ; « Où tu progresses » (4 zones, ouvre Ta force) ; « Derniers records » (3, la valeur à droite) ; lignes Toutes les séances (nombre), Exercice par exercice, Trophées, Mon ascension selon le niveau. Test : `v86 progres`, `v86 courbe`, `v86 debut`.
- [x] **2. Toutes les séances** : l'écran Historique devient un sous-écran de Progrès (retour « Progrès », plus d'onglets Résumé | Historique), avec une ligne « Statistiques ». Exercice par exercice : « Avant et maintenant », puis la liste. Test : `v86 seances`.
- [x] **3. Profil** : sept lignes en trois groupes, À propos en bas, l'avatar et le prénom à droite du titre. Objectif réunit rythme, objectif principal, objectifs chiffrés et défis, poids du corps, motivation. Mon matériel reçoit Mes exercices. Pendant la séance reçoit sons, vibrations et l'enchaînement. Test : `v86 profil`.
- [x] **4. Petits défauts** : cibles d'au moins 44 px sur chaque écran et feuille du parcours, jours à venir du calendrier lisibles (contraste 3:1), résumé du mois sur une ligne à 320 px. Test : `v86 details`.
- [x] **5. Livrer** : suites adaptées, captures 320, 390 et 430 px en clair et en sombre, batterie complète, version, HANDOFF, envoi.
