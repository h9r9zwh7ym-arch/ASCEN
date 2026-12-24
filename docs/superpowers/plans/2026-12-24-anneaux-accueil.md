# Étape 2 : les anneaux et le nouvel accueil

**But :** ouvrir l'app et comprendre sa semaine en une seconde, sur un seul écran.
**Architecture :** un module `src/rings.js` calcule la semaine (`weekStats`) et dessine les anneaux (`ringPaths`, classe `Ring`). `view_today.js` compose l'accueil avec ; l'édition de la séance garde son code et prend tout l'écran le temps de modifier. La couleur change par les variables de `style.css`.
**Spécification :** `docs/superpowers/specs/2026-12-24-ascen-anneaux-design.md` (§ 4.1, 4.2, 4.4, 4.9).
**Exécution :** dans la session, un test vu en échec avant chaque partie (`tests/v84.js`), suite entière avant l'envoi.

## Contraintes
- Police du système, aucun réseau, 13 px au moins, cibles de 44 px, « Réduire les animations » respecté.
- Glisser-déposer (`[data-sort]`) intouchable. Tout changement de `S` passe par `save()`.
- Les textes ne prennent jamais les couleurs des anneaux. Un seul bouton plein par écran.

## À surveiller (non montré par la maquette)
1. Aucun jour prévu dans la semaine : la phrase sous le titre dit combien de jours il reste.
2. Séance écourtée ou en plus : l'anneau violet doit toujours pouvoir se fermer.
3. Un seul objectif par semaine (1 séance) ou sept : le découpage orange reste lisible.
4. Aucun exercice possible avec le matériel, séance vide : l'accueil propose quoi faire.
5. Texte agrandi et iPhone SE : l'accueil défile plutôt que de couper.

## Tâches
- [ ] **1. Calcul.** `weekStats(wk?)` → `{ key, n, goal, sets, planned, mus, zones, done, streak }`. Prévues = faites + séries des séances qui restent (séance du jour, puis séances placées dans la semaine, sinon la moyenne des 6 dernières). Un muscle compte à 3 séries, avec le comptage de `muscleVolume` (sorti en `muscleSets(from, to)`). Test : trois semaines d'exemple, séance écourtée, objectif dépassé, aucune séance.
- [ ] **2. Dessin.** `arc`, `ringWeek(s, geo)`, `ringMini(s)`, `class Ring { set, to, burst }`. Test : anneaux présents, segments = objectif, fermés à 100 %, posés d'un coup si « Réduire les animations ».
- [ ] **3. Couleur.** Variables noir, blanc, gris ; `--c1` à `--c3` pour les résultats ; texte des boutons en `--on-tint`. Réglage `S.settings.rings` (`colors` par défaut, `orange`) dans Apparence. Test : contraste d'au moins 4,5:1 des boutons, clair et sombre.
- [ ] **4. Accueil.** `homeHTML` : anneaux (`openWeek`), carte de la séance (`openHero`), « Commencer », un conseil au plus (`homeTip`, `openTip`). Rien d'autre. Paysage sous la carte en Complète. Test : 3 zones et 1 écran à 390 × 844, titres selon la semaine, séance faite, première fois.
- [ ] **5. Feuilles.** « Ma semaine » (jours à toucher, trois comptes, dix muscles, prochain cap), feuille de la séance (liste, Commencer, Choisir une autre séance, Modifier), Mes séances depuis le Profil, rappel de sauvegarde dans Sauvegarde avec un point sur l'onglet Profil. Test : chaque ancienne action reste accessible.
- [ ] **6. Livrer.** Suites adaptées, captures 320, 390 et 430 en clair et sombre, version 2.16.0, envoi.
